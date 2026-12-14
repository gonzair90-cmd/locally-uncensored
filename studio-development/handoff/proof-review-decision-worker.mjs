import readOnly from './proof-review-staging-worker.mjs';

const route=/^\/review\/([A-Za-z0-9][A-Za-z0-9_-]{1,79})\/decision$/;
const safe={'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','cross-origin-resource-policy':'same-origin'};
const deny=()=>Response.json({error:'Decision unavailable. Reopen the current proof.'},{status:404,headers:safe});
const digestShape=/^[a-f0-9]{64}$/;
const hex=buf=>Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,'0')).join('');
const insert=`
 INSERT INTO proof_review_decision(job,revision,site_subject,digest,choice,note,created)
 SELECT proof.job, proof.revision, grant_row.site_subject, proof.digest, ?7, ?8, ?4
 FROM proof_review_grant grant_row
 JOIN proof_review_snapshot proof ON proof.job=grant_row.job AND proof.revision=grant_row.revision
 WHERE grant_row.session_hash=?1 AND grant_row.job=?2 AND grant_row.site_subject=?3
   AND grant_row.revoked=0 AND grant_row.expires>?4
   AND proof.revision=?5 AND proof.digest=?6
   AND NOT EXISTS (SELECT 1 FROM proof_review_snapshot newer WHERE newer.job=proof.job AND newer.revision>proof.revision)
 ON CONFLICT(job,revision,site_subject) DO NOTHING
 RETURNING revision
`;

async function body(req){
 if(req.headers.get('content-type')!=='application/json'||!req.body)throw Error('JSON required');
 const stream=req.body.getReader(),decode=new TextDecoder('utf-8',{fatal:true});
 let bytes=0,out='';
 try{
  for(;;){
   const {done,value}=await stream.read();
   if(done)break;
   bytes+=value.byteLength;
   if(bytes>2048){await stream.cancel();throw Error('Too big')}
   out+=decode.decode(value,{stream:true});
  }
  return JSON.parse(out+decode.decode());
 }finally{stream.releaseLock()}
}

export function createProofDecisionWorker({clock=Date.now}={}){
 return {async fetch(req,env){
  if(req.method==='GET')return readOnly.fetch(req,env);
  try{
   if(req.method!=='POST'||env?.PROOF_STAGING_ENABLED!=='fictional-only'||env?.PROOF_STAGING_DECISIONS!=='fictional-only'||!env.DB)return deny();
   const url=new URL(req.url);
   const origin=env.PROOF_STAGING_ORIGIN;
   if(typeof origin!=='string'||!origin.startsWith('https://')||url.origin!==origin||req.headers.get('origin')!==origin||url.search)return deny();
   const path=route.exec(url.pathname);
   const subject=req.headers.get('oai-authenticated-user-id');
   const token=/^Bearer ([A-Za-z0-9_-]{43})$/.exec(req.headers.get('authorization')??'')?.[1];
   if(!path||path[0]!==url.pathname||!subject||subject.length>256||!token)return deny();
   const data=await body(req);
   if(!data||!Number.isSafeInteger(data.revision)||data.revision<1||typeof data.digest!=='string'||!digestShape.test(data.digest)||
      !['approve','request_changes'].includes(data.choice)||typeof data.note!=='string'||data.note.length>500||
      (data.choice==='request_changes'&&!data.note.trim()))return deny();
   const hash=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)));
   const row=await env.DB.prepare(insert).bind(hash,path[1],subject,clock(),data.revision,data.digest,data.choice,data.note.trim()).first();
   return row?Response.json({recorded:true,revision:row.revision},{status:201,headers:safe}):deny();
  }catch{return deny()}
 }};
}
export default createProofDecisionWorker();
