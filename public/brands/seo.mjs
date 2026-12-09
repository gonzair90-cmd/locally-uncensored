import {listProfiles} from './profiles.mjs';
import {prefixes,validateRecord} from './workspace.mjs';
const form=document.querySelector('form'),fields=form.elements,status=document.querySelector('[role=status]'),remove=document.querySelector('#delete');
let selected=null;
function edit(row){
  form.reset();selected=row?.id??null;remove.hidden=!selected;
  for(const field of ['brand','title','description','keyword','slug'])fields[field].value=row?.[field]??'';
  status.textContent='';
}
function refresh(){
  const brands=listProfiles(localStorage),previous=fields.brand.value;
  fields.brand.replaceChildren(new Option('Select a brand',''),...brands.map(b=>new Option(b.name,b.id)));fields.brand.value=previous;
  const list=document.querySelector('#plans');list.replaceChildren();
  for(const key of Object.keys(localStorage).filter(k=>k.startsWith(prefixes.seo))){
    const row=JSON.parse(localStorage.getItem(key)),item=document.createElement('li'),button=document.createElement('button');
    button.textContent=(brands.find(b=>b.id===row.brand)?.name??'Removed brand')+' · '+row.title;
    button.onclick=()=>edit(row);item.append(button);list.append(item);
  }
  if(!brands.length)status.textContent='Create a brand profile to save an SEO plan.';
}
form.onsubmit=event=>{
  event.preventDefault();
  try{
    const record={id:selected??crypto.randomUUID()};
    for(const [field,value] of new FormData(form))record[field]=value.trim();
    validateRecord('seo',record);
    if(!listProfiles(localStorage).some(b=>b.id===record.brand))throw Error('Select an existing brand.');
    localStorage.setItem(prefixes.seo+record.id,JSON.stringify(record));refresh();edit(record);status.textContent='Plan saved.';
  }catch(e){status.textContent=e.message;}
};
document.querySelector('#new').onclick=()=>edit(null);
remove.onclick=()=>{if(selected&&confirm('Delete this SEO plan?')){localStorage.removeItem(prefixes.seo+selected);edit(null);refresh();status.textContent='Plan deleted.';}};
window.addEventListener('storage',refresh);refresh();
