// Staging candidate. Deploy only behind managed Sites authentication, never directly.
const route=/^\/review\/([A-Za-z0-9][A-Za-z0-9_-]{1,79})(?:\/artwork\/(jerseys|hats|polos|shirts))?$/;
const digestShape=/^[a-f0-9]{64}$/;
const types=new Set(['jerseys','hats','polos','shirts']);
const safe={'cache-control':'private, no-store','x-content-type-options':'nosniff',
 'referrer-policy':'no-referrer','cross-origin-resource-policy':'same-origin'};
const missing=()=>new Response('Review is unavailable.',{status:404,headers:safe});
const pngMagic=[137,80,78,71,13,10,26,10];
const previewLimit=4*1024*1024;
const text=(value,max)=>typeof value==='string'?value.slice(0,max):'';
const hex=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
const sessionKey=async value=>hex(new TextEncoder().encode(value));
const query=`
 SELECT proof.revision, proof.doc, proof.digest
 FROM proof_review_grant AS grant_row
 JOIN proof_review_snapshot AS proof ON proof.job=grant_row.job AND proof.revision=grant_row.revision
 WHERE grant_row.session_hash=?1 AND grant_row.job=?2 AND grant_row.site_subject=?3
   AND grant_row.revoked=0 AND grant_row.expires>?4
   AND NOT EXISTS (SELECT 1 FROM proof_review_snapshot newer WHERE newer.job=proof.job AND newer.revision>proof.revision)
`;
const project=(doc,job)=>{
 const parsed=JSON.parse(doc);
 if(!Array.isArray(parsed.lines)||parsed.lines.length<1||parsed.lines.length>4)throw Error('Invalid proof');
 const used=new Set();
 return {title:text(parsed.title,80),lines:parsed.lines.map(row=>{
  if(!types.has(row.key)||used.has(row.key)||!Number.isInteger(row.qty)||row.qty<1||row.qty>9999)throw Error('Invalid garment');
  used.add(row.key);
  return {key:row.key,qty:row.qty,color:text(row.color,32),trim:text(row.trim,40),
   finish:text(row.finish,40),closure:text(row.closure,30),
   preview:typeof row.artworkDigest==='string'&&digestShape.test(row.artworkDigest)?('/review/'+job+'/artwork/'+row.key):null};
 })};
};
export function createProofReviewWorker({clock=Date.now}={}){
 return {async fetch(req,env){
  try {
   if(env?.PROOF_STAGING_ENABLED!=='fictional-only'||!env.DB||!env.BUCKET||req.method!=='GET')return missing();
   const url=new URL(req.url);
   const match=route.exec(url.pathname);
   if(!match||url.search||match[0]!==url.pathname)return missing();
   const [,job,line]=match;
   // Trusted Sites gateway identity, not email, not form data, and not a service bypass token.
   const subject=req.headers.get('oai-authenticated-user-id');
   const session=/^Bearer ([A-Za-z0-9_-]{43})$/.exec(req.headers.get('authorization')??'')?.[1];
   if(!subject||subject.length>256||!session)return missing();
   const hash=await sessionKey(session);
   const get=()=>env.DB.prepare(query).bind(hash,job,subject,clock()).first();
   const snapshot=await get();
   if(!snapshot||!digestShape.test(snapshot.digest)||await hex(new TextEncoder().encode(snapshot.doc))!==snapshot.digest)return missing();
   const proof=project(snapshot.doc,job);
   if(!line)return Response.json({revision:snapshot.revision,digest:snapshot.digest,proof},{headers:safe});
   if(!proof.lines.some(x=>x.key===line&&x.preview))return missing();
   const digest=JSON.parse(snapshot.doc).lines.find(x=>x.key===line).artworkDigest;
   const object=await env.BUCKET.get('review/'+job+'/'+snapshot.revision+'/'+line+'/'+digest+'.png');
   if(!object||!Number.isInteger(object.size)||object.size<33||object.size>previewLimit)return missing();
   const bytes=await object.arrayBuffer();
   const png=new Uint8Array(bytes);
   if(png.length!==object.size||!pngMagic.every((x,i)=>png[i]===x)||await hex(bytes)!==digest)return missing();
   if((await get())?.digest!==snapshot.digest)return missing();
   return new Response(bytes,{headers:{...safe,'content-type':'image/png','content-length':String(png.length)}});
  }catch{return missing()}
 }};
}
export default createProofReviewWorker();
