// Die Fallakte lässt sich blattweise oder in einem Zug lösen.
// Die zwölf bisherigen Missionen und ihre beiden Schlösser bleiben unabhängig.
const paperStops=[
  [0,'Der verschwundene Pokal','An deinem goldenen Schlüssel hängt ein Hilferuf vom Shinty-Finale! Knacke das Kreuzworträtsel und schreib zwei Sätze über das Fest.','Schau auf das doppelt umrandete Feld bei der Distel.','Aus der Ferne hörst du Musik. „I can hear the bagpipes.“ Mara winkt dir vom Bahnsteig.'],
  [2,'Zwei Stunden, drei Spuren','Mara steigt in den Zeitexpress. Findet zusammen heraus, wie lange sie schon sucht. In einer Verbform steckt die nächste Spur.','Du brauchst den zweiten Buchstaben der dritten Form von go.','Die Bahnhofsuhr schlägt zwölf. „I’ve been looking for two hours.“ Zeit für einen Blick in die Gasse!'],
  [3,'Rollenwechsel am Hafen','Unter der Laterne liegen vier Meldungen. Bring sie ins Passiv und finde den dritten Buchstaben.','Bei „A new captain has been …“ fehlt die dritte Form von choose. Wie fängt sie an?','Ein Foto blitzt auf. Aber wo ist der Pokal? Am Hafen von Glasgow wartet die nächste Spur.'],
  [7,'Das Foto vom Hafen','Am Kran hängt Maras Bericht. Spielt das Foto euch einen Streich? Zeig mit Zeilennummern, wie du es herausgefunden hast.','In Zeile 11 liegt etwas unter dem Tisch. Nimm den Anfangsbuchstaben des englischen Wortes.','Die Aufnahme war eine Stunde alt! Der kleine Schlüssel unter dem Tisch passt zu etwas im Sportzentrum.'],
  [8,'Eine Nachricht von Jo','Hör Jos Nachricht zweimal. Schreib erst beim zweiten Hören mit und erzähle die Geschichte auf Blatt 5 nach.','Hör auf „The number you need“. Gesucht ist der erste Buchstabe dieser Zahl auf Englisch.','„A quarter to two“ ist 13.45 Uhr. Vom Treffen bis zum Anpfiff bleibt eine Viertelstunde. Heb die Zahl aus 5B auf!'],
  [9,'Das letzte Versteck','Im Gitarrenkoffer liegt ein nasser Stofffetzen. Welches Kleidungsstück könnte es sein? Löse 6A. Danach entscheidest du zwischen Chat und Reisetipp.','Welches englische Wort für Regenmantel steht in Zeile 5 von Blatt 4?','Alle Spuren zählen. Sprich den Fundort auf Englisch aus und öffne mit der Zahl aus 5B das Versteck.']
];
const caseWord='LOCKER';
const paperFiles=['01-Nessies-Fallakte.pdf','03-Nessies-Tischspiele.pdf','04-Nessies-Bildkarten.pdf','05-Nessies-Bildkarten-Farbspiel.pdf','06-Nessies-Fahrkarte.pdf'];
function isPaperState(p){
  return p && Number.isInteger(p.clues)&&p.clues>=0&&p.clues<=63&&Number.isInteger(p.extras)&&p.extras>=0&&p.extras<=3&&
    typeof p.open==='boolean'&&(!p.open||p.clues===63);
}
function paperFound(i){return Boolean(st.paper.clues&(1<<i));}
function paperCount(){return paperStops.filter((_,i)=>paperFound(i)).length;}
function nextSheet(){
  const target=st.day===1?[3,4,5,0,1,2]:[0,1,2,3,4,5];
  return target.find(i=>!paperFound(i))??6;
}
function paperBanner(){
  const n=paperCount(),open=st.paper.open;
  const title=open?'Der Pokal ist gerettet!':'Der verschwundene Pokal';
  const action=open?'paperCup':n===6?'paperCode':'paper';
  const dots=paperStops.map((_,i)=>'<span class="'+(paperFound(i)?'marked':'')+'">'+(paperFound(i)?caseWord[i]:i+1)+'</span>').join('');
  return '<section class="paper-banner'+(open?' recovered':'')+'" aria-label="Papiermission">'+
    btn(action,ness(open?5:1,'case-pal')+'<span><small>Papiermission · '+n+' von 6</small><strong>'+title+'</strong></span>','banner-head')+
    '<div class="paper-dots" aria-hidden="true">'+dots+'</div>'+
    btn(action,open?'Zur Urkunde':n===6?'Code eingeben':n?'Weitersuchen':'Fallakte öffnen','btn '+(open?'gold':'ghost'),open?'trophy':n===6?'key':'pen')+'</section>';
}
function paperRibbon(mi){
  const n=paperStops.findIndex(r=>r[0]===mi);
  if(n<0)return '';
  const done=paperFound(n);
  return btn('paper:'+n,'Blatt '+(n+1),'case-ribbon'+(done?' complete':''),done?'check':'pen','aria-label="Papiermission · Blatt '+(n+1)+' · '+paperStops[n][1]+(done?' · gelöst':'')+'"');
}
function paperInvite(mi){
  const i=paperStops.findIndex(r=>r[0]===mi);
  if(mi===1&&!(st.paper.extras&2))return '<div class="case-invite">'+ic('cards',24)+'<div><b>Geheimgang in der Verbenburg</b><span>Die 14 Dominokarten verraten dir den Namen eines Hundes.</span></div>'+btn('paperGames','Tischspiele','btn ghost','game')+'</div>';
  if(i<0||paperFound(i))return '';
  return '<div class="case-invite">'+ic('pen',24)+'<div><b>Weiter mit Stift und Papier</b><span>Fallakte '+(i+1)+' · '+paperStops[i][1]+'</span></div>'+btn('paper:'+i,'Blatt '+(i+1)+' öffnen','btn ghost','printer')+'</div>';
}
const offlinePapers=new Map();
function paperPDF(i){
  const file=paperFiles[i],key='papier/'+file;
  let href=key;
  if(MEDIA[key]){
    if(!offlinePapers.has(key)){
      const data=atob(MEDIA[key].split(',')[1]);
      const bytes=new Uint8Array(data.length);
      for(let j=0;j<data.length;j++)bytes[j]=data.charCodeAt(j);
      offlinePapers.set(key,URL.createObjectURL(new Blob([bytes],{type:'application/pdf'})));
    }
    href=offlinePapers.get(key);
  }
  return '<a class="btn soft sheet-pdf" href="'+href+'" download="'+file+'">'+ic('printer')+['Fallakte','Tischspiele','Bildkarten','Bildkarten','Fahrkarte'][i]+' (PDF)</a>';
}
function caseTabs(cur){
  return '<div class="case-tabs" role="group" aria-label="Blatt wählen">'+paperStops.map((s,i)=>
    btn('paper:'+i,'<span>'+(paperFound(i)?caseWord[i]:i+1)+'</span>','case-tab'+(paperFound(i)?' stamped':''),'',
      'aria-label="Blatt '+(i+1)+' · '+s[1]+(paperFound(i)?' · '+caseWord[i]:'')+'"'+(cur===i?' aria-current="step"':''))).join('')+
    btn(st.paper.open?'paperCup':'paperCode',st.paper.open?'Pokal':'Code','case-tab final-tab',st.paper.open?'trophy':'key',cur===6?'aria-current="step"':'')+'</div>';
}
function paperFoot(){
  return '<div class="case-foot">'+paperPDF(0)+btn('paperGames','Tischspiele','link','game')+
    '<span>6 Seiten · A4 · Einseitig</span></div>';
}
function joAudio(){
  return '<div class="jo"><audio aria-label="Jos Sprachnachricht auf Englisch" preload="metadata" controls src="'+recording('jo')+'"></audio>'+
    '<details><summary>Zum Nachlesen nach dem Hören</summary><p lang="en">'+esc(tracks.jo.text)+'</p></details></div>';
}
function caseError(s,id='case-hint'){
  const where=document.getElementById(id);if(where)where.textContent=s;
  ping('think');
}
function modalCase(body){
  stopAudio();
  modal('Papiermission',body,true);
  dialog.classList.add('paper-dialog');
  $('#modal-heading').setAttribute('tabindex','-1');
  $('#modal-heading').focus({preventScroll:true});
}
function openCase(i,justWon=false){
  if(i===6)return caseCode();
  if(!paperStops[i])return;
  const [mi,title,brief,,story]=paperStops[i],ok=paperFound(i);
  const day=i<3?1:2,next=nextSheet();
  const nextButton=next===6?btn(st.paper.open?'paperCup':'paperCode',st.paper.open?'Urkunde':'Zum Versteck','btn','key'):
    btn('paper:'+next,'Weiter mit Blatt '+(next+1),'btn soft','pen');
  const outro=ok?'<div class="case-win" role="status"><span class="case-stamp">'+caseWord[i]+'</span><div><b>'+
    (justWon?'Spur gesichert! +1 Stern':'Spur gesichert')+'</b><p>'+story+'</p></div></div>'+
    '<div class="row center space">'+nextButton+btn('close','Zurück ins Spiel','link','map')+'</div>':
    '<div class="case-check"><label for="case-letter">Buchstabe von Blatt '+(i+1)+'</label><input id="case-letter" autocomplete="off" autocapitalize="characters" maxlength="1" spellcheck="false" data-case-enter="paperCheck:'+i+'">'+
    btn('paperCheck:'+i,'Prüfen','btn','check')+btn('paperHint:'+i,'Tipp','link','hint')+'</div><p class="case-hint" id="case-hint" role="status"></p>';
  modalCase(caseTabs(i)+'<div class="case-stop">'+pic('map-'+mi,'stop-photo')+'<div><span class="overline">Tag '+day+' · Blatt '+(i+1)+' nach „'+esc(missions[mi].title)+'“</span>'+
    '<h3>'+title+'</h3><p>'+brief+'</p></div></div>'+(i===4?joAudio():'')+outro+
    (!ok?'<div class="case-flex">'+btn('paperCode','Mehrere Funde eintragen','link','key')+btn('close','Später weiterspielen','link','map')+'</div>':'')+paperFoot());
}
function checkSheet(i){
  const el=$('#case-letter');
  if(!el||paperFound(i))return;
  if(!el.value.trim())return caseError('Schreib den Buchstaben aus deinem Kästchen hier rein.');
  if(el.value.trim().toUpperCase()!==caseWord[i]){
    el.select();return caseError('Fast! '+paperStops[i][3]);
  }
  st.paper.clues|=1<<i;st.stars++;save();render(false);openCase(i,true);ping('yes');confetti(true);
}
function caseCode(msg=''){
  if(st.paper.open)return casePrize();
  const all=paperCount()===6;
  modalCase(caseTabs(6)+'<div class="case-stop">'+ness(1,'stop-photo')+'<div><span class="overline">Ein Versteck für den Pokal</span><h3>Wo ist der Pokal?</h3>'+
    '<p>Trag die Buchstaben in Blattreihenfolge ein. Die ersten drei reichen für Tag 1. Für das Finale brauchst du alle sechs und die Zahl aus 5B.</p></div></div>'+
    '<div class="case-check unlock-row"><label>Dein Wort<input id="case-word" maxlength="22" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="1 2 3 4 5 6" value="'+(all?caseWord:'')+'" data-case-enter="paperUnlock"></label>'+
    '<label>Nummer<input id="case-num" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="?" data-case-enter="paperUnlock"></label>'+
    btn('paperUnlock',all?'Aufschließen':'Prüfen','btn gold','key')+'</div><p id="case-hint" role="status" class="case-hint'+(msg?' confirmed':'')+'">'+esc(msg)+'</p>'+
    '<div class="case-flex">'+btn('paper:4','Nachricht von Jo','link','phones')+btn('close','Zurück ins Spiel','link','map')+'</div>'+paperFoot());
}
function unlockCase(){
  if(!$('#case-word')||st.paper.open)return;
  const combined=$('#case-word').value.toUpperCase().replace(/[\s.·#-]+/g,'');
  const parts=combined.match(/^([A-Z]{3,6})(\d{1,2}|EIGHT)?$/);
  let num=$('#case-num').value.trim().toUpperCase();
  if(!parts||![3,6].includes(parts[1].length))return caseError('Gib die ersten drei oder alle sechs Buchstaben ein. Einzelfunde kannst du oben beim jeweiligen Blatt eintragen.');
  const word=parts[1];num=num||parts[2]||'';
  const missed=[...word].findIndex((ch,i)=>caseWord[i]!==ch);
  if(missed>=0)return caseError('Schau noch einmal auf Blatt '+(missed+1)+'. '+paperStops[missed][3]);
  const before=paperCount();
  st.paper.clues|=word.length===3?7:63;
  const gained=paperCount()-before;
  st.stars+=gained;
  if(word.length===3||!['8','08','EIGHT','ACHT'].includes(num)){
    save();render(false);caseCode(word.length===3?'Alle drei Spuren von Tag 1 sind gesichert! Am Hafen wartet Blatt 4 auf dich.':
      'Alle sechs Buchstaben stimmen. '+(num?'Die Nummer auf dem Trikot lenkt dich ab. Hör noch einmal genau hin.':'Jetzt fehlt nur noch die Nummer aus 5B.'));
    if(word.length===6)$('#case-num').focus({preventScroll:true});
    if(gained)ping('yes');return;
  }
  st.paper.open=true;st.stars+=3;save();render(false);casePrize(gained+3);ping('win');confetti();
}

function caseEmblem(){
  // Neu gezeichnetes Abzeichen für den Fall. Auch beim Ausdruck ohne Hintergrundfarben sichtbar.
  return '<svg class="case-emblem" viewBox="0 0 342 185" role="img" aria-label="Bens tropfnasser Hund hält den silbernen Pokal">'+
    '<defs><linearGradient id="silver-cup"><stop stop-color="#8eb6bf"/><stop offset=".29" stop-color="#ecfcff"/><stop offset=".5" stop-color="#c5e0e7"/><stop offset=".74" stop-color="#fff"/><stop offset="1" stop-color="#a1c1ce"/></linearGradient></defs>'+
    '<ellipse cx="176" cy="166" rx="133" ry="12" fill="#c6ebe1"/>'+
    '<g stroke="#203e52" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round">'+
    '<g class="trophy-pup">'+
    '<path d="M75 163Q62 129 94 105L171 105Q197 126 186 163Z" fill="#e9a94f"/>'+
    '<path d="M102 164Q90 121 130 112Q165 125 158 164Z" fill="#fff7de"/>'+
    '<path d="M99 110Q61 86 83 48Q94 29 118 26L114 15L132 21L135 9L147 22Q182 26 193 55Q209 109 155 122L119 124Z" fill="#ffdda0"/>'+
    '<path d="M92 37Q64 27 44 66Q30 100 52 102Q86 96 92 37Z" fill="#a56342"/>'+
    '<path d="M172 32C204 25 240 88 209 95Q185 98 172 32Z" fill="#a56342"/>'+
    '<path d="M129 38C114 48 120 65 108 74C90 84 85 109 104 119C127 131 169 125 170 101C169 80 152 81 147 61Q140 38 129 38Z" fill="#fff7de" stroke="none"/>'+
    '<ellipse cx="100" cy="69" rx="16" ry="21" fill="#a56342" stroke="none"/>'+
    '<g fill="#203e52" stroke="none"><ellipse cx="104" cy="71" rx="7" ry="10"/><ellipse cx="156" cy="70" rx="7" ry="10"/><circle cx="106" cy="67" r="2.7" fill="#fff"/><circle cx="158" cy="66" r="2.7" fill="#fff"/></g>'+
    '<path d="M120 85Q132 80 143 85Q145 91 132 96Q120 94 120 85Z" fill="#203e52"/>'+
    '<path d="M119 102Q120 126 133 124Q146 124 146 102" fill="#fb7881"/><path d="M111 100Q120 110 132 100Q141 110 153 100" fill="none"/>'+
    '<path d="M83 117Q129 145 179 115L163 139Q124 153 84 133Z" fill="#e85743"/><path d="M99 127L95 137M112 132L108 141" stroke="#ffe6a9" stroke-width="3"/>'+
    '<path d="M67 165Q65 147 82 147Q105 145 104 165Z" fill="#fff7de"/><path d="M79 164V159M91 164V159" stroke-width="2.1"/>'+
    '</g>'+
    '<g class="silver-cup"><path d="M195 76H173Q173 106 206 110M273 76H294Q290 108 260 111" fill="none" stroke-width="10"/>'+
    '<path d="M195 76H173Q173 106 206 110M273 76H294Q290 108 260 111" fill="none" stroke="#ddeef1" stroke-width="4"/>'+
    '<path d="M227 122H242V149H227Z" fill="#a7c7d4"/><path d="M190 62H278Q277 127 234 132Q190 126 190 62Z" fill="url(#silver-cup)"/>'+
    '<rect x="187" y="58" width="93" height="13" rx="6" fill="url(#silver-cup)"/>'+
    '<path d="M234 78l6 12 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2Z" fill="#ffcb36" stroke-width="2.6"/>'+
    '<path d="M211 150L219 144H249L257 150" fill="#ddeef1"/><rect x="202" y="150" width="64" height="17" rx="4" fill="#88502e"/><rect x="218" y="154" width="32" height="9" rx="2" fill="#ffd96d" stroke="none"/></g>'+
    '<path d="M191 148Q174 142 175 127Q178 114 193 119L204 125Q215 143 191 148Z" fill="#fff7de"/><path d="M203 127L195 132M205 137L198 139" stroke-width="2"/>'+
    '<path d="M269 13l4 15 13 4-13 5-4 14-5-14-13-5 13-4Z M312 87l3 9 10 3-10 3-3 10-3-10-10-3 10-3Z M38 25l4 12 10 3-10 3-4 11-3-11-11-3 11-3Z" fill="#ffcb36" stroke="#c48618" stroke-width="1.6"/>'+
    '<path d="M37 121Q28 137 23 124Q22 116 38 109Z M224 37Q233 21 240 26Q246 38 224 37Z" fill="#68cde6" stroke="#2887b0" stroke-width="2"/></g></svg>';
}
function casePrize(add=0){
  if(!st.paper.open)return caseCode();
  const pup=st.paper.extras&2?'Spot':'Ben’s dog';
  stopAudio();
  modal('Der Pokal ist gerettet!',(add?'<p role="status" class="prize-gain">'+ic('star')+' +'+add+' Sterne · Dein Fund ist unter „Schätze“ gespeichert.</p>':'')+
    '<div class="paper-award"><span class="overline">Nessie Quest · Scottish Shinty Final</span>'+caseEmblem()+
    '<h2 lang="en">Well done, '+esc(paperName())+'!</h2><p lang="en">You’ve cracked the code and found the cup in locker eight. The final can begin!</p>'+
    '<p lang="en">One small problem. '+pup+' has taken the towel and is now playing for the other team.</p><b lang="en">Your friends, Jo &amp; Nessie</b>'+
    '<div class="case-sig"><span></span><span>Mein Lieblingssatz auf Englisch</span><span>Unterschrift</span></div></div>'+
    '<div class="row center space">'+btn('printReward','Urkunde drucken','btn soft','printer')+btn('paperGames','Tischspiele','btn ghost','game')+btn('paper:5','Zur Fallakte','link','book')+btn('close','Geschafft!','btn','trophy')+'</div>',true);
  dialog.classList.add('paper-dialog','paper-prize');
}
const dogPuzzles=[
  ['Brettspiel','Was kann der Hund?','Nimm die Anfangsbuchstaben der vier Wörter mit Stern.','BARK','Bark heißt bellen. Nessie hat’s ausprobiert. Jetzt bellen alle Hunde rund um den See!'],
  ['Domino','Wie heißt der Hund?','Beginne mit der Sternkarte. Lies die Buchstaben in den ersten vier Kreisen.','SPOT','Spot loves socks! Schau lieber gleich nach, ob du noch beide Socken anhast.']
];
function paperGames(){
  const dogCard=([title,question,hint,answer,s],i)=>{
    const done=st.paper.extras&(1<<i);
    return '<article class="dog-card'+(done?' won':'')+'"><span class="overline">Seite '+(i+1)+' · '+title+'</span><h3>'+question+'</h3>'+
      (done?'<p class="dog-correct">'+ic('check')+' '+answer+'</p><p>'+s+'</p>':
      '<p>'+hint+'</p><div class="puzzle-input"><input id="puzzle-'+i+'" aria-label="Lösung '+title+'" autocapitalize="characters" maxlength="24" autocomplete="off" spellcheck="false" placeholder="4 Buchstaben" data-case-enter="dogTry:'+i+'">'+
      btn('dogTry:'+i,'Prüfen','btn soft')+'</div><p class="case-hint" id="dog-hint-'+i+'" role="status"></p>')+'</article>';
  };
  modalCase('<div class="case-flex dog-heading"><div><h3>Tischspiele</h3><p>Einseitig auf A4. Such dir ein Spiel aus.</p></div>'+paperPDF(1)+'</div>'+
    '<div class="paper-games">'+dogPuzzles.map(dogCard).join('')+'</div>'+
    '<article class="dog-card paper-recall"><span class="overline">Seiten 3 bis 6 · Faltblätter</span><h3>Deine kniffligen Wörter</h3>'+
    '<p>Gib bis zu fünf Nummern von den Faltblättern ein. Du übst genau diese Wörter und findest sie danach im Lernheft unter „Gemerkte“.</p>'+
    '<div class="puzzle-input"><input id="paper-words" aria-label="Nummern der Wörter von 1 bis 65" placeholder="z. B. 4, 17, 56" autocomplete="off" maxlength="40" data-case-enter="paperWords">'+
    btn('paperWords','Wörter üben','btn','heart')+'</div><p class="case-hint" id="word-hint" role="status"></p></article>'+
    pictureCards()+
    '<article class="dog-card paper-recall"><span class="overline">Die Bahnhofsuhr · 1 Blatt</span><h3>Since oder for?</h3>'+
    '<p>Löse das Rätsel und lass deine Fahrkarte für die Fahrt nach Glasgow stempeln.</p>'+lessons.paperTicket()+'</article>'+
    '<div class="case-flex">'+btn('paper','Zur Fallakte','link','pen')+(st.paper.open?btn('paperCup','Meine Urkunde','link','trophy'):'')+btn('close','Zurück ins Spiel','link','map')+'</div>');
}
function checkDog(i){
  const field=$('#puzzle-'+i);
  if(!field||st.paper.extras&(1<<i))return;
  const word=field.value.trim().toUpperCase().replace(/[\s.!,]/g,'');
  if(word!==dogPuzzles[i][3]&&word!==(i?'SPOTLOVESSOCKS':'TOBARK')){
    field.select();
    return caseError(i?'Prüfe die ersten vier Karten ab dem Stern. Welches Wort folgt auf go?':'Schau auf die Felder 3, 7, 11 und 15. Auf Englisch!', 'dog-hint-'+i);
  }
  const old=[$('#paper-words')?.value,$('#puzzle-'+(1-i))?.value];
  st.paper.extras|=1<<i;st.stars+=2;save();render(false);paperGames();
  $('#paper-words').value=old[0]||'';
  if(old[1])$('#puzzle-'+(1-i)).value=old[1];
  const won=$$('.dog-card')[i].querySelector('.dog-correct');won.innerHTML+=' · +2 Sterne';won.setAttribute('role','status');
  ping('yes');confetti(true);
}
function paperRound(){
  const field=$('#paper-words');if(!field)return;
  const ids=[...new Set(field.value.trim().split(/[,;.\s/]+/).filter(Boolean))];
  if(!ids.length||ids.length>5||!ids.every(id=>/^\d{1,2}$/.test(id)&&Number(id)>=1&&Number(id)<=65)){
    field.select();return caseError('Nimm eine bis fünf Nummern von 1 bis 65 und lass dazwischen jeweils ein Leerzeichen.','word-hint');
  }
  const selected=[...new Set(ids.map(n=>Number(n)-1))];
  st.starred=[...new Set([...st.starred,...selected])];
  startRound('falt-'+selected.join('-'),'Meine Faltblatt-Wörter',selected.map(i=>'v'+i));
}
// QR-Codes öffnen direkt das passende Blatt. Übernommene Links enthalten keinen Spielstand.
function paperLink(){
  const match=location.hash.match(/^#papier(?:-([1-6]|code|spiele))?$/);
  if(!match)return;
  if(!['home','learn','train','treasure','finish'].includes(page)){recordInputs();save();go('home',false);}
  const dest=match[1];
  if(dest==='spiele')paperGames();
  else if(dest==='code')caseCode();
  else openCase(dest?Number(dest)-1:nextSheet());
  try{history.replaceState(history.state,'',location.pathname+location.search);}catch{}
}
dialog.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing&&!e.repeat&&e.target.dataset.caseEnter){
    e.preventDefault();act(e.target.dataset.caseEnter);
  }
});
dialog.addEventListener('close',()=>dialog.querySelectorAll('audio').forEach(el=>el.pause()));
window.addEventListener('hashchange',paperLink);

function handwriting(q,a,locked){
  if(locked)return '<div class="write-on-paper compact">'+ic('pen',20)+'<b>'+(a.wrote?'Deine Antwort steht auf Papier.':'Dein Blatt liegt bereit.')+'</b></div>';
  const reusable=q.id==='chat'?'Dein Chat aus Blatt 6B passt hier.':q.id==='blog'?'Du kannst deinen Reisetipp von Blatt 6B nehmen. Markiere je einen Satz im Passiv und im Present Perfect.':'Nimm einen Stift und ein Blatt. Schreib die Überschrift oder die Aufgabennummer dazu.';
  const reminder=run().exam?'Halte das Blatt bis zur Auswertung bereit.':'Danach vergleichst du selbst mit einem Beispiel.';
  return '<section class="write-on-paper"><div class="row between"><b>'+ic('pen',19)+' Auf Papier schreiben</b>'+btn('writePaper','Lieber tippen','link')+'</div>'+
    '<p>'+reusable+' '+reminder+'</p><label><input type="checkbox" id="paper-ready" '+(a.wrote?'checked':'')+'>Ich habe meine Antwort aufgeschrieben.</label></section>';
}
