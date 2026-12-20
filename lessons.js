// Lernstationen vor den Aufgaben. In den Beispielen gibt es weder Punkte noch Fehlversuche.
const lessons=(()=>{
  const topics={
    words:['Wortschatz','Hören, abdecken, erinnern',0,'spell'],
    worduse:['Eigene Sätze','Vom Wort zum Satz',10,'wordsent'],
    verbs:['Irregular verbs','Ein Verb, drei Formen',1,'first'],
    perfect:['Zeiten entdecken','Gestern oder bis heute?',2,'perfect'],
    progressive:['Zeiten entdecken','Ergebnis oder Dauer?',2,'progressive'],
    since:['Since oder for?','Startpunkt oder Dauer?',2,'since'],
    passive:['Passiv','Was passiert mit der Sache?',3,'passive'],
    transform:['Aktiv ins Passiv','Stell den Satz um',7,'move'],
    mix:['Zeiten vergleichen','Wer macht hier was?',8,'mix'],
    read:['Reading','Finde den Beweis im Text',9,'reading4'],
    listen:['Listening','Hör auf die wichtigen Wörter',4,'listening1'],
    retell:['Retelling','Erzähl es mit eigenen Worten',4,'single-legend'],
    german:['Mediation','Was muss dein Freund wissen?',8,'listening3'],
    chat:['Writing · Chat','So entsteht ein Gespräch',5,'single-chat'],
    blog:['Writing · Reisetipp','Mach Lust auf einen Ort',10,'single-blog'],
    edit:['Fehlerpost','Spür den Fehler auf',1,'edit'],
    exam:['Vor der Probe','Dein Plan für die Probe',11,'test'],
    family:['Familienquiz','Zusammen warm werden',0,'duo']
  };
  const course={perfect:'perfect',progressive:'progressive',since:'since',passive:'passive',move:'transform',mix:'mix'};
  const capital=t=>t[0].toUpperCase()+t.slice(1);
  function topic(q){
    if(q.word!==undefined)return q.goal==='sentence'?'worduse':'words';
    if(q.id==='own1')return 'perfect';
    if(q.id==='own2')return 'progressive';
    if(/^own[345]$/.test(q.id))return 'passive';
    if(q.tag==='time')return ['twice','stative','pr9','pr10'].includes(q.id)?'perfect':'progressive';
    if(q.tag==='voice')return q.sentence||q.id==='who'?'transform':'passive';
    if(q.tag==='retell')return q.goal==='german'?'german':'retell';
    if(q.tag==='write')return q.goal==='chat'?'chat':'blog';
    return q.tag;
  }
  function section(r,i){
    if(r.exam)return 'exam';
    const k=r.key.startsWith('tr-')?r.key.slice(3):'';
    return Object.hasOwn(course,k)?course[k]:topic(bank[r.ids[i]]);
  }
  function pending(r){
    const a=r?.answers[r.pos];
    if(!a||r.reviewing||a.briefed||a.result||a.sealed||a.tries||a.hint||a.comparing||a.wrote||a.paper||
      a.values?.some(Boolean)||a.choice!==undefined||a.pieces?.length||a.found?.length||a.ticks)return false;
    const here=section(r,r.pos);
    return !r.ids.slice(0,r.pos).some((_,i)=>section(r,i)===here);
  }
  function cards(kind,ids){
    const nums=ids.flatMap(id=>{
      const q=bank[id];
      if(kind==='verbs')return q?.verb===undefined?[]:[q.verb];
      if(!q||!['words','worduse'].includes(topic(q)))return [];
      return q.nums??(q.word!==undefined?[q.word]:q.id==='hello'?[16]:[]);
    });
    return [...new Set(nums)];
  }
  // Farben werden immer von Wörtern und einer lesbaren Regel begleitet.
  const part=(text,role='')=>role?'<span class="ls-'+role+'">'+esc(text)+'</span>':esc(text);
  const aux=t=>part(t,'aux'),verb=t=>part(t,'verb'),when=t=>part(t,'when');
  const example=(line,sub='')=>'<div class="ls-example"><div lang="en" class="ls-english">'+line+'</div>'+
    (sub?'<p>'+sub+'</p>':'')+'</div>';
  const tip=(text)=>'<div class="ls-tip">'+ic('hint',20)+'<span>'+text+'</span></div>';
  const rule=(title,text)=>'<div class="ls-rule"><strong>'+title+'</strong><p>'+text+'</p></div>';
  const button=(act,label,cls='ls-btn',icon='',extra='')=>btn('lesson:'+act,label,cls,icon,extra);
  const tapVerb=(s,t)=>button('why',esc(t),'ls-verb ls-tap','','aria-expanded="'+!!s.why+'" title="Warum steht hier '+esc(t)+'?"');
  function why(s,word,n,form,detail){
    if(!s.why)return '<div class="ls-how">'+button('why','Warum „'+esc(word)+'“?','ls-change','hint','aria-expanded="false"')+'</div>';
    const v=n===null?null:verbs[n];
    const forms=v?[v.inf,v.past,v.pp]:['paint','painted','painted'];
    const labels=['Grundform','Simple Past','Past Participle'];
    return '<aside class="ls-explain"><div class="row between"><b>'+esc(word)+' · '+(form===3?'Form mit -ing':'Form '+(form+1))+'</b>'+
      button('why','Ausblenden','ls-change','x','aria-expanded="true"')+'</div>'+
      '<div class="ls-table">'+forms.map((x,i)=>'<div class="'+(i===form?'ls-used':'')+'"><small>'+labels[i]+'</small><strong lang="en">'+esc(x)+'</strong></div>').join('')+
      (v?audioBtn('b'+n,'Formen von '+v.inf+' anhören'):'')+'</div>'+
      '<p>'+detail+'</p></aside>';
  }
  const choices=(s,action,labels,group)=>'<div class="ls-switch" role="group" aria-label="'+esc(group)+'">'+
    labels.map((t,i)=>button(action+':'+i,esc(t),'ls-choice','','aria-pressed="'+(s[action]===i)+'"')).join('')+'</div>';
  function line(a,b,mode='span'){
    return '<div class="ls-timeline ls-time-'+mode+'" aria-hidden="true"><div><i></i></div><div class="ls-labels"><span>'+esc(a)+'</span><span>'+esc(b)+'</span></div></div>';
  }
  const actionRow=(s,labels=['Eine Person','Mehrere'])=>'<div class="ls-tools">'+
    choices(s,'form',['Aussage','Frage','Verneinung'],'Satzart')+
    button('plural',s.plural?labels[0]:labels[1],'ls-change','retry','title="Einzahl und Mehrzahl tauschen"')+'</div>';
  function timeExample(s){
    const p=s.plural,person=p?'Isla and Finn':'Isla',h=p?'have':'has',q=s.form===1,neg=s.form===2;
    const tense=s.view;
    const titles=['Simple Past','Present Perfect Simple','Present Perfect Progressive','Present Perfect Simple'];
    const context=[
      ['Gestern ist vorbei. Wann war das?','Frag nach dem abgeschlossenen Tag.','Gestern wurden keine zwei Karten geschrieben.'],
      ['Zwei Karten sind jetzt fertig. Das Ergebnis zählt.','Sind die zwei Karten schon fertig?','Zwei Karten sind noch nicht fertig.'],
      ['Seit einer Stunde wird geschrieben. Die Tätigkeit dauert an.',p?'Wie lange schreiben die beiden schon?':'Wie lange schreibt Isla schon?','Das Schreiben hat erst vor Kurzem begonnen.'],
      ['Mia zu kennen ist ein Zustand. Er dauert bis heute an.','Schon seit Jahren mit Mia bekannt?','Die Bekanntschaft ist noch recht neu.']
    ][tense][s.form];
    const word=[q||neg?'write':'wrote','written','writing','known'][tense];
    const form=[q||neg?0:1,2,3,2][tense];
    let phrase='',build='',note='',ruler='';
    if(tense===0){
      phrase=(q?aux('Did')+' '+person:person+(neg?' '+aux('did not'):''))+' '+tapVerb(s,word)+' two postcards '+when('yesterday');
      build=q?'Did + Person + Grundform?':neg?'Person + did not + Grundform':'Person + 2. Form';
      note=q||neg?'Die Vergangenheit steckt schon in <b>did</b>. Deshalb folgt die Grundform <b>write</b>.':'Ein abgeschlossener Zeitpunkt wie <b>yesterday</b> passt zum Simple Past. Bei regelmäßigen Verben reicht oft <b>-ed</b>, hier wird write zu wrote.';
      ruler=line('gestern','jetzt','past');
    }else{
      const first=q?aux(capital(h))+' '+person:person+' '+aux(h+(neg?' not':''));
      const structure=q?capital(h)+' + Person':h+(neg?' not':'');
      if(tense===1){
        phrase=first+' '+tapVerb(s,word)+' two postcards '+when(neg||q?'yet':'so far');
        build=structure+' + 3. Form'+(q?'?':'');
        note='Für ein Ergebnis oder Erlebnis bis heute brauchst du <b>have</b> oder <b>has</b> und Form 3. Auch so geht es mit einer Erfahrung. <i lang="en">Have you ever seen a seal?</i>';
        ruler=line('bisher','jetzt','result');
      }else if(tense===2){
        phrase=first+' '+aux('been')+' '+tapVerb(s,word)+' postcards '+when(neg?'for long':'for an hour');
        if(q)phrase='How long '+aux(h)+' '+person+' '+aux('been')+' '+tapVerb(s,word)+' postcards';
        build=q?'How long + '+h+' + Person + been + Verb-ing?':structure+' + been + Verb-ing';
        note='Die Tätigkeit steht im Vordergrund. Bei <b>write → writing</b> fällt das stumme e weg. Bei <b>chat → chatting</b> verdoppelt sich das t.';
        ruler=line(neg?'vor Kurzem':q?'Beginn?':'vor einer Stunde','jetzt','span');
      }else{
        phrase=first+' '+tapVerb(s,word)+' Mia '+when(neg?'for long':'for years');
        build=structure+' + 3. Form'+(q?'?':'');
        note='<b>For</b> und <b>since</b> passen auch zum Simple. Beim Zustand <b>know</b> nimmst du <b>known</b>.';
        ruler=line(neg?'vor Kurzem':'vor Jahren','jetzt','span');
      }
    }
    if(tense!==0)note+=(q?' Das erste Hilfsverb rückt vor die Person.':neg?' Setze <b>not</b> direkt nach '+h+'.':'');
    return choices(s,'view',['Gestern','Ergebnis','Dauer','Zustand'],'Welche Bedeutung soll der Satz haben?')+
      '<div class="ls-board"><div class="ls-cap">'+titles[tense]+'</div>'+
      example(phrase+(q?'?':'.'),context)+ruler+actionRow(s,['Nur Isla','Mit Finn'])+'</div>'+
      rule(esc(build),note)+why(s,word,tense===3?10:2,form,
        ['Did übernimmt die Zeit. Das Verb dahinter bleibt in der Grundform.','Die zweite Form steht in der Aussage ohne Hilfsverb.',
          'Form 3 heißt Past Participle. Nach have oder has brauchst du sie im Present Perfect Simple.',
          'Für den Verlauf nimmst du been und die Grundform mit -ing. Bei write entfällt das e.'][form])+
      tip(tense===0?'Wechsle zu „Ergebnis“. Sieh nach, wie aus <b>wrote</b> mit einem Hilfsverb <b>has written</b> oder <b>have written</b> wird.':
        'I, you, we, they → <b>have</b>. He, she, it und Isla → <b>has</b>. Tippe auf „'+(p?'Nur Isla':'Mit Finn')+'“.');
  }

  // Der farbige Punkt nennt den Anfang, der Bogen misst die Stunden bis zwölf.
  function clockFace(h){
    const point=(hour,r)=>[80+r*Math.sin(hour*Math.PI/6),80-r*Math.cos(hour*Math.PI/6)].map(n=>n.toFixed(2));
    const [x,y]=point(h,69),[ax,ay]=point(h,34);
    let ticks='';
    for(let i=1;i<=12;i++){
      const [tx,ty]=point(i,51);
      ticks+='<text x="'+tx+'" y="'+ty+'" dy=".34em" text-anchor="middle" fill="currentColor" font-size="13" font-weight="900">'+i+'</text>';
    }
    return '<svg class="ls-clock" role="img" aria-label="Ankunft um '+h+' Uhr, Wartezeit bis zwölf" viewBox="0 0 160 160">'+
      '<circle cx="80" cy="80" r="75" fill="#fffdf8" stroke="currentColor" stroke-width="2"/>'+
      '<path d="M'+x+' '+y+' A69 69 0 0 1 80 11" fill="none" stroke="#f4b433" stroke-width="9" stroke-linecap="round"/>'+
      ticks+'<path d="M80 80 V42 M80 80 L'+ax+' '+ay+'" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>'+
      '<circle cx="80" cy="80" r="5" fill="#c4492e"/><circle cx="'+x+'" cy="'+y+'" r="7" stroke="white" stroke-width="2" fill="#ba391f"/></svg>';
  }
  function clockTime(i){
    const h=8+i,wait=4-i;
    return {h,wait,start:['eight','nine','ten','eleven'][i]+' o’clock',
      duration:['four hours','three hours','two hours','one hour'][i],
      deutsch:wait===1?'einer Stunde':wait+' Stunden'};
  }
  function clockLab(s){
    const {h,wait,start,duration}=clockTime(s.hour);
    const nav=choices(s,'view',['Uhr einstellen','Ereignis','Last …'],'Lernbeispiel auswählen');
    if(s.view){
      const event=s.view===1;
      return nav+'<div class="ls-board"><div class="ls-cap">'+(event?'Was ist zuerst passiert?':'Schau auf die ganze Zeitangabe.')+'</div>'+
        (event?example('It has been raining '+aux('since')+' the train arrived.','Es regnet, seit der Zug angekommen ist.')+
        example('It has been raining '+verb('for')+' half an hour.','Es regnet seit einer halben Stunde.'):
        example('We have been here '+aux('since')+' last Friday.','Letzten Freitag ging es los.')+
        example('We have been here '+verb('for')+' the last three days.','Das sind drei Tage am Stück.'))+'</div>'+
        rule(event?'since + Ereignis':'Ein Freitag oder drei ganze Tage?',
          event?'Ein ganzer Satz kann einen Anfang nennen. Nach <b>since</b> steht hier ein Ereignis im Simple Past.':
          'Beide Angaben enthalten <b>last</b>. Nur <b>last Friday</b> ist ein Startpunkt. <b>The last three days</b> beschreibt eine Dauer.')+
        tip('Zeig mit dem Finger auf den Anfang oder fahre die ganze Strecke auf der Uhr nach.');
    }
    return nav+'<div class="ls-clockboard">'+clockFace(h)+'<div><div class="ls-cap">Jetzt ist es 12 Uhr</div>'+
      '<p>Nessie wartet auf den Zug. Wann kam sie am Bahnhof an?</p>'+
      choices(s,'hour',['8 Uhr','9 Uhr','10 Uhr','11 Uhr'],'Ankunftszeit von Nessie')+'</div></div>'+
      '<div class="ls-tickets" aria-live="polite"><div><div class="ls-cap">Seit wann? · '+h+' Uhr</div><p lang="en">Nessie has been waiting '+aux('since '+start)+'.</p></div>'+
      '<div><div class="ls-cap">Wie lange? · '+wait+(wait===1?' Stunde':' Stunden')+'</div><p lang="en">Nessie has been waiting '+verb('for '+duration)+'.</p></div></div>'+
      tip('Der rote Punkt zeigt den Start → <b>since</b>. Der gelbe Bogen zeigt die Dauer → <b>for</b>. Stell die Uhr um und sag beide Sätze laut.');
  }
  function clockTile(){
    const current=st.runs.clock,done=st.done.clock;
    const label=current?'Weiter · '+(current.pos+1)+'/7':done%2===1?'Zur Rückfahrt':done?'Noch eine Fahrt':'Starten';
    return btn('lesson:clock','<span class="ls-ticketart">'+clockFace(10)+'</span><span class="ls-ticket-title">'+
      '<span class="ls-cap">Extra-Mission · Die Bahnhofsuhr'+(done?' · '+Math.min(done,2)+'/2 geschafft':'')+'</span>'+
      '<strong lang="en">Since <span lang="de">oder</span> for?</strong><small>Stell die Uhr und knacke 7 Zeiträtsel.</small></span>'+
      '<span class="ls-ticket-button">'+ic(current?'play':done?'retry':'play',16)+label+'</span>'+
      (current?bar(current.pos,7):''),'ls-ticket');
  }
  function paperTicket(){
    return '<aside class="ls-paper-ticket" aria-label="Mit Stift und Papier">'+paperPDF(4)+
      button('ticket','<span data-ticket-label>'+(st.done.ticket?'Fahrkarte gestempelt':'Gleis eingeben')+'</span>','link',st.done.ticket?'check':'pen')+'</aside>';
  }
  function ticket(){
    stopAudio();
    const atClock=page==='play'&&run()?.key==='clock';
    const won=st.done.ticket;
    const boarding=won?
      '<div class="case-win" role="status"><span class="case-stamp">3</span><div><b>Fahrkarte gestempelt!</b>'+
      '<p lang="en">Platform three! All aboard for Glasgow!</p><p>Das war der Trick. <b>Half an hour</b> dauert eine halbe Stunde. <b>Half past ten</b> ist eine Uhrzeit.</p></div></div>':
      '<div class="case-check"><label for="ls-platform">Gleis aus Teil B</label>'+
      '<input id="ls-platform" type="text" maxlength="14" autocomplete="off" spellcheck="false" aria-describedby="ls-platform-tip" data-case-enter="lesson:punch">'+
      button('punch','Stempeln','btn','check')+'</div><p class="case-hint" id="ls-platform-tip" role="status"></p>';
    modal('Deine Fahrkarte','<div class="case-stop">'+pic('map-2','stop-photo')+
      '<div><span class="overline">Die Bahnhofsuhr · Since oder for?</span><h3>Wo fährt Nessies Zug ab?</h3>'+
      '<p>Falte den Lösungsstreifen nach hinten. Kreise auf der Fahrkarte fünf Buchstaben ein. Sie ergeben eine englische Zahl.</p></div></div>'+
      boarding+'<div class="case-foot">'+paperPDF(4)+(atClock?btn('close','Zurück zur Uhr','link','timer'):button('clock','Zur Bahnhofsuhr','link','timer'))+'</div>');
    dialog.classList.add('paper-dialog');
    if(!won&&matchMedia('(pointer:fine)').matches)$('#ls-platform').focus({preventScroll:true});
  }
  function punch(){
    const field=$('#ls-platform');
    if(!dialog.open||!field||st.done.ticket)return;
    const solution=field.value.trim().toLowerCase().replace(/^(?:platform|gleis)\s*/,'').replace(/[\s.!-]/g,'');
    if(!['three','3'].includes(solution)){
      field.select();
      return caseError('Lies die Buchstaben von oben nach unten. Achte auf den Unterschied zwischen last summer und the last two hours.','ls-platform-tip');
    }
    st.done.ticket=true;save();
    $$('[data-ticket-label]').forEach(label=>{label.textContent='Fahrkarte gestempelt';});
    ticket();ping('win');
  }
  function startClock(){
    // Nur eine abgeschlossene Fahrt wechselt das Set. Einzelne Wiederholungen zählen nicht.
    const trip=st.done.clock%2===1?1:0;
    startRound('clock','Die Bahnhofsuhr · '+(trip?'Rückfahrt':'Hinfahrt'),clockTrips[trip],{from:'home'});
  }
  function sinceExample(s){
    if(s.key==='clock')return clockLab(s);
    const labels=['Start','Dauer','Satz als Start'],words=['since ten o’clock','for two hours','since the shop opened'];
    return choices(s,'view',labels,'Womit beschreibst du die Zeit?')+
      '<div class="ls-board"><div class="ls-cap">Es ist zwölf. Isla wartet immer noch.</div>'+
      example('Isla '+aux('has been')+' '+verb('waiting')+' '+when(words[s.view])+'.',
        ['Sie wartet seit zehn Uhr.','Sie wartet seit zwei Stunden.','Sie wartet, seit der Laden geöffnet hat.'][s.view])+
      line(s.view===2?'Laden öffnet um 10':'10 Uhr', '12 Uhr · jetzt',s.view===1?'span':'start')+'</div>'+
      rule(s.view===1?'for + Zeitraum':'since + Startpunkt',
        ['Du kannst den Beginn auf der Uhr oder im Kalender markieren. Auch <b>since Monday</b> und <b>since 2023</b> nennen einen Start.',
         'Wie viel Zeit ist vergangen? Zähle von zehn bis zwölf. Auch <b>for five minutes</b> und <b>for a year</b> nennen eine Dauer.',
         'Ein Ereignis kann den Anfang markieren. Nach <b>since</b> steht hier ein kleiner Satz im Simple Past.'][s.view])+
      tip('Im Deutschen sagt man bei beidem „seit“. Überleg zuerst, ob du auf einen Start zeigen oder eine Dauer messen kannst.');
  }
  function passiveExample(s){
    const p=s.plural,obj=p?'the boats':'the boat',subject=capital(obj),v=s.view,q=s.form===1,neg=s.form===2;
    const t=['every spring','last week','this week'][v],helper=v===0?(p?'are':'is'):v===1?(p?'were':'was'):(p?'have':'has');
    const activeStart=q?['Does Mia paint','Did Mia paint','Has Mia painted'][v]:
      'Mia '+(neg?['does not paint','did not paint','has not painted']:['paints','painted','has painted'])[v];
    const active=activeStart+' '+part(obj,'object')+' '+when(t)+(q?'?':'.');
    const start=q?aux(capital(helper))+' '+part(obj,'object'):part(subject,'object')+' '+aux(helper+(neg?' not':''));
    const passive=start+(v===2?' '+aux('been'):'')+' '+tapVerb(s,'painted')+(s.agent?' by Mia':'')+' '+when(t)+(q?'?':'.');
    const explanation=v===0?'Jedes Frühjahr ist eine Gewohnheit. Im Simple Present nimmst du am, is oder are.':
      v===1?'Letzte Woche ist vorbei. Im Simple Past steht was oder were.':'Diese Woche läuft noch. Es geht um das bisherige Ergebnis. Du brauchst have oder has plus been.';
    const step=q?'Das erste Hilfsverb steht vor der Sache.':neg?'Not folgt direkt nach dem ersten Hilfsverb.':p?'Mehrere Boote brauchen '+helper+'.':'Ein Boot braucht '+helper+'.';
    return choices(s,'view',['Jedes Jahr','Letzte Woche','Bis jetzt'],'Zeitform des Passivs')+
      '<div class="ls-board"><div class="ls-cap">Aktiv · Wer streicht?</div><p class="ls-before" lang="en">'+active+'</p>'+
      '<div class="ls-cap ls-arrow">↓ Passiv · Was passiert mit '+(p?'den Booten':'dem Boot')+'?</div>'+
      example(passive)+actionRow(s,['Ein Boot','Zwei Boote'])+'</div>'+
      rule(['Simple Present','Simple Past','Present Perfect'][v]+' Passive · '+['am / is / are','was / were','have / has + been'][v]+' + 3. Form',explanation+' '+step)+
      why(s,'painted',null,2,'Paint ist regelmäßig. Form 2 und 3 sehen gleich aus. Im Passiv zeigt das Hilfsverb die Zeit an. Form 3 bleibt immer gleich.')+
      '<div class="ls-agent">'+button('agent',s.agent?'Ohne „by Mia“':'Mit „by Mia“','ls-change','retry')+
      '<span>Mit <b>by</b> nennst du die Person, wenn sie wichtig ist.</span></div>'+
      (s.kind==='transform'?tip('Hole das Objekt nach vorn. Behalte die Zeit bei und setze <b>be</b> in die passende Form. Dann folgt Form 3. Aus <b>us</b> wird vorn <b>we</b>.'):'');
  }
  function mixExample(s){
    const rows=[
      ['Ergebnis','Mia '+aux('has')+' '+verb('written')+' '+when('two songs')+'.','Zwei Lieder sind fertig. Mia hat sie geschrieben.','Present Perfect Simple · has + Form 3','Zähle, was bis jetzt fertig ist. Bei write heißt Form 3 <b>written</b>.'],
      ['Dauer','Mia '+aux('has been')+' '+verb('writing')+' songs '+when('for an hour')+'.','Mia schreibt seit einer Stunde. Sie ist noch dabei.','Present Perfect Progressive · has been + Verb-ing','Mia ist selbst aktiv. Für die laufende Tätigkeit brauchst du nach <b>been</b> die Form mit <b>-ing</b>.'],
      ['Passiv','A song '+aux('has been')+' '+verb('written')+' by Mia.','Ein Lied ist von Mia geschrieben worden.','Present Perfect Passive · has been + Form 3','Mit dem Lied geschieht etwas. Nach <b>been</b> steht hier Form 3. <b>By Mia</b> sagt, wer das Lied geschrieben hat.']
    ];
    const [label,sentence,meaning,form,text]=rows[s.view];
    return choices(s,'view',rows.map(r=>r[0]),'Was steht im Mittelpunkt?')+
      '<div class="ls-board"><div class="ls-cap">Mia im Studio · '+label+'</div>'+example(sentence,meaning)+'</div>'+
      rule(form,text)+tip('Lies über <b>been</b> hinaus. <b>Writing</b> zeigt die Tätigkeit, <b>written</b> das Passiv in diesem Satz. Vergleiche beide mit dem ersten Beispiel.');
  }

  // Zu jeder der 72 Reihen gehört ein Kontext für Form 2 und 3. Das Sternchen steht für das Verb.
  const contexts=[
    'Finn * home','I * a seal','I * a poem','We * in Glasgow','We * a raft','I * a pie',
    'We * to Mia','I * a photo','We * a model','I * Finn a map','I * the answer','I * a coin',
    'We * a prize','We * a song','I * a kilt','We * fireworks','I * the team','We * the harbour',
    'I * my homework','We * lunch','I * the story','We * a joke','I * a postcard','We * a tent',
    'We * our old boat','A fox * my lunch','I * a tiny frog','The bell *','We * to the rescue','I * a ticket',
    'I * about the clue','I * a letter','We * the hunt','I * some tea','I * a mile','We * across the pool',
    'I * a cup','We * a name','I * my key','I * the wind','I * a Scot','I * hello','We * a bell',
    'We * our promise','I * my bag on the seat','We * on the bridge','I * on a rock','I * into the water',
    'We * to Glasgow','I * a tractor','I * a pony','I * a glove','I * in a tent','I * a ball',
    'We * a fish','We * friends','I * the cake','We * potatoes','I * for the tickets','We * Finn a song',
    'We * a clue','Two paths * the main road','I * the joke','We * an hour outside','I * a dragon',
    'We * the treasure','I * Mia the way','We * the champions','I * early','I * my knee',
    'We * for our rights','The sun *'
  ];
  function verbExample(i,form){
    const v=verbs[i],pattern=contexts[i],third=form===2;
    const [who,tail]=pattern.split(' *');
    if(form===0&&i===10)return 'I want to '+verb(v.inf)+' the answer.';
    if(form===0&&i===61)return 'Two paths '+verb(v.inf)+' the main road.';
    if(form===0)return 'We can '+verb(v.inf)+esc(tail)+'.';
    if(i===3)return 'We '+(third?aux('have')+' '+verb('been'):verb('were'))+' in Glasgow'+(third?' before.':' yesterday.');
    if(i===10)return third?'I '+aux('have')+' '+verb('known')+' the answer for days.':'I '+verb('knew')+' the answer yesterday.';
    if(i===61)return third?'Two paths '+aux('have')+' '+verb('led off')+' this road for years.':'Two paths '+verb('led off')+' this road in 1980.';
    const helper=/^(I|We|Two paths)$/.test(who)?'have':'has';
    return esc(who)+' '+(third?aux(helper)+' ':'')+verb(third?v.pp:v.past)+esc(tail)+(third?'.':' yesterday.');
  }


  function cardNav(s,isVerb){
    const total=s.cards.length;
    return total<2?'':'<div class="ls-deck">'+button('prev','Zurück','ls-change','','aria-label="Vorige Karte"')+
      '<span>'+(isVerb?'Verb':'Wort')+' '+(s.at+1)+' / '+total+'</span>'+
      button('next','Weiter →','ls-change','','aria-label="Nächste Karte"')+'</div>';
  }
  function card(s){
    const isVerb=s.kind==='verbs',i=s.cards[s.at],v=isVerb?verbs[i]:vocab[i],sound=(isVerb?'b':'v')+i;
    const label=isVerb?'Die drei Formen anhören':'Wort anhören';
    const recall=isVerb?'Sprich die drei Formen laut. Weißt du noch, wie man sie schreibt?':'Sag das Wort und buchstabiere es. Erfinde einen eigenen Satz.';
    const cue=s.kind==='worduse'?'Such dir eine Person und ein Verb aus. Wo passt dein neues Wort in den Satz?':
      s.key==='tr-soundwords'?'Hör genau hin. Sprich das Wort nach und schreib es dann aus dem Kopf.':
      s.key==='tr-context'?'Lies den ganzen Satz. Überlege, welche Bedeutung in die Lücke passt.':
      s.pairs?'Hör dir das Wort an. Verbinde es im Kopf mit der deutschen Bedeutung. Im Spiel tippst du beide nacheinander an.':
      'Lies den Satz laut. Decke das Wort ab und schreibe es einmal aus dem Kopf.';
    const cardhead='<div class="ls-cardhead"><div><div class="ls-cap">'+(isVerb?'Verbformen':'Green Line 2 · S. '+v.page)+'</div><h3>'+esc(v.de)+'</h3></div>'+audioBtn(sound,label)+'</div>';
    let body;
    if(s.hidden){
      body='<div class="ls-cover">'+ness(4,'tiny')+'<p>'+recall+'</p></div>';
    }else if(isVerb){
      const forms=[v.inf,v.past,v.pp],labels=['Grundform','Simple Past','Past Participle'];
      const guide=['Nach <b>can</b> oder <b>did</b> steht die Grundform.',
        'Die zweite Form steht hier allein. Gestern ist vorbei.',
        'Für das Present Perfect brauchst du <b>have</b> oder <b>has</b> und Form 3. Im Passiv folgt Form 3 auf eine Form von <b>be</b>.'];
      body='<div class="ls-trio" role="group" aria-label="Verbform für den Beispielsatz">'+forms.map((x,j)=>button('view:'+j,
        '<small>'+ (j+1)+' · '+labels[j]+'</small><strong lang="en">'+esc(x)+'</strong>','ls-form','','aria-pressed="'+(s.view===j)+'"')).join('')+'</div>'+
        example(verbExample(i,s.view),guide[s.view])+
        tip(esc(verbTips[i]||(v.past===v.pp?'Form 2 und 3 sind gleich. Sprich den Dreiklang laut mit.':'Tippe auf die drei Formen. Schau, welche Form ein Hilfsverb braucht.')));
    }else{
      const k=v.example.toLowerCase().indexOf(v.word.toLowerCase());
      const text=k<0?esc(v.example):esc(v.example.slice(0,k))+verb(v.example.slice(k,k+v.word.length))+esc(v.example.slice(k+v.word.length));
      body='<div class="ls-vocab" lang="en">'+esc(v.en)+'</div>'+example(text)+tip(esc(v.hint));
    }
    return '<p class="ls-instruct">'+(isVerb?'Tippe auf eine Form. Wie ändert sich der Beispielsatz?':cue)+'</p>'+
      '<div class="ls-board">'+cardhead+body+'<div class="ls-recall">'+
      button('hide',s.hidden?'Aufdecken':isVerb?'Formen abdecken':'Wort abdecken','ls-change','cards')+'</div></div>'+cardNav(s,isVerb)+
      (s.kind==='worduse'?rule('Wer macht was?','Beginne mit einer Person oder Sache. Ergänze ein passendes Verb und ein Detail. Schreib deinen eigenen Satz groß und setze am Ende ein Satzzeichen.'):'');
  }

  const samples={
    read:[
      ['Die Frage','<i lang="en">Why did Sam go inside?</i>','Unterstreiche im Kopf <b>why</b>. Du brauchst einen Grund.'],
      ['Der Beleg','<b lang="en">His hands were freezing.</b>','Vor der Antwort steht der Grund. Im Quiz tippst du die Zeile an, die ihn belegt.'],
      ['Dein Satz','<span lang="en">Sam went inside <b>because</b> his hands were very cold <b>(line 2)</b>.</span>','Verbinde Antwort und Grund. Formuliere den Beleg mit deinen Worten und nenne die Zeile.']
    ],
    listen:[
      ['Erst zuhören','Wer hat ein Problem?','Hör einmal bis zum Ende. Es reicht, wenn du erkennst, um wen es geht.'],
      ['Details finden','<span lang="en">Max · drumsticks · bus</span>','Hör ein zweites Mal. Schreib drei Stichwörter auf. Wo hat Max etwas vergessen?'],
      ['Kernsatz','<span lang="en">The drummer left his sticks on the bus.</span>','Aus den Stichwörtern wird ein Satz. Wo die Show stattfindet, ist für dieses Problem nebensächlich.']
    ],
    retell:[
      ['Anfang','<span lang="en"><b>First,</b> a girl lost her hat.</span>','Wer ist dabei? Was ist das Problem? Wähle eine Erzählzeit und behalte sie bei.'],
      ['Wendung','<span lang="en"><b>Then</b> a dog jumped into the water.</span>','Nenne nur die Handlung, die etwas verändert. Die Farbe des Huts darfst du weglassen.'],
      ['Schluss','<span lang="en"><b>In the end,</b> the dog brought it back.</span>','Erzähl, wie die Geschichte ausgeht. Schau weg und erzähl die drei Sätze mit anderen Worten.']
    ],
    german:[
      ['Auftrag','Dein Freund möchte mit dem richtigen Bus ankommen.','Überleg, was er unbedingt wissen muss. Hier zählen Ort und Uhrzeit.'],
      ['Notizen','<span lang="en"><b>10:15 · library · new stop</b></span>','Der alte Treffpunkt ist gestrichen. Die Farbe des Busses ist für die Verabredung egal.'],
      ['Nachricht','Wir treffen uns um Viertel nach zehn vor der Bücherei.','Sag es auf Deutsch so, wie du es deinem Freund sagen würdest. Prüfe Zeit und Ort noch einmal.']
    ],
    chat:[
      ['Dauer','How long have you been here?|I’ve been drawing the castle for an hour.','Beginne mit einer Frage. Die Antwort zeigt eine Tätigkeit, die noch andauert.'],
      ['Ergebnis','Have you finished a picture yet?|Yes, I’ve already finished two!','Greif die Tätigkeit wieder auf. Zwei fertige Bilder sind ein Ergebnis.'],
      ['Plan','What are you going to do next?|I’m going to draw the harbour.','Schließe mit einem konkreten Plan. Lass beide Personen abwechselnd schreiben.']
    ],
    blog:[
      ['Ort','<span lang="en">Looking for a quiet spot? Visit the <b>little harbour</b> on our island.</span>','Nenne den Ort und sprich die Leser an. Eine kurze Frage macht neugierig.'],
      ['Erlebnis','<span lang="en">Fishing boats <b>are repaired</b> here. I <b>have seen</b> seals by the pier.</span>','Zeig, was man dort erleben kann. Hier siehst du ein Passiv und eine eigene Erfahrung im Present Perfect.'],
      ['Empfehlung','<span lang="en">Bring your camera <b>because</b> the evening light is beautiful.</span>','Empfiehl etwas Konkretes und begründe es. Nimm bei einem längeren Blog für jeden Gedanken einen Absatz.']
    ],
    edit:[
      ['1 · Bedeutung','<span lang="en">Mia has <b>wrote</b> a poem.</span>','Das Gedicht ist fertig. Welche Verbform braucht Mia für dieses Ergebnis?'],
      ['2 · Spur','<span lang="en">Mia <b>has</b> ___ a poem.</span>','Nach has brauchst du Form 3. Sprich die drei Formen laut. Write, wrote, written.'],
      ['3 · Korrektur','<span lang="en">Mia has <b>written</b> a poem.</span>','Tippe im Quiz nur das falsche Wort an und schreibe die Korrektur ins Feld. Lies den ganzen Satz noch einmal.']
    ],
    exam:[
      ['Auftrag','Was soll in die Antwort?','Achte darauf, ob ein Wort, mehrere Verbformen oder ein ganzer Satz gefragt sind. Lies vor dem Hören den Auftrag.'],
      ['Schreiben','Was möchtest du sagen?','Plane zwei oder drei Gedanken. Schreib vollständige Sätze. Beim Lesen gehört ein Beleg in deine Antwort.'],
      ['Prüfen','Passt alles zusammen?','Lies den Satz leise vor. Prüfe Zeit, Hilfsverb, Endung und Satzzeichen. Du kannst bis zur Abgabe zurückblättern.']
    ],
    family:[
      ['Wort','<span lang="en">A <b>thistle</b> is a plant.</span>','Eine Distel ist stachelig. Sagt nach jeder Wortfrage einen erfundenen Beispielsatz.'],
      ['Verb','<span lang="en">sing → sang → <b>sung</b></span>','Wenn Form 3 gefragt ist, ergänzt im Kopf „I have …“. Sagt die Reihe zuerst gemeinsam.'],
      ['Satz','<span lang="en">We have been <b>singing</b>. The song has been <b>sung</b>.</span>','Wir singen selbst. Das Lied wird gesungen. Schaut nach been auf die nächste Form.']
    ]
  };
  function sample(s){
    const type=s.kind,rows=samples[type],v=s.view,[title,text,reason]=rows[v];
    const intro={
      read:'<div class="ls-reading" lang="en"><span>1　Sam sat by the loch.</span><span class="'+(v===1?'ls-proof':'')+'">2　His hands were freezing.</span><span>3　He went inside.</span></div>',
      listen:'<div class="ls-sound">'+button('listen','Beispiel hören · 9 Sek.','btn soft','sound')+
        '<details><summary>Mitlesen</summary><p lang="en">'+esc(readings.bell.lines.slice(0,2).join(' '))+'</p></details></div>',
      retell:'<p class="ls-instruct">Die Geschichte in drei Bildern. Ein Hut fällt in den See. Ein Hund springt hinein und bringt ihn zurück.</p>',
      german:'<p class="ls-instruct" lang="en">“The blue bus no longer stops at the park. Meet me outside the library at a quarter past ten.”</p>',
      chat:'<p class="ls-instruct">Ein Chat vom Hafen. Tippe auf die drei Gesprächsteile.</p>',
      blog:'<p class="ls-instruct">Ein Beispiel für einen erfundenen Hafen. Tippe dich durch die drei Abschnitte.</p>',
      exam:'<p class="ls-instruct">Du hast Zeit. Sobald die Probe beginnt, bleiben Tipps und Lösungen bis zur Auswertung verborgen.</p>'
    }[type]||'';
    const body=type==='chat'?'<div class="ls-chat" lang="en">'+text.split('|').map(t=>'<span>'+t+'</span>').join('')+'</div>':
      '<p class="ls-demo">'+text+'</p>';
    return intro+choices(s,'view',rows.map(t=>t[0]),'Beispiel Schritt für Schritt')+
      '<div class="ls-board"><div class="ls-cap">'+(v+1)+' von 3 · '+title+'</div>'+body+'</div>'+tip(reason);
  }


  // Beim Legen führt jeder Tipp zum nächsten Baustein. Ein Umweg verändert die Wertung nie.
  function project(s){
    const who=s.plural?'Mia and Tom':'Mia',h=s.plural?'have':'has',q=s.form===1,neg=s.form===2;
    const bag=[];
    const put=(value,reason)=>bag.push([value,reason]);
    let goal='',finish='.';
    if(['perfect','progressive'].includes(s.kind)){
      const mode=s.view,past=mode===0;
      const help=past?'did':h;
      const info=past?'Did trägt die Vergangenheit.':s.plural?'Zwei Personen brauchen have.':'Mia ist eine Person. Dazu passt has.';
      const phrase=['gestern ein Bild zeichnen','schon ein Bild gezeichnet haben',neg?'noch nicht lange zeichnen':'seit einer Stunde zeichnen',neg?'Finn noch nicht lange kennen':'Finn seit Jahren kennen'][mode];
      goal=(q&&mode===2?'Wie lange zeichnen Mia und Tom schon?':who+' · '+phrase+' · '+['Aussage','Frage','Verneinung'][s.form]);
      if(q&&mode===2&&!s.plural)goal='Wie lange zeichnet Mia schon?';
      if(q){
        finish='?';
        if(mode===2)put('How long','Mit How long fragst du nach der Dauer.');
        put(mode===2?help:capital(help),'In der Frage steht das Hilfsverb vor der Person. '+info);
        put(who,'Nach dem Hilfsverb kommt die Person.');
      }else{
        put(who,'Beginne mit der Person, die etwas tut.');
        if(!past||neg)put(help,info);
        if(neg)put('not','Die Verneinung steht direkt nach dem ersten Hilfsverb.');
      }
      if(mode===2)put('been','Bei dieser Tätigkeit folgt auf '+h+' noch been.');
      put([q||neg?'draw':'drew','drawn','drawing','known'][mode],
        [q||neg?'Nach did kommt die Grundform.':'Simple Past braucht hier Form 2. Draw – drew – drawn.',
         'Für das Ergebnis brauchst du Form 3. Draw – drew – drawn.',
         'Die Tätigkeit läuft weiter. Nimm draw mit der Endung -ing.',
         'Know beschreibt einen Zustand. Nimm Form 3, known.'][mode]);
      if(mode!==2)put(mode===3?'Finn':'a picture',mode===3?'Wen kennt Mia?':'Was malt Mia?');
      if(!q||mode!==2)put(['yesterday',neg||q?'yet':'so far',neg?'for long':'for an hour',neg?'for long':'for years'][mode],'Am Schluss fehlt die Zeitangabe.');
    }else if(['passive','transform'].includes(s.kind)){
      const noun=s.plural?'songs':'song',p=s.plural;
      const helper=[p?'are':'is',p?'were':'was',p?'have':'has'][s.view];
      goal='Die Band spielt '+(p?'die Lieder':'das Lied')+'. Bilde '+['eine Aussage','eine Frage','eine Verneinung'][s.form]+' im Passiv · '+['jeden Abend','gestern','diese Woche'][s.view]+'.';
      if(q){put(capital(helper),'Die Frage beginnt mit dem passenden Hilfsverb.');finish='?';}
      put((q?'the ':'The ')+noun,'Was wird gespielt? Im Passiv wird daraus das Subjekt.');
      if(!q)put(helper,'Schau auf die Zeit und die Anzahl. '+(p?'Mehrere Lieder.':'Ein Lied.'));
      if(neg)put('not','Setze not gleich nach dem ersten Hilfsverb.');
      if(s.view===2)put('been','Present Perfect Passive braucht been vor der dritten Form.');
      put('played','Die Lieder werden gespielt. Nach der Form von be folgt Form 3.');
      if(s.agent)put('by the band','Mit by kannst du sagen, wer spielt.');
      put(['every evening','yesterday','this week'][s.view],'Setze die Zeitangabe ans Ende.');
    }else if(s.key==='clock'&&s.view===0){
      const {h,start,duration,deutsch}=clockTime(s.hour);
      goal='Nessie wartet seit '+(s.measure?deutsch:h+' Uhr')+'.';
      put('Nessie','Wer wartet?');
      put('has been','Nessie ist wie she. Has been gehört zum Verlauf.');
      put('waiting','Nessie wartet immer noch. Du brauchst die Form mit -ing.');
      put(s.measure?'for':'since',s.measure?'Du misst die Dauer der Wartezeit.':'Die Uhrzeit zeigt, wann das Warten begann.');
      put(s.measure?duration:start,s.measure?'Wie lange wartet Nessie?':'Wann kam Nessie an?');
    }else{
      const k=s.key==='clock'?'clock'+s.view:['since','mix'].includes(s.kind)?s.kind+s.view:s.kind;
      const rows={
        clock1:['Es regnet, seit wir angekommen sind.','It|has been|raining|since|we arrived','Wie beginnt ein Wettersatz?|Bei it steht has. Für den Verlauf folgt been.|Es regnet noch.|Das Ankommen markiert den Anfang.|Das Ereignis steht im Simple Past.'],
        clock2:['Wir sind seit drei Tagen hier.','We|have been|here|for|the last three days','Wer ist hier?|Der Zustand dauert an. Be wird zu have been.|Wo sind wir?|Drei Tage sind eine Dauer.|Die Zeitspanne fehlt.'],
        since0:['Wir üben seit Dienstag.','We|have been|practising|since|Tuesday','Wer übt?|Bei we steht have. Für den Verlauf folgt been.|Die Tätigkeit trägt -ing.|Dienstag markiert den Beginn.|Der Wochentag nennt den Start.'],
        since1:['Wir üben seit drei Tagen.','We|have been|practising|for|three days','Wer übt?|We braucht have. Für den Verlauf folgt been.|Die Tätigkeit trägt -ing.|Drei Tage sind eine Dauer.|Die Anzahl der Tage fehlt noch.'],
        since2:['Wir üben, seit die Schule begonnen hat.','We|have been|practising|since|school started','Wer übt?|We braucht have. Für den Verlauf folgt been.|Die Tätigkeit trägt -ing.|Der Schulbeginn ist ein Zeitpunkt.|Es fehlt der kleine Satz mit dem Ereignis.'],
        mix0:['Wir haben zwei Lieder gesungen.','We|have|sung|two songs','Wer singt?|Hilfsverb für we.|Für das Ergebnis nimm Form 3 von sing.|Was ist fertig?'],
        mix1:['Wir singen seit zwei Stunden.','We|have|been|singing|for two hours','Wer singt?|We braucht have.|Die Dauer der Tätigkeit ist wichtig. Been gehört dazu.|Auf been folgt das Verb mit -ing.|Die Zeitspanne fehlt noch.'],
        mix2:['Ein Lied ist aufgenommen worden.','A song|has|been|recorded','Was ist aufgenommen worden?|Ein Lied ist Einzahl.|Vor die dritte Form gehört hier been.|Form 3 von record.'],
        read:['Begründe, warum Sam hineinging. Ergänze den Zeilenbeleg.','Sam|went inside|because|his hands were cold|(line 2)','Wer handelt?|Was tat Sam?|Mit because begründest du.|Was war der Grund?|Gib zum Schluss die Zeile an.'],
        listen:['Was hat Max wo vergessen?','Max|left|his sticks|on the bus','Wer?|Das geschah in der Vergangenheit. Leave – left – left.|Was fehlt?|Wo sind sie geblieben?'],
        retell:['Erzähl vom Ende der Hutgeschichte.','Finally,|the dog|brought|the hat|back','Welches Wort leitet den Schluss ein?|Wer ist der Retter?|Nimm die Vergangenheit von bring.|Was wurde gerettet?|Es fehlt der zweite Teil von bring back.'],
        german:['Schick die neue Verabredung auf Deutsch.','Wir treffen uns|um 10.15 Uhr|vor der Bücherei','Beginne mit der Verabredung.|Nenne als Nächstes die Uhrzeit.|Dann fehlt der neue Ort.'],
        chat:['Frag nach der Dauer der Fahrt.','How long|have|you|been|travelling','Starte mit der Frage nach der Dauer.|Welches Hilfsverb passt zu you?|Wer ist unterwegs?|Was fehlt vor der -ing-Form?|Setze die Tätigkeit ans Ende.'],
        blog:['Empfiehl eine Bootsfahrt und nenne einen Grund.','Take|a boat trip|because|the view|is fantastic','Beginne mit der Aufforderung.|Was empfiehlst du?|Jetzt kommt die Begründung.|Was ist besonders toll?|Beschreibe die Aussicht.'],
        edit:['Finn hat eine Geschichte geschrieben.','Finn|has|written|a story','Wer schreibt?|Nimm das Hilfsverb für he.|Welche Form kommt nach has?|Was ist fertig?']
      };
      const row=rows[k];
      if(!row)return null;
      goal=row[0];
      const reasons=row[2].split('|');
      row[1].split('|').forEach((w,i)=>put(w,reasons[i]));
      if(k==='chat')finish='?';
    }
    const pieces=bag.map(([word])=>word);
    if(s.kind==='since')pieces.push(pieces.includes('since')?'for':'since');
    const order=shuffle(pieces.map((_,i)=>i));
    if(order.length>1&&order.every((n,i)=>n===i))order.push(order.shift());
    return {goal,bag,pieces,finish,order,placed:0,hint:false};
  }
  function workbench(s){
    const {goal,bag,pieces,finish,order,placed,hint}=s.build,done=placed===bag.length;
    const clock=s.key==='clock'&&s.view===0;
    const complete=clock?'Geschafft! Wechsle jetzt zu „'+(s.measure?'Seit wann?':'Wie lange?')+'“ und beschreibe dieselbe Wartezeit noch einmal.':'Der Satz steht! Sprich ihn laut und ändere ein Detail.';
    return '<div class="ls-work"><div class="row between"><span class="ls-cap">Ohne Punkte · Satz legen</span>'+
      button('return','Zum Beispiel','ls-change','book')+'</div>'+
      (clock?choices(s,'measure',['Seit wann?','Wie lange?'],'Zeitangabe ändern'):'')+
      '<p>'+esc(goal)+'</p>'+
      '<div class="ls-slots" lang="'+(s.kind==='german'?'de':'en')+'">'+
      bag.map(([word],i)=>'<span class="'+(i<placed?'ls-placed':'ls-space')+'">'+(i<placed?esc(word):i+1)+'</span>').join(' ')+(done?finish:'')+'</div>'+
      (done?'':'<div class="ls-pieces">'+order.map(i=>button('put:'+i,esc(pieces[i]),'ls-piece','',i<placed?'disabled':'')).join('')+'</div>')+
      '<div class="ls-clue" role="status">'+(done?ic('check')+' '+complete:
        (hint?'Ein Tipp für dich. '+esc(bag[placed][1]):!placed?'Tippe den ersten Baustein an.':esc(bag[placed-1][1])+' Was kommt jetzt?'))+'</div>'+
      '<div class="row">'+(done?'':button('help','Tipp','ls-change','hint'))+button('reset','Neu legen','ls-change','retry')+'</div></div>';
  }

  function state(kind,r,mode){
    const deck=cards(kind,r?.ids||[]),current=r&&bank[r.ids[r.pos]];
    const selected=kind==='verbs'?current?.verb:current?.word;
    if(!deck.length)deck.push(...(kind==='verbs'?[0,1,2]:wordSets[0][1]));
    let view=kind==='perfect'?1:kind==='progressive'||kind==='verbs'?2:0;
    if(kind==='perfect'&&['pr9','pr10','stative'].includes(current?.id))view=3;
    if(kind==='passive'||kind==='transform'){
      const id=current?.id||'';
      view=/^(own5|pa(5|6|8|11|14|16)|move(3|6|10)|b1b)$/.test(id)?2:
        /^(own3|pa(1|2|10|12|15)|move(1|9))$/.test(id)?0:1;
    }
    return {kind,mode,key:r?.key||'',cards:deck,at:Math.max(0,deck.indexOf(selected)),form:0,view,hidden:false,agent:true,
      hour:2,measure:0,plural:false,pairs:current?.kind==='match',build:null};
  }
  let front=null,popup=null;
  function content(s){
    if(s.build)return workbench(s);
    switch(s.kind){
      case 'words':case 'verbs':case 'worduse':return card(s);
      case 'perfect':case 'progressive':return timeExample(s);
      case 'since':return sinceExample(s);
      case 'passive':case 'transform':return passiveExample(s);
      case 'mix':return mixExample(s);
      default:return sample(s);
    }
  }
  function body(s){
    const action=s.mode==='help'?'Zurück zur Aufgabe':s.mode==='game'?'Losspielen':
      s.kind==='exam'?'Probe starten':'Zum Quiz';
    const build=!['words','verbs','worduse','exam','family'].includes(s.kind)&&!s.build;
    return '<div class="ls-inner">'+content(s)+'</div><div class="ls-actions">'+
      (build?button('try','Satz selbst legen','btn soft','cards'):'<span class="ls-minor">'+ic('book',17)+' In deinem Tempo</span>')+
      button('begin',action,'btn','play')+'</div>';
  }
  function frame(s,scene){
    const [label,title,map]=topics[s.kind];
    return '<article class="ls-card" data-topic="'+s.kind+'"><div class="ls-coverart"><div><div class="ls-cap">'+esc(label)+'</div><h2>'+esc(title)+'</h2></div>'+
      pic('map-'+(scene??map),'ls-picture')+'</div><div class="ls-content">'+body(s)+'</div></article>';
  }
  function screen(r){
    front=state(section(r,r.pos),r,'play');
    const label=r.pos?'Neues Thema':'Vor dem Quiz';
    return '<main class="ls-stage"><div class="ls-top">'+iconBtn('pause','x','Speichern & zur Übersicht')+
      '<div><span class="ls-cap">'+label+'</span><h1>'+esc(r.title)+'</h1></div>'+ness(1,'ls-mascot')+'</div>'+
      frame(front,r.mi)+(r.key==='clock'?paperTicket():'')+'<div class="ls-end">'+btn('pause','Pause & speichern','link','coffee')+'</div></main>';
  }
  function open(s){
    stopAudio();
    popup=s;
    modal(s.mode==='help'?'Noch mal erklärt':s.mode==='game'?'Vor dem Spiel':'Zum Ausprobieren',frame(s),true);
    dialog.classList.add('ls-modal');
  }
  function game(kind,next,ids=[]){
    const s=state(kind,ids.length?{key:'game',ids,pos:0}:null,'game');
    s.next=next;
    open(s);
  }
  function browse(kind){
    if(!Object.hasOwn(topics,kind))return;
    open(state(kind,null,'browse'));
  }
  function enter(){
    if(page!=='play'||!run()||!pending(run()))return;
    attempt().briefed=true;
    front=null;save();render(true);
  }
  function action(cmd,value){
    if(cmd==='clock')return startClock();
    if(cmd==='ticket')return ticket();
    if(cmd==='punch')return punch();
    if(cmd==='browse')return browse(value);
    if(cmd==='explain'){
      if(page!=='play'||!run()||run().exam)return;
      recordInputs();
      if(!attempt().result){attempt().helped=true;save();}
      const q=question();
      open(state(topic(q),run(),'help'));return;
    }
    const s=dialog.open?popup:front;
    const host=(dialog.open?dialog:root).querySelector('.ls-content');
    if(!s||!host)return;
    const n=Number(value);
    if(cmd==='begin'){
      if(s.mode==='play')return enter();
      dialog.close();stopAudio();
      if(s.mode==='game')return s.next();
      if(s.mode==='browse'){
        group='grammar';
        practise(topics[s.kind][3]);
        if(page==='play'&&pending(run())&&section(run(),run().pos)===s.kind)enter();
      }
      return;
    }
    if(cmd==='listen'){hear('mini-bell');return;}
    stopAudio();
    switch(cmd){
      case 'hour':case 'view':case 'form':s[cmd]=n;break;
      case 'why':case 'plural':case 'agent':s[cmd]=!s[cmd];break;
      case 'prev':case 'next':s.at=(s.at+(cmd==='prev'?-1:1)+s.cards.length)%s.cards.length;break;
      case 'hide':s.hidden=!s.hidden;break;
      case 'return':s.build=null;break;
      case 'measure':
        if(s.measure===n)return;
        s.measure=n;s.build=project(s);break;
      case 'reset':case 'try':s.build=project(s);break;
      case 'help':s.build.hint=true;break;
      case 'put':
        if(!s.build||n<s.build.placed||s.build.placed>=s.build.bag.length)return;
        s.build.hint=n!==s.build.placed;
        if(!s.build.hint){s.build.placed++;ping(s.build.placed===s.build.bag.length?'yes':'tap');}
        break;
      default:return;
    }
    const focus=document.activeElement?.dataset.do;
    const opened=host.querySelector('details')?.open;
    host.innerHTML=body(s);
    if(opened&&host.querySelector('details'))host.querySelector('details').open=true;
    const next=Array.from(host.querySelectorAll('button:not(:disabled)')).find(b=>b.dataset.do===focus)
      ||host.querySelector('.ls-piece:not(:disabled), .ls-switch button[aria-pressed=true], button[data-do="lesson:begin"]');
    next?.focus({preventScroll:true});
    if(cmd==='why'&&s.why)host.querySelector('.ls-explain')?.scrollIntoView({block:'center'});
    if(['return','try'].includes(cmd))host.closest('.ls-card').scrollIntoView({block:'nearest'});
  }
  function shelf(){
    const items=[['perfect','Zeiten vergleichen'],['since','Since & for'],['passive','Passiv umbauen'],['mix','Was folgt auf been?']];
    return '<section class="ls-shelf"><h3>Mit Sätzen experimentieren</h3><div>'+
      items.map(([kind,label])=>button('browse:'+kind,label,'btn soft','play')).join('')+'</div></section>';
  }
  function link(){
    const anchors={'#zeiten':'perfect','#passiv':'passive','#since-for':'since','#been':'mix'};
    const hash=location.hash.toLowerCase();
    if(hash==='#bahnhofsuhr'||hash==='#fahrkarte'){
      if(page==='play'&&run()?.exam)return;
      try{history.replaceState(history.state,'',location.pathname+location.search);}catch{}
      if(hash==='#fahrkarte')ticket();else startClock();
      return;
    }
    if(!Object.hasOwn(anchors,hash))return;
    if(page==='play'&&run()?.exam)return;
    try{history.replaceState(history.state,'',location.pathname+location.search);}catch{}
    browse(anchors[hash]);
  }
  addEventListener('hashchange',link);
  dialog.addEventListener('close',()=>{
    if(!dialog.open&&dialog.querySelector('.ls-card')){stopAudio();popup=null;dialog.replaceChildren();}
  });
  return {pending,screen,action,game,shelf,link,topic,section,clockTile,paperTicket};
})();
