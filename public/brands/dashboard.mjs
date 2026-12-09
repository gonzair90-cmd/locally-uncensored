import {exportWorkspace,summarize,planImport,applyImport} from './workspace.mjs';
const $=id=>document.getElementById(id);
const modules={brands:['Brand profiles','index.html'],campaigns:['Campaign drafts','campaigns.html'],assets:['Asset library','production.html?view=asset'],orders:['Production orders','production.html?view=order'],seo:['SEO plans','seo.html']};
function refresh(){
  const {totals,counts}=summarize(exportWorkspace(localStorage).records);
  $('summary').replaceChildren();
  for(const [group,[label,href]] of Object.entries(modules)){
    const card=document.createElement('div'),link=document.createElement('a');
    link.href=href;link.textContent=label+' ('+totals[group]+')';card.append(link);
    if(counts[group]){const detail=document.createElement('small');detail.textContent=Object.entries(counts[group]).map(([s,n])=>s+' '+n).join(' · ');card.append(detail);}
    $('summary').append(card);
  }
}
let pending=null,revision=0;
function clear(){pending=null;revision++;$('apply').hidden=$('cancel').hidden=true;$('file').value='';}
$('export').onclick=()=>{
  try{
    const blob=new Blob([JSON.stringify(exportWorkspace(localStorage),null,2)],{type:'application/json'});
    const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='brand-workspace.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000);
  }catch(e){$('status').textContent=e.message;}
};
$('file').onchange=async()=>{
  const file=$('file').files[0];clear();const current=revision;
  if(!file)return;
  try{
    const data=JSON.parse(await file.text());
    if(current!==revision)return;
    pending=planImport(localStorage,data);
    const added=pending.filter(c=>c.before===null).length;
    $('status').textContent=added+' new records, '+(pending.length-added)+' existing records to overwrite. Other records are kept.';
    $('apply').hidden=!pending.length;$('cancel').hidden=false;
  }catch(e){if(current===revision)$('status').textContent='Import rejected. '+e.message;}
};
$('cancel').onclick=()=>{clear();$('status').textContent='Import canceled.';};
$('apply').onclick=()=>{
  if(!pending)return;
  try{applyImport(localStorage,pending);refresh();$('status').textContent='Import complete.';}
  catch(e){$('status').textContent=e.message;}
  clear();
};
function update(){try{refresh();}catch(e){$('status').textContent=e.message;}}
window.addEventListener('storage',update);window.addEventListener('pageshow',update);update();
