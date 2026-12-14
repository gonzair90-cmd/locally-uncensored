import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {openReviewPolicy} from './review-policy.mjs';
import {proofReviewHandler} from './review-http.mjs';

const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jPz0AAAAASUVORK5CYII=','base64');
const artworkDigest=createHash('sha256').update(png).digest('hex');
const proof={title:'Fictional shop',internalCost:'internal-only',lines:[{key:'jerseys',qty:12,artworkDigest,price:'hidden-price'},{key:'hats',qty:6}]};
async function fixture(t,customLoad){
 let now=10000,reads=0;
 const policy=openReviewPolicy(':memory:',{authorizeOwner:(actor)=>actor==='test-owner',clock:()=>now});
 const owner={job:'mock-job',actor:'test-owner'};
 policy.publish({...owner,proof});
 const invite=policy.invite({...owner,reviewer:'client-a',ttl:60000});
 const session=policy.redeem({job:owner.job,actor:'client-a',invitation:invite.invitation});
 const revoke=()=>policy.revoke({...owner,grantId:invite.grantId});
 const server=createServer(proofReviewHandler({policy,
  // Fictional sign-in fixture only. Do not use as an identity provider.
  authenticatedActor:req=>new Map([['fixture-a','client-a'],['fixture-b','client-b']]).get(req.headers.cookie),
  loadApprovedPng:async key=>{reads++;assert.deepEqual(key,{job:'mock-job',revision:1,line:'jerseys',digest:artworkDigest});return customLoad?customLoad({revoke}):png}
 }));
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(async()=>{await new Promise(resolve=>server.close(resolve));policy.close()});
 const get=(path='/review/mock-job/artwork/jerseys',cookie='fixture-a',secret=session)=>fetch('http://127.0.0.1:'+server.address().port+path,{headers:{cookie,authorization:'Bearer '+secret}});
 return {get,revoke,reads:()=>reads,expire:()=>{now+=60000},revise:()=>policy.publish({...owner,expected:1,proof})};
}

test('HTTP returns only allowed proof data and the exact approved image',async t=>{
 const {get}=await fixture(t);
 const review=await get('/review/mock-job');
 const json=await review.text();
 for(const secret of [artworkDigest,'internal-only','hidden-price'])assert.ok(!json.includes(secret));
 const result=JSON.parse(json);
 assert.equal(result.proof.lines[1].preview,null);
 const image=await get(result.proof.lines[0].preview);
 assert.equal(image.status,200);
 assert.equal(image.headers.get('cache-control'),'private, no-store');
 assert.equal(image.headers.get('content-type'),'image/png');
 assert.deepEqual(Buffer.from(await image.arrayBuffer()),png);
});
test('wrong identity, wrong job, absent artwork and query credentials do not fetch media', async t=>{
 const {get,reads}=await fixture(t);
 for(const response of [
  await get(undefined,'fixture-b'), await get(undefined,''), await get(undefined,'fixture-a',''),
  await get('/review/other-job/artwork/jerseys'), await get('/review/mock-job/artwork/hats'),
  await get('/review/mock-job/artwork/jerseys?session=hidden')
 ])assert.equal(response.status,404);
 assert.equal(reads(),0);
});
for(const action of ['revoke','expire','revise'])test('old artwork access stops after '+action,async t=>{
 const f=await fixture(t);f[action]();assert.equal((await f.get()).status,404);assert.equal(f.reads(),0);
});
test('rejects altered artwork bytes',async t=>{
 const f=await fixture(t,()=>Buffer.concat([png,Buffer.from('edited')]));
 assert.equal((await f.get()).status,404);assert.equal(f.reads(),1);
});
test('revocation during artwork fetch cannot return artwork',async t=>{
 const f=await fixture(t,({revoke})=>{revoke();return png});
 assert.equal((await f.get()).status,404);assert.equal(f.reads(),1);
});
