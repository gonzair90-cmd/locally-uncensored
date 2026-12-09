import {listProfiles} from './profiles.mjs';
import {records,save,remove,statuses} from './production.mjs';
const kind = new URLSearchParams(location.search).get('view') === 'order' ? 'order' : 'asset';
const heading = kind === 'asset' ? 'Asset library' : 'Production orders';
document.title = heading + ' · Studio';
document.querySelector('h1').textContent = heading;
const form = document.querySelector('form');
const fields = form.elements;
const notice = document.querySelector('[role=status]');
const board = document.querySelector('#board');
const deleteButton = document.querySelector('#delete');
fields.quantity.required = kind === 'order';
document.querySelector('#count').hidden = kind !== 'order';
fields.status.replaceChildren(...statuses[kind].map(s => new Option(s,s)));
let current;
function edit(record) {
  current = record;
  form.reset();
  if(record) for(const field of ['brand','title','reference','status','date','quantity','notes']) fields[field].value = record[field] ?? '';
  deleteButton.hidden = !record;
  notice.textContent = '';
}
function render() {
  const brands = listProfiles(localStorage);
  const selected = fields.brand.value;
  fields.brand.replaceChildren(new Option('Select a brand',''),...brands.map(b=>new Option(b.name,b.id)));
  fields.brand.value = selected;
  board.replaceChildren();
  const saved = records(localStorage,kind);
  for(const status of statuses[kind]) {
    const group = saved.filter(r=>r.status===status);
    if(!group.length) continue;
    const label = document.createElement('h3');
    label.textContent = status;
    const list = document.createElement('ul');
    for(const r of group) {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.textContent = [r.date,brands.find(b=>b.id===r.brand)?.name || 'Removed brand',r.title].join(' · ');
      button.onclick = ()=>edit(r);
      item.append(button);list.append(item);
    }
    board.append(label,list);
  }
  if(!brands.length) notice.textContent = 'Create a brand profile to save a record.';
}
form.onsubmit = event => {
  event.preventDefault();
  try {
    const record = save(localStorage,kind,Object.fromEntries(new FormData(form)),listProfiles(localStorage),current?.id ?? crypto.randomUUID());
    render();edit(record);notice.textContent='Record saved.';
  } catch(error) {notice.textContent=error.message;}
};
document.querySelector('#new').onclick = ()=>edit(null);
deleteButton.onclick = ()=>{
  if(!current || !confirm('Delete this record?')) return;
  try {remove(localStorage,kind,current.id);edit(null);render();notice.textContent='Record deleted.';}
  catch {notice.textContent='Could not delete the record.';}
};
window.addEventListener('storage',render);
render();
