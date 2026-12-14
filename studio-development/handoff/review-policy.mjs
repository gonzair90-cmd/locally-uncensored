import {DatabaseSync} from 'node:sqlite';
import {createHash,randomBytes} from 'node:crypto';

const id=/^[a-zA-Z0-9][a-zA-Z0-9_-]{1,79}$/;
const tokenShape=/^[A-Za-z0-9_-]{43}$/;
const hash=value=>createHash('sha256').update(value).digest('hex');
const token=()=>randomBytes(32).toString('base64url');
const unavailable=()=>Error('Review is unavailable.');
const text=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const validId=value=>typeof value==='string'&&id.test(value);
const roles=new Set(['jerseys','hats','polos','shirts']);

// A renderer must display these strings as text. Never put owner data in a display field.
// Binary artwork is deliberately not served by this local policy experiment.
export function reviewerSnapshot(raw){
 const title=text(raw?.title,80);
 if(!title||!Array.isArray(raw?.lines)||raw.lines.length<1||raw.lines.length>4)throw Error('Supply a proof title and garment lines.');
 const seen=new Set();
 const lines=raw.lines.map(line=>{
  if(!roles.has(line?.key)||seen.has(line.key)||!Number.isInteger(line.qty)||line.qty<1||line.qty>9999)throw Error('Use a valid and unique garment line.');
  seen.add(line.key);
  return {key:line.key,qty:line.qty,color:text(line.color,32),trim:text(line.trim,40),finish:text(line.finish,40),closure:text(line.closure,30)};
 });
 return {title,lines};
}

export function openReviewPolicy(filename,{authorizeOwner,clock=Date.now}={}){
 if(typeof authorizeOwner!=='function')throw Error('Trusted owner authorization is required.');
 const db=new DatabaseSync(filename);
 db.exec(`PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS snapshots(job TEXT NOT NULL,revision INTEGER NOT NULL,doc TEXT NOT NULL,digest TEXT NOT NULL,PRIMARY KEY(job,revision));
 CREATE TABLE IF NOT EXISTS invites(id TEXT PRIMARY KEY,job TEXT NOT NULL,revision INTEGER NOT NULL,reviewer TEXT NOT NULL,invite_hash TEXT UNIQUE NOT NULL,session_hash TEXT UNIQUE,expires INTEGER NOT NULL,revoked INTEGER NOT NULL DEFAULT 0,
 FOREIGN KEY(job,revision) REFERENCES snapshots(job,revision));
 CREATE TABLE IF NOT EXISTS decisions(job TEXT NOT NULL,revision INTEGER NOT NULL,reviewer TEXT NOT NULL,choice TEXT NOT NULL,note TEXT NOT NULL,digest TEXT NOT NULL,created INTEGER NOT NULL,PRIMARY KEY(job,revision,reviewer));
 CREATE TABLE IF NOT EXISTS audit(seq INTEGER PRIMARY KEY AUTOINCREMENT,job TEXT NOT NULL,revision INTEGER NOT NULL,actor TEXT NOT NULL,event TEXT NOT NULL,created INTEGER NOT NULL);`);
 const current=job=>db.prepare('SELECT * FROM snapshots WHERE job=? ORDER BY revision DESC LIMIT 1').get(job);
 const audit=(job,revision,actor,event)=>db.prepare('INSERT INTO audit(job,revision,actor,event,created) VALUES (?,?,?,?,?)').run(job,revision,actor,event,clock());
 const verifyOwner=(job,actor)=>{if(!validId(job)||!validId(actor)||authorizeOwner(actor,job)!==true)throw unavailable()};
 const tx=fn=>{db.exec('BEGIN IMMEDIATE');try{const value=fn();db.exec('COMMIT');return value}catch(error){db.exec('ROLLBACK');throw error}};
 const live=(row,job,actor)=>{
  const snap=current(job);
  if(!row||row.job!==job||row.reviewer!==actor||row.revoked||row.expires<=clock()||snap?.revision!==row.revision)throw unavailable();
  return snap;
 };
 const grantBy=(field,secret)=>{
  if(typeof secret!=='string'||!tokenShape.test(secret))throw unavailable();
  const query=field==='session'?'SELECT * FROM invites WHERE session_hash=?':'SELECT * FROM invites WHERE invite_hash=?';
  return db.prepare(query).get(hash(secret));
 };
 const available=(session,job,actor)=>{
  if(!validId(job)||!validId(actor))throw unavailable();
  return live(grantBy('session',session),job,actor);
 };
 return {
  publish({job,actor,expected=0,proof}){
   verifyOwner(job,actor);const doc=JSON.stringify(reviewerSnapshot(proof)),digest=hash(doc);
   return tx(()=>{
    const old=current(job);
    if((old?.revision??0)!==expected)throw Error('Reload the current proof before replacing it.');
    const revision=expected+1;
    db.prepare('INSERT INTO snapshots VALUES (?,?,?,?)').run(job,revision,doc,digest);
    audit(job,revision,actor,'proof_prepared');return {revision,digest};
   });
  },
  invite({job,actor,reviewer,ttl=86400000}){
   verifyOwner(job,actor);
   if(!validId(reviewer)||!Number.isInteger(ttl)||ttl<60000||ttl>7*86400000)throw Error('Use a valid reviewer and an expiry from one minute to seven days.');
   return tx(()=>{
    const snap=current(job);if(!snap)throw unavailable();
    const invitation=token(),grantId=token(),expires=clock()+ttl;
    db.prepare('INSERT INTO invites(id,job,revision,reviewer,invite_hash,expires) VALUES (?,?,?,?,?,?)').run(grantId,job,snap.revision,reviewer,hash(invitation),expires);
    audit(job,snap.revision,actor,'invite_created');return {grantId,invitation,expires};
   });
  },
  redeem({job,actor,invitation}){
   return tx(()=>{
    const row=grantBy('invite',invitation);live(row,job,actor);
    if(row.session_hash)throw unavailable();
    const session=token();
    db.prepare('UPDATE invites SET session_hash=? WHERE id=?').run(hash(session),row.id);
    audit(job,row.revision,actor,'invite_redeemed');return session;
   });
  },
  view({job,actor,session}){
   return tx(()=>{
    const snap=available(session,job,actor);
    const decision=db.prepare('SELECT choice,note,created FROM decisions WHERE job=? AND revision=? AND reviewer=?').get(job,snap.revision,actor);
    return {revision:snap.revision,digest:snap.digest,proof:JSON.parse(snap.doc),decision:decision?{...decision}:null};
   });
  },
  decide({job,actor,session,revision,digest,choice,note=''}){
   return tx(()=>{
    const snap=available(session,job,actor);
    if(snap.revision!==revision||snap.digest!==digest)throw Error('Reload the proof before recording a decision.');
    if(!['approve','request_changes'].includes(choice)||typeof note!=='string'||note.length>500||(choice==='request_changes'&&!note.trim()))throw Error('Choose a decision and add a note if requesting changes.');
    const prior=db.prepare('SELECT 1 FROM decisions WHERE job=? AND revision=? AND reviewer=?').get(job,revision,actor);
    if(prior)throw Error('A decision is already recorded for this revision.');
    db.prepare('INSERT INTO decisions VALUES (?,?,?,?,?,?,?)').run(job,revision,actor,choice,note.trim(),digest,clock());
    audit(job,revision,actor,choice);return {recorded:true,revision};
   });
  },
  revoke({job,actor,grantId}){
   verifyOwner(job,actor);
   return tx(()=>{
    const row=db.prepare('SELECT * FROM invites WHERE id=? AND job=?').get(grantId,job);
    if(!row||row.revoked)return false;
    db.prepare('UPDATE invites SET revoked=1 WHERE id=?').run(grantId);
    audit(job,row.revision,actor,'invite_revoked');return true;
   });
  },
  history({job,actor}){
   verifyOwner(job,actor);
   return {
    events:db.prepare('SELECT revision,actor,event,created FROM audit WHERE job=? ORDER BY seq').all(job),
    decisions:db.prepare('SELECT revision,reviewer,choice,note,digest,created FROM decisions WHERE job=? ORDER BY revision,reviewer').all(job)
   };
  },
  close(){db.close()}
 };
}
