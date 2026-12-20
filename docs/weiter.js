// Die Seite bleibt bis zum Klick geöffnet. Lesen und Sichern ändern den alten Stand nicht.
(()=>{
  'use strict';
  const site='https://nessie.nivoc.workers.dev';
  const key='nessie.quest.7.v1';
  const el=id=>document.getElementById(id);
  const valid=/^(?:(?:original|farbspiel|nordisch)\/)?(?:hoerspiel(?:-(?:bell|bobby|festival|dinner|crane))?|papier(?:-(?:[1-6]|code|spiele))?|schreibcoach)$|^(?:original|farbspiel|nordisch|umzug)$/;
  let raw='',old=null,look='',unavailable=false;
  try{
    raw=localStorage.getItem(key)||'';
    const value=localStorage.getItem(key+'.look');
    if(['nord','original','farbspiel'].includes(value))look=value;
    if(raw)old=JSON.parse(raw);
  }catch{unavailable=true;}
  const saved=old?.version===1&&Number.isSafeInteger(old.stars)&&old.stars>=0;
  // Ein Lesezeichen behält sein Ziel. Die Datei wird im Spiel ausdrücklich ausgewählt.
  function setDestination(){
    const hash=location.hash.slice(1).toLowerCase();
    const fragment=[look?'wechsel-'+look:'',valid.test(hash)?hash:''].filter(Boolean).join('/');
    el('visit').href=site+'/'+(fragment?'#'+fragment:'');
  }
  setDestination();
  addEventListener('hashchange',setDestination);
  const status=el('status'),backup=el('backup'),receipt=el('receipt');
  if(el('note'))el('note').hidden=false; // Frühere zwischengespeicherte HTML-Fassung
  if(saved){
    const stars=old.stars===1?'1 Stern':old.stars+' Sterne';
    status.textContent='Du hast hier '+stars+' gesammelt. Die Datei enthält auch deine Texte. Dein alter Stand bleibt hier erhalten.';
    backup.hidden=false;
    backup.disabled=false;
    backup.onclick=()=>{
      const blob=new Blob([JSON.stringify({nessie:1,state:old})],{type:'application/json'});
      const link=document.createElement('a');
      link.download='Nessie-Spielstand-GitHub.json';
      link.href=URL.createObjectURL(blob);
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      backup.dataset.started='true';
      if(receipt){
        receipt.textContent='Für Schritt 2 brauchst du die Datei „'+link.download+'“ aus deinen Downloads.';
        receipt.hidden=false;
      }
    };
  }else{
    status.textContent=(unavailable||raw?'Der Browser konnte den alten Stand nicht lesen.':'In diesem Browser ist kein alter Stand gespeichert.')+' Öffne diese Seite auf dem Gerät und im Browser, in dem du gespielt hast.';
  }
  if(location.hash!=='#abholen'||!window.opener)return;
  // Der bestehende manuelle Abruf aus der Hilfe funktioniert weiterhin auf ausdrückliche Anfrage.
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
