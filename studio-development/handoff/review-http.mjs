import {createHash} from 'node:crypto';

const route=/^\/review\/([A-Za-z0-9][A-Za-z0-9_-]{1,79})(?:\/artwork\/(jerseys|hats|polos|shirts))?$/;
const pngMagic=Buffer.from('89504e470d0a1a0a','hex');
const safe={'cache-control':'private, no-store','x-content-type-options':'nosniff',
 'referrer-policy':'no-referrer','cross-origin-resource-policy':'same-origin'};

export function proofReviewHandler({policy,authenticatedActor,loadApprovedPng}){
 if(typeof policy?.view!=='function'||typeof authenticatedActor!=='function'||typeof loadApprovedPng!=='function')throw Error('Supply policy, sign-in verifier and private artwork store.');
 const missing=res=>res.writeHead(404,{...safe,'content-type':'text/plain; charset=utf-8'}).end('Review is unavailable.');
 return async(req,res)=>{
  try{
   const path=typeof req.url==='string'&&route.exec(req.url);
   if(req.method!=='GET'||!path||path[0]!==req.url)return missing(res);
   const [,job,line]=path;
   const actor=await authenticatedActor(req);
   const auth=/^Bearer ([A-Za-z0-9_-]{43})$/.exec(req.headers.authorization??'');
   if(!actor||!auth)return missing(res);
   const grant={job,actor,session:auth[1]};
   const state=policy.view(grant);
   if(!line){
    const lines=state.proof.lines.map(({artworkDigest,...rest})=>({...rest,preview:artworkDigest?'/review/'+job+'/artwork/'+rest.key:null}));
    return res.writeHead(200,{...safe,'content-type':'application/json; charset=utf-8'}).end(JSON.stringify({...state,proof:{...state.proof,lines}}));
   }
   const digest=state.proof.lines.find(g=>g.key===line)?.artworkDigest;
   if(!digest)return missing(res);
   const loaded=await loadApprovedPng({job,revision:state.revision,line,digest});
   if(!Buffer.isBuffer(loaded)||loaded.length<33||loaded.length>4*1024*1024)return missing(res);
   const png=Buffer.from(loaded);
   if(!png.subarray(0,8).equals(pngMagic)||createHash('sha256').update(png).digest('hex')!==digest)return missing(res);
   // Recheck after storage I/O so a revoked grant or new revision wins.
   if(policy.view(grant).digest!==state.digest)return missing(res);
   return res.writeHead(200,{...safe,'content-type':'image/png','content-length':png.length}).end(png);
  }catch{return missing(res)}
 };
}
