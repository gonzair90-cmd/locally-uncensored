const jobPattern=/^NA-[A-F0-9]{8}$/;
const supplierName=s=>String(s??'').trim().replace(/\s+/g,' ');
const empty=()=>({queue:[],orders:[]});
export function loadLedger(raw) {
 if(!raw)return empty();
 const data=JSON.parse(raw);
 if(!Array.isArray(data?.queue)||!Array.isArray(data?.orders))throw Error('Purchasing records could not be read.');
 return data;
}
export function queuePlan(db,{job,supplier,plan,version,artKey}) {
 supplier=supplierName(supplier);
 if(!jobPattern.test(job)||!supplier||supplier.length>60||!plan?.lines?.length||!version||!artKey)throw Error('Choose a supplier and verify the reviewed sample plan.');
 if(db.queue.some(x=>x.job===job&&x.version===version&&x.artKey===artKey)||db.orders.some(o=>o.lines.some(x=>x.job===job&&x.version===version&&x.artKey===artKey)))throw Error('This proof and sample plan already have a purchasing entry.');
 if(db.queue.some(x=>x.job===job))throw Error('Remove the prior queued revision before adding another.');
 if(db.orders.some(o=>o.lines.some(x=>x.job===job)))throw Error('This ticket already has a PO draft. Reconcile revisions before staging a replacement.');
 if(db.queue.length>=100)throw Error('Queue limit reached.');
 return {...db,queue:[...db.queue,{job,supplier,supplierKey:supplier.toLowerCase(),version,artKey,lines:plan.lines}]};
}
export function draftPO(db, jobs, id, created) {
 if(!Array.isArray(jobs)||!jobs.length||new Set(jobs).size!==jobs.length)throw Error('Select at least one unique job.');
 if(db.orders.length>=100||!id||db.orders.some(x=>x.id===id))throw Error('Order limit reached or ID already exists.');
 const picked=jobs.map(id=>db.queue.find(x=>x.job===id));
 if(picked.some(x=>!x)||new Set(picked.map(x=>x.supplierKey)).size!==1)throw Error('Select jobs from the same supplier still in the queue.');
 const lines=picked.flatMap(x=>x.lines.map(({title,cents},i)=>({id:x.job+'-'+(i+1),job:x.job,version:x.version,artKey:x.artKey,title,cents,quantity:1,received:0})));
 const order={id,supplier:picked[0].supplier,created,state:'draft',lines,receipts:[]};
 return {queue:db.queue.filter(x=>!jobs.includes(x.job)),orders:[order,...db.orders]};
}
export function recordPlaced(db,id,ref){
 ref=String(ref??'').trim();
 if(!ref||ref.length>100)throw Error('Enter the external order confirmation before recording placement.');
 const o=db.orders.find(x=>x.id===id);
 if(o?.state!=='draft')throw Error('Only a draft can be marked as placed.');
 return {...db,orders:db.orders.map(x=>x.id===id?{...x,state:'placed',ref}:x)};
}
export function receiveLine(db,id,lineId,qty,receiptId) {
 const order=db.orders.find(x=>x.id===id);
 if(!order||order.state==='draft')throw Error('Record external placement before receiving items.');
 if(!receiptId||order.receipts.some(x=>x.id===receiptId))throw Error('Duplicate or invalid receipt.');
 const line=order.lines.find(x=>x.id===lineId);
 if(!line||!Number.isSafeInteger(qty)||qty<1||qty>line.quantity-line.received)throw Error('Receipt exceeds the open quantity or is invalid.');
 const lines=order.lines.map(x=>x.id===lineId?{...x,received:x.received+qty}:x);
 const state=lines.every(x=>x.received===x.quantity)?'received':'partial';
 return {...db,orders:db.orders.map(x=>x.id===id?{...x,lines,state,receipts:[...x.receipts,{id:receiptId,lineId,qty}]}:x)};
}
export function purchasingSummary(db){
 const lines=db.orders.filter(o=>o.state!=='draft').flatMap(o=>o.lines);
 const open=lines.reduce((n,x)=>n+x.quantity-x.received,0);
 const byJob={};
 for(const x of lines)byJob[x.job]=(byJob[x.job]??0)+x.quantity-x.received;
 return {open,byJob,queued:db.queue.length,drafts:db.orders.filter(x=>x.state==='draft').length};
}
export const PO_KEY='authorityos.crm.purchasing.v1';
export function changeLedger(storage,locks,fn){
 const run=()=>{const next=fn(loadLedger(storage.getItem(PO_KEY)));storage.setItem(PO_KEY,JSON.stringify(next));return next};
 return locks?.request?locks.request(PO_KEY,run):Promise.resolve().then(run);
}
