import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createProofReviewWorker} from './proof-review-staging-worker.mjs';

const sha=x=>createHash('sha256').update(x).digest('hex');
const fixturePng=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jPz0AAAAASUVORK5CYII=','base64');
const digest=sha(fixturePng);
const token='A'.repeat(43);
const meta='/review/mock-blue';
const art=meta+'/artwork/jerseys';
function fixture(t){
 const db=new DatabaseSync(':memory:');
 t.after(()=>db.close());
 db.exec('PRAGMA foreign_keys=ON');
 db.exec(readFileSync(new URL('./proof-review-staging-schema.sql',import.meta.url),'utf8'));
 let now=1000,reads=0,object=fixturePng,hook=()=>{};
 const doc=JSON.stringify({title:'Fictional blue',price:'internal',lines:[{key:'jerseys',qty:12,artworkDigest:digest,supplier:'private-mark'},{key:'hats',qty:8}]});
 const snapshot=(rev)=>db.prepare('INSERT INTO proof_review_snapshot VALUES (?,?,?,?)').run('mock-blue',rev,doc,sha(doc));
 snapshot(1);
 db.prepare('INSERT INTO proof_review_grant VALUES (?,?,?,?,?,0)').run(sha(token),'mock-blue',1,'managed-fixture-a',2000);
 const env={PROOF_STAGING_ENABLED:'fictional-only',
  DB:{prepare:sql=>({bind:(...values)=>({first:async()=>db.prepare(sql).get(Object.fromEntries(values.map((v,i)=>[String(i+1),v])))})})},
  BUCKET:{get:async key=>{
   reads++;assert.equal(key,'review/mock-blue/1/jerseys/'+digest+'.png');hook();
   return {size:object.length,arrayBuffer:async()=>Uint8Array.from(object).buffer};
  }}
 };
 const worker=createProofReviewWorker({clock:()=>now});
 const get=(path=art,subject='managed-fixture-a',secret=token)=>worker.fetch(new Request('https://fixture.invalid'+path,{headers:{
  ...(subject?{'oai-authenticated-user-id':subject}:{}),'oai-authenticated-user-email':'owner@example.invalid',authorization:'Bearer '+secret
 }}),env);
 const revoke=()=>db.exec('UPDATE proof_review_grant SET revoked=1');
 return {env,get,revoke,reads:()=>reads,expire:()=>{now=2000},replace:()=>snapshot(2),alter:()=>{object=Buffer.concat([object,Buffer.from('x')])},race:()=>{hook=revoke}};
}

test('gateway subject plus valid grant returns the approved file, with a filtered proof',async t=>{
 const f=fixture(t);
 const result=await f.get(meta);assert.equal(result.status,200);
 const body=await result.text();for(const value of [digest,'internal','private-mark'])assert.ok(!body.includes(value));
 assert.equal(JSON.parse(body).proof.lines[0].preview,art);
 const image=await f.get();assert.equal(image.status,200);assert.equal(image.headers.get('cache-control'),'private, no-store');
 assert.deepEqual(Buffer.from(await image.arrayBuffer()),fixturePng);
});
test('email, anonymous calls, wrong subject, wrong job and query tokens cannot read storage',async t=>{
 const f=fixture(t);
 for(const request of [
  f.get(art,null), f.get(art,'managed-fixture-b'), f.get(art,'managed-fixture-a','x'.repeat(43)),
  f.get('/review/other-job/artwork/jerseys'), f.get(art+'?token=ignored')
 ]) assert.equal((await request).status,404);
 assert.equal(f.reads(),0);
});
for(const [label,action,reads] of [
 ['disabled staging',f=>delete f.env.PROOF_STAGING_ENABLED,0],
 ['expiry',f=>f.expire(),0],['revocation',f=>f.revoke(),0],['new revision',f=>f.replace(),0],
 ['altered image',f=>f.alter(),1],['revocation during object read',f=>f.race(),1]
 ])test('denies '+label,async t=>{
  const f=fixture(t);action(f);assert.equal((await f.get()).status,404);assert.equal(f.reads(),reads);
 });
