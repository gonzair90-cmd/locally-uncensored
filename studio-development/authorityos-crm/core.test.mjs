import assert from 'node:assert/strict';
import {test} from 'node:test';
import {priceScenario} from './pricing-math.mjs';
import {loadLedger,queuePlan,draftPO,recordPlaced,receiveLine,purchasingSummary} from './purchasing-core.mjs';
import {candidates,chooseAdvice} from './queue-advice.mjs';
import {snapshotFollowup} from './followup-review.mjs';
import {buildReview,approveReview,approvalFor} from './followup-approval.mjs';
const A='NA-AAAA0001',B='NA-AAAA0002';
const entry=job=>({job,supplier:'Example supplier',version:1,artKey:'synthetic',plan:{lines:[{title:'Sample item',cents:1725}]}});
test('pricing core separates wholesale, retail and direct quote',()=>{
 const x=priceScenario({qty:'8',garment:'10',decoration:'0',labor:'0',packaging:'0',setup:'0',inbound:'0',wholesaleFactor:'2.2',retailFactor:'2.2',target:'25',proposed:'15'});
 assert.equal(x.wholesale.price,2200);assert.equal(x.retail.price,4840);assert.equal(x.minimum,1334);
});
test('draft grouping, allocation and follow-up approval stay distinct',()=>{
 let d=[entry(A),entry(B)].reduce(queuePlan,loadLedger(null));
 assert.equal(chooseAdvice(candidates(d.queue),'{"candidateId":"bogus"}').source,'rules');
 d=draftPO(d,[A,B],'PO-DEMO','current');
 assert.throws(()=>receiveLine(d,'PO-DEMO',A+'-1',1,'r1'));
 d=receiveLine(recordPlaced(d,'PO-DEMO','REF-DEMO'),'PO-DEMO',A+'-1',1,'r1');
 assert.deepEqual(purchasingSummary(d).byJob,{[A]:0,[B]:1});
 const q=buildReview(d,snapshotFollowup(d,'PO-DEMO'),{reference:'REF-DEMO',to:'supplier@example.com'});
 const {rows,record}=approveReview({rows:[],preview:q,current:q,id:'example',now:1000});
 assert.equal(record.status,'approved-locally-not-sent');
 assert.equal(approvalFor(rows,{...q,to:'other@example.org'}),null);
});
