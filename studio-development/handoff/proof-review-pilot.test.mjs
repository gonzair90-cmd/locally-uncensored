import assert from 'node:assert/strict';
import {test} from 'node:test';
import {execFileSync} from 'node:child_process';
import {mkdtemp,readFile,readdir,rm,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {request} from 'node:https';
import {randomBytes} from 'node:crypto';
import {deflateSync} from 'node:zlib';
import {openReviewPolicy} from './review-policy.mjs';
import {startProofReviewPilot} from './proof-review-pilot.mjs';

function image(rgb){
 const chunk=(name,data)=>{
  const tagged=Buffer.concat([Buffer.from(name),data]);
  let crc=0xffffffff;for(const b of tagged){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const len=Buffer.alloc(4),sum=Buffer.alloc(4);len.writeUInt32BE(data.length);sum.writeUInt32BE((crc^0xffffffff)>>>0);
  return Buffer.concat([len,tagged,sum]);
 };
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.from('00000001000000010802000000','hex')),
  chunk('IDAT',deflateSync(Buffer.from([0,...rgb]))),chunk('IEND',Buffer.alloc(0))]);
}

test('two isolated reviewer sign-ins through HTTPS, private PNGs and revision-bound decisions',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'ao-two-reviewers-'));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 const path=key=>join(dir,key);
 execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=AuthorityOS fixture','-addext','subjectAltName=IP:127.0.0.1','-keyout',path('key.pem'),'-out',path('cert.pem')],{stdio:'ignore'});
 const cert=await readFile(path('cert.pem'));
 let now=10000;
 const policy=openReviewPolicy(path('review.sqlite'),{authorizeOwner:(a)=>a==='fixture-owner',clock:()=>now});
 const fixtures=['fixture-blue','fixture-red'].map(actor=>({actor,password:randomBytes(24).toString('base64url')}));
 const pilot=await startProofReviewPilot({tls:{cert,key:await readFile(path('key.pem'))},policy,fixtures,assetDir:path('private'),clock:()=>now});
 t.after(async()=>{await pilot.close();policy.close()});
 const call=(url,{data,cookie,session,origin=pilot.origin}={})=>new Promise((resolve,reject)=>{
  const req=request(pilot.origin+url,{ca:cert,method:data?'POST':'GET',headers:{
   ...(cookie?{cookie}:{}),...(session?{authorization:'Bearer '+session}:{}),...(data?{origin,'content-type':'application/json'}:{})
  }},res=>{
   const parts=[];res.on('data',p=>parts.push(p));res.on('end',()=>{const bytes=Buffer.concat(parts);resolve({
    status:res.statusCode,headers:res.headers,bytes,json:()=>JSON.parse(bytes.toString('utf8'))
   })});
  });req.on('error',reject);req.end(data?JSON.stringify(data):undefined);
 });
 const blue=image([33,140,240]),red=image([190,20,40]);
 const jobs=['blue','red'];
 const invites=[];
 for(let i=0;i<jobs.length;i++){
  const ref={job:jobs[i],actor:'fixture-owner'};
  const digest=await pilot.seedPreview([blue,red][i]);
  policy.publish({...ref,proof:{title:'Fictional '+jobs[i],internalCost:'excluded',lines:[{key:'jerseys',qty:i+10,artworkDigest:digest}]}});
  invites.push(policy.invite({...ref,reviewer:fixtures[i].actor}));
 }
 await t.test('previews live in a private non-web directory',async()=>{
  assert.equal((await stat(path('private'))).mode&0o777,0o700);
  for(const file of await readdir(path('private'))) assert.equal((await stat(join(path('private'),file))).mode&0o777,0o600);
  assert.equal((await call('/private/'+(await readdir(path('private')))[0])).status,404);
 });
 const cookies=[];
 await t.test('bad credentials and requests from another origin are denied',async()=>{
  assert.equal((await call('/signin',{data:{...fixtures[0],password:'wrong'}})).status,404);
  assert.equal((await call('/signin',{data:fixtures[0],origin:'https://other.invalid'})).status,404);
  for(const fixture of fixtures){
   const signed=await call('/signin',{data:fixture});assert.equal(signed.status,200);
   const c=signed.headers['set-cookie'][0];
   for(const attr of ['Secure','HttpOnly','SameSite=Strict','Path=/'])assert.ok(c.includes(attr));
   cookies.push(c.split(';')[0]);
  }
 });
 const grants=[];
 await t.test('each reviewer can redeem only their own invitation and gets their own actual PNG',async()=>{
  assert.equal((await call('/review/blue/redeem',{data:{invitation:invites[0].invitation},cookie:cookies[1]})).status,404);
  for(let i=0;i<2;i++){
   const base='/review/'+jobs[i],cookie=cookies[i];
   const redeemed=await call(base+'/redeem',{data:{invitation:invites[i].invitation},cookie});assert.equal(redeemed.status,200);
   const session=redeemed.json().session;grants.push(session);
   const metadata=await call(base,{cookie,session});
   assert.equal(metadata.status,200);assert.ok(!metadata.bytes.includes('excluded'));
   const asset=metadata.json().proof.lines[0].preview;
   assert.deepEqual((await call(asset,{cookie,session})).bytes,[blue,red][i]);
   assert.equal((await call(asset,{cookie:cookies[1-i],session})).status,404);
   assert.equal((await call(asset,{cookie,session:undefined})).status,404);
   assert.equal((await call('/review/'+jobs[1-i]+'/artwork/jerseys',{cookie,session})).status,404);
  }
 });
 await t.test('only the correct proof revision can record a decision',async()=>{
  const auth={cookie:cookies[0],session:grants[0]};
  const snap=(await call('/review/blue',auth)).json();
  const valid={revision:snap.revision,digest:snap.digest,choice:'approve'};
  assert.equal((await call('/review/blue/decision',{...auth,data:{...valid,revision:2}})).status,404);
  assert.equal((await call('/review/blue/decision',{...auth,data:valid})).status,200);
  assert.equal(policy.history({job:'blue',actor:'fixture-owner'}).decisions.length,1);
  assert.equal(policy.history({job:'red',actor:'fixture-owner'}).decisions.length,0);
 });
 await t.test('expired identity cookie cannot read artwork even with its own review token',async()=>{
  now+=15*60*1000;
  assert.equal((await call('/review/red/artwork/jerseys',{cookie:cookies[1],session:grants[1]})).status,404);
 });
});
