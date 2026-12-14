import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {openReviewPolicy} from './review-policy.mjs';

const job='fixture_team_alpha',other='fixture_team_bravo',owner='fixture_owner',reviewer='fixture_reviewer';
const cleanProof={title:'Sample navy uniform',lines:[{key:'jerseys',qty:24,color:'Navy',trim:'White',wholesaleUnit:'do-not-show'},{key:'hats',qty:12,finish:'Flat embroidery',closure:'Hook-and-loop'}],cost:770,supplier:'hidden-source',buyer:'hidden-client',internalNotes:'hidden-note'};
function fixture(t,filename=':memory:'){
 let now=Date.UTC(2026,11,14),auth={authorizeOwner:(actor,key)=>actor===owner&&key===job,clock:()=>now};
 const service=openReviewPolicy(filename,auth);
 t.after(()=>service.close());
 const snapshot=service.publish({job,actor:owner,proof:cleanProof});
 const grant=service.invite({job,actor:owner,reviewer});
 const session=service.redeem({job,actor:reviewer,invitation:grant.invitation});
 return {service,snapshot,grant,session,setNow:value=>now=value,auth};
}
test('only an owner can create a valid revision and issue an invitation',t=>{
 const {service}=fixture(t);
 for(const call of [()=>service.invite({job,actor:reviewer,reviewer}),()=>service.publish({job:other,actor:owner,proof:cleanProof}),()=>service.history({job,actor:reviewer})])assert.throws(call,/unavailable/);
 assert.throws(()=>service.publish({job,actor:owner,proof:cleanProof,expected:0}),/Reload/);
 assert.throws(()=>service.invite({job,actor:owner,reviewer,ttl:0}),/expiry/);
});
test('a forwarded token is denied, invite redemption is one-time, and a session cannot cross jobs or identities',t=>{
 const {service,session}=fixture(t);
 const g=service.invite({job,actor:owner,reviewer});
 assert.throws(()=>service.redeem({job,actor:'fixture_stranger',invitation:g.invitation}),/unavailable/);
 assert.throws(()=>service.redeem({job:other,actor:reviewer,invitation:g.invitation}),/unavailable/);
 service.redeem({job,actor:reviewer,invitation:g.invitation});
 assert.throws(()=>service.redeem({job,actor:reviewer,invitation:g.invitation}),/unavailable/);
 for(const creds of [{job:other,actor:reviewer,session},{job,actor:owner,session},{job,actor:reviewer,session:'not-a-session'}])assert.throws(()=>service.view(creds),/unavailable/);
});
test('reviewers see only artwork specifications and decisions bind to the exact version',t=>{
 const {service,session}=fixture(t);
 const auth={job,actor:reviewer,session};
 const {proof,revision,digest}=service.view(auth);
 const viewed=JSON.stringify(proof);
 for(const forbidden of ['wholesale','cost','hidden-source','hidden-client','hidden-note'])assert.ok(!viewed.includes(forbidden));
 assert.match(viewed,/Flat embroidery/);
 assert.throws(()=>service.decide({...auth,revision,digest:'old',choice:'approve'}),/Reload/);
 assert.throws(()=>service.decide({...auth,revision,digest,choice:'request_changes'}),/note/);
 assert.deepEqual(service.decide({...auth,revision,digest,choice:'request_changes',note:'Use a narrower collar trim.'}),{recorded:true,revision:1});
 assert.throws(()=>service.decide({...auth,revision,digest,choice:'approve'}),/already recorded/);
 assert.equal(service.history({job,actor:owner}).decisions[0].digest,digest);
});
test('expiry, revocation, and a replacement revision invalidate old access without changing its history',t=>{
 const {service,snapshot,session,grant,setNow}=fixture(t);
 const auth={job,actor:reviewer,session};
 service.decide({...auth,...snapshot,choice:'approve'});
 const replacement=service.publish({job,actor:owner,expected:1,proof:{...cleanProof,title:'Sample alternate'}});
 assert.equal(replacement.revision,2);
 assert.throws(()=>service.view(auth),/unavailable/);
 assert.equal(service.revoke({job,actor:owner,grantId:grant.grantId}),true);
 assert.equal(service.revoke({job,actor:owner,grantId:grant.grantId}),false);
 const next=service.invite({job,actor:owner,reviewer,ttl:60000});
 const ns=service.redeem({job,actor:reviewer,invitation:next.invitation});
 assert.equal(service.view({...auth,session:ns}).decision,null);
 const y=service.invite({job,actor:owner,reviewer});
 const ys=service.redeem({job,actor:reviewer,invitation:y.invitation});
 service.revoke({job,actor:owner,grantId:y.grantId});
 assert.throws(()=>service.view({...auth,session:ys}),/unavailable/);
 setNow(next.expires);
 assert.throws(()=>service.view({...auth,session:ns}),/unavailable/);
 const history=service.history({job,actor:owner});
 assert.equal(history.decisions[0].choice,'approve');
 assert.deepEqual(history.events.map(x=>x.event).slice(0,5),['proof_prepared','invite_created','invite_redeemed','approve','proof_prepared']);
});
test('the audit and exact decision survive reopening the database, without plaintext tokens',t=>{
 const dir=mkdtempSync(join(tmpdir(),'apex-proof-policy-'));const file=join(dir,'pilot.sqlite');
 const auth={authorizeOwner:(actor,key)=>actor===owner&&key===job};
 try{
  const one=openReviewPolicy(file,auth);
  const snap=one.publish({job,actor:owner,proof:cleanProof});
  const invite=one.invite({job,actor:owner,reviewer});
  const session=one.redeem({job,actor:reviewer,invitation:invite.invitation});
  one.decide({job,actor:reviewer,session,...snap,choice:'approve'});
  one.close();
  const bytes=readFileSync(file);
  assert.ok(!bytes.includes(invite.invitation));assert.ok(!bytes.includes(session));
  const two=openReviewPolicy(file,auth);
  try{assert.equal(two.view({job,actor:reviewer,session}).decision.choice,'approve');assert.equal(two.history({job,actor:owner}).events.length,4)}
  finally{two.close()}
 }finally{rmSync(dir,{recursive:true,force:true})}
});
test('a second invitation cannot erase or replace a decision',t=>{
 const {service,session,snapshot}=fixture(t);
 service.decide({job,actor:reviewer,session,...snapshot,choice:'approve'});
 const next=service.invite({job,actor:owner,reviewer});
 const newSession=service.redeem({job,actor:reviewer,invitation:next.invitation});
 assert.equal(service.view({job,actor:reviewer,session:newSession}).decision.choice,'approve');
 assert.throws(()=>service.decide({job,actor:reviewer,session:newSession,...snapshot,choice:'request_changes',note:'Too late'}),/already recorded/);
});
