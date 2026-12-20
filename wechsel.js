// Übernahme ausschließlich zwischen zwei Fenstern auf diesem Gerät.
// Der Code ist weder in der Offline-Fassung noch in der privaten Heimnetzseite enthalten.
window.nessieMove=(()=>{
  if(location.origin!=='https://nessie.nivoc.workers.dev')return null;
  const previous='https://nivoc.github.io',base=previous+'/nessie-quest/';
  const key=storageKey+'.wechsel.v1',asked=key+'.angebot';
  let offer=false,timer=null,popup=null;
  const link=location.hash.match(/^#wechsel-(auto|nord|farbspiel|original)(-stand)?(?:\/([a-z0-9\/-]{1,65}))?$/);
  if(link){
    try{
      if(link[1]!=='auto'&&!localStorage.getItem(storageKey+'.look'))localStorage.setItem(storageKey+'.look',link[1]);
      if(link[2]&&!localStorage.getItem(key))sessionStorage.setItem(asked,'1');
    }catch{offer=!!link[2];}
    try{history.replaceState(null,'',location.pathname+(link[3]?'#'+link[3]:''));}catch{}
  }
  try{offer=sessionStorage.getItem(asked)==='1'&&!localStorage.getItem(key);}catch{}
  function dismiss(){
    offer=false;$('#move-banner')?.remove();
    try{sessionStorage.removeItem(asked);localStorage.setItem(key,'1');}catch{}
  }
  function show(){
    if(!offer||page!=='home'||$('#move-banner'))return;
    $('.hero').insertAdjacentHTML('beforebegin','<aside id="move-banner" class="move-banner"><div><strong>Deine bisherigen Sterne</strong><p>Auf der alten Seite gibt es einen Spielstand in diesem Browser.</p></div><div class="row">'+btn('seeMove','Stand mitnehmen','btn','star')+btn('laterMove','Später','link')+'</div></aside>');
  }
  function prompt(){
    modal('Deine Sterne mitnehmen','<p>Du kannst den Stand der bisherigen GitHub-Seite in diesen Browser kopieren. Dazu gehören Sterne, Aufgaben und selbst geschriebene Texte.</p>'+
      '<p class="space">Dafür öffnet sich kurz ein zweites Fenster. Die Kopie bleibt auf diesem Gerät. Du entscheidest danach, ob du den Stand lädst.</p>'+
      '<div class="row space">'+btn('getMove','Stand holen','btn','bag')+btn('close','Abbrechen','btn ghost')+'</div>'+
      '<p class="move-result" role="status"></p><details class="space"><summary>Wenn sich kein Fenster öffnet</summary><p>Öffne die <a target="_blank" rel="noopener noreferrer" href="'+base+'#sicherung">bisherige Sicherung</a> im selben Browser. Drücke dort auf <b>Stand sichern</b>. Dann wähle hier <b>Hilfe &amp; Spielstand → Stand laden</b>.</p></details>');
  }
  function end(){
    window.clearTimeout(timer);timer=null;
    removeEventListener('message',receive);
    if(popup&&!popup.closed)popup.close();
    popup=null;
  }
  function error(message){
    end();
    const status=dialog.querySelector('.move-result');
    if(!status)return;
    status.textContent=message;
    dialog.querySelector('[data-do="getMove"]').disabled=false;
    dialog.querySelector('details').open=true;
  }
  function receive(e){
    if(!popup||e.source!==popup||e.origin!==previous||!dialog.open||!dialog.querySelector('.move-result'))return;
    if(e.data==='nessie-bereit-1'){
      popup.postMessage('nessie-abholen-1',previous);
      return;
    }
    if(e.data?.type!=='nessie-stand-1')return;
    const raw=e.data.raw;
    if(!raw||typeof raw!=='string'||raw.length>3000000){
      error('Kein passender Stand gefunden. Öffne das Spiel im Browser, in dem du vorher gespielt hast.');return;
    }
    end();
    // Ein einziger Prüfpfad für die Datei und die Übernahme. Erst „Laden“ ersetzt den Stand.
    const file=new Blob(['{"nessie":1,"state":',raw,'}'],{type:'application/json'});
    if(file.size>3000000){error('Die Sicherung ist zu groß. Dein Stand bleibt unverändert.');return;}
    loadState(file,true);
  }
  function get(){
    if(!dialog.open||!dialog.querySelector('.move-result')||popup)return;
    dialog.querySelector('[data-do="getMove"]').disabled=true;
    dialog.querySelector('.move-result').textContent='Suche deinen Stand in diesem Browser …';
    addEventListener('message',receive);
    try{popup=window.open(base+'#abholen','_blank','popup,width=485,height=480');}catch{}
    if(!popup){error('Das Fenster ist gesperrt. Du kannst deinen Stand auch als Datei mitnehmen.');return;}
    timer=setTimeout(()=>error('Keine Antwort von der alten Seite. Dein Stand bleibt unverändert.'),12500);
  }
  dialog.addEventListener('close',()=>{if(!dialog.open)end()});
  addEventListener('pagehide',end);
  function openLink(){
    if(location.hash!=='#umzug')return;
    try{history.replaceState(history.state,'',location.pathname);}catch{}
    prompt();
  }
  addEventListener('hashchange',openLink);
  return {show,dismiss,prompt,get,openLink};
})();
