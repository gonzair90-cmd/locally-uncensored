import test from 'node:test';
import assert from 'node:assert/strict';
import {saveProfile,listProfiles,deleteProfile} from '../../public/brands/profiles.mjs';
function storage() {
  const map = new Map();
  return {get length(){return map.size},key:i=>[...map.keys()][i],getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
}
const fields = {name:' Example ',palette:'#224466, #FFFFFF',tone:'Calm',logo:'mark.svg'};
test('save, update and remove profiles independently',()=>{
  const store=storage();
  saveProfile(store,'first',fields);
  saveProfile(store,'second',{...fields,name:'Second'});
  assert.deepEqual(listProfiles(store)[0],{id:'first',name:'Example',palette:['#224466','#FFFFFF'],tone:'Calm',logo:'mark.svg'});
  saveProfile(store,'first',{...fields,name:'Revised'});
  assert.deepEqual(listProfiles(store).map(p=>p.name),['Revised','Second']);
  deleteProfile(store,'first');
  assert.deepEqual(listProfiles(store).map(p=>p.id),['second']);
});
test('invalid names and colors leave storage untouched',()=>{
  const store=storage();
  assert.throws(()=>saveProfile(store,'x',{...fields,name:' '}),/name/);
  assert.throws(()=>saveProfile(store,'x',{...fields,palette:'red'}),/hex/);
  assert.equal(store.length,0);
});
