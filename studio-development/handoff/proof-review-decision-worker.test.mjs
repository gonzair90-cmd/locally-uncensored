import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createProofDecisionWorker} from './proof-review-decision-worker.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const token='Z'.repeat(43),origin='https://fixture.invalid';
const proof=JSON.stringify({title:'Fictional practice kit',lines:[{key:'jerseys',qty:12}]});
const digest=sha(proof);
const valid={revision:1,digest,choice:'approve',note:''};
function fixture(t){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec('PRAGMA foreign_keys=ON');
 for(const name of ['proof-review-staging-schema.sql','proof-review-decision-schema.sql'])db.exec(readFileSync(new URL('./'+name,import.meta.url),'utf8'));
 const addRevision=rev=>db.prepare('INSERT INTO proof_review_snapshot VALUES (?,?,?,?)').run('practice-job',rev,proof,digest);
 addRevision(1);db.prepare('INSERT INTO proof_review_grant VALUES (?,?,?,?,?,0)').run(sha(token),'practice-job',1,'reviewer-a',2000);
 let now=1000, beforeDecision=()=>{};
 const env={PROOF_STAGING_ORIGIN:origin,PROOF_STAGING_ENABLED:'fictional-only',PROOF_STAGING_DECISIONS:'fictional-only',
  DB:{prepare:sql=>({bind:(...values)=>({first:async()=>{beforeDecision();return db.prepare(sql).get(Object.fromEntries(values.map((v,i)=>[String(i+1),v])))}})})}};
 const worker=createProofDecisionWorker({clock:()=>now});
 const post=(data=valid,subject='reviewer-a',from=origin,bearer=token,path='/review/practice-job/decision')=>worker.fetch(new Request(origin+path,{
  method:'POST',headers:{origin:from,'content-type':'application/json',authorization:'Bearer '+bearer,...(subject?{'oai-authenticated-user-id':subject}:{})},body:JSON.stringify(data)
 }),env);
 const rows=()=>db.prepare('SELECT * FROM proof_review_decision').all();
 return {post,rows,env,addRevision,expire:()=>{now=2000},revoke:()=>db.exec('UPDATE proof_review_grant SET revoked=1'),race:()=>{beforeDecision=()=>addRevision(2)}};
}
test('one exact decision wins; duplicate submit cannot change it',async t=>{
 const f=fixture(t);
 const pair=await Promise.all([f.post(),f.post({...valid,choice:'request_changes',note:'Make sleeve blue'})]);
 assert.deepEqual(pair.map(r=>r.status).sort(),[201,404]);
 assert.equal(f.rows().length,1);assert.equal(f.rows()[0].digest,digest);assert.equal(f.rows()[0].revision,1);
});
test('wrong user, wrong job, bad token and cross-origin submit leave no record',async t=>{
 const f=fixture(t);
 for(const p of [f.post(valid,''),f.post(valid,'reviewer-b'),f.post(valid,'reviewer-a','https://other.invalid'),
  f.post(valid,'reviewer-a',origin,'X'.repeat(43)),f.post(valid,'reviewer-a',origin,token,'/review/other-job/decision')])assert.equal((await p).status,404);
 assert.equal(f.rows().length,0);
});
test('unsupported payloads and oversize bodies are rejected',async t=>{
 const f=fixture(t);
 for(const data of [{...valid,digest:'0'.repeat(64)},{...valid,revision:2},{...valid,choice:'send'},{...valid,choice:'request_changes',note:' '},{...valid,note:'x'.repeat(4000)}])assert.equal((await f.post(data)).status,404);
 assert.equal(f.rows().length,0);
});
for(const [name,set] of [['disabled',f=>delete f.env.PROOF_STAGING_DECISIONS],['expired',f=>f.expire()],['revoked',f=>f.revoke()],['superseded before write',f=>f.race()]])
 test(name+' cannot write a record',async t=>{const f=fixture(t);set(f);assert.equal((await f.post()).status,404);assert.equal(f.rows().length,0)});
