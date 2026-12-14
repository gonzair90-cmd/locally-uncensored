const validPO=/^PO-[A-Z0-9]{1,20}$/;
export const GMAIL_REVIEW_URL='https://mail.google.com/';
export function snapshotFollowup(ledger,id){
 const order=ledger.orders.find(x=>x.id===id);
 if(!validPO.test(id)||!order||!['placed','partial'].includes(order.state)||!Array.isArray(order.lines))
  throw Error('No open supplier follow-up is available for this draft.');
 const rows=order.lines.map(x=>{
  if(!Number.isSafeInteger(x.quantity)||!Number.isSafeInteger(x.received)||x.received<0||x.quantity<x.received)
   throw Error('Check the receipt counts on this PO before drafting.');
  return [x.id,x.quantity,x.received];
 });
 const remaining=rows.reduce((n,[,q,r])=>n+q-r,0);
 if(remaining<1)throw Error('All samples have been received. No follow-up is needed.');
 return {id,remaining,stamp:JSON.stringify([order.state,rows])};
}
export function prepareFollowup(ledger,review,reference){
 const now=snapshotFollowup(ledger,review?.id);
 if(now.stamp!==review?.stamp)throw Error('Receipt details changed. Reopen the review so the draft uses the latest counts.');
 const ref=String(reference??'').trim();
 if(!/^[A-Za-z0-9][A-Za-z0-9 ./#_()\-]{0,79}$/.test(ref))throw Error('Enter the verified supplier order reference (letters, numbers and standard separators only).');
 const plural=now.remaining===1?'':'s';
 return {
  subject:'Sample order '+ref+': shipping update',
  body:['Hi,','',
   'Could you confirm the expected ship and delivery dates for the '+now.remaining+' remaining sample item'+plural+' on order '+ref+'?',
   'Please let us know if any items are backordered or if the timing has changed.','','Thank you,','The operations team.'].join('\n')
 };
}
