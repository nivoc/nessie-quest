'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const root=$('#shell'), dialog=$('#dialog');
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const asset=p=>MEDIA[p]||'assets/'+p;
const pic=(name,cls='',alt='')=>'<img class="'+cls+'" data-art="'+name+'" src="'+artFile(name)+'" alt="'+esc(alt)+'" draggable="false">';
const ness=(i,cls='helper')=>pic('n-'+i,cls);
function shuffle(items){
  const copy=items.slice();
  for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
  return copy;
}
function btn(action,text,cls='btn',icon='',extra=''){
  return '<button type="button" class="'+cls+'" data-do="'+esc(action)+'" '+extra+'>'+(icon?ic(icon):'')+text+'</button>';
}
function iconBtn(action,icon,title,cls='iconbtn'){
  return btn(action,'',cls,icon,'aria-label="'+esc(title)+'" title="'+esc(title)+'"');
}
const titleRow=(title,desc,mascot=0)=>'<div class="pagehead"><div><h1>'+title+'</h1><p>'+desc+'</p></div>'+ness(mascot,'pagepal')+'</div>';
const mini=(i,s)=>'<span class="mini">'+ic(i,16)+s+'</span>';
const countWords=text=>(text.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu)||[]).length;
const audioBtn=(id,label='Anhören')=>iconBtn('hear:'+id,'sound',label,'iconbtn hear');
const storageKey='nessie.quest.7.v1';
function today(){
  let d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function blankState(){
  return {version:1,day:0,date:today(),stars:0,done:{},solved:[false,false],stats:{},weak:{},runs:{},sound:true,starred:[],last:null,book:{},jokes:0,streak:0,reviewCount:0,matched:[],coach:false,paper:{clues:0,open:false,extras:0}};
}
let st=blankState(),permanent=true;
try{
  const loaded=JSON.parse(localStorage.getItem(storageKey)||'null');
  if(loaded?.version===1)Object.assign(st,loaded);
  if(st.date<today() && (Object.keys(st.done).length||(st.paper?.clues&7)===7))st.day=1;
  st.date=today();
}catch{permanent=false;}
function save(){
  try{localStorage.setItem(storageKey,JSON.stringify(st));permanent=true;}
  catch{permanent=false;}
}
let page='home',active=null,group='words',bookTab='rules',searchTerm='',bookPage='all',duo=null,prizeDay=0;
let messageToken,ctx,player,breakTimer;
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
function toast(message){
  const n=$('#toast'); clearTimeout(messageToken); n.textContent=message;n.classList.add('visible');
  messageToken=setTimeout(()=>n.classList.remove('visible'),2900);
}
function ping(which='yes'){
  if(!st.sound)return;
  try{
    ctx ||= new (window.AudioContext||window.webkitAudioContext)();
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const list=({yes:[523,660,784],win:[392,523,659,784,1046],note:[620],tap:[460,580],think:[392,349],spark:[880,1320]})[which]||[500];
    list.forEach((f,i)=>{
      const t=ctx.currentTime+i*(which==='win'?.105:.073);
      const osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.type='sine';osc.frequency.value=f;
      gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.06,t+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.29);osc.connect(gain);gain.connect(ctx.destination);
      osc.start(t);osc.stop(t+.32);
    });
  }catch{}
}
function confetti(small=false){
  if(!motion())return;
  const host=$('#particles');
  for(let i=0;i<(small?10:55);i++){
    const p=document.createElement('i');const dx=(Math.random()-.5)*(small?240:innerWidth*1.25);
    p.style.cssText='--x:'+dx+'px;--r:'+(Math.random()*800-400)+'deg;--h:'+(-55-Math.random()*(small?110:260))+'px;--y:'+(small?150:innerHeight*.9)+'px;background:'+['#ffb129','#f56d50','#3dc6a3','#796ee2','#49b2eb'][i%5]+';animation-duration:'+(small?.7:1.55+Math.random()*.55)+'s;animation-delay:'+Math.random()*.17+'s;top:'+(small?60:43)+'%';
    host.append(p);p.addEventListener('animationend',()=>p.remove(),{once:true});
  }
}
function stopAudio(){
  if(player){player.pause();player=null;}
  $$('audio').forEach(el=>el.pause());
}
const soundFormat=(()=>{
  const audio=document.createElement('audio');
  return !audio.canPlayType('audio/mpeg') && audio.canPlayType('audio/ogg; codecs="opus"') ? '.ogg' : '.mp3';
})();
const recording=id=>asset('sounds/'+id+soundFormat);
function hear(id){
  stopAudio();
  player=new Audio(recording(id));
  player.play().catch(e=>{if(e.name!=='AbortError')toast('Audio konnte nicht starten. Bitte prüfe die Tonausgabe.');});
}
function modal(title,html,wide=false){
  dialog.className=wide?'wide':'';
  dialog.innerHTML='<div class="modalhead"><h2 id="modal-heading">'+esc(title)+'</h2>'+iconBtn('close','x','Schließen')+'</div><div class="modalbody">'+html+'</div>';
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
dialog.addEventListener('close',()=>{
  clearInterval(breakTimer);document.body.classList.remove('modal-print');
  if(!dialog.open&&dialog.querySelector('.storybox,.listen-list,.look-options')){
    dialog.querySelectorAll('audio').forEach(el=>el.pause());
    dialog.replaceChildren();
  }
});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
function percent(n,all){return Math.min(100,Math.round(100*n/Math.max(1,all)));}
function bar(n,all,label='Fortschritt'){return '<div class="bar" role="progressbar" aria-label="'+esc(label)+'" aria-valuenow="'+n+'" aria-valuemax="'+all+'" aria-valuemin="0"><i style="width:'+percent(n,all)+'%"></i></div>';}
const dayCount=d=>missions.filter(m=>Math.floor(m.i/6)===d&&st.done[m.i]).length;
const codeLetters=['STLACE','ERNFDI'];
const nextMission=d=>missions.find(m=>Math.floor(m.i/6)===d&&!st.done[m.i])?.i;
const difficult=()=>Object.keys(st.weak).filter(id=>bank[id]).sort((a,b)=>st.weak[a]-st.weak[b]);
const wordCount=()=>vocab.filter(v=>['v','d','c'].some(p=>st.stats[p+v.i]?.clean)).length;
const verbCount=()=>verbs.filter(v=>['b','p','t'].some(p=>st.stats[p+v.i]?.clean)).length;
function plan(ids,max=6){
  const sortValue=id=>(st.weak[id]?-1e13:0)+(st.stats[id]?.last||0);
  return shuffle(ids.filter(id=>bank[id])).sort((a,b)=>sortValue(a)-sortValue(b)).slice(0,max);
}
function nav(){
  const tabs=[['home','map','Abenteuer'],['train','target','Training'],['learn','book','Lernheft'],['treasure','trophy','Schätze']];
  return '<header><div class="wrap top">'+btn('nav:home',ness(0,'logo')+'<span>Nessie <em>Quest</em></span>','brand')+
    '<nav aria-label="Hauptmenü">'+tabs.map(([v,i,t])=>btn('nav:'+v,'<span>'+t+'</span>','navbtn',i,v===page?'aria-current="page"':'')).join('')+'</nav><div class="tools">'+
    btn('nav:treasure',String(st.stars),'counter','star','aria-label="'+st.stars+' Sterne, zur Sammlung"')+
    btn('art','<span>Bilder</span>','iconbtn artbutton','art','aria-label="Bilder wechseln" title="Bilder wechseln"')+
    iconBtn('sfx',st.sound?'sound':'muted',st.sound?'Spieltöne aus':'Spieltöne an','iconbtn sound')+
    iconBtn('help','help','Hilfe und Spielstand','iconbtn tophelp')+'</div></div></header>';
}
function footer(){
  return '<footer class="wrap">'+mini('shield',permanent?'Dein Spielstand bleibt in diesem Browser.':'Dein Browser speichert nur für diese Sitzung.')+'<div>'+btn('art','Bilder wechseln','link')+btn('help','Hilfe & Spielstand','link')+btn('about','Über Nessie Quest','link')+'</div></footer>';
}
// Optionaler Spitzname. Bleibt auf diesem Gerät und steht in keiner Sicherung.
const nickKey=storageKey+'.nickname';
let nickname='';
function cleanNick(s){
  const n=String(s||'').trim().normalize('NFC').replace(/\s+/g,' ');
  return /^[\p{L}\p{M}0-9 .’'-]{1,14}$/u.test(n)&&/[\p{L}0-9]/u.test(n)?n:'';
}
try{nickname=cleanNick(localStorage.getItem(nickKey));}catch{}
function changeNick(){
  modal('Dein Spitzname',ness(0,'winner')+
    '<p class="center">Wie darf Nessie dich nennen? Der Spitzname ist freiwillig und bleibt in diesem Browser.</p>'+
    '<label class="nicklabel" for="nickname">Spitzname</label>'+
    '<input id="nickname" type="text" placeholder="z. B. Scout" autocapitalize="words" maxlength="14" autocomplete="off" spellcheck="false" value="'+esc(nickname)+'">'+
    '<p role="status" id="nickwarn"></p><div class="row center space">'+
    btn('forgetNick','Ohne Namen','btn ghost')+btn('saveNick','Speichern','btn','check')+'</div>');
  const input=$('#nickname');
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();saveNick(false);}});
  if(matchMedia('(pointer:fine)').matches){input.focus();input.select();}
}
function saveNick(clear){
  const raw=clear?'':$('#nickname').value.trim(), clean=cleanNick(raw);
  if(raw&&!clean){$('#nickwarn').textContent='Nutze bis zu 14 Zeichen mit Buchstaben oder Zahlen.';return;}
  nickname=clean;
  try{if(clean)localStorage.setItem(nickKey,clean);else localStorage.removeItem(nickKey);}catch{}
  dialog.close();render(false);toast(nickname?'Hallo, '+nickname+'!':'Viel Spaß mit Nessie!');
}
function greeting(d){
  const name=esc(nickname||'Team');
  return '<h1 class="'+(nickname.length>7?'longname':'')+'">'+(d?'Hi again,':'Let’s go,')+
    ' '+btn('nick',name+'!'+ic('pen',17),'namebutton','','title="Spitzname ändern" aria-label="'+name+'! Spitzname ändern"')+'</h1>';
}
const paperName=()=>nickname||'team';
function home(){
  const d=st.day,n=dayCount(d),i=nextMission(d),m=missions[i];
  const action=m?'mission:'+i:st.solved[d]?(d===0?'day:1':'nav:treasure'):'code:'+d;
  const label=m?(st.runs['m'+i]?'Weiterspielen':n?'Nächste Mission':'Abenteuer starten'):st.solved[d]?(d?'Mein Schatz':'Zu Tag 2'):'Code knacken';
  const sub=!m?'Du hast alle sechs Buchstaben gesammelt. '+(st.solved[d]?'Zeit für deine Belohnung!':'Löse das Rätsel an der Truhe.'):d?'Am See wartet ein neuer Freund. Finde das zweite Codewort für die Schatztruhe!':n?'Jede Mission verrät dir einen Buchstaben für Nessies Schatztruhe.':'Nessie hat einen goldenen Schlüssel gefunden. Hilf ihr, die Schatztruhe zu öffnen!';
  const cards=missions.slice(d*6,d*6+6).map(item=>{
    const j=item.i,done=st.done[j],run=st.runs['m'+j],now=j===i;
    return '<div class="journey-stop"><button type="button" class="quest'+(now?' next':'')+(done?' done':'')+'" data-do="mission:'+j+'"><span class="scene">'+pic('map-'+j)+
      '<span class="num">'+(done?ic('check',22):j%6+1)+'</span>'+
      '<span class="duration">'+ic('timer',15)+item.min+' Min.</span></span><span class="cardbody"><span><strong>'+esc(item.title)+'</strong><span class="topic">'+esc(item.topic)+'</span></span><span class="circle">'+ic(done?'retry':'play',19)+'</span></span>'+
      (run?bar(run.pos,run.ids.length):'')+'</button>'+paperRibbon(j)+'</div>';
  }).join('');
  return '<main class="wrap home"><section class="hero">'+
    '<div class="sky">'+pic('loch','heroart','Nessie mit goldenem Schlüssel vor einer Burg am Loch Ness')+
    '<button type="button" aria-label="Nessie erzählt einen Witz" title="Psst, kitzel mich!" data-do="joke" class="secret"></button><b class="spark s1">✦</b><b class="spark s2">✦</b></div>'+
    '<div class="intro"><span class="kicker"><i class="scotflag"></i>ENGLISCH · UNIT 2</span>'+
    greeting(d)+'<p>'+sub+'</p><div class="herorow">'+btn(action,label,'btn gold','play')+
    (m?mini('timer',m.min+' Min.'):'')+'</div></div></section>'+
    paperBanner()+'<div class="sectionhead"><div class="heading"><h2>Deine Missionen</h2><span class="fraction">'+n+' / 6</span></div><div class="switch" aria-label="Lerntag">'+[0,1].map(j=>btn('day:'+j,'Tag '+(j+1),'choice',j?'flag':'sun','aria-pressed="'+(j===d)+'"')).join('')+'</div></div>'+
    lessons.clockTile()+'<section class="quests" aria-label="Missionen an Tag '+(d+1)+'">'+cards+'</section>'+
    '<div class="barbox"><div><h3>'+ic('key')+' Dein Codewort</h3><span>'+(n===6?'Sechs Buchstaben gefunden!':'Für jede Mission gibt’s einen Buchstaben.')+'</span></div><div class="letters">'+letters(d)+'</div>'+btn('code:'+d,st.solved[d]?'Ansehen':n===6?'Knacken':'Zur Truhe','btn soft',n===6?'key':'lock')+'</div>'+
    wordTrack()+'<div class="asidehead listen-head"><h2>Lust auf eine Extrarunde?</h2>'+btn('radio','Hörspiele','btn soft','phones')+'</div><div class="shortcuts">'+shortcuts()+'</div></main>';
}
function letters(d){return [...(st.solved[d]?['CASTLE','FRIEND'][d]:codeLetters[d])].map((x,i)=>'<span class="tile '+(st.done[6*d+i]?'earned':'')+'">'+(st.done[6*d+i]?x:'?')+'</span>').join('');}
function tile(action,icon,title,sub,cls=''){
  return btn(action,'<span class="symbol">'+ic(icon,24)+'</span><span><strong>'+esc(title)+'</strong><small>'+esc(sub)+'</small></span>','tilebtn '+cls);
}
function shortcuts(){
  const n=difficult().length;
  return tile('quick','bolt','Nur 2 Minuten','Drei kleine Aufgaben','yellow')+tile('duo','users','Familienquiz','Zu zweit an einem Gerät','purple')+tile('review','retry','Nochmal üben',n?n+' vorgemerkt':'Dein persönlicher Mix','mint');
}
