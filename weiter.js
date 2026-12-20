// Die alte Adresse behält ihre gespeicherten Daten. Nur bekannte Spielziele weiterreichen.
(()=>{
  'use strict';
  const site='https://nessie.nivoc.workers.dev';
  const key='nessie.quest.7.v1';
  const visit=document.getElementById('visit'),backup=document.getElementById('backup');
  const hash=location.hash.slice(1).toLowerCase();
  const valid=/^(?:(?:original|farbspiel|nordisch)(?:\/|$))?(?:hoerspiel(?:-(?:bell|bobby|festival|dinner|crane))?|papier(?:-(?:[1-6]|code|spiele))?|schreibcoach)?$/;
  let raw='',old=null,look='auto';
  try{
    raw=localStorage.getItem(key)||'';
    const value=localStorage.getItem(key+'.look');
    if(['nord','original','farbspiel'].includes(value))look=value;
    if(raw)old=JSON.parse(raw);
  }catch{}
  const saved=old?.version===1;
  const progress=saved&&Boolean(old.stars||old.day||old.last||old.exam||old.jokes||old.sound===false||
    old.starred?.length||old.matched?.length||old.solved?.some(Boolean)||old.paper?.clues||old.paper?.open||old.paper?.extras||
    ['done','runs','stats','book','weak','bests','duels'].some(k=>Object.keys(old[k]||{}).length));
  if(!['sicherung','abholen'].includes(hash)){
    const dest=valid.test(hash)?hash:'';
    // Kein Name, keine Antwort, kein Spielstand und keine Suchparameter in der URL.
    const marker=progress||look!=='auto'?'wechsel-'+look+(progress?'-stand':''):'';
    const fragment=[marker,dest].filter(Boolean).join('/');
    visit.href=site+'/'+(fragment?'#'+fragment:'');
    location.replace(visit.href);
    return;
  }
  const status=document.getElementById('status');
  document.getElementById('heading').textContent='Dein bisheriger Spielstand';
  visit.className='';
  status.textContent=saved?'Auf diesem Gerät hast du '+old.stars+' Sterne gesammelt. Die Sicherung enthält auch eigene Texte. Bewahre sie bei dir auf.':'Hier ist kein Stand gespeichert. Versuche es in dem Browser, in dem du gespielt hast.';
  backup.hidden=!saved;
  backup.onclick=()=>{
    const blob=new Blob([JSON.stringify({nessie:1,state:old})],{type:'application/json'});
    const link=document.createElement('a');link.download='Nessie-Spielstand-GitHub.json';link.href=URL.createObjectURL(blob);
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
  };
  if(hash!=='abholen'||!window.opener)return;
  // Nur das vom Spiel nach dem Klick geöffnete Fenster antwortet an dessen feste Herkunft.
  const owner=window.opener;
  function receive(e){
    if(e.origin!==site||e.source!==owner||e.data!=='nessie-abholen-1')return;
    removeEventListener('message',receive);
    owner.postMessage({type:'nessie-stand-1',raw:saved&&raw.length<=3000000?raw:''},site);
    setTimeout(()=>window.close(),350);
  }
  addEventListener('message',receive);
  owner.postMessage('nessie-bereit-1',site);
})();
