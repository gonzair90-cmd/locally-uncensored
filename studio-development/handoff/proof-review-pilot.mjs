// Loopback-only, fictional-account pilot. Not an internet-facing identity service.
import {createServer} from 'node:https';
import {createHash,randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {proofReviewHandler} from './review-http.mjs';

const derive=promisify(scrypt);
const sha=b=>createHash('sha256').update(b).digest('hex');
const token=()=>randomBytes(32).toString('base64url');
const cookieName='__Host-ao_pilot';
const headers={'cache-control':'private, no-store','content-type':'application/json; charset=utf-8','x-content-type-options':'nosniff'};
const answer=(res,status,x,extras={})=>res.writeHead(status,{...headers,...extras}).end(JSON.stringify(x));
const absent=res=>answer(res,404,{error:'Review is unavailable.'});
const validActor=v=>typeof v==='string'&&/^fixture-[a-z0-9-]{1,30}$/.test(v);
const actionPath=/^\/review\/([A-Za-z0-9][A-Za-z0-9_-]{1,79})\/(redeem|decision)$/;

async function json(req){
 if(req.headers['content-type']!=='application/json')throw Error('JSON required');
 let size=0;const chunks=[];
 // Keep the connection writable long enough to return the same generic rejection.
 for await(const chunk of req.iterator({destroyOnReturn:false})){
  size+=chunk.length;if(size>2048){req.resume();throw Error('Body limit')}
  chunks.push(chunk);
 }
 const body=JSON.parse(Buffer.concat(chunks).toString('utf8'));
 if(!body||typeof body!=='object'||Array.isArray(body))throw Error('Object required');
 return body;
}

export async function startProofReviewPilot({tls,policy,fixtures,assetDir,clock=Date.now}){
 if(!Array.isArray(fixtures)||fixtures.length!==2||new Set(fixtures.map(f=>f.actor)).size!==2)throw Error('Exactly two fictional reviewers required');
 const users=new Map();
 const dummySalt=randomBytes(16);
 for(const {actor,password} of fixtures){
  if(!validActor(actor)||typeof password!=='string'||password.length<24||password.length>128)throw Error('Use fictional accounts and throwaway secrets');
  const salt=randomBytes(16);users.set(actor,{salt,key:await derive(password,salt,32)});
 }
 await mkdir(assetDir,{mode:0o700});
 const sessions=new Map();
 const actorFor=req=>{
  const value=(req.headers.cookie??'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='))?.slice(cookieName.length+1);
  if(!value||!/^[A-Za-z0-9_-]{43}$/.test(value))return null;
  const key=sha(value),session=sessions.get(key);
  if(!session)return null;
  if(session.expires<=clock()){sessions.delete(key);return null}
  return session.actor;
 };
 const transport=proofReviewHandler({policy,authenticatedActor:actorFor,
  loadApprovedPng:({digest})=>/^[a-f0-9]{64}$/.test(digest)?readFile(join(assetDir,digest+'.png')):null});
 let origin;let budget=20;
 const server=createServer(tls,async(req,res)=>{
  if(!origin||req.headers.host!==new URL(origin).host)return absent(res);
  try{
   if(req.method==='GET')return transport(req,res);
   if(req.method!=='POST'||req.headers.origin!==origin)return absent(res);
   if(req.url==='/signin'){
    if(--budget<0)return absent(res);
    const {actor,password}=await json(req);
    if(typeof password!=='string'||password.length>128)return absent(res);
    const user=users.get(actor);
    const derived=await derive(password,user?.salt??dummySalt,32);
    if(!user||!timingSafeEqual(derived,user.key))return absent(res);
    const id=token();
    sessions.set(sha(id),{actor,expires:clock()+15*60*1000});
    return answer(res,200,{signedIn:true},{'set-cookie':cookieName+'='+id+'; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=900'});
   }
   const actor=actorFor(req);
   const match=actionPath.exec(req.url??'');
   if(!actor||!match||match[0]!==req.url)return absent(res);
   const [,job,action]=match;
   const data=await json(req);
   if(action==='redeem')return answer(res,200,{session:policy.redeem({job,actor,invitation:data.invitation})});
   const session=/^Bearer ([A-Za-z0-9_-]{43})$/.exec(req.headers.authorization??'')?.[1];
   return answer(res,200,policy.decide({job,actor,session,revision:data.revision,digest:data.digest,choice:data.choice,note:data.note}));
  }catch{return absent(res)}
 });
 server.requestTimeout=10000;
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
 origin='https://127.0.0.1:'+server.address().port;
 return {origin,close:()=>new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve())),
  // For fixture setup only. Production must decode/re-encode approved previews.
  async seedPreview(bytes){
   if(!Buffer.isBuffer(bytes)||bytes.length>4*1024*1024)throw Error('Invalid fixture bytes');
   const digest=sha(bytes);
   try{await writeFile(join(assetDir,digest+'.png'),bytes,{mode:0o600,flag:'wx'})}
   catch(e){if(e.code!=='EEXIST')throw e}
   return digest;
  }};
}
