import {prepareFollowup} from './followup-review.mjs';
export const APPROVAL_KEY='authorityos.crm.followup-approvals.v1';
export const DEMO_SENDER='operations@example.com';
const recipientPattern=/^[a-z0-9][a-z0-9._+-]{0,63}@example\.(?:com|org|net)$/i;
export function buildReview(ledger,scope,{reference,to}){
 const recipient=String(to??'').trim();
 if(!recipientPattern.test(recipient))throw Error('Enter one fictional recipient at example.com, example.org, or example.net.');
 const {subject,body}=prepareFollowup(ledger,scope,reference);
 return {orderId:scope.id,sourceRevision:scope.stamp,from:DEMO_SENDER,to:recipient,subject,body,attachments:[]};
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function readApprovals(raw){
 if(!raw)return [];
 const data=JSON.parse(raw);
 if(!Array.isArray(data)||data.length>100)throw Error('The local approval history could not be read.');
 return data;
}
export function approvalFor(rows,review){
 return rows.find(x=>x.status==='approved-locally-not-sent'&&same(x.review,review))??null;
}
export function approveReview({rows,preview,current,id,now}){
 if(!preview||!current||!same(preview,current))throw Error('The reviewed message changed. Prepare and review it again.');
 const existing=approvalFor(rows,current);
 if(existing)return {rows,record:existing};
 if(rows.length>=100)throw Error('This test browser reached its approval history limit.');
 if(!id||!Number.isFinite(now))throw Error('Invalid approval event.');
 const record={id,at:new Date(now).toISOString(),status:'approved-locally-not-sent',review:structuredClone(current)};
 return {rows:[record,...rows],record};
}
