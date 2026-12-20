// Gemeinsame Navigation, Tastatursteuerung und lokale Sicherung
const homePages=['home','train','learn','treasure'];
function go(to,push=true){
  if(dialog.open)dialog.close();
  if(push&&page!==to){
    try{history.pushState({page:to,active},'');}catch{}
  }
  page=to;render(true);
}
function render(top=true){
  if(!isPaperState(st.paper))st.paper=blankState().paper;
  stopAudio();
  if(page==='play'&&run()?.reviewing)page='mark';
  if((['play','mark'].includes(page)&&!run())||(page==='finish'&&!st.last)||(page==='race'&&!race)||(page==='duo'&&!duo))page='home';
  const screens={home,train:trainPage,learn:learnPage,treasure:treasurePage,play:playBody,mark:examMark,finish:finishPage,duo:duoPage,race:racePage};
  const normal=homePages.includes(page);
  root.innerHTML=(normal?nav():'')+(screens[page]||home)()+(normal?footer():'');
  if(page==='home')window.nessieMove?.show();
  if(!permanent&&normal)root.insertAdjacentHTML('afterbegin','<div class="warning">Dieser Browser speichert nur für diese Sitzung. Sichere deinen Stand über „Hilfe & Spielstand“.</div>');
  if(top)scrollTo({top:0,left:0,behavior:'instant'});
  if(page==='play'&&$('#task'))showTask(true);
}
try{history.replaceState({page:'home'},'');}catch{}
addEventListener('popstate',ev=>{
  if(dialog.open){dialog.close();return;}
  recordInputs();save();const target=ev.state?.page;
  active=ev.state?.active||null;
  if((target==='play'||target==='mark')&&active&&run())go('play',false);
  else go(homePages.includes(target)?target:'home',false);
});
function joke(){
  const jokes=[
    ['What kind of music do balloons hate?','Pop music!','„Pop“ ist auch das Geräusch, wenn ein Ballon platzt.'],
    ['Why did the student eat her homework?','Because the teacher said it was a piece of cake!','„A piece of cake“ bedeutet „kinderleicht“ und wörtlich „ein Stück Kuchen“.'],
    ['Why was the maths book sad?','It had too many problems.','„Problems“ können Probleme oder Matheaufgaben sein.'],
    ['What do you call a bear with no teeth?','A gummy bear!','„Gums“ ist das Zahnfleisch. Und „gummy bear“ heißt Gummibärchen.'],
    ['What did the ocean say to the beach?','Nothing. It just waved!','„To wave“ heißt winken. „A wave“ ist eine Welle.']
  ];
  const [q,a,why]=jokes[st.jokes%jokes.length];st.jokes++;save();ping('spark');
  modal('Nessies Witzpause',ness(0,'winner')+'<h3 lang="en" class="center">'+q+'</h3><details class="punch"><summary>Auflösen</summary><p lang="en"><b>'+a+'</b></p><p>'+why+'</p></details><div class="row center">'+btn('close','Weiterlernen','btn soft','book')+btn('joke','Noch einer','btn','smile')+'</div>');
}
function rest(){
  let end=Date.now()+120000;
  modal('Zwei Minuten Pause',ness(2,'winner')+'<h2 class="center" id="breaktime">2:00</h2><p class="center">Streck dich, trink einen Schluck und schau kurz aus dem Fenster. Du kannst dir auch länger Zeit lassen.</p><div class="row center space">'+btn('close','Wieder da','btn','sun')+'</div>');
  clearInterval(breakTimer);
  breakTimer=setInterval(()=>{
    let left=Math.max(0,Math.ceil((end-Date.now())/1000));
    if(!$('#breaktime')){clearInterval(breakTimer);return;}
    $('#breaktime').textContent=left?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'Bereit, wenn du es bist.';
    if(!left){clearInterval(breakTimer);ping('spark');}
  },500);
}
function help(){
  modal('Hilfe & Spielstand','<h3>Erst einmal nur drei Minuten</h3><p>Starte auf der Seite „Abenteuer“ mit der ersten Mission. Vor einem neuen Thema kannst du Beispiele verändern oder eine Karte abdecken. Mit „Zum Quiz“ geht es zur Aufgabe. „Noch mal erklären“ öffnet die Hilfe. Jede Mission gibt einen Buchstaben für die Truhe. Es gibt keine gesperrten Themen. Du darfst auch mit Tag 2 anfangen.</p><p>Die Eingabetaste prüft deine Antwort. Nach einem Treffer drückst du sie noch einmal zum Weitergehen. Für eine Pause nutze das × oben links.</p><p>Über „Training“ kannst du dir eine Runde zusammenstellen und Pausen fortsetzen. Nutze das Lautsprechersymbol oben für Spieltöne. Die Hörtexte spielst du immer selbst ab.</p><div class="row space">'+btn('learn:plan','Plan für beide Tage','btn soft','flag')+btn('paper','Papiermission','btn ghost','printer')+btn('joke','Witzpause','btn ghost','smile')+btn('nick','Spitzname','btn ghost','pen')+'</div>'+
    '<hr><h3>Dein Stand gehört dir</h3><p>Aufgaben, Texte und Sterne bleiben in diesem Browser, auf diesem Gerät und unter dieser Adresse. Eine andere Adresse oder die Offline-Datei hat einen eigenen Stand. Speichere für einen Wechsel deine Sicherung und lade sie dort wieder.</p><p class="muted">Die Sicherung enthält auch deine selbst geschriebenen Texte. Bewahre sie bei dir auf.</p><div class="row space">'+btn('export','Stand sichern','btn','bag')+btn('import','Stand laden','btn ghost','book')+'</div>'+
    (window.nessieMove?'<p class="space">'+btn('seeMove','Alten Stand von GitHub holen','link','star')+'</p>':'')+
    (location.protocol!=='file:'||!MEDIA['loch.webp']?'<p class="space"><a class="link" href="./Nessie-Quest.html" download="Nessie-Quest.html">'+ic('bag')+' Offline-Datei herunterladen</a></p>':'')+
    '<hr><div class="row between">'+btn('about','Über diese Lernseite','link','info')+btn('reset','Neu anfangen','link')+'</div>');
}
function about(){
  modal('Über Nessie Quest','<p>Englisch Klasse 7. Dieses unabhängige Lernspiel passt zu Green Line 2, Unit 2 (S. 36–43, 166–170 und 190–193).</p><p>Die Hörtexte und Aufgaben sind neue Übungen. Der Dinner-Text greift Hollys Geschichte auf. Die Legendenerzählungen über Annie und Bobby sind frei nacherzählt. Wortzahlen, Dauer und Verb-Auswahl sind Übungsvorschläge. Freie Antworten vergleichst du selbst. Es gibt keine Notenprognose.</p><p>Die Online-Version lädt ihre Dateien von Cloudflare. Dein Spielstand bleibt im Browser. In der Offline-Datei sind alle Medien enthalten, sie schickt keine Eingaben ins Netz.</p>'+
    (writingCoach.available()?'<p><b>Freiwilliger Schreibcoach</b><br>'+esc(writingCoach.info)+' Der Zugangscode wird für die Freigabe übermittelt. KI kann sich irren. Die Vorschläge beeinflussen keine Sterne. Modell bei Cloudflare · gpt-oss-120b.</p>':'')+
    '<details><summary>Illustrationen und Ton</summary><p>Illustrationen für Nessie Quest mit OpenAI ImageGen. Die englischen Aufnahmen wurden lokal mit Piper erstellt. Stimmen „Cori“ (britisches Englisch, Trainingsmaterial von LibriVox) und „Alba“ (britisches Englisch, University of Edinburgh, Datensatz CC BY 4.0, datashare.ed.ac.uk/handle/10283/3270). Die englischen Sätze sind synthetisch gesprochen. Bei einzelnen Wörtern kann die Aussprache leicht abweichen.</p></details>'+
    ['fredoka','nunito'].map(font=>'<details><summary>Schriftlizenz · '+font[0].toUpperCase()+font.slice(1)+'</summary><p class="license">'+esc(MEDIA[font+'-LICENSE.txt'])+'</p></details>').join(''));
}
function exportState(){
  const el=document.createElement('a');const link=URL.createObjectURL(new Blob([JSON.stringify({nessie:1,state:st})],{type:'application/json'}));
  el.href=link;el.download='Nessie-Spielstand-'+today()+'.json';document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(link),3000);
}
let pendingState,pendingMove=false;
function loadState(file,moved=false){
  const read=new FileReader();
  if(!file||file.size>3000000){toast('Bitte wähle eine kleine Nessie-Sicherung.');return;}
  read.onload=()=>{
    try{
      const data=JSON.parse(read.result);
      const n=data.state;
      if(data.nessie!==1||n.version!==1||![0,1].includes(n.day)||!Number.isSafeInteger(n.stars)||n.stars<0||!Array.isArray(n.starred)||!Array.isArray(n.solved))throw Error();
      if(n.paper!==undefined&&!isPaperState(n.paper))throw Error();
      const allowed=new Set(Object.keys(blankState()).concat(['exam','bests','duels']));
      for(const field of Object.keys(n))if(!allowed.has(field))throw Error();
      if(!n.done||!n.runs||!Array.isArray(n.matched)||!n.starred.every(i=>Number.isInteger(i)&&vocab[i]))throw Error();
      const raw=JSON.stringify(n);
      if(/[<>]/.test(raw.replace(/"text":"(?:[^"\\]|\\.)*"/g,'""').replace(/"values":\[(?:"(?:[^"\\]|\\.)*"[,]?)*\]/g,'[]'))||/"(?:__proto__|constructor|prototype)"\s*:/.test(raw))throw Error();
      for(const group of [n.stats,n.weak,n.book])if(!group||Object.keys(group).some(id=>!bank[id]))throw Error();
      if(Object.keys(n.runs).some(k=>!/^[-a-zA-Z0-9]+$/.test(k)))throw Error();
      for(const r of [...Object.values(n.runs),n.last,n.exam].filter(Boolean)){
        if(!Array.isArray(r.answers)||!Array.isArray(r.ids)||r.ids.some(id=>!bank[id])||!Number.isInteger(r.pos)||!r.ids[r.pos]||!r.answers[r.pos]||r.answers.length>r.ids.length||!['home','train'].includes(r.from))throw Error();
        if(r.mi!==undefined&&(!Number.isInteger(r.mi)||!missions[r.mi]))throw Error();
        if(r.pack!==undefined&&(!Number.isInteger(r.pack)||!wordSets[r.pack]))throw Error();
        if((r===n.last||r===n.exam||r.reviewing)&&r.answers.length!==r.ids.length)throw Error();
        if(r.returnTo&&!/^practice:[-a-zA-Z0-9]+$/.test(r.returnTo))throw Error();
        for(const [i,a] of r.answers.entries()){
          const q=bank[r.ids[i]];
          if(!Array.isArray(a.values)||!a.values.every(x=>x===null||typeof x==='string'))throw Error();
          for(const k of ['order','left','right','pieces','found'])if(!Array.isArray(a[k])||a[k].some(i=>!Number.isInteger(i)||i<0||i>100))throw Error();
          if((a.paper!==undefined&&(typeof a.paper!=='boolean'||q.kind!=='own'))||(a.wrote!==undefined&&typeof a.wrote!=='boolean'))throw Error();
          if(a.choice!==undefined){
            if(!Number.isSafeInteger(a.choice)||a.choice<0)throw Error();
            if(q.kind==='editor'&&!q.tokens[a.choice])throw Error();
            if(q.kind==='pick'&&!q.choices[a.choice])throw Error();
            if(q.kind==='evidence'&&!readings[q.reading].lines[a.choice-1])throw Error();
          }
          if(q.kind==='match'&&[...a.left,...a.right,...a.found].some(i=>!q.nums.includes(i)))throw Error();
          if(q.kind==='build'&&[...a.order,...a.pieces].some(i=>!q.blocks[i]))throw Error();
        }
      }
      if(moved&&(!dialog.open||!dialog.querySelector('.move-result')))return;
      pendingState=n;pendingMove=moved;
      modal('Diesen Stand laden?','<p>Die Sicherung hat <b>'+n.stars+' Sterne</b>. Hier hast du gerade '+st.stars+' Sterne. Mit „Laden“ ersetzt du den Stand auf dieser Seite. Du kannst ihn vorher sichern.'+(moved?' Auf der alten Seite bleibt dein Stand erhalten.':'')+'</p><div class="row space">'+btn('close','Abbrechen','btn ghost')+btn('export','Bisherigen sichern','btn soft')+btn('applyState','Laden','btn')+'</div>');
    }catch{modal('Das hat nicht geklappt','<p>Die Datei ist keine passende Nessie-Sicherung. Dein bisheriger Spielstand bleibt erhalten.</p>');}
  };
  read.readAsText(file);
}
function toggleHeart(n){
  st.starred=st.starred.includes(n)?st.starred.filter(i=>i!==n):[...st.starred,n];
  save();ping('spark');
  if(page==='learn')$('#entries').innerHTML=dictionary();
  else if(page==='play'){recordInputs();showTask();}
  toast(st.starred.includes(n)?'Im Lernheft gemerkt.':'Von der Merkliste genommen.');
}
function act(command){
  const [cmd,arg,z]=command.split(':'),i=Number(arg);
  switch(cmd){
    case 'lesson':return lessons.action(arg,z);
    case 'radio':return radioMenu();
    case 'listen':return openEpisode(arg);
    case 'listenTask':return practise(episodes[arg][0]);
    case 'ask':return askAudio(arg);
    case 'listenPlay':case 'row':case 'tempo':case 'mix':case 'beat':return useRadio(cmd,arg);
    case 'coachMenu':return writingCoach.menu();
    case 'coachRequest':return writingCoach.prepare();
    case 'coachSend':return writingCoach.send();
    case 'coachEdit':return writingCoach.focusAnswer();
    case 'coachForget':return writingCoach.forget();
    case 'art':return showLooks();
    case 'look':return chooseLook(arg);
    case 'nav':return go(arg);
    case 'day':st.day=i;save();return go('home',page!=='home');
    case 'mission':if(dialog.open)dialog.close();return mission(i);
    case 'group':group=arg;render(false);return;
    case 'learn':bookTab=arg;searchTerm='';bookPage='all';if(page==='learn')render(false);else go('learn');return;
    case 'filter':bookPage=arg;render(false);return;
    case 'bookmark':return toggleHeart(i);
    case 'pack':return startPack(i);
    case 'practice':return practise(arg,z);
    case 'one':return startRound('one-'+arg,'Einzeltraining',[arg],{from:'train'});
    case 'resume':active=arg;return go(run()?.reviewing?'mark':'play');
    case 'quick':return quick();
    case 'review':return repeatDifficult();
    case 'again':{
      const ids=st.last.ids.filter((id,j)=>['help','miss'].includes(st.last.answers[j].result));
      return startRound('again'+st.last.when,'Noch einmal in Ruhe',ids,{review:true,from:st.last.from});
    }
    case 'hear':return hear(arg);
    case 'close':dialog.close();return;
    case 'sfx':{
      st.sound=!st.sound;save();
      $$('.sound').forEach(el=>{
        el.innerHTML=ic(st.sound?'sound':'muted');el.title=st.sound?'Spieltöne aus':'Spieltöne an';el.setAttribute('aria-label',el.title);
      });
      if(st.sound)ping('spark');toast(st.sound?'Spieltöne an':'Spieltöne aus · Hörtexte bleiben verfügbar');return;
    }
    case 'joke':return joke();
    case 'rest':return rest();
    case 'nick':return changeNick();
    case 'saveNick':return saveNick(false);
    case 'forgetNick':return saveNick(true);
    case 'help':return help();
    case 'about':return about();
    case 'reset':return modal('Wirklich neu anfangen?','<p>Alle Texte, Sterne und Fortschritte in diesem Browser werden gelöscht. Du kannst sie vorher sichern.</p><div class="row space">'+btn('close','Behalten','btn')+btn('export','Sichern','btn soft')+btn('resetSure','Alles zurücksetzen','link')+'</div>');
    case 'resetSure':writingCoach.forget();nickname='';try{localStorage.removeItem(nickKey);}catch{}st=blankState();save();active=null;return go('home');
    case 'seeMove':return window.nessieMove?.prompt();
    case 'getMove':return window.nessieMove?.get();
    case 'laterMove':window.nessieMove?.dismiss();return toast('Du findest die Übernahme unter Hilfe & Spielstand.');
    case 'export':return exportState();
    case 'import':{const pick=document.createElement('input');pick.type='file';pick.accept='.json';pick.onchange=()=>loadState(pick.files[0]);pick.click();return;}
    case 'applyState':if(pendingState){st={...blankState(),...pendingState};pendingState=null;save();if(pendingMove&&permanent)window.nessieMove?.dismiss();pendingMove=false;active=null;go('home');}return;
    case 'lastrecap':return modal(st.last.title,recap(st.last),true);
    case 'examrecap':return modal(st.exam.title,recap(st.exam),true);
    case 'print':window.print();return;
    case 'printReward':document.body.classList.add('modal-print');window.print();return;
    case 'duo':return startDuo();
    case 'duoPlay':return lessons.game('family',duoStart);
    case 'duopick':return duoPick(i);
    case 'duonext':return duoNext();
    case 'chooseRace':return chooseRace();
    case 'race':return startRace(arg);
    case 'hit':return hit(i);
    case 'buoy':return buoy();
    case 'quitGame':return modal('Runde beenden?','<p>Diese Spielrunde endet hier. Deine bisherigen Sterne und abgeschlossenen Missionen bleiben erhalten.</p><div class="row space">'+btn('close','Weiterspielen','btn')+btn('nav:train','Runde beenden','link')+'</div>');
    case 'paper':return arg===undefined&&st.paper.open?casePrize():openCase(arg===undefined?nextSheet():i);
    case 'paperCheck':return checkSheet(i);
    case 'paperHint':$('#case-hint').textContent=paperStops[i][3];return;
    case 'paperCode':return caseCode();
    case 'paperUnlock':return unlockCase();
    case 'paperCup':return casePrize();
    case 'paperGames':return paperGames();
    case 'dogTry':return checkDog(i);
    case 'paperWords':return paperRound();
    case 'code':return startCode(i);
    case 'letter':if(!codeParts.includes(i)){codeParts.push(i);ping('note');codeModal();}return;
    case 'unletter':codeParts.splice(i,1);codeModal();return;
    case 'codehelp':$('#codeinfo').textContent=prizeDay?'Das englische Wort für „Freund“ beginnt mit FR.':'Das englische Wort für „Burg“ beginnt mit CA.';return;
    case 'unlock':return unlock();
    case 'reward':return reward();
    case 'postcard':return modal(missions[i].title,pic('map-'+i,'rewardpic square')+'<p>'+esc(missions[i].outro)+'</p><div class="row center space">'+btn('mission:'+i,'Nochmal spielen','btn','retry')+'</div>');
    default:if(page==='play'||page==='mark')return playClick(cmd,arg,z);
  }
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button[data-do]');
  if(!el||el.disabled)return;
  act(el.dataset.do);
});
document.addEventListener('input',e=>{
  if(e.target.matches('[data-field]')){
    recordInputs();save();
    if($('#words'))$('#words').textContent=wordMeter(question(),attempt());
    e.target.closest('label')?.classList.remove('correct','wrong');
  }
  if(e.target.id==='paper-ready'&&page==='play'&&attempt()?.paper){attempt().wrote=e.target.checked;save();}
  if(e.target.id==='search'){searchTerm=e.target.value;$('#entries').innerHTML=dictionary();}
  if(e.target.hasAttribute('data-tick')){
    const a=page==='mark'?run().answers[Number(e.target.dataset.exam)]:attempt();
    a.ticks||={};a.ticks[e.target.dataset.tick]=e.target.checked;save();
  }
});
document.addEventListener('toggle',e=>{
  if(page==='play'&&e.target.matches('details.transcript')&&e.target.open&&run()&&!attempt().result){
    attempt().helped=true;save();
  }
},true);
document.addEventListener('keydown',e=>{
  if(e.isComposing||e.repeat||dialog.open)return;
  if(e.key==='Escape'&&page==='play'){e.preventDefault();pause();return;}
  if(page!=='play'||!$('#task'))return;
  if(e.key==='Enter'&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='SUMMARY'&&e.target.tagName!=='AUDIO'&&e.target.type!=='checkbox'&&e.target.type!=='range'){
    if(e.target.tagName==='TEXTAREA'&&!e.ctrlKey&&!e.metaKey)return;
    const inputs=$$('#task input[data-field]');const index=inputs.indexOf(e.target);
    if(index>=0&&index<inputs.length-1&&!attempt().result){e.preventDefault();inputs[index+1].focus();return;}
    const action=$('#next')||$('#submit');
    if(action){e.preventDefault();action.click();}
  }
  if(/^[1-4]$/.test(e.key)&&!e.target.matches('input,textarea')&&!attempt().result&&question().kind==='pick'){
    const option=$$('.options .option')[Number(e.key)-1];if(option){e.preventDefault();option.click();}
  }
});
// Jede Eingabe wird sofort gesichert. Eine seit gestern offene zweite
// Registerkarte darf beim Schließen keinen alten Stand zurückschreiben.
addEventListener('storage',e=>{
  if(e.key!==storageKey)return;
  try{
    const updated=JSON.parse(localStorage.getItem(storageKey)||'null');
    if(updated?.version!==1||JSON.stringify(st)===JSON.stringify(updated))return;
    st={...blankState(),...updated};
    if(active&&!run())active=null;
    if(dialog.open)dialog.close();
    if(page!=='duo'&&page!=='race')render(false);
  }catch{}
});
save();render(true);paperLink();radioLink();lessons.link();writingCoach.link();window.nessieMove?.openLink();
