// Kurze Spielmodi. Beide funktionieren ohne Benutzerkonto und ohne Zeitlimit.
let race=null;
function chooseRace(){
  modal('Nessies Seerennen','<p>Führe Nessie über zehn Bojen. Jeder richtige Treffer bringt dich weiter. Bei einem Fehler darfst du neu ansetzen. Wie viele schaffst du direkt?</p><div class="stack">'+
  tile('race:words','cards','Wortwellen','Finde die passende Bedeutung.','blue')+
  tile('race:verbs','bolt','Verbensprint','Finde die dritte Form.','yellow')+tile('race:since','timer','Zeitdetektiv','Entscheide zwischen since und for.','purple')+'</div>');
}
function startRace(mode){
  dialog.close();
  const questions=[];
  if(mode==='words'){
    for(const v of shuffle(vocab).slice(0,10)){
      const others=shuffle(vocab.filter(w=>w.i!==54&&w.en!==v.en)).slice(0,2);
      questions.push({title:v.de,answer:v.en,choices:shuffle([v.en,...others.map(w=>w.en)]),why:v.example,sound:'v'+v.i,review:'v'+v.i});
    }
  }else if(mode==='verbs'){
    for(const v of shuffle(verbs.filter(w=>w.inf!==w.pp&&w.past!==w.pp&&w.i<42)).slice(0,10)){
      const wrong=v.inf==='be'?'was':v.past;
      questions.push({title:'3. Form von „'+v.inf+'“',answer:v.pp,choices:shuffle([v.inf,wrong,v.pp]),why:[v.inf,v.past,v.pp].join(' – '),sound:'b'+v.i,review:'p'+v.i});
    }
  }else{
    for(const id of shuffle(sets.since.split(' ')).slice(0,10)){
      const q=bank[id];questions.push({title:q.title,answer:q.choices[0],choices:['since','for'],why:q.why,review:id});
    }
  }
  race={mode,questions,at:0,hits:0,combo:0,top:0,misses:[],found:false};
  lessons.game(mode,()=>go('race'),questions.map(q=>q.review));
}
function racePage(){
  const q=race.questions[race.at],end=!q,step=race.at+Number(race.found);
  const title={words:'Wortwellen',verbs:'Verbensprint',since:'Zeitdetektiv'}[race.mode];
  const high=st.bests?.[race.mode]||0;
  const lane='<div class="watercourse">'+pic('map-4','lake')+'<div class="buoys">'+Array.from({length:10},(_,i)=>'<i class="'+(step>i?'lit':'')+'">'+(i+1)+'</i>').join('')+'</div><div class="swimmer" style="left:'+(2+step*8.15)+'%">'+ness(end?5:0,'splash')+'</div></div>';
  if(end)return '<main class="narrow finish"><section class="surface racecard">'+lane+'<h1>Ziel erreicht!</h1><p>'+race.hits+' / 10 direkt getroffen · längste Serie '+race.top+' · Rekord '+high+'/10</p><p>Du hast 10 Sterne gesammelt. Die kniffligen Aufgaben warten in deiner Wiederholung.</p><div class="row center">'+btn('chooseRace','Anderes Rennen','btn ghost','game')+btn('race:'+race.mode,'Nochmal spielen','btn','play')+'</div>'+btn('nav:home','Zum Abenteuer','link','map')+'</section></main>';
  return '<main class="narrow"><div class="row between sectionhead"><h2>'+title+'</h2>'+btn('quitGame','Beenden','link','x')+'</div><section class="surface racecard">'+lane+
    '<div class="row between raceinfo"><span>Boje '+(race.at+1)+' / 10</span><span>'+ic('bolt',19)+' Serie '+race.combo+'</span><span>'+ic('star')+' '+race.hits+' direkt</span></div>'+
    '<h2>'+esc(q.title)+'</h2><div class="racechoices">'+q.choices.map((s,i)=>btn('hit:'+i,esc(s),'option center '+(race.found&&s===q.answer?'correct':race.misses.includes(i)?'wrong':''),'',race.found||race.misses.includes(i)?'disabled':'')).join('')+'</div>'+
    (race.found?'<div role="status" class="racewhy"><p>'+esc(q.why)+'</p>'+(q.sound?audioBtn(q.sound):'')+'</div>'+btn('buoy',race.at===9?'Ins Ziel':'Weiter','btn','play','id="next"'):'<p class="muted" role="status">'+(race.misses.length?'Probier es noch einmal. Du bleibst an dieser Boje.':'Wähle die richtige Antwort. Es läuft keine Uhr.')+'</p>')+'</section></main>';
}
function hit(i){
  if(!race||race.found||race.misses.includes(i))return;
  const q=race.questions[race.at];
  if(q.choices[i]===q.answer){
    race.found=true;
    if(!race.misses.length){race.hits++;race.combo++;race.top=Math.max(race.top,race.combo);}
    st.stars++;save();ping('yes');
    if(race.combo===3||race.combo===6||race.combo===9)confetti(true);
  }else{
    st.weak[q.review]=Date.now();save();race.misses.push(i);race.combo=0;ping('think');
  }
  const old=$('.swimmer')?.style.left;
  render(false);
  if(old&&motion()){
    const s=$('.swimmer'),now=s.style.left;
    s.animate([{left:old},{left:now}],{duration:480,easing:'ease-out'});
  }
}
function buoy(){
  if(!race?.found)return;
  race.at++;race.misses=[];race.found=false;
  if(race.at===10){
    st.bests||={};st.bests[race.mode]=Math.max(st.bests[race.mode]||0,race.hits);save();ping('win');confetti();
  }
  render(false);
}
function startDuo(){
  modal('Familienquiz','<div class="row">'+ness(1,'helper')+'<p class="flex">Du spielst gegen einen Erwachsenen. Ihr gebt euch das Gerät abwechselnd weiter. Jede Person bekommt fünf Fragen. Wer falsch liegt, liest die richtige Antwort laut vor.</p></div><p>Die Erwachsenen erfinden zu jeder richtigen Antwort noch einen lustigen englischen Beispielsatz.</p><div class="row center space">'+btn('duoPlay','Losspielen','btn gold','play')+'</div>');
}
function duoStart(){
  dialog.close();
  const words=shuffle(vocab.filter(v=>v.i!==54));
  const irregular=shuffle(verbs.slice(0,18).filter(v=>v.inf!==v.pp&&v.past!==v.pp));
  const pairs=[['who','agent'],['twice','warm2'],['form1','form2'],['active','by'],['stative','ing']];
  const challenge=shuffle(pairs.filter(p=>p.every(id=>bank[id].kind==='pick')))[0];
  const deck=[];
  for(let i=0;i<10;i++){
    if(i<2||i===6||i===7){
      const v=words[i];
      deck.push({title:v.de,answer:v.en,choices:shuffle([v.en,...shuffle(words.filter(w=>w.i!==v.i)).slice(0,2).map(w=>w.en)]),why:v.example,sound:'v'+v.i});
    }else if(i===4||i===5){
      const q=bank[challenge[i-4]];
      deck.push({title:q.title,answer:q.choices[0],choices:shuffle(q.choices),why:q.why});
    }else{
      const v=irregular[i-2];
      deck.push({title:'3. Form von „'+v.inf+'“',answer:v.pp,choices:shuffle([v.inf,v.pp,v.past]),why:[v.inf,v.past,v.pp].join(' – '),sound:'b'+v.i});
    }
  }
  duo={deck,score:[0,0],at:0,picked:null};
  go('duo');
}
function duoPage(){
  const q=duo.deck[duo.at],p=duo.at%2,done=duo.picked!==null;
  const scores=duo.score.map((n,i)=>'<div class="duoscore '+(p===i&&q?'turn':'')+'">'+ness(i?1:0,'tiny')+'<div>'+(i?'Erwachsene':esc(nickname||'Du'))+'<strong>'+n+' / 5</strong></div></div>').join('');
  const head='<div class="row between sectionhead"><h2>Familienquiz</h2>'+btn(q?'quitGame':'nav:home',q?'Beenden':'Übersicht','link',q?'x':'map')+'</div>';
  if(!q){
    const [a,b]=duo.score;
    const winner=a===b?'Unentschieden!':a>b?(nickname?esc(nickname)+' gewinnt!':'Du gewinnst!'):'Punkt für die Großen!';
    return '<main class="narrow">'+head+'<section class="surface center racecard"><div class="duos">'+scores+'</div><h1>'+winner+'</h1><p>Gemeinsam habt ihr '+(a+b)+' von 10 geschafft. Dafür gibt’s einen High Five und fünf Sterne fürs Mitspielen!</p><div class="row center">'+btn('nav:home','Abenteuer','btn soft','map')+btn('duoPlay','Revanche','btn','game')+'</div></section></main>';
  }
  const correct=q.choices[duo.picked]===q.answer;
  return '<main class="narrow">'+head+'<section class="surface racecard"><div class="duos">'+scores+'</div><div class="overline">Frage '+(duo.at+1)+' · '+(p?'Jetzt die Großen':(nickname?esc(nickname)+' ist dran':'Du bist dran'))+'</div><h2>'+esc(q.title)+'</h2><div class="options">'+
  q.choices.map((s,i)=>btn('duopick:'+i,esc(s),'option center '+(done&&s===q.answer?'correct':duo.picked===i?'wrong':''),'',done?'disabled':'')).join('')+'</div>'+
  (done?'<div class="racewhy" role="status"><p><b>'+(correct?'Treffer! ':'Lest die Lösung laut vor. ')+esc(q.answer)+'</b><br>'+esc(q.why)+'</p>'+(q.sound?audioBtn(q.sound):'')+'</div>'+btn('duonext',duo.at===9?'Zum Ergebnis':p?(nickname?esc(nickname)+' ist dran':'Du bist dran'):'Jetzt die Großen','btn','play'):'')+'</section></main>';
}
function duoPick(i){
  if(duo.picked!==null)return;
  const q=duo.deck[duo.at];duo.picked=i;
  const ok=q.choices[i]===q.answer;
  if(ok)duo.score[duo.at%2]++;
  iveDoneIt(ok);render(false);
}
function duoNext(){
  duo.at++;duo.picked=null;
  if(duo.at===10){st.stars+=5;st.duels=(st.duels||0)+1;save();ping('win');confetti();}
  render(true);
}
function treasurePage(){
  const stats=[['star','Sterne',st.stars],['map','Missionen',dayCount(0)+dayCount(1)+' / 12'],['cards','Wörter geschrieben',wordCount()+' / 65'],['retry','Später geschafft',st.reviewCount]];
  const available=difficult();
  const cards=[0,1].map(d=>'<article class="surface lockcard"><div class="row between"><h3>Tag '+(d+1)+' · '+(st.solved[d]?'Geöffnet':'Schloss '+(d+1))+'</h3>'+ic(st.solved[d]?'check':'lock')+'</div><div class="letters">'+letters(d)+'</div>'+btn('code:'+d,st.solved[d]?'Schatz ansehen':dayCount(d)===6?'Code knacken':'Buchstaben sammeln','btn '+(dayCount(d)===6?'gold':'soft'),'key')+'</article>').join('');
  return '<main class="wrap">'+titleRow('Deine Schätze','Jede bearbeitete Aufgabe zählt. Bei Fehlern verlierst du keinen Stern.',2)+
    '<div class="stats">'+stats.map(([i,l,n])=>'<div class="surface"><span class="symbol">'+ic(i,24)+'</span><div><h2>'+n+'</h2><p>'+l+'</p></div></div>').join('')+'</div><div class="lockgrid">'+cards+'</div>'+
    (st.solved.every(Boolean)?'<div class="surface prize">'+pic('finale','rewardpic','Nessie und ein Hochlandrind am Loch Ness unter einem Feuerwerk')+'<div><h2>Ein Freund am Loch</h2><p>Du hast beide Schlösser geöffnet! Hier ist Nessies Postkarte für dich.</p>'+btn('reward','Postkarte ansehen','btn gold','gift')+'</div></div>':'')+
    paperBanner()+'<section class="surface behind"><h3>Deine Wiederholung</h3><p>'+(available.length?available.length+' Aufgaben sind noch vorgemerkt. Ein Treffer ohne Hilfe holt sie hier heraus.':'Gerade ist nichts offen. Bleib mit einem kleinen Mix in Übung.')+'</p><div class="row space">'+btn('review',available.length?'Wiederholen':'Mix starten','btn','retry')+(st.exam?btn('examrecap','Letzte Probe','btn ghost','book'):'')+(st.last?btn('lastrecap','Letzte Runde','btn ghost','cards'):'')+'</div>'+
    (available.length?'<div class="weaklist">'+available.map(id=>btn('one:'+id,'<b>'+esc(names[bank[id].tag])+'</b> '+esc(bank[id].title),'weakitem')).join('')+'</div>':'')+'</section>'+
    '<h2 class="asidehead">Deine Postkarten</h2><div class="album">'+missions.map(m=>'<button data-do="'+(st.done[m.i]?'postcard:':'mission:')+m.i+'" class="postcard '+(st.done[m.i]?'collected':'')+'">'+pic('map-'+m.i)+'<span>'+(st.done[m.i]?ic('check',16):ic('lock',15))+' '+esc(m.title)+'</span></button>').join('')+'</div></main>';
}
let codeParts=[];
function startCode(d){
  prizeDay=d;codeParts=[];
  if(st.solved[d])return gift(d);
  if(dayCount(d)!==6){
    modal('Dein '+(d===0?'erstes':'zweites')+' Schloss','<p>Du hast '+dayCount(d)+' von 6 Buchstaben an Tag '+(d+1)+'. Jede Mission verrät dir einen weiteren. Wenn du alle hast, kannst du das Schloss öffnen.</p><div class="letters codebar">'+letters(d)+'</div><div class="row center">'+btn('mission:'+nextMission(d),'Weiter sammeln','btn','play')+'</div>');return;
  }
  codeModal();
}
function codeModal(){
  const d=prizeDay;
  const parts=[...codeLetters[d]];
  modal('Knacke das Codewort!','<p>'+(!d?'Six letters. I have towers and thick walls. What am I?':'Six letters. I help you and make you laugh. What am I?')+'</p>'+
    '<div class="letters codebar">'+parts.map((x,i)=>btn('unletter:'+i,codeParts[i]!==undefined?parts[codeParts[i]]:'_','tile '+(codeParts[i]!==undefined?'earned':''),'',codeParts[i]===undefined?'disabled':'')).join('')+'</div>'+
    '<div class="letters">'+parts.map((x,i)=>btn('letter:'+i,x,'tile codeletter','',codeParts.includes(i)?'disabled':'')).join('')+'</div><p class="muted center space">Tippe die Buchstaben unten in der richtigen Reihenfolge an. Oben kannst du sie wieder entfernen.</p>'+
    '<p role="status" id="codeinfo"></p><div class="row center space">'+btn('codehelp','Tipp','link','hint')+btn('unlock','Aufschließen','btn','key')+'</div>');
}
function unlock(){
  const d=prizeDay;
  const solution=['CASTLE','FRIEND'][d];
  if(codeParts.map(i=>codeLetters[d][i]).join('')!==solution){
    $('#codeinfo').textContent=codeParts.length<6?'Es fehlen noch Buchstaben.':'Noch nicht ganz. Das Wort beginnt mit '+solution.slice(0,2)+'.';ping('think');return;
  }
  st.solved[d]=true;save();render(false);ping('win');confetti();gift(d);
}
function gift(d){
  if(st.solved.every(Boolean))return reward();
  const other=1-d;
  modal(d?'FRIEND · Freund oder Freundin':'CASTLE · Burg',ness(5,'winner')+'<p>Das Schloss klickt! '+(d?'Eine weiche, rostrote Locke steckt im Deckel. Wer hat sie hier verloren?':'Aus der Truhe kommt ein leises „Moo!“. Das war bestimmt keine Möwe …')+'</p><p>Das andere Schloss findest du an Tag '+(other+1)+'.</p><div class="row center space">'+btn('rest','Pause machen','btn soft','coffee')+btn('day:'+other,'Zu Tag '+(other+1),'btn','flag')+'</div>');
}
function reward(){
  modal('Eine Postkarte für '+(nickname||'dich'),pic('finale','rewardpic','Nessie und ihr Freund auf Schatzsuche')+'<p class="post" lang="en">Dear '+esc(nickname||'friend')+',<br>We have been waiting for you by the loch. You’ve found both words! The chest was opened by a true friend. Look who’s here. It’s Angus, the Highland cow. He has eaten almost all my biscuits, but he’s saved one for you!<br><b>Love, Nessie</b></p><div class="row center space">'+btn('printReward','Postkarte drucken','btn soft','printer')+btn('close','Geschafft!','btn','star')+'</div>',true);
}
