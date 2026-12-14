// Advisory only. The queue, not a model, determines which jobs may be batched.
export function candidates(queue) {
 const bySupplier=new Map();
 for(const row of queue){
  if(!row?.supplierKey||!/^NA-[A-F0-9]{8}$/.test(row.job)||!Array.isArray(row.lines)||!row.lines.length)continue;
  if(!bySupplier.has(row.supplierKey))bySupplier.set(row.supplierKey,{supplier:row.supplier,jobs:[],pieces:0});
  const group=bySupplier.get(row.supplierKey);
  if(group.jobs.includes(row.job))continue;
  group.jobs.push(row.job);group.pieces+=row.lines.length;
 }
 return [...bySupplier.values()].filter(x=>x.jobs.length>1)
  .sort((a,b)=>b.jobs.length-a.jobs.length||a.supplier.localeCompare(b.supplier))
  .map((x,i)=>({...x,id:'option-'+(i+1)}));
}
export function modelContext(options) {
 return options.slice(0,20).map(({id,jobs,pieces})=>({id,jobCount:jobs.length,pieces}));
}
export function chooseAdvice(options,raw){
 const visible=options.slice(0,20);
 if(!visible.length)return {source:'rules',candidate:null};
 try{
  if(typeof raw!=='string'||raw.length>250)throw Error('Bad reply');
  const x=JSON.parse(raw);
  if(!x||Array.isArray(x)||Object.keys(x).join()!=='candidateId')throw Error('Unexpected fields');
  const match=visible.find(v=>v.id===x.candidateId);
  if(!match)throw Error('Unknown option');
  return {source:'model',candidate:match};
 }catch{return {source:'rules',candidate:visible[0]}}
}
