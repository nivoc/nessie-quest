// Runden lassen sich getrennt pausieren. Die Lösung bleibt bis zur Abgabe verborgen.
function startRound(key,title,ids,opts={}){
  if(!st.runs[key]){
    ids=[...new Set(ids)].filter(id=>bank[id]);
    if(!ids.length){toast('Gerade ist hier keine Aufgabe offen.');return;}
    st.runs[key]={key,title,ids,pos:0,answers:[],from:page==='train'?'train':'home',...opts};
  }
  active=key;
  initAnswer();
  save();
  go('play');
}
const run=()=>st.runs[active];
const question=()=>bank[run().ids[run().pos]];
const attempt=()=>run().answers[run().pos];
function initAnswer(){
  const r=run(),q=question();
  if(!q||r.answers[r.pos])return;
  const order=(q.choices||q.blocks||[]).map((_,i)=>i);
  let mixed=shuffle(order);
  if(order.length>1&&q.blocks&&mixed.join()===order.join())mixed.push(mixed.shift());
  const shuffled=shuffle(q.nums||[]);
  const right=shuffle(q.nums||[]);
  if(right.length>1&&right.join()===shuffled.join())right.push(right.shift());
  r.answers[r.pos]={values:[],order:mixed,pieces:[],left:shuffled,right,found:[],tries:0};
}
function mission(i){
  const m=missions[i];
  st.day=Number(i>=6);
  let ids=m.ids;
  if(i===6){
    const recall=difficult().filter(id=>bank[id].kind!=='own'&&!bank[id].reading&&!bank[id].track);
    const also=Object.keys(st.stats).filter(id=>bank[id]&&bank[id].kind!=='own'&&!bank[id].reading&&!bank[id].track);
    ids=[...new Set([...recall,...ids.slice(0,2),...shuffle(also),...ids,'mx3','t5','pa9'])].slice(0,5);
  }
  startRound('m'+i,m.title,ids,{mi:i,exam:i===11,from:'home'});
}
function repeatDifficult(){
  const open=difficult();
  const ids=open.length?open.slice(0,6):plan(['pr1','p2','pa7','v11','v9','pp5','p6','v55','mx1','pa14','move3'].filter(id=>bank[id]),5);
  startRound('review',open.length?'Deine Wiederholung':'Frischer Mix',ids,{review:true});
}
function quick(){
  const weak=difficult().filter(id=>['pick','fill','build'].includes(bank[id].kind)&&!bank[id].track&&!bank[id].reading&&!bank[id].sentence);
  const picks=[...weak.slice(0,1),...plan(vocab.map(v=>'v'+v.i),1),...plan(verbs.slice(0,18).map(v=>'p'+v.i),1),...plan(['sf0','sf1','active','who','warm','pa2','pa5','stative','twice'],2)];
  startRound('quick','Nur 2 Minuten',[...new Set(picks)].slice(0,3));
}
function normalize(t=''){
  return String(t).trim().toLowerCase().replace(/[‘’`´]/g,"'").replace(/[.!?…]+$/g,'').trim()
    .replace(/\b(have|has|is|was|were|are|had|do|does|did)n['’]t\b/g,'$1 not')
    .replace(/\b(i|you|we|they)'ve\b/g,'$1 have').replace(/\b(you|we|they)'re\b/g,'$1 are')
    .replace(/\bi'm\b/g,'i am').replace(/^'ve\b/,'have').replace(/\s+/g,' ');
}
function isRight(q,raw,choices,index){
  const actual=normalize(raw);
  return choices.some(a=>{
    let x=actual,y=normalize(a);
    if(!x)return false;
    if(q.forms?.[index]===0)x=x.replace(/^to /,'');
    if(q.forms?.[index]===1&&q.verb===3)return /^was(?:\s*[,|/&-]\s*| (?:or |and |oder |und )?)were$/.test(x);
    if(q.word!==undefined&&!q.gap&&[5,7,10,11,13,14,15,16,19,21,22,25,28,31,33,34,35,39,42,43,44,47,48,51,58,64].includes(q.word))x=x.replace(/^(an?|the) /,'');
    if(q.word===42&&String(raw).trim().replace(/^(an?|the) /i,'')[0]!=='S')return false;
    if(q.verb===31&&q.forms?.[index]===2&&x==='gotten')return true;
    if(x===y)return true;
    if(/^'s\b/.test(x))return ['is','has'].some(v=>x.replace(/^'s\b/,v)===y);
    if(y.includes(' has ')||y.includes(' is '))return ['is','has'].some(v=>x.replace(/'s\b/,' '+v)===y);
    return false;
  });
}
function verdict(q,a){
  if(q.kind==='editor')return a.choice===q.error&&isRight(q,a.values[0],q.answers[0],0);
  if(q.kind==='own')return !!a.self;
  if(q.kind==='match')return a.found.length===q.nums.length;
  if(q.kind==='pick')return a.choice===0;
  if(q.kind==='evidence')return a.choice===Number(q.answers[0][0]);
  if(q.kind==='build')return a.pieces.length===q.blocks.length&&a.pieces.every((x,i)=>x===i);
  return q.answers.every((choices,i)=>isRight(q,a.values[i],choices,i));
}
function inputText(q,a){
  if(q.kind==='own'&&a.paper)return a.wrote?'Auf Papier geschrieben.':'';
  if(q.kind==='editor')return a.choice===undefined?'':q.tokens[a.choice].replace(/[.?!,]$/,'')+' → '+(a.values[0]||'…');
  if(q.kind==='pick')return q.choices[a.choice]||'';
  if(q.kind==='evidence')return a.choice?'Zeile '+a.choice:'';
  if(q.kind==='build')return a.pieces.map(i=>q.blocks[i]).join(' ');
  if(q.kind==='match')return a.found.map(i=>vocab[i].en).join(', ');
  return a.values.join(q.goal==='chat'?'\n':q.kind==='own'?'':' · ').trim();
}
function solution(q){
  if(q.kind==='editor')return q.model;
  if(q.kind==='own')return q.model;
  if(q.kind==='match')return q.nums.map(i=>vocab[i].en+' = '+vocab[i].de).join(' · ');
  if(q.kind==='evidence')return 'Zeile '+q.answers[0][0]+' · '+readings[q.reading].lines[Number(q.answers[0][0])-1];
  if(q.forms)return [verbs[q.verb].inf,verbs[q.verb].past,verbs[q.verb].pp].join(' – ');
  if(q.gap){let i=0;return q.title.replace(/___/g,()=>q.answers[i++]?.[0]||'').replace(/^[a-z]/,x=>x.toUpperCase());}
  return q.answers.map(options=>options[0]).join(' · ');
}
function progress(id,a){
  if(a.saved)return;
  a.saved=true;
  const q=bank[id],was=st.weak[id],entry=st.stats[id]||{count:0,clean:0};
  entry.count++;entry.last=Date.now();entry.latest=a.result;
  if(a.result==='clean'||a.result==='self'){
    entry.clean++;delete st.weak[id];
    if(was)st.reviewCount++;
    if(q.kind!=='own'&&q.word!==undefined&&['v','d'].includes(id[0])){
      ['v','d'].forEach(c=>{if(st.weak[c+q.word]){delete st.weak[c+q.word];st.reviewCount++;}});
    }
  }else if(a.result!=='skip')st.weak[id]=Date.now();
  if(a.result!=='skip')st.stars++;
  if(q.kind==='own'&&!a.paper&&inputText(q,a).trim())st.book[id]={text:inputText(q,a),time:entry.last};
  if(q.kind==='match')st.matched=[...new Set([...st.matched,...a.found])];
  st.stats[id]=entry;save();
}
function showTask(focus=false){
  const r=run(),q=question(),a=attempt();
  $('#task').innerHTML=box(q,a,r);
  $$('.evidence').forEach(el=>{
    const i=Number(el.dataset.do.split(':')[1]);
    el.setAttribute('aria-pressed',String(i===a.choice));
    el.classList.toggle('is-correct',!!a.result&&i===Number(q.answers[0][0]));
    el.classList.toggle('is-wrong',!!a.result&&i===a.choice&&!verdict(q,a));
    el.disabled=!!a.result;
  });
  const flow=$('.flow .bar');
  if(flow){const value=r.pos+(a.result?1:0);flow.setAttribute('aria-valuenow',value);flow.firstElementChild.style.width=percent(value,r.ids.length)+'%';}
  const num=$('#star-count');if(num)num.textContent=st.stars;
  if(focus)focusTask();
}
function focusTask(){
  if(!run()||page!=='play')return;
  const a=attempt();
  const el=a.result?$('#next'):$('#task input:not([readonly])')||$('#task textarea:not([readonly])');
  if(el&&(a.result||matchMedia('(pointer:fine)').matches))el.focus({preventScroll:true});
  if(a.result||a.comparing||a.tries||a.hint){
    const spot=$('#feedback')||$('#compare')||$('#tryfirst');
    if(spot){
      const rect=spot.getBoundingClientRect();
      if(rect.top<0||rect.bottom>innerHeight-35)spot.scrollIntoView({block:'center',behavior:motion()?'smooth':'instant'});
    }
  }
}
function recordInputs(){
  if(page!=='play'||!run())return;
  const a=attempt();
  if(!a||a.result||a.comparing)return;
  $$('#task [data-field]').forEach(el=>{a.values[Number(el.dataset.field)]=el.value;});
}
function empty(q,a){
  if(q.kind==='editor')return a.choice===undefined||!a.values[0]?.trim();
  if(q.kind==='match')return a.found.length!==q.nums.length;
  if(q.kind==='own')return countWords(inputText(q,a))<1;
  if(q.kind==='pick'||q.kind==='evidence')return a.choice===undefined;
  if(q.kind==='build')return a.pieces.length<q.blocks.length;
  return !q.answers.every((_,i)=>a.values[i]?.trim());
}
function evaluateTask(reveal=false){
  const r=run(),q=question(),a=attempt();
  if(a.result||a.comparing)return;
  recordInputs();
  if(!reveal&&empty(q,a)){
    if(q.kind==='own'&&a.paper){toast('Setze das Häkchen, sobald dein Text auf dem Blatt steht.');$('#paper-ready')?.focus();return;}
    toast(({editor:a.choice===undefined?'Tippe erst das falsche Wort an.':'Schreibe die Verbesserung ins Feld.',match:'Finde alle Paare.',pick:'Wähle erst eine Antwort.',evidence:'Wähle oben eine Zeile als Beleg.',build:'Setze erst alle Bausteine ein.'})[q.kind]||'Schreib erst etwas in jedes Feld.');return;
  }
  if(r.exam){a.sealed=true;save();nextStep();return;}
  if(q.kind==='own'){
    a.comparing=true;
    if(reveal)a.helped=true;
    save();showTask(true);return;
  }
  const ok=!reveal&&verdict(q,a);
  if(!reveal&&!ok&&!a.tries){
    a.tries=1;a.wrong=a.choice;a.hint=true;ping('think');save();showTask(true);
    const first=$$('#task input').find((el,i)=>!isRight(q,el.value,q.answers[i],i));
    if(first&&matchMedia('(pointer:fine)').matches){first.focus({preventScroll:true});first.select();}
    return;
  }
  a.result=ok?(a.tries||a.helped?'help':'clean'):'miss';
  if(reveal)a.revealed=true;
  progress(q.id,a);iveDoneIt(ok);showTask(true);
}
function iveDoneIt(ok){
  if(ok){ping('yes');confetti(true);}else ping('think');
}
function selfCheck(ok){
  const a=attempt(),q=question();
  if(!a.comparing||a.result)return;
  if(!inputText(q,a).trim()&&ok){toast(a.paper?'Gehe auf „Überarbeiten“ und bestätige deinen fertigen Text.':'Schreib zuerst deinen eigenen Versuch.');return;}
  a.self=ok;
  a.result=ok?(a.helped?'help':'self'):'miss';
  a.comparing=false;progress(q.id,a);iveDoneIt(ok);showTask(true);
}
function nextStep(){
  const r=run(),a=attempt();
  if(!(a.result||a.sealed))return;
  if(r.pos===r.ids.length-1){
    if(r.exam){
      r.reviewing=true;save();go('mark',false);return;
    }
    finishRound();
  }else{r.pos++;initAnswer();save();render(true);}
}
function finishRound(){
  const r=run();
  if(r.exam){
    r.ids.forEach((id,i)=>{
      const q=bank[id],a=r.answers[i];
      if(q.kind==='own')a.result=a.self?'self':'miss';
      else a.result=verdict(q,a)?'clean':'miss';
      progress(id,a);
    });
  }
  const result={...r,when:Date.now()};
  if(r.mi!==undefined){result.fresh=!st.done[r.mi];st.done[r.mi]=true;}
  if(r.key==='clock')st.done.clock=(Number(st.done.clock)||0)+1;
  delete st.runs[active];
  st.last=result;
  if(r.exam)st.exam=result;
  active=null;save();go('finish',false);ping('win');confetti();
}
function pause(){
  recordInputs();save();const from=run()?.from||'home';
  active=null;go(from);toast(permanent?'Gespeichert. Du kannst hier weitermachen.':'Für diese Sitzung gemerkt.');
}
function choosePair(side,n){
  const a=attempt(),q=question();
  if(a.result||a.found.includes(n))return;
  a.pairError=false;
  a[side]=a[side]===n?undefined:n;
  if(a.en!==undefined&&a.de!==undefined){
    if(a.en===a.de){
      a.found.push(n);ping('tap');
    }else{
      a.tries++;a.pairError=true;ping('think');
    }
    delete a.en;delete a.de;
    if(a.found.length===q.nums.length){evaluateTask();return;}
  }
  save();showTask();
}
function partialHint(q,a){
  if(q.kind==='editor')return (a.tries?(a.choice===q.error?'Das Wort hast du gefunden. ':'Schau, welches Wort du gewählt hast. '):'')+q.hint;
  if(q.id==='c3')return q.hint;
  if(q.word!==undefined&&a.values[0]?.trim()){
    const raw=normalize(a.values[0]).replace(/^to /,''),target=normalize(vocab[q.word].word);
    if(q.word===42&&raw==='scot')return 'Fast! Eine Nationalität beginnt im Englischen mit einem Großbuchstaben.';
    if(target===raw&&q.gap)return 'Im Satz brauchst du hier die Form ohne „to“.';
    if(raw.length>1){
      let same=0;while(same<target.length&&target[same]===raw[same])same++;
      if(same>=2&&same<target.length)return '„'+target.slice(0,same)+'“ stimmt schon. Prüfe den nächsten Buchstaben. '+q.hint;
    }
  }
  if(q.forms)return q.hint;
  const text=normalize(inputText(q,a));
  if(/\b(have|has|is|are|was|were|been) (saw|went|wrote|ate|took|wore|stole|sang|spoke)\b/.test(text))return 'Du hast eine zweite Verbform benutzt. Hier brauchst du die dritte. '+q.hint;
  if(q.tag==='voice'&&/been \w+ing\b/.test(text))return 'Prüfe das Wort hinter been. Im Passiv folgt die dritte Form des Verbs.';
  return q.hint;
}

function playBody(){
  if(lessons.pending(run()))return lessons.screen(run());
  const r=run(),q=question(),a=attempt(),m=missions[r.mi],key=episodeKey(q),reading=storyText(key);
  let extra='';
  if(reading){
    extra='<aside class="surface passage"><div class="overline">'+ic('book',18)+' '+esc(reading.source)+'</div><h2 lang="en">'+esc(reading.title)+'</h2>'+
      storyPanel(key,q,r.exam)+'</aside>';
  }
  if(q.track){
    const t=tracks[q.track];
    extra='<aside class="surface track"><div class="row">'+ness(3,'tiny')+'<div><div class="overline">Hörspur · Englisch</div><h3 lang="en">'+esc(t.label)+'</h3></div></div>'+
    '<audio preload="metadata" controls aria-label="Englische Aufnahme" src="'+recording(q.track)+'"></audio><div class="row between"><small>Tippe zum Anhören auf Play.</small>'+
    btn('slower','Langsamer','textbtn','timer','aria-pressed="false"')+'</div>'+
    (r.exam?'':'<details class="transcript"><summary>Text zum Vergleichen · als Hilfe</summary><p lang="en">'+esc(t.text)+'</p></details>')+'</aside>';
  }
  return '<header class="playheader"><div class="playtop">'+iconBtn('pause','x','Speichern & zur Übersicht')+
    '<div class="flow"><div class="between row"><strong>'+esc(r.title)+'</strong><span>'+(r.pos+1)+' / '+r.ids.length+'</span></div>'+bar(r.pos+(a.result?1:0),r.ids.length)+'</div>'+
    '<div class="counter">'+ic('star')+'<span id="star-count">'+st.stars+'</span></div>'+iconBtn('sfx',st.sound?'sound':'muted',st.sound?'Spieltöne aus':'Spieltöne an','iconbtn sound')+'</div></header>'+
    '<main class="playwrap '+(reading?'withreading':'')+'">'+
    (r.pos===0&&m?'<div class="talk">'+ness(r.exam?4:1,'tiny')+'<p>'+esc(m.intro)+'</p></div>':r.exam?'<div class="examlabel">'+ic('shield',17)+' Mini-Probe · Auswertung am Ende</div>':'')+
    '<div class="desk">'+extra+'<div id="task" class="surface question"></div></div>'+
    '<div class="under">'+btn('pause','Pause & speichern','link','coffee')+
    (r.exam?'':btn('lesson:explain','Noch mal erklären','link','hint')+btn('notes','Merkhilfe','link','book'))+'</div></main>';
}
function gapTitle(q,a){
  const parts=q.title.split('___');
  return parts.map((p,i)=>esc(p)+(i<parts.length-1?'<span class="blank">'+(parts.length>2?i+1:'')+'</span>':'')).join('');
}
function fields(q,a){
  const cls=(q.forms?'trio ':'')+(q.sentence?'bigsentence ':'');
  return '<div class="inputs '+cls+'">'+q.answers.map((choices,i)=>{
    const right=isRight(q,a.values[i],choices,i);
    const status=a.result||a.tries?(right?'correct':'wrong'):'';
    const label=q.labels?.[i]||(q.answers.length>1?'Lücke '+(i+1):'Deine Antwort');
    const ph=q.sentence?'Dein ganzer englischer Satz …':q.word!==undefined?'Auf Englisch …':q.forms?label:'Hier eintippen …';
    return '<label class="'+status+'">'+(q.answers.length>1?'<span>'+esc(label)+'</span>':'')+
      '<input data-field="'+i+'" aria-label="'+esc(label)+'" type="text" lang="en" autocapitalize="'+(q.sentence?'sentences':'none')+'" autocorrect="off" autocomplete="off" spellcheck="false" value="'+esc(a.values[i])+'" placeholder="'+esc(ph)+'" '+(a.result?'readonly':'')+'></label>';
  }).join('')+'</div>';
}
function choiceBox(q,a){
  return '<div class="options">'+a.order.map((value,i)=>{
    const right=a.result&&value===0;
    const selected=a.choice===value;
    const c=right?'correct':selected&&(a.result||a.tries&&a.wrong===value)?'wrong':selected?'selected':'';
    return btn('choose:'+value,'<span class="number">'+(right?ic('check',18):String.fromCharCode(i+65))+'</span><span>'+esc(q.choices[value])+'</span>','option '+c,'','aria-pressed="'+selected+'" '+(a.result?'disabled':''));
  }).join('')+'</div>';
}
function matchBoard(q,a){
  return '<div class="board">'+['en','de'].map((side,i)=>'<div class="column">'+a[i?'right':'left'].map(n=>{
    const f=a.found.includes(n);
    return btn('pair:'+side+':'+n,(f?ic('check',17):'')+esc(vocab[n][side]),'pair '+(f?'found':a[side]===n?'selected':''),'','aria-pressed="'+(a[side]===n)+'" '+(f||a.result?'disabled':''));
  }).join('')+'</div>').join('')+'</div><p class="paircount">'+(a.pairError?'Fast! Probiere ein anderes Paar. ':a.result?'':'')+a.found.length+' von '+q.nums.length+' Paaren</p>';
}
function builder(q,a){
  const locked=a.result?'disabled':'';
  return '<div class="builder">'+(a.pieces.length?a.pieces.map((n,i)=>btn('take:'+i,esc(q.blocks[n]),'chip placed','',locked)).join(''):'<span>Hier entsteht dein Satz …</span>')+'</div><div class="supply">'+a.order.map(n=>btn('put:'+n,esc(q.blocks[n]),'chip '+(a.pieces.includes(n)?'used':''),'',a.pieces.includes(n)?'disabled':locked)).join('')+'</div>';
}
function compose(q,a){
  const chat=q.goal==='chat',short=['evidence','sentence'].includes(q.goal);
  const readonly=a.comparing||a.result;
  const inputs=Array.from({length:chat?6:1},(_,i)=>{
    const label=chat?(i%2?'Du':'Sam'):'Dein Text';
    const ph=chat?(i%2?'Deine Antwort …':'Sams Nachricht …'):q.goal==='german'?'Schreib hier deine Nachricht …':short?'Deine Antwort auf Englisch …':'Write your text here …';
    return '<label class="'+(chat?'bubble who'+i%2:'writefield')+'">'+(chat?'<b>'+label+'</b>':'')+'<textarea lang="'+(q.goal==='german'?'de':'en')+'" aria-label="'+esc(label)+(chat?' '+(i+1):'')+'" data-field="'+i+'" rows="'+(chat?2:short?3:q.goal==='blog'?10:6)+'" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="'+esc(ph)+'" '+(readonly?'readonly':'')+'>'+esc(a.values[i])+'</textarea></label>';
  }).join('');
  const intro=(q.sourceText&&q.id!=='legend'?'<details open class="source"><summary>Die Geschichte ein- oder ausblenden</summary><p lang="en">'+esc(q.sourceText)+'</p></details>':'')+
    (q.facts?'<div class="facts">'+ic('pin',17)+esc(q.facts)+'</div>':'');
  if(a.paper)return intro+handwriting(q,a,readonly);
  return intro+(readonly?'':btn('writePaper','Auf Papier schreiben','textbtn pen-choice','pen'))+
    '<div class="'+(chat?'phone':'writing')+'">'+inputs+'</div><div class="row between writemeta"><span id="words">'+wordMeter(q,a)+'</span>'+
    (st.book[q.id]&&!readonly&&!run().exam?btn('previous','Letzter Text','textbtn','book'):'<small>'+(run().exam?'Vergleich am Ende':'Mit Selbstcheck')+'</small>')+'</div>'+
    (readonly||run().exam?'':writingCoach.panel(q,a));
}
function wordMeter(q,a){
  const n=countWords(a.values.join(' '));
  return n+(n===1?' Wort':' Wörter')+(q.goal==='chat'?' · '+a.values.filter(s=>s?.trim()).length+' / 6 Nachrichten':'');
}
// Kurze, lokale Prüffragen zu häufigen Mustern. Die eigene Einschätzung zählt.
function containsWord(text,i){
  const v=vocab[i],tokens=text.match(/[a-z]+/g)||[];
  const [base,...other]=v.word.toLowerCase().split(' ');
  let forms=new Set([base,base+'s',base+'es',base+'d',base+'ed',base+'ing',base.replace(/e$/,'')+'ing',base.replace(/y$/,'ies')]);
  if(base==='be')forms=new Set(['be','being','is','am','are','was','were','been','s']);
  if(base==='ban'){forms.add('banned');forms.add('banning');}
  const verb=verbs.find(v=>v.inf.split(' ')[0]===base);
  if(verb){forms.add(verb.past.split(' ')[0]);forms.add(verb.pp.split(' ')[0]);}
  const start=tokens.findIndex(w=>forms.has(w));
  return start>=0&&other.every(w=>tokens.includes(w,start+1));
}
function coachNotes(q,text,values=[]){
  let notes=[];
  if(q.goal==='german')return [];
  const t=normalize(text);
  const expanded=t.replace(/'s\b/g,' has');
  const past=t.match(/\b(?:have|has|been|was|were|is|are|'s) (?:never |ever |already |just |not |always )*(saw|wrote|went|ate|spoke|took|gave|knew|sang|wore|broke|chose|stole|swam|drank|did|rang|forgot|began|threw|drove|rode|fell|flew|ran|came|drew|hid|grew|became|rose)\b/);
  const hasPerfect=/\b(?:have|has)\b/.test(expanded);
  const hasBeen=/\b(?:have|has) (?:[a-z]+ ){0,3}been\b/.test(expanded);
  const continuous=/\bbeen (?:[a-z]+ ){0,2}[a-z]+ing\b/.test(expanded);
  if(/\b(i|you|we|they) has\b|\b(he|she|it) have\b/.test(t))notes.push('Prüfe have und has. Zu he, she, it und einem einzelnen Namen passt has. Zu I, you, we und they passt have.');
  if(/\bsince (\d+|one|two|three|four|five|six|seven|eight|nine|ten|a few|many|several|a|an) (minutes?|hours?|days?|weeks?|months?|years?)\b/.test(t)&&!/\bago\b/.test(t))notes.push('Vor einer Zeitspanne wie two hours steht for.');
  if(/\bfor (yesterday|monday|tuesday|wednesday|thursday|friday|saturday|sunday|last |\d{4}\b)/.test(t))notes.push('Meinst du „seit“ mit einem Startpunkt? Dann prüfe since.');
  if(past)notes.push('Prüfe die dritte Form nach dem Hilfsverb. Zu „'+past[1]+'“ gehört „'+verbs.find(b=>b.past===past[1]).pp+'“.');
  if(/\b(have|has) been knowing\b/.test(expanded))notes.push('know beschreibt einen Zustand. Versuche have known oder has known.');
  const missingBeen=/\b(have|has) (?:not )?(traveling|travelling|waiting|looking|playing|learning|visiting|writing|watching|practising|practicing|searching|working|running|singing|reading|swimming)\b/.test(t);
  if(missingBeen)notes.push('Fehlt vor der -ing-Form noch been?');
  if(q.id==='own1'&&!hasPerfect)notes.push('Wie drückst du das Erlebnis aus? Suche in deinem Satz nach have oder has und der dritten Verbform.');
  if(q.id==='own2'||q.goal==='chat'){
    if(!missingBeen&&(!hasBeen||!continuous))notes.push('Wo betonst du die Dauer? Probiere einen Satz mit have oder has, dann been und ein Verb mit -ing.');
    if(q.id==='own2'&&!/\b(?:since|for)\b/.test(t))notes.push('Ergänze einen Startpunkt mit since oder eine Dauer mit for.');
  }
  if(q.id==='own3'&&!/\b(am|is|are)\b|'s\b/.test(t))notes.push('Was wird getragen oder gegessen? Prüfe, ob eine Form von be in der Gegenwart und die dritte Verbform zusammenstehen.');
  if(q.id==='own4'){
    if(!/\b(?:was|were)\b/.test(t))notes.push('Stelle den Fund an den Satzanfang. Brauchst du was oder were?');
    if(!/\bby\b/.test(t))notes.push('Wer hat es gefunden? Ergänze die Person mit by.');
    if(!/\byesterday\b/.test(t))notes.push('Mach noch deutlich, dass die Entdeckung gestern war.');
  }
  if(q.id==='own5'){
    if(!hasBeen||continuous)notes.push('Was wurde verändert? Suche die Kette have oder has + been + dritte Form, etwa has been built.');
    if(!/\bsince monday\b/.test(t))notes.push('Der Startpunkt ist Montag. Überprüfe, wo du since Monday ergänzen kannst.');
  }
  if(q.word!==undefined&&!containsWord(t,q.word))notes.push('Wo steckt „'+vocab[q.word].en+'“ in deinem Satz? Schau auch auf die Schreibweise und die passende Form.');
  if(/\b(edinburg|edinburh|edinbourgh|edimburgh|scottland)\b/.test(t))notes.push('Prüfe die Schreibweise von Edinburgh und Scotland.');
  if(/\bi\b/.test(text))notes.push('Schreibe das englische I immer groß.');
  if(/\b(scotland|scottish|edinburgh|glasgow|loch ness|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/.test(text))notes.push('Schreibe Ortsnamen, Nationalitäten und Wochentage im Englischen groß.');
  if(q.goal==='evidence'&&!/(lines?|zeile|[“"‘]|\bl\.|\bll\.|\(\d)/i.test(text))notes.push('Woher weißt du das? Ergänze eine Zeilenangabe oder ein kurzes Zitat.');
  if(q.goal==='blog'&&!/\n/.test(text))notes.push('Teile deinen Text in Einleitung, Besuchstipps und Schluss.');
  if(q.goal==='blog'&&!hasPerfect)notes.push('Wo ist dein Present Perfect? Du kannst mit „Have you ever …?“ nach einer Erfahrung fragen.');
  if(q.goal==='chat'&&(values.length?values:text.split('\n')).filter(l=>l?.trim()).length<6)notes.push('Fülle alle sechs Sprechblasen aus.');
  if(text&&(!/[.!?”"’)]$/.test(text.trim())||/^[a-z]/.test(text.trim())))notes.push('Prüfe den großen Satzanfang und das Satzzeichen am Ende.');
  return [...new Set(notes)].slice(0,4);
}
function comparison(q,a,examIndex){
  const exam=Number.isInteger(examIndex);
  const text=inputText(q,a);
  const help=a.paper?[]:coachNotes(q,text,a.values);
  return '<div class="compare" id="'+(exam?'compare'+examIndex:'compare')+'">'+
    '<div class="row"><h3>Dein Selbstcheck</h3>'+ic('pen',19)+'</div><p class="muted">'+(a.paper?'Leg dein Blatt neben das Beispiel. Lies deinen Text laut und prüfe die Punkte unten.':'Vergleiche Inhalt und Form. Andere Formulierungen sind möglich.')+'</p>'+
    (help.length?'<div class="tip"><b>Schau hier noch einmal hin</b><ul>'+help.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></div>':'')+
    '<div class="example"><b>Eine mögliche Lösung</b><p lang="'+(q.goal==='german'?'de':'en')+'">'+esc(q.model)+'</p></div>'+
    '<div class="checks">'+q.checks.map((s,i)=>'<label><input type="checkbox" data-tick="'+i+'" '+(a.ticks?.[i]?'checked':'')+' '+(exam?'data-exam="'+examIndex+'"':'')+'><span>'+esc(s)+'</span></label>').join('')+'</div>'+
    (exam?'<div class="row">'+btn('mark:'+examIndex+':1','Passt für mich','btn '+(a.self===true?'':'ghost'),'check')+btn('mark:'+examIndex+':0','Nochmal üben','btn '+(a.self===false?'':'ghost'),'retry')+'</div>':
    '<div class="row">'+btn('revise','Überarbeiten','btn ghost','pen')+btn('self:0','Nochmal üben','btn soft','retry')+btn('self:1','Passt für mich','btn','check','id="accept"')+'</div>')+'</div>';
}
function feedback(q,a){
  const ok=['clean','help','self'].includes(a.result),self=q.kind==='own',learned=a.result==='help';
  let heading=ok?(self?'Verglichen und geschafft!':learned?'Jetzt stimmt’s!':['Genau richtig!','Nice work!','Das sitzt!','Brilliant!'][run().pos%4]):self?'Zum Weiterüben gemerkt':'Schau dir die Lösung an';
  const punctuation=q.sentence&&ok&&(!/[.!?]$/.test(a.values[0]?.trim())||/^[a-z]/.test(a.values[0]?.trim()))?' Denk beim Schreiben noch an den großen Satzanfang und den Punkt.':'';
  return '<div id="feedback" aria-live="polite" class="feedback '+(ok?'win':'study')+'">'+ness(ok?2:4,'tiny')+'<div><h3>'+heading+'</h3>'+
    (self?'<p>'+esc(a.paper?(a.result==='self'?'Dein Text auf Papier zählt für diese Runde. Gut aufheben!':'Diese Aufgabe ist zum Wiederholen vorgemerkt.'):a.result==='self'?'Dein Text liegt jetzt im Lernheft.':learned?'Dein Text liegt im Lernheft. Für einen Versuch ohne Hilfe ist die Aufgabe vorgemerkt.':'Die Aufgabe kommt in deine Wiederholung.')+'</p>':
    '<div class="solution"><b>'+esc(solution(q))+'</b>'+(q.sound?audioBtn(q.sound,'Lösung anhören'):'')+'</div>'+
    (solution(q)!==q.why||punctuation?'<p>'+esc((solution(q)===q.why?'':q.why)+punctuation)+'</p>':'')+
    (learned||a.result==='miss'?'<small>Für später vorgemerkt. Beim nächsten Mal probierst du es ohne Hilfe.</small>':''))+'</div></div>';
}
function box(q,a,r){
  const self=q.kind==='own',match=q.kind==='match',ev=q.kind==='evidence',done=!!a.result;
  const heading=q.kind==='editor'?'Wo ist der Fehler?':ev?'Dein Beleg':q.kind==='fill'?gapTitle(q,a):esc(q.title);
  const cue=q.cue||(q.kind==='build'?'Tippe die Bausteine in der richtigen Reihenfolge an. Zum Entfernen nochmal antippen.':match?'':ev?'Tippe im Text die passende Zeile an.':'Wähle die passende Antwort.');
  const last=r.pos+1===r.ids.length;
  const html='<div class="row between topictag"><span class="overline">'+esc(names[q.tag])+(q.ref?' · '+esc(q.ref):'')+'</span>'+
    (q.word!==undefined&&!r.exam?iconBtn('bookmark:'+q.word,'heart',st.starred.includes(q.word)?'Wort von Merkliste nehmen':'Wort merken','iconbtn fav '+(st.starred.includes(q.word)?'loved':'')):'')+'</div>'+
    '<h2>'+heading+'</h2>'+(ev?'<div class="linechoice">'+(a.choice?'Zeile '+a.choice+' · '+esc(readings[q.reading].lines[a.choice-1]):cue)+'</div>':cue?'<p class="cue">'+esc(cue)+'</p>':'')+
    (q.reading&&!ev&&!r.exam?readQuestion(q):'')+
    (q.dictate?btn('hear:'+q.sound,'Wort abspielen','btn soft say','sound'):'')+
    (q.kind==='editor'?editor(q,a):q.kind==='fill'?fields(q,a):q.kind==='pick'?choiceBox(q,a):match?matchBoard(q,a):q.kind==='build'?builder(q,a):self?compose(q,a):'')+
    (done?feedback(q,a):a.comparing?comparison(q,a):a.hint?'<div class="tip" id="tryfirst" role="status">'+ic('hint')+'<div><b>'+(a.tries?'Noch ein Versuch!':'Nessies Tipp')+'</b><p>'+esc(partialHint(q,a))+'</p></div></div>':'');
  if(a.comparing)return html;
  const controls=done?btn('next',last?'Runde abschließen':'Weiter','btn','play','id="next"'):r.exam?btn('submit',last?'Zur Auswertung':'Antwort speichern','btn','check','id="submit"'):
    (a.hint||a.tries?btn('reveal',self?'Beispiel zeigen':'Lösung zeigen','link','book'):btn('hint','Tipp','link','hint'))+
    (match?'':btn('submit',self?'Text vergleichen':a.tries?'Nochmal prüfen':'Prüfen','btn','check','id="submit"'));
  return html+'<div class="bottom '+(done||r.exam?'right':'')+'">'+(r.exam&&r.pos>0?btn('backTask','Vorige Aufgabe','link'):'')+controls+'</div>';
}

function examMark(){
  const r=run(),manual=r.ids.filter(id=>bank[id].kind==='own').length;
  const points=r.ids.filter((id,i)=>bank[id].kind!=='own'&&verdict(bank[id],r.answers[i])).length;
  return '<main class="narrow"><div class="pagehead"><div><div class="overline">Deine Probe</div><h1>Auswertung</h1><p>'+points+' von '+(r.ids.length-manual)+' geschlossenen Aufgaben richtig. '+manual+' freie Antwort'+(manual===1?' folgt':'en folgen')+' zum Selbstcheck.</p></div>'+ness(4,'pagepal')+'</div>'+
    r.ids.map((id,i)=>{
      const q=bank[id],a=r.answers[i],open=q.kind==='own',ok=verdict(q,a);
      return '<section class="surface marking"><div class="overline">'+(i+1)+' · '+esc(names[q.tag])+'</div><h3>'+esc(q.title)+'</h3>'+
      '<div class="written"><b>Dein Versuch</b><p>'+esc(inputText(q,a))+'</p></div>'+
      (open?comparison(q,a,i):'<div class="marknote '+(ok?'win':'study')+'">'+ic(ok?'check':'hint')+'<div><b>'+esc(solution(q))+'</b>'+(q.why!==solution(q)?'<p>'+esc(q.why)+'</p>':'')+'</div></div>')+'</section>';
    }).join('')+'<div class="row center endrow">'+btn('finishTest','Auswertung abschließen','btn','check')+'</div></main>';
}
function finishPage(){
  const r=st.last,mi=r.mi,m=missions[mi],d=mi>=6?1:0,n=nextMission(d);
  const own=r.ids.filter(id=>bank[id].kind==='own').length;
  let right=0,review=[];
  r.answers.forEach((a,i)=>{if(a.result==='clean')right++;if(['help','miss'].includes(a.result))review.push(r.ids[i]);});
  const code=m?'<div class="newletter"><span class="tile earned">'+codeLetters[d][mi%6]+'</span><b>'+(r.fresh?'Buchstabe gefunden!':'Noch einmal geschafft!')+'</b></div>':'';
  const next=m?(n===undefined?btn('code:'+d,st.solved[d]?'Zur Belohnung':'Code knacken','btn gold','key'):btn('mission:'+n,'Nächste Mission','btn','play')):btn('nav:'+(r.from==='train'?'train':'home'),r.from==='train'?'Zum Training':'Zum Abenteuer','btn','map');
  const more=r.key==='clock'?btn('lesson:clock',st.done.clock%2===1?'Zur Rückfahrt':'Noch eine Fahrt','btn ghost','retry'):r.returnTo?btn(r.returnTo,'Neue Runde','btn ghost','retry'):'';
  const extra=m||r.pack!==undefined?packInvite():'';
  const total=r.ids.length;
  return '<main class="narrow finish"><section class="surface center">'+ness(5,'winner')+'<span class="overline">'+esc(r.title)+'</span><h1>'+(m?'Mission geschafft!':'Gut gemacht'+(nickname?', '+esc(nickname):'')+'!')+'</h1>'+code+
    (m?'<p>'+esc(m.outro)+'</p>':r.key==='clock'?'<div class="ls-stamp">'+ic('timer')+' '+(st.done.clock%2===1?'Hinfahrt geschafft!':'Zurück am Bahnhof!')+'</div><p>Sag zum Abschied einmal, seit wann du wartest (<b>since</b>), und einmal, wie lange (<b>for</b>).'+(st.done.clock===1?' Auf der Rückfahrt warten sieben neue Rätsel auf dich.':'')+'</p>':'')+
    '<div class="scores"><div>'+ic('star',24)+'<strong>+'+total+'</strong><span>Sterne</span></div>'+
    (total>own?'<div><strong>'+right+' / '+(total-own)+'</strong><span>'+(r.exam?'richtig':'ohne Hilfe')+'</span></div>':'')+
    (own?'<div><strong>'+own+'</strong><span>Selbstcheck'+(own===1?'':'s')+'</span></div>':'')+
    '<div><strong>'+review.length+'</strong><span>zum Üben</span></div></div>'+
    (review.length?'<p class="muted">Diese Aufgaben bleiben für dich vorgemerkt. Du kannst sie gleich oder später noch einmal üben.</p>':'')+
    (m?paperInvite(mi):r.key==='clock'?lessons.paperTicket():'')+'<div class="row center">'+(review.length?btn('again','Kniffliges wiederholen','btn soft','retry'):'')+more+next+'</div>'+extra+
    (m||r.from==='train'?'<div class="row center space">'+btn('nav:home','Zur Übersicht','link','map')+btn('rest','Kleine Pause','link','coffee')+'</div>':'')+'</section>'+
    '<details class="surface recap"><summary>Deine Antworten ansehen</summary>'+recap(r)+'</details></main>';
}
function recap(r){
  return r.ids.map((id,i)=>{
    const q=bank[id],a=r.answers[i];
    return '<div class="recapitem"><span class="overline">'+esc(names[q.tag])+' · '+({clean:'Richtig',help:'Mit Hilfe',self:'Selbstcheck',miss:'Nochmal üben'})[a.result]+'</span><b>'+esc(q.title)+'</b><p class="written">'+esc(inputText(q,a)||'Lösung angeschaut')+'</p>'+
      '<p><b>'+(q.kind==='own'?'Beispiel':'Lösung')+'</b> · '+esc(solution(q))+'</p>'+
      (q.why&&q.why!==solution(q)?'<p class="muted">'+esc(q.why)+'</p>':'')+'</div>';
  }).join('');
}
function playClick(cmd,arg,z){
  const r=run();
  if(!r)return;
  const q=question(),a=attempt();
  if(cmd==='mark'){
    r.answers[Number(arg)].self=z==='1';save();
    const spot=$('#compare'+arg);
    spot.outerHTML=comparison(bank[r.ids[arg]],r.answers[arg],Number(arg));
    return;
  }
  if(cmd==='finishTest'){
    const left=r.ids.findIndex((id,i)=>bank[id].kind==='own'&&r.answers[i].self===undefined);
    if(left>=0){toast('Bitte schätze deine freie Antwort noch ein.');$('#compare'+left).scrollIntoView({block:'center'});return;}
    finishRound();return;
  }
  if(cmd==='slower'){
    const audio=$('audio');audio.playbackRate=audio.playbackRate===1?.8:1;
    const slow=audio.playbackRate<1;
    const el=$('[data-do="slower"]');
    el.innerHTML=ic('timer')+(slow?'Normaltempo':'Langsamer');el.setAttribute('aria-pressed',String(slow));return;
  }
  if(cmd==='pause'){pause();return;}
  if(!$('#task'))return;
  if(cmd==='next'){nextStep();return;}
  if(cmd==='previous'){
    if(!a.result){a.helped=true;save();}
    modal('Dein letzter Text','<div class="written">'+esc(st.book[q.id].text)+'</div><p>Versuch es diesmal mit deinen eigenen neuen Ideen.</p>');return;
  }
  if(cmd==='notes'){
    if(!a.result){a.helped=true;save();}
    modal('Kurz nachgeschlagen',ruleSheet(),true);return;
  }
  if(a.result)return;
  recordInputs();
  if(cmd==='writePaper'&&q.kind==='own'&&!a.comparing){a.paper=!a.paper;a.wrote=false;save();showTask();return;}
  if(cmd==='submit'){evaluateTask();return;}
  if(cmd==='reveal'){evaluateTask(true);return;}
  if(cmd==='self'){selfCheck(arg==='1');return;}
  if(cmd==='backTask'){r.pos=Math.max(0,r.pos-1);save();render(true);return;}
  if(cmd==='pair'){choosePair(arg,Number(z));return;}
  if(cmd==='hint'){a.hint=true;a.helped=true;ping('note');}
  else if(cmd==='revise'){a.comparing=false;delete a.ticks;if(a.paper)a.wrote=false;}
  else if(cmd==='choose'){
    a.choice=Number(arg);ping('note');
  }else if(cmd==='put'){
    if(!a.pieces.includes(Number(arg)))a.pieces.push(Number(arg));
    ping('note');
  }else if(cmd==='take'){a.pieces.splice(Number(arg),1);ping('tap');}
  else return;
  save();showTask(cmd==='revise'||cmd==='hint');
  if(cmd==='choose'&&q.kind==='editor'&&matchMedia('(pointer:fine)').matches)$('#task input')?.focus({preventScroll:true});
  if(cmd==='choose'&&q.kind==='evidence'&&matchMedia('(max-width:780px)').matches)$('#task').scrollIntoView({block:'nearest'});
}

function editor(q,a){
  const done=!!a.result,active=a.choice!==undefined;
  const line=q.tokens.map((token,i)=>{
    const selected=a.choice===i;
    const good=i===q.error;
    const mark=done?(good?' fixed':''):selected?' chosen':'';
    const word=done&&good?token.replace(q.old,q.answers[0][0]):token;
    return btn('choose:'+i,esc(word),'fragment'+mark,'','aria-pressed="'+selected+'" lang="en" '+(done?'disabled':''));
  }).join(' ');
  const card='<div class="proof"><div class="row">'+ness(done?2:1,'tiny')+'<b>'+(done?'So stimmt der Satz':'Nessies Entwurf')+'</b></div><div class="fragments">'+line+'</div></div>';
  if(!active)return card;
  const correct=verdict(q,a);
  const old=q.tokens[a.choice].replace(/[.?!,]$/,'');
  const label='Statt „'+old+'“ schreibe ich';
  return card+'<div class="inputs"><label class="'+(a.tries||done?(correct?'correct':'wrong'):'')+'"><span>'+esc(label)+'</span><input lang="en" data-field="0" aria-label="'+esc(label)+'" type="text" placeholder="Ein englisches Wort …" value="'+esc(a.values[0])+'" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" '+(done?'readonly':'')+'></label></div>';
}
