import {statuses} from './production.mjs';

export const prefixes = Object.freeze({
  brands:'nine-authority.brand.v1.', campaigns:'nine-authority.campaign.v1.',
  assets:'nine-authority.production.v1.asset.', orders:'nine-authority.production.v1.order.',
  seo:'nine-authority.seo.v1.'
});
const id = v => typeof v === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(v);
const text = max => v => typeof v === 'string' && v.length <= max;
const required = max => v => text(max)(v) && v.trim().length > 0;
const date = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(v+'T12:00:00Z').toJSON()?.startsWith(v+'T');
const production = {id,brand:id,title:required(150),date,notes:text(5000),reference:text(350)};
const schemas = {
  brands:{id,name:required(100),palette:v=>Array.isArray(v)&&v.every(c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c)),tone:text(800),logo:text(300)},
  campaigns:{id,brand:id,title:required(160),date,body:text(10000)},
  assets:{...production,status:v=>statuses.asset.includes(v)},
  orders:{...production,status:v=>statuses.order.includes(v),quantity:v=>Number.isSafeInteger(v)&&v>0},
  seo:{id,brand:id,title:required(100),description:required(320),keyword:required(120),slug:v=>text(160)(v)&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)}
};
function exact(obj, keys) {
  return obj && typeof obj==='object' && !Array.isArray(obj) && Object.keys(obj).length===keys.length && keys.every(k=>Object.hasOwn(obj,k));
}
export function validateRecord(group, record) {
  const schema=schemas[group];
  if(!exact(record,Object.keys(schema))) throw Error('Unexpected fields in '+group+' record.');
  for(const [field,check] of Object.entries(schema)) {
    if(!check(record[field])) throw Error('Invalid '+group+' '+field+'.');
  }
  return record;
}
export function validateBackup(data) {
  if(!exact(data,['format','version','records']) || data.format!=='nine-authority-workspace' || data.version!==1 || !exact(data.records,Object.keys(prefixes))) throw Error('Unsupported workspace backup format.');
  for(const [group,rows] of Object.entries(data.records)) {
    if(!Array.isArray(rows)) throw Error('Expected a list for '+group+'.');
    const seen=new Set();
    for(const record of rows) {
      validateRecord(group,record);
      if(seen.has(record.id)) throw Error('Duplicate record ID in '+group+'.');
      seen.add(record.id);
    }
  }
  return data;
}
export function exportWorkspace(storage) {
  const records={};
  for(const [group,prefix] of Object.entries(prefixes)) {
    records[group]=[];
    for(const key of Object.keys(storage).filter(k=>k.startsWith(prefix)).sort()) {
      const row=JSON.parse(storage.getItem(key));
      if(prefix+row.id!==key) throw Error('Mismatched ID in '+group+'.');
      records[group].push(row);
    }
  }
  return validateBackup({format:'nine-authority-workspace',version:1,records});
}
export function planImport(storage,data) {
  validateBackup(data);
  const changes=[];
  for(const [group,rows] of Object.entries(data.records)) for(const row of rows) {
    const key=prefixes[group]+row.id;
    const before=storage.getItem(key), after=JSON.stringify(row);
    if(before!==after) changes.push({key,before,after});
  }
  return changes;
}
export function applyImport(storage,changes) {
  if(changes.some(c=>storage.getItem(c.key)!==c.before)) throw Error('Records changed since preview. Preview the file again.');
  const written=[];
  try {
    for(const c of changes){storage.setItem(c.key,c.after);written.push(c);}
  } catch(error) {
    for(const c of written.reverse()) {
      if(c.before===null) storage.removeItem(c.key); else storage.setItem(c.key,c.before);
    }
    throw error;
  }
}
export function summarize(records) {
  const totals=Object.fromEntries(Object.entries(records).map(([g,rows])=>[g,rows.length]));
  const counts={};
  for(const [group,states] of [['assets',statuses.asset],['orders',statuses.order]]) {
    counts[group]=Object.fromEntries(states.map(s=>[s,records[group].filter(r=>r.status===s).length]));
  }
  return {totals,counts};
}
