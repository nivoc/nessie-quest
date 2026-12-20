const categories=[['words','Wörter','cards'],['verbs','Verben','bolt'],['grammar','Grammatik','pen'],['skills','Texte & Hören','phones'],['games','Spiele & Probe','game']];
const trainingCatalog={
  words:[
    ['spell','pen','Richtig schreiben','5 deutsche Begriffe ins Englische übersetzen'],
    ['context','chat','Im Satz','5 Lücken mit Wörtern aus der Unit füllen'],
    ['soundwords','phones','Mini-Diktat','5 Wörter hören und schreiben'],
    ['pairs','game','Paare finden','Drei Spielbretter mit je vier Paaren'],
    ['wordsent','book','Mein eigener Satz','2 Wörter selbst im Satz benutzen'],
    ['saved','heart','Gemerkte Wörter','Deine mit Herz markierten Wörter'],
    ['page190','cards','Seite 190','8 Einträge ab fringe'],
    ['page191','cards','Seite 191','11 Einträge von bagpipes bis for'],
    ['page192','cards','Seite 192','29 Einträge in kleinen Portionen'],
    ['page193','cards','Seite 193','17 Einträge bis crane']
  ],
  verbs:[
    ['first','star','Die drei Klassiker','go, see und write · alle Formen'],
    ['third','bolt','Form 3 im Fokus','6 Mal das Past Participle ergänzen'],
    ['double','pen','Ab der Grundform','5 Mal Simple Past und Past Participle'],
    ['triple','target','Alle drei Formen','Vom Deutschen zur ganzen Reihe'],
    ['extra','book','Weitere Verben','6 aus der erweiterten Auswahl'],
    ['readverbs','phones','Anhören & nachsprechen','Alle Reihen im Lernheft']
  ],
  grammar:[
    ['perfect','star','Present Perfect','Erfahrung, Ergebnis und Zustand'],
    ['progressive','timer','Present Perfect Progressive','Dauer, Fragen und Verneinung'],
    ['since','bolt','Since oder for?','Startpunkt oder Zeitraum'],
    ['passive','target','Passiv in drei Zeiten','Gegenwart, Vergangenheit, Present Perfect'],
    ['move','cards','Aktiv ins Passiv','Ganze Sätze umformen'],
    ['mix','game','Was passt hier?','Die Formen im Kontext unterscheiden'],
    ['own','pen','Fünf eigene Sätze','Jede Form selbst anwenden'],
    ['readrules','book','Wie ging das nochmal?','Beispiele und Regeln im Lernheft']
  ],
  skills:[
    ['reading1','book','An awkward dinner','Holly & Amber · Unit 2, S. 38 und 41'],
    ['reading2','book','The smallest stage','Fringe · Textbelege finden'],
    ['reading3','book','A different view','Glasgow · mit Belegen antworten'],
    ['reading4','book','The bell that saved the show','Ein Schulfest · mit Belegen antworten'],
    ['single-legend','chat','Greyfriars Bobby','Eine Legende auf Englisch nacherzählen'],
    ['single-blog','pen','Reiseblog zum Fringe','Besuch im August'],
    ['single-blog2','pen','Edinburgh Castle','Reiseführer mit Absätzen'],
    ['single-blog3','pen','Der Titan-Kran','Kurzer Werbetext wie auf S. 43'],
    ['single-chat','chat','Nachrichten aus Schottland','Ein Chat über deinen Ausflug'],
    ['single-chat2','chat','Suche am See','Ein neuer Chat über Nessie'],
    ['listening1','phones','A message in a bottle','Hören und auf Englisch nacherzählen'],
    ['listening2','phones','The light on the hill','Hören und auf Deutsch vermitteln'],
    ['listening3','phones','Change of plan','Durchsage für die Band · Mediation'],
    ['listening4','phones','A toy in the dark','Legende aus Mary King’s Close'],
    ['listening5','phones','Lost and found','Bahnhofsansage · Details finden']
  ],
  games:[
    ['race','game','Nessies Seerennen','Zehn Bojen · mit jedem Treffer vorwärts'],
    ['edit','search','Nessies Fehlerpost','Jetzt korrigierst du! Finde vier Fehler und verbessere sie.'],
    ['duo','users','Familienquiz','Wer kennt sich aus? Zu zweit an einem Gerät'],
    ['pairs','cards','Paare finden','Englisch und Deutsch verbinden'],
    ['test','shield','Große Generalprobe','Gemischt mit Hörtext und Schreibwahl · ca. 25–35 Min.'],
    ['final','key','Mini-Probe','Die letzte Mission · ca. 12 Min.'],
    ['review','retry','Wiederholung','Für dich vorgemerkte Aufgaben']
  ]
};
function tabBar(tabs,current,cmd){
  return '<div class="tabscroll">'+tabs.map(([k,t,i])=>btn(cmd+':'+k,esc(t),'tab',i,'aria-pressed="'+(k===current)+'"')).join('')+'</div>';
}
function trainPage(){
  const pending=Object.values(st.runs);
  const progress=group==='words'?['Einträge selbst geschrieben',wordCount(),vocab.length]:group==='verbs'?['Verben mit Form 3 geübt',verbCount(),verbs.length]:null;
  const desc=group==='words'?'Alle Wörter von fringe bis crane. Beim freien Training übst du zuerst Unsicheres und dann neue Wörter.':group==='verbs'?'Starte mit go, see und write. Die weiteren Verben sind eine Übungsauswahl.':group==='grammar'?'Verändere zuerst einen Beispielsatz. Mit „Zum Quiz“ startest du die Aufgaben.':group==='skills'?'Übe mit neuen Geschichten zu Unit 2. Die Schreibziele sind Vorschläge.':'Spiele kurz allein oder zu zweit. In den Proben gibt es die Auflösung erst am Schluss.';
  return '<main class="wrap">'+titleRow('Dein Trainingsplatz','Wähle ein Thema oder spiel eine kurze Runde zwischendurch.',3)+
    (pending.length?'<div class="surface pending"><h3>Weitermachen</h3><div class="row">'+pending.map(r=>btn('resume:'+r.key,esc(r.title)+' · '+(r.pos+1)+'/'+r.ids.length,'btn soft','play')).join('')+'</div></div>':'')+
    '<div class="shortcuts">'+shortcuts()+'</div><section class="training">'+tabBar(categories,group,'group')+
    '<div class="row between groupintro"><p>'+desc+'</p>'+(progress?'<div class="metric">'+progress[0]+' <b>'+progress[1]+' / '+progress[2]+'</b>'+bar(progress[1],progress[2])+'</div>':'')+'</div>'+
    (group==='skills'&&writingCoach.available()?btn('coachMenu',ness(4,'tiny')+'<span><strong>Schreibcoach</strong><small>Schreib selbst und hol dir einen KI-Tipp mit Familiencode</small></span>'+ic('pen',22),'radio-invite coach-invite'):'')+
    (group==='words'?wordTrack():group==='skills'?btn('radio',ness(3,'tiny')+'<span><strong>Nessies Hörspiele</strong><small>5 Geschichten zum Mitlesen und Nachsprechen</small></span>'+ic('play',22),'radio-invite'):'')+'<div class="train-grid">'+trainingCatalog[group].map(([key,i,title,sub],j)=>tile('practice:'+key,i,title,key==='saved'?st.starred.length+' Einträge aus deinem Lernheft':sub,['mint','blue','purple','yellow'][j%4])).join('')+'</div></section></main>';
}
function practise(key,option){
  if(key==='duo')return startDuo();
  if(key==='review')return repeatDifficult();
  if(key==='race')return chooseRace();
  if(key==='final')return mission(11);
  if(key==='readverbs'||key==='readrules'){bookTab=key==='readverbs'?'verbs':'rules';return go('learn');}
  const name=Object.values(trainingCatalog).flat().find(item=>item[0]===key)?.[2]||'Deine Runde';
  const base='tr-'+key;
  let ids=[],limit=0;
  if(key==='test'&&!option&&!st.runs[base]){
    modal('Deine Generalprobe','<p>16 Aufgaben zu Wörtern, Verben, Grammatik, einer Hörgeschichte und einem Lesetext. Am Schluss schreibst du auf Englisch. Wähle dein Format. Plane etwa 25–35 Minuten ein. Es läuft keine Uhr.</p><div class="stack">'+tile('practice:test:chat2','chat','Chat am Loch','Sechs kurze Nachrichten')+tile('practice:test:blog2','pen','Edinburgh Castle','Ein Text für einen Reiseführer')+'</div>');return;
  }
  if(key==='test'){dialog.close();ids=sets.test.split(' ').concat([option||'chat2']);}
  else if(key==='first')ids=['b0','b1','b2'];
  else if(['third','double','triple','extra'].includes(key)){
    const prefix=({third:'p',double:'t',triple:'b',extra:'t'})[key];
    ids=(key==='extra'?verbs.slice(18):verbs.slice(0,18)).map(v=>prefix+v.i);
    limit=key==='third'||key==='extra'?6:5;
  }else if(key.startsWith('single-'))ids=[key.slice(7)];
  else if(sets[key]){
    ids=sets[key].split(' ');
    if(['perfect','progressive','since','passive','move','mix'].includes(key))limit=key==='move'?4:6;
    if(key==='pairs')limit=3;
    if(key==='edit')limit=4;
  }else{
    const prefix=({context:'c',soundwords:'d',wordsent:'w'})[key]||'v';
    let list=vocab;
    if(key.startsWith('page'))list=list.filter(v=>v.page===key.slice(4));
    if(key==='saved'){
      list=list.filter(v=>st.starred.includes(v.i));
      if(!list.length){bookTab='words';bookPage='all';go('learn');toast('Tippe auf ein Herz, um Wörter zu merken.');return;}
    }
    ids=list.map(v=>prefix+v.i).filter(id=>bank[id]);
    limit=key==='wordsent'?2:key==='page190'?8:5;
  }
  if(limit)ids=plan(ids,limit);
  startRound(base,name,ids,{exam:key==='test',from:'train',returnTo:limit?'practice:'+key:''});
}
const miniRules=[
 ['Ergebnis oder Erfahrung','Present Perfect Simple','have / has + 3. Form','We have taken three photos.','Drei Fotos sind fertig. Bei he, she, it steht has. Für eine Erfahrung fragst du etwa „Have you ever seen Nessie?“ Verneint heißt es „I haven’t seen her yet.“'],
 ['Dauer einer Tätigkeit','Present Perfect Progressive','have / has + been + Verb-ing','We have been taking photos for an hour.','Der Verlauf zählt. Die Frage lautet „How long have you been waiting?“ Verneint heißt es „She hasn’t been waiting long.“ Bei Zuständen wie know passt das Simple. „We have known her for years.“'],
 ['Seit wann? Wie lange?','Since und for','since + Start · for + Dauer','since Monday · since I was ten · for three days','Denk an einen Punkt auf dem Kalender und eine Länge auf der Stoppuhr. since und for allein verraten dir noch keine Zeitform.'],
 ['Passiv · Gegenwart','Simple Present Passive','am / is / are + 3. Form','Kilts are worn at festivals.','Die Sache steht im Mittelpunkt. Bei einem Kilt heißt es „A kilt is worn …“.'],
 ['Passiv · Vergangenheit','Simple Past Passive','was / were + 3. Form','The bridge was built last year.','Ein Bauwerk braucht was. Mehrere brauchen were. „The bridges were built last year.“'],
 ['Passiv · bis heute','Present Perfect Passive','have / has + been + 3. Form','The song has been played twice.','Prüfe das Wort direkt nach been. Das Lied wird gespielt. Bei „The band has been playing“ spielt die Band selbst.']
];
function ruleSheet(){
  return '<section class="rules"><div class="rulelead"><h3>Wer macht was?</h3><p>Tut die Person selbst etwas? Überlege, ob Ergebnis oder Dauer zählt. Passiert etwas mit der Sache? Prüfe, ob du das Passiv brauchst.</p></div>'+
  miniRules.map(([k,t,f,e,ex])=>'<article><div class="overline">'+k+'</div><h3>'+t+'</h3><div class="formula">'+f+'</div><p lang="en" class="ex">'+e+'</p><p>'+ex+'</p></article>').join('')+
  '<article><div class="overline">Satzumbau</div><h3>Vom Aktiv ins Passiv</h3><p class="ex" lang="en">Isla wrote the messages.</p><ol><li>Hole das Objekt nach vorn. Aus the messages wird The messages. Aus me wird I, aus us wird we.</li><li>Behalte die Zeitform bei. wrote ist Simple Past. Zur Mehrzahl passt were.</li><li>Nimm die dritte Form written. Nenne die Autorin mit by, wenn sie wichtig ist.</li></ol><p class="ex" lang="en">The messages were written by Isla.</p><p>Frage „Were the messages written by Isla?“ Verneinung „The messages weren’t written by Isla.“</p></article>'+
  '<article><div class="overline">Schreibtricks</div><h3>Erst sagen, dann schreiben</h3><p>Für eine Textantwort reichen oft zwei Teile. „She left because it was raining (line 3).“ Der erste Teil beantwortet die Frage, der zweite belegt sie.</p><p>Für den Reisetipp eignen sich eine Einstiegsfrage, ein Absatz mit Aktivitäten und deine Empfehlung. Nutze Wörter wie lively, historic oder narrow.</p><p>Im Chat wechseln sich beide Seiten ab. „How long …?“ fragt nach der Dauer. „Have you ever …?“ fragt nach einer Erfahrung.</p></article></section>';
}
const notesTabs=[['rules','Grammatik','book'],['words','65 Vokabeln','cards'],['verbs','72 Verben','bolt'],['journal','Meine Texte','pen'],['plan','Lernplan','flag']];
function learnPage(){
  const index=['words','verbs'].includes(bookTab);
  let body=bookTab==='rules'?lessons.shelf()+ruleSheet():bookTab==='plan'?twoDays():bookTab==='journal'?journal():'';
  if(index){
    const words=bookTab==='words';
    body='<div class="surface bookpanel"><div class="searchrow"><label>'+ic('search')+'<input autocomplete="off" type="search" id="search" placeholder="Englisch oder Deutsch suchen" aria-label="Im Lernheft suchen" value="'+esc(searchTerm)+'"></label>'+
    (words?btn('practice:saved','Merkliste üben','btn soft','heart'):btn('practice:third','Dritte Form üben','btn soft','bolt'))+'</div>'+
    (words?'<div class="filters">'+['all','190','191','192','193','starred'].map(k=>btn('filter:'+k,k==='all'?'Alle':k==='starred'?'Gemerkte':'S. '+k,'filter','','aria-pressed="'+(bookPage===k)+'"')).join('')+'</div>':'<p class="muted note">Beginne mit go, see und write. Die weiteren Verben kannst du zum Üben nach und nach dazunehmen.</p>')+
    '<div id="entries">'+dictionary()+'</div></div>';
  }
  return '<main class="wrap">'+titleRow('Dein Lernheft','Kurz nachschlagen, laut nachsprechen und dann ohne Hilfe probieren.',4)+tabBar(notesTabs,bookTab,'learn')+body+'</main>';
}
function dictionary(){
  const isWord=bookTab==='words',term=searchTerm.trim().toLowerCase();
  const data=(isWord?vocab:verbs).filter(x=>!isWord||bookPage==='all'||x.page===bookPage||(bookPage==='starred'&&st.starred.includes(x.i)))
    .filter(x=>(isWord?[x.en,x.de]:[x.inf,x.past,x.pp,x.de]).join(' ').toLowerCase().includes(term));
  if(!data.length)return '<p class="empty">Kein Eintrag. Versuche ein anderes Wort oder wähle „Alle“.</p>';
  if(isWord)return '<div class="dict">'+data.map(v=>'<div class="entry">'+audioBtn('v'+v.i,v.en+' anhören')+'<div><div class="row"><strong lang="en">'+esc(v.en)+'</strong><span class="page">S. '+v.page+'</span></div><b>'+esc(v.de)+'</b><p lang="en">'+esc(v.example)+'</p></div>'+
    iconBtn('bookmark:'+v.i,'heart',st.starred.includes(v.i)?'Von der Merkliste nehmen':'Auf die Merkliste','iconbtn fav '+(st.starred.includes(v.i)?'loved':''))+'</div>').join('')+'</div>';
  return '<div class="verbrow tablehead"><span></span><span>Infinitive</span><span>Simple Past</span><span>Past Participle</span><span>Deutsch</span></div>'+data.map(v=>'<div class="verbrow">'+audioBtn('b'+v.i,'Formen von '+v.inf+' anhören')+'<span>'+esc(v.inf)+'</span><span>'+esc(v.past)+'</span><b>'+esc(v.pp)+'</b><small>'+esc(v.de)+'</small></div>').join('');
}
function journal(){
  let entries=Object.entries(st.book).filter(([id])=>bank[id]).sort((a,b)=>b[1].time-a[1].time);
  if(!entries.length)return '<div class="surface empty"><h3>Hier ist Platz für deine Geschichten.</h3><p>Verglichene Texte werden auf diesem Gerät im Lernheft gesammelt.</p>'+btn('practice:single-chat','Meinen ersten Chat schreiben','btn','chat')+'</div>';
  return '<div class="row between space"><p>Jeweils dein letzter verglichener Text pro Aufgabe.</p>'+btn('print','Texte drucken','btn soft','printer')+'</div>'+entries.map(([id,item])=>'<article class="surface journal"><h3>'+esc(bank[id].title)+'</h3><p class="written">'+esc(item.text)+'</p><details><summary>Zum Vergleich</summary><p class="written">'+esc(bank[id].model)+'</p></details>'+btn('practice:single-'+id,'Nochmal schreiben','link','pen')+'</article>').join('');
}
function twoDays(){
  return '<section class="studyplan"><article class="surface"><h2>Tag 1 · Entdecken</h2><ol><li><b>3 Minuten anfangen.</b> Spiel „Die erste Spur“. Wenn du jetzt eine Pause brauchst, ist das okay.</li><li><b>Verben und Zeiten.</b> Spiele Mission 2 und 3. Nenne die drei Verbformen laut. Mach kurz Pause.</li><li><b>Passiv und Geschichten.</b> Spiele Mission 4 bis 6. Erkläre jemandem, wieso „has been played“ ein Passiv ist.</li><li>Die Papiermission passt nach „Die erste Spur“, „Der Zeitexpress“ und „Spuk in der Gasse“. Du kannst auch alle drei Blätter zusammen lösen.</li><li>Baue die Wortrunden 1 bis 7 nach und nach ein. Zwei Minuten zwischendurch reichen für eine Runde. Markiere Unsicheres mit dem Herz.</li></ol><div class="row">'+btn('day:0','Tag 1 öffnen','btn soft','sun')+btn('paper:0','Papiermission','link','printer')+'</div></article>'+
  '<article class="surface"><h2>Tag 2 · Ausprobieren</h2><ol><li>Wiederhole zuerst aus dem Kopf. Nimm dir die vorgemerkten Aufgaben in kleinen Portionen vor. Verteile die Wortrunden 8 bis 13 über den Tag.</li><li>Übe am Hafen das Passiv. Hör genau hin und suche beim Lesen den Beleg. Mach dann Pause.</li><li>Nimm die Blätter 4 bis 6 zum Hafen, zum Leuchtfeuer und zu „Bühne frei!“ mit. Die Nachricht auf Blatt 5 kannst du im Spiel anhören.</li><li>Schreib einen eigenen kurzen Text. Spiele die Mini-Probe und schau erst danach auf die Lösungen.</li><li>Schau zum Schluss kurz in deine Arbeitsblätter aus dem Unterricht. Lies die Verben noch einmal laut und gönn dir einen ruhigen Abend.</li></ol><div class="row">'+btn('day:1','Tag 2 öffnen','btn soft','flag')+btn('paper:3','Papiermission','link','printer')+'</div></article>'+
  '<article class="surface"><h3>Wenn ihr zu zweit seid</h3><p>Du stellst die erste Frage. Der Erwachsene darf eine bewusst falsche dritte Form einschmuggeln. Wer den Fehler entdeckt, erklärt die Regel mit einem eigenen Satz. Nach drei Minuten tauscht ihr die Rollen.</p>'+btn('duo','Familienquiz','link','users')+'</article>'+
  '<article class="surface"><h3>Was du können solltest</h3><p>Green Line 2, S. 190–193 von fringe bis crane. Wortbedeutung, Schreibweise und eigene Sätze. Drei Verbformen, Present Perfect, Progressive und Passiv. Unit 2, S. 36–43, dazu Hörverstehen, Nacherzählen, Textbelege und ein Reisetipp oder Chat. Übungen und Zeiten hier sind Vorschläge.</p></article></section>';
}


// In 13 Runden hat jede Buchbedeutung genau einen festen Platz.
// Die Reihenfolge ist eine Empfehlung. Eine Wiederholung sperrt keine neue Runde.
const wordSets=[
 ['Am Loch',[8,10,14,7,6]],['Das Festival',[0,1,2,3,4]],['Familie & Zeit',[17,18,19,15,16]],
 ['In der Altstadt',[58,60,61,62,63]],['Mitternacht',[48,35,13,40,41]],['Schottland wählt',[22,23,9,11,12]],
 ['Sport & Musik',[24,25,26,37,28]],['Im Hafen',[38,39,64,20,21]],['Land & Leute',[27,29,30,31,42]],
 ['Beim Abendessen',[32,33,34,5,55]],['In der Küche',[54,53,56,57,59]],['Erfindungen',[43,44,47,49,50]],
 ['Museumstour',[36,45,46,51,52]]
];
const packDone=i=>wordSets[i][1].every(n=>st.stats['v'+n]?.count);
function nextPack(){
  const pending=Object.values(st.runs).find(r=>r.pack!==undefined);
  return pending?pending.pack:wordSets.findIndex((_,i)=>!packDone(i));
}
function wordTrack(){
  const k=nextPack(),num=vocab.filter(({i})=>st.stats['v'+i]?.count).length;
  return '<section class="surface wordtrack"><div class="row between"><div><h3>65 Wörter in 13 Runden</h3><p class="muted">'+(k<0?'Du hast jedes Wort ausprobiert. Nimm dir jetzt die vorgemerkten vor.':num+' von 65 bearbeitet · Fünf Wörter pro Runde, in deinem Tempo.')+'</p></div>'+
    (k<0?btn('review','Wiederholen','btn soft','retry'):btn('pack:'+k,(st.runs['pack'+k]?'Fortsetzen':'Runde '+(k+1))+' · '+esc(wordSets[k][0]),'btn soft','play'))+'</div>'+
    '<div class="packtrack">'+wordSets.map(([title],i)=>{
      const done=packDone(i),label='Runde '+(i+1)+' · '+title+(done?' · bearbeitet':'');
      return btn('pack:'+i,done?ic('check',19):i+1,'pack '+(done?'packed':i===k?'now':''),'','aria-label="'+esc(label)+'" title="'+esc(label)+'"');
    }).join('')+'</div><small>Vorschlag für beide Tage · Heute 1 bis 7, morgen 8 bis 13. Fehler kommen in die Wiederholung.</small></section>';
}
function startPack(i){
  const [name,ids]=wordSets[i];
  startRound('pack'+i,'Wörter '+(i+1)+' · '+name,ids.map(n=>'v'+n),{pack:i,from:page==='train'?'train':'home'});
}
function packInvite(){
  const p=nextPack();
  if(p<0)return '';
  return '<div class="invite"><div><strong>Noch fünf Wörter?</strong><small>Runde '+(p+1)+' von 13 · '+esc(wordSets[p][0])+'</small></div>'+btn('pack:'+p,st.runs['pack'+p]?'Fortsetzen':'2 Min. üben','btn ghost','cards')+'</div>';
}
