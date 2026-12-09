import test from 'node:test';
import assert from 'node:assert/strict';
import {records,save,remove} from '../../public/brands/production.mjs';
function storage(){return Object.assign(Object.create({setItem(k,v){this[k]=v},getItem(k){return this[k]},removeItem(k){delete this[k]}}),{});}
const brands=[{id:'brand'}];
const fields={brand:'brand',title:'Example',status:'Planned',date:'2026-12-15',quantity:'2',notes:'',reference:'example.svg'};
test('order and asset records persist separately through edit and removal',()=>{
  const s=storage(); save(s,'order',fields,brands,'1');save(s,'asset',{...fields,status:'Ready'},brands,'1');
  save(s,'order',{...fields,status:'Complete'},brands,'1');
  assert.equal(records(s,'order')[0].quantity,2);assert.equal(records(s,'order')[0].status,'Complete');
  remove(s,'order','1');assert.equal(records(s,'order').length,0);assert.equal(records(s,'asset')[0].reference,'example.svg');
});
test('invalid date, quantity, brand, status and blank name cannot overwrite a record',()=>{
  const s=storage();save(s,'order',fields,brands,'1');
  for(const patch of [{date:'2026-02-30'},{quantity:'0'},{quantity:'1.5'},{brand:'missing'},{status:'Ready'},{title:' '}]){
    assert.throws(()=>save(s,'order',{...fields,...patch},brands,'1'));
  }assert.equal(records(s,'order')[0].title,'Example');
});
