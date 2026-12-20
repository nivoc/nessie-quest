// Lesetexte und Hörspiele verwenden dieselben englischen Sätze.
const episodes={
  bell:['reading4',1,'Schulband, Glocke und ein Takt zum Mitklatschen'],
  festival:['reading2',9,'Ein Straßenkonzert im Regen'],
  crane:['reading3',7,'Mit Grandad am Hafen von Glasgow'],
  dinner:['reading1',10,'Ein schwieriger Abend bei Holly'],
  bobby:['single-legend',3,'Ein treuer Hund in Edinburgh']
};
const storyText=key=>key==='bobby'?{
  title:'Greyfriars Bobby',source:'Eine Legende aus Edinburgh',
  lines:bank.legend.sourceText.split(/(?<=\.)\s+/)
}:readings[key];
const episodeKey=q=>q.reading||(q.id==='legend'?'bobby':'');
function mmss(seconds){
  const n=Math.floor(Math.max(0,seconds));
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
}
let radioVoice='play',radioRate=1;
try{
  if(localStorage.getItem(storageKey+'.voice')==='voice')radioVoice='voice';
  if(localStorage.getItem(storageKey+'.rate')==='slow')radioRate=.8;
}catch{}
function radioMenu(){
  stopAudio();
  const options=Object.entries(episodes).map(([key,[,i,note]])=>
    btn('listen:'+key,pic('map-'+i)+'<span><strong lang="en">'+esc(storyText(key).title)+'</strong><small>'+esc(note)+'</small></span>'+
      '<span class="listen-time">'+mmss(storyMarks[key].play.at(-1))+' '+ic('play',18)+'</span>','listen-choice')).join('');
  modal('Nessies Hörspiele','<div class="listen-intro">'+ness(3,'tiny')+'<p>Fünf Geschichten unter einer Minute. Hör erst zu und sprich dann deine Lieblingszeile nach.</p></div><div class="listen-list">'+options+'</div>',true);
}
function openEpisode(key){
  if(!Object.hasOwn(episodes,key))return;
  stopAudio();
  modal(storyText(key).title,storyPanel(key)+
    '<div class="row between space">'+btn('radio','Alle Hörspiele','link','phones')+
    btn('listenTask:'+key,'Zu den Aufgaben','btn','play')+'</div>',true);
  dialog.classList.add('radio-dialog');
}
function radioLink(){
  const m=location.hash.match(/^#hoerspiel(?:-([a-z]+))?$/i);
  if(!m)return;
  const key=m[1]?.toLowerCase();
  if(key&&Object.hasOwn(episodes,key))openEpisode(key);else radioMenu();
  try{history.replaceState(history.state,'',location.pathname+location.search);}catch{}
}
addEventListener('hashchange',radioLink);
function readQuestion(q){
  return btn('ask:'+q.id,'Frage anhören','listen-ask','sound');
}
function sceneLine(text,i,isEvidence,audio){
  const inner='<span class="ln">'+(i+1)+'</span><span>'+esc(text)+'</span>';
  const content=isEvidence?btn('choose:'+(i+1),inner,'evidence'):'<p>'+inner+'</p>';
  if(!audio)return content;
  return '<div class="story-row" data-row="'+i+'">'+content+
    '<span lang="de">'+iconBtn('row:'+i,'sound','Zeile '+(i+1)+' anhören','line-hear')+'</span></div>';
}
function rhythmPanel(){
  return '<div class="rhythm">'+btn('beat','Mitklatschen','beat-button','play','aria-pressed="false"')+
    '<small class="beat-cue" aria-live="polite">Klatsch auf 2 und 4.</small><span class="beat-count" aria-hidden="true">'+
    [1,2,3,4].map(n=>'<i>'+n+'</i>').join('')+'</span></div>';
}
function storyPanel(key,q,exam=false){
  const text=storyText(key),ev=q?.kind==='evidence',audio=!exam;
  const questionBox=ev?'<div class="readtask"><b lang="en">'+esc(q.title)+'</b><small>Tippe die eine Zeile an, die es belegt.</small>'+
    (audio?readQuestion(q):'')+'</div>':'';
  const lines='<div lang="en" class="lines">'+text.lines.map((s,i)=>sceneLine(s,i,ev,audio)).join('')+'</div>';
  if(!audio)return questionBox+lines;
  const duration=storyMarks[key][radioVoice].at(-1);
  const controls='<div class="story-console"><div class="story-settings">'+
    '<div class="voice-switch" role="group" aria-label="Tonspur">'+
      ['play','voice'].map(v=>btn('mix:'+v,v==='play'?'Hörspiel':'Nur Stimme','mix-tab','','aria-pressed="'+(v===radioVoice)+'"')).join('')+'</div>'+
    btn('tempo','Langsamer','tempo','timer','aria-pressed="'+(radioRate!==1)+'"')+'</div>'+
    '<div class="story-transport">'+btn('listenPlay',ic('play',17)+'<span>Abspielen</span>','story-start')+
    '<input aria-label="Abspielposition" type="range" min="0" max="'+duration+'" value="0" step="0.05" class="seek-story">'+
    '<span class="story-time">0:00 / '+mmss(duration)+'</span></div>'+
    '<audio class="story-sound" preload="none"></audio></div>';
  return '<section class="storybox" data-story="'+key+'" aria-label="Hörgeschichte">'+controls+
    (key==='bell'?rhythmPanel():'')+questionBox+
    (key==='bobby'&&q?'<details open class="source"><summary>Geschichte ein- oder ausblenden</summary>'+lines+'</details>':lines)+
    '<span class="radio-error" role="status"></span></section>';
}
function radioHost(){
  return (dialog.open?dialog:root).querySelector('.storybox');
}
function radioState(host){
  if(host.radio)return host.radio;
  const el=host.querySelector('.story-sound'),key=host.dataset.story;
  const state={el,key,host,marks:storyMarks[key][radioVoice],part:'all',row:-1,
    lastRow:-1,lastBeat:-2,tick:0,finish:0,from:0,seek:host.querySelector('.seek-story')};
  host.radio=state;
  el.addEventListener('playing',()=>watchRadio(state));
  el.addEventListener('timeupdate',()=>paintRadio(state));
  el.addEventListener('pause',()=>{cancelAnimationFrame(state.tick);paintRadio(state);});
  el.addEventListener('ended',()=>endClip(state));
  state.seek.addEventListener('input',()=>{
    const pos=Number(state.seek.value);
    if(state.part!=='all')loadClip(state,'all',pos,false);
    else if(el.getAttribute('src'))el.currentTime=pos;
    state.from=pos;
    paintRadio(state);
  });
  return state;
}
function watchRadio(s){
  cancelAnimationFrame(s.tick);
  paintRadio(s);
  if(!s.el.paused&&s.el.isConnected)s.tick=requestAnimationFrame(()=>watchRadio(s));
}
function endClip(s){
  s.el.pause();
  s.from=0;s.part='all';s.row=-1;
  s.el.removeAttribute('src');s.el.load();
  paintRadio(s);
}
function paintRadio(s){
  const {el,part,host,marks}=s,playing=!el.paused&&!el.ended,t=el.getAttribute('src')?el.currentTime:s.from;
  if(playing&&part==='row'&&t>=s.finish-.04)return endClip(s);
  const isBeat=part==='beat',playingAll=playing&&part==='all';
  const active=playing&&!isBeat?marks.findIndex((a,k)=>t>=a&&t<marks[k+1]):-1;
  if(s.lastRow!==active){
    host.querySelectorAll('.story-row').forEach((row,i)=>{
      row.classList.toggle('speaking',i===active);
      const one=i===s.row&&i===active&&part==='row';
      const b=row.querySelector('.line-hear');
      b.innerHTML=ic(one?'pause':'sound',18);
      b.title=one?'Stopp':'Zeile '+(i+1)+' anhören';b.setAttribute('aria-label',b.title);
    });
    s.lastRow=active;
  }
  const main=host.querySelector('.story-start');
  const label=playingAll?'Pause':part==='all'&&t>.08?'Weiter':'Abspielen';
  if(main.textContent!==label)main.innerHTML=ic(playingAll?'pause':'play',17)+'<span>'+label+'</span>';
  const pos=isBeat?0:t;
  const time=mmss(pos)+' / '+mmss(marks.at(-1));
  const readout=host.querySelector('.story-time');
  if(readout.textContent!==time)readout.textContent=time;
  if(s.seek!==document.activeElement||playing)s.seek.value=pos;
  s.seek.setAttribute('aria-valuetext',time);
  if(s.key==='bell'){
    const {lead,beat,count}=clapTiming;
    const k=playing&&isBeat?Math.min(count-1,Math.floor((t-lead+.06)/beat)):-2;
    if(s.lastBeat===k)return;
    const button=host.querySelector('.beat-button'),cue=host.querySelector('.beat-cue');
    if(k===-2||s.lastBeat===-2){
      button.innerHTML=ic(k!==-2?'pause':'play',16)+(k!==-2?'Stopp':'Mitklatschen');
      button.setAttribute('aria-pressed',String(k!==-2));
    }
    const note=k===-2?'Klatsch auf 2 und 4.':k<8?'Hör den Takt.':k<16?'Jetzt du! 2 und 4.':'Alle zusammen!';
    if(cue.textContent!==note)cue.textContent=note;
    host.querySelectorAll('.beat-count i').forEach((node,j)=>node.classList.toggle('pulse',k>=0&&j===k%4));
    s.lastBeat=k;
  }
}
function loadClip(s,part,from,play=true){
  const {el,host}=s;
  stopAudio();
  const clip=part==='beat'?'clap':radioVoice+'-'+s.key;
  s.part=part;s.from=from;s.lastRow=-2;
  const serial=s.serial=(s.serial||0)+1;
  if(el.dataset.file!==clip||!el.hasAttribute('src')){
    el.src=recording(clip);
    el.dataset.file=clip;
  }
  el.currentTime=from;
  el.playbackRate=radioRate;
  el.preservesPitch=true;
  const error=host.querySelector('.radio-error');
  error.textContent='';
  if(play)el.play().catch(e=>{
    if(e.name==='AbortError'||s.serial!==serial)return;
    error.textContent='Audio konnte nicht starten. Versuch es noch einmal.';
    endClip(s);
  });
  paintRadio(s);
}
function useRadio(cmd,arg){
  const host=radioHost();
  if(!host)return;
  const s=radioState(host),el=s.el,active=!el.paused;
  if(cmd==='row'){
    const i=Number(arg);
    if(i===s.row&&s.part==='row'&&active)return endClip(s);
    s.row=i;s.finish=s.marks[i+1];loadClip(s,'row',s.marks[i]);return;
  }
  if(cmd==='beat'){
    if(s.part==='beat'&&active)return endClip(s);
    return loadClip(s,'beat',0);
  }
  if(cmd==='tempo'){
    radioRate=radioRate===1?.8:1;
    el.playbackRate=radioRate;
    host.querySelector('.tempo').setAttribute('aria-pressed',String(radioRate!==1));
    try{localStorage.setItem(storageKey+'.rate',radioRate===1?'normal':'slow');}catch{}
    return;
  }
  if(cmd==='mix'){
    if(arg===radioVoice)return;
    const i=s.part==='row'?s.row:Math.max(0,s.marks.findIndex((t,k)=>el.currentTime>=t&&el.currentTime<s.marks[k+1]));
    radioVoice=arg;
    try{localStorage.setItem(storageKey+'.voice',arg);}catch{}
    s.marks=storyMarks[s.key][arg];s.seek.max=s.marks.at(-1);
    host.querySelectorAll('.mix-tab').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do==='mix:'+arg)));
    if(s.part==='beat')return paintRadio(s);
    s.finish=s.marks[i+1];
    return loadClip(s,active?s.part:'all',s.marks[i],active);
  }
  if(active&&s.part==='all')return el.pause();
  return loadClip(s,'all',s.part==='all'&&!el.ended?(el.currentTime||s.from):0);
}
function askAudio(id){
  const q=bank[id];
  if(!q?.reading)return;
  hear('ask_'+id);
  if(player)player.playbackRate=radioRate;
}
