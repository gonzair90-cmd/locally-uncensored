import {listProfiles} from './profiles.mjs';
const prefix = 'nine-authority.campaign.v1.';
const form = document.querySelector('form');
const {brand, date, title, body} = form.elements;
const status = document.querySelector('[role=status]');
const remove = document.querySelector('#delete');
let selected = '';
function load(record) {
  selected = record?.id || '';
  brand.value = record?.brand || '';
  date.value = record?.date || '';
  title.value = record?.title || '';
  body.value = record?.body || '';
  remove.hidden = !selected;
  status.textContent = '';
}
function render() {
  const profiles = listProfiles(localStorage);
  const oldBrand = brand.value;
  brand.replaceChildren(new Option('Select a brand', ''), ...profiles.map(p => new Option(p.name,p.id)));
  brand.value = oldBrand;
  const list = document.querySelector('#calendar');
  list.replaceChildren();
  const records = Object.keys(localStorage).filter(key => key.startsWith(prefix)).map(key => JSON.parse(localStorage.getItem(key)));
  records.sort((a,b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
  for (const record of records) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    const profileName = profiles.find(p => p.id === record.brand)?.name || 'Removed brand';
    button.textContent = [record.date, profileName, record.title].join(' · ');
    button.onclick = () => load(record);
    item.append(button);
    list.append(item);
  }
  if (!profiles.length) status.textContent = 'Create a brand profile to start a draft.';
}
form.onsubmit = event => {
  event.preventDefault();
  if (!title.value.trim()) { status.textContent = 'Enter a draft title.'; return; }
  try {
    const record = {id:selected || crypto.randomUUID(), brand:brand.value, date:date.value, title:title.value.trim(), body:body.value};
    localStorage.setItem(prefix + record.id, JSON.stringify(record));
    render(); load(record); status.textContent = 'Draft saved.';
  } catch { status.textContent = 'Could not save this draft.'; }
};
document.querySelector('#new').onclick = () => load(null);
remove.onclick = () => {
  if (!selected || !confirm('Delete this draft?')) return;
  try {localStorage.removeItem(prefix + selected); load(null); render(); status.textContent = 'Draft deleted.';}
  catch {status.textContent = 'Could not delete this draft.';}
};
window.addEventListener('storage', render);
render();
