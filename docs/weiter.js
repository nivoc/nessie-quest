// Nur die lokal gespeicherte Nessie-Partie lesen. Kein Upload und keine fremden Ziele.
(()=>{
  'use strict';
  const site='https://nessie.nivoc.workers.dev';
  const key='nessie.quest.7.v1';
  const el=id=>document.getElementById(id);
  const hash=location.hash.slice(1).toLowerCase();
  const valid=/^(?:(?:original|farbspiel|nordisch)\/)?(?:hoerspiel(?:-(?:bell|bobby|festival|dinner|crane))?|papier(?:-(?:[1-6]|code|spiele))?|schreibcoach)$|^(?:original|farbspiel|nordisch|umzug)$/;
  let raw='',old=null,look='auto',unavailable=false;
  try{
    raw=localStorage.getItem(key)||'';
    const value=localStorage.getItem(key+'.look');
    if(['nord','original','farbspiel'].includes(value))look=value;
    if(raw)old=JSON.parse(raw);
  }catch{unavailable=true;}
  const saved=old?.version===1&&Number.isSafeInteger(old.stars)&&old.stars>=0;
  const progress=saved&&Boolean(old.stars||old.day||old.last||old.exam||old.jokes||old.sound===false||
    old.starred?.length||old.matched?.length||(Array.isArray(old.solved)&&old.solved.some(Boolean))||
    old.paper?.clues||old.paper?.open||old.paper?.extras||
    ['done','runs','stats','book','weak','bests','duels'].some(k=>Object.keys(old[k]||{}).length));
  function destination(section){
    const marker=progress||look!=='auto'?'wechsel-'+look+(progress?'-stand':''):'';
    const fragment=[marker,valid.test(section)?section:''].filter(Boolean).join('/');
    return site+'/'+(fragment?'#'+fragment:'');
  }
  if(!['sicherung','abholen'].includes(hash)){
    el('visit').href=destination(hash);
    location.replace(el('visit').href);
    return;
  }
  addEventListener('hashchange',()=>location.reload(),{once:true});
  el('heading').textContent='Dein bisheriger Spielstand';
  const status=el('status');
  if(saved){
    const stars=old.stars===1?'1 Stern':old.stars+' Sterne';
    status.textContent='Auf diesem Gerät hast du '+stars+' gesammelt. Du kannst deinen Stand auf die neue Seite kopieren. Die alte Kopie bleibt hier erhalten.';
    if(el('take')){
      el('take').hidden=false;
      el('take').href=destination('umzug');
      el('note').hidden=false;
    }
    el('visit').className='';
    el('backup').hidden=false;
    el('backup').onclick=()=>{
      const blob=new Blob([JSON.stringify({nessie:1,state:old})],{type:'application/json'});
      const link=document.createElement('a');link.download='Nessie-Spielstand-GitHub.json';link.href=URL.createObjectURL(blob);
      document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
    };
  }else{
    status.textContent=unavailable?'Der Browser konnte den Stand nicht lesen. Öffne diese Seite in dem Browserprofil, in dem du vorher gespielt hast.':'Hier ist kein Stand gespeichert. Versuche es auf demselben Gerät und in dem Browser, in dem du gespielt hast.';
  }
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
