import test from 'node:test';
import assert from 'node:assert/strict';
import {exportWorkspace,validateBackup,validateRecord,planImport,applyImport,summarize,prefixes} from '../../public/brands/workspace.mjs';
class Store {
  getItem(k){return this[k]??null;}
  setItem(k,v){this[k]=v;}
  removeItem(k){delete this[k];}
}
const brand={id:'b',name:'Example',palette:['#ffffff'],tone:'',logo:''};
const seo={id:'s',brand:'b',title:'Page',description:'Description',keyword:'sample',slug:'sample-page'};
function backup(){const db=new Store();db.setItem(prefixes.brands+'b',JSON.stringify(brand));db.setItem(prefixes.seo+'s',JSON.stringify(seo));db.setItem('unrelated-provider','EXCLUDED');return exportWorkspace(db);}
test('export includes only the five allowed collections and known fields',()=>{
  const data=backup();assert.ok(!JSON.stringify(data).includes('EXCLUDED'));
  for(const mutate of [d=>d.version++,d=>d.records.tokens=[],d=>d.records.brands[0].apiKey='unexpected',d=>d.records.brands.push(brand),d=>d.records.seo[0].slug='bad slug']){
    const bad=structuredClone(data);mutate(bad);assert.throws(()=>validateBackup(bad));
  }
  assert.throws(()=>validateRecord('seo',{...seo,title:' '}));assert.throws(()=>validateRecord('seo',{...seo,keyword:''}));
});
test('preview stays read-only, merges by id and preserves unrelated data',()=>{
  const db=new Store(),data=backup();db.other='keep';db.setItem(prefixes.brands+'b',JSON.stringify({...brand,name:'Old'}));
  const changes=planImport(db,data);assert.equal(changes.length,2);assert.match(db.getItem(prefixes.brands+'b'),/Old/);
  applyImport(db,changes);assert.deepEqual(exportWorkspace(db),data);assert.equal(db.other,'keep');assert.deepEqual(planImport(db,data),[]);
});
test('stale previews and quota failures preserve the previous workspace',()=>{
  const db=new Store(),changes=planImport(db,backup());db.setItem(changes[1].key,'changed');assert.throws(()=>applyImport(db,changes),/changed/);assert.equal(db.getItem(changes[0].key),null);
  db.removeItem(changes[1].key);db.setItem=function(k,v){if(k===changes[1].key)throw Error('quota');this[k]=v;};
  assert.throws(()=>applyImport(db,changes),/quota/);assert.equal(db.getItem(changes[0].key),null);
});
test('dashboard counts include empty statuses',()=>{
  const r=backup().records;r.assets=[{status:'Ready'},{status:'Ready'}];r.orders=[{status:'Planned'}];const {totals,counts}=summarize(r);assert.equal(totals.seo,1);assert.equal(totals.brands,1);assert.equal(counts.assets.Ready,2);assert.equal(counts.orders.Complete,0);
});
