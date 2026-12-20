// Optionales Familienangebot auf der öffentlichen Lernseite. Keine Verbindung beim Laden oder Tippen.
const writingCoach=(()=>{
  const endpoint='https://nessie-schreibcoach.nivoc.workers.dev/api/tipp';
  const online=location.origin==='https://nivoc.github.io'&&location.pathname.startsWith('/nessie-quest/')&&!MEDIA['loch.webp'];
  const available=()=>online&&Date.now()<Date.parse('2026-12-24T00:00:00+01:00');
  const results=new WeakMap();
  let familyCode='',pending=null;
  const privateData=/(?:@|https?:|www\.|\b\d[\d +-]{6,}\d\b|\b(?:my (?:real |full )?name is|my phone|my address|i live at|i live in|i go to school in|i am \d{1,2} years old|i['’]m \d{1,2} years old|ich hei(?:ß|ss)e|ich wohne|meine adresse|meine schule|telefonnummer)\b)/iu;
  const guardText='Lass echte Namen, Adressen und Kontaktdaten weg. Erfinde für die Übung eine Person oder einen Ort.';
  const info='Nur wenn du „Tipp anfordern“ drückst, schickt Nessie diesen Entwurf und die Aufgabennummer an Cloudflare Workers AI. Schreib über erfundene Personen. Dein Spielstand und dein Spitzname bleiben im Browser.';
  function canHelp(){
    return available()&&page==='play'&&run()&&!run().exam&&question()?.kind==='own'&&!attempt()?.result&&!attempt()?.comparing&&!attempt()?.paper;
  }
  function showResult(response){
    return '<div class="coach-note"><div class="coach-greeting">'+ness(1,'coach-n')+'<strong>Nessies Schreibtipp</strong></div>'+
      (response.gut?'<p>'+esc(response.gut)+'</p>':'')+
      (response.stelle?'<q>'+esc(response.stelle)+'</q>':'')+
      '<p><b>'+esc(response.tipp)+'</b></p><div class="row between">'+btn('coachEdit','Weiterfeilen','link','pen')+
      '<small>KI kann sich irren.</small></div></div>';
  }
  function panel(q,a){
    if(!canHelp())return '';
    const data=results.get(a);
    return '<div class="coach-area"><div class="coach-actions">'+
      btn('coachRequest',data?'Neuen Tipp holen':'KI-Tipp holen','coach-request','hint')+
      (familyCode?btn('coachForget','Code vergessen','textbtn'):btn('coachMenu','Mit Familiencode','textbtn','lock'))+
      '</div><div class="coach-answer" role="status">'+(data?showResult(data.reply):'')+'</div></div>';
  }
  function menu(){
    if(!available())return;
    modal('Nessies Schreibcoach','<div class="coach-start">'+ness(4,'pagepal')+
      '<p>Schreib auf Englisch, hol dir einen Tipp und verbessere deinen Entwurf. Der Selbstcheck bleibt dir überlassen.</p></div>'+
      '<div class="stack">'+tile('one:r4','phones','Max und die Glocke','Ein Satz mit einem Textbeleg','mint')+
      tile('one:own1','pen','Dein Erlebnis in Schottland','Ein Satz im Present Perfect','blue')+
      tile('practice:single-chat','chat','Chat mit Sam','Sechs kurze Nachrichten','purple')+
      tile('practice:single-blog','book','Reiseblog zum Fringe','Ein ganzer Text mit Absätzen','yellow')+'</div>'+
      '<p class="coach-disclosure">'+ic('lock',15)+' Die KI-Tipps sind mit einem Familiencode geschützt. '+info+' Der Code gilt in diesem Tab bis zum Neuladen. Fürs Üben ohne KI brauchst du keinen Code.</p>'+
      '<div class="row between"><small>Modell bei Cloudflare · gpt-oss-120b</small>'+(familyCode?btn('coachForget','Code vergessen','link'):'')+'</div>');
  }
  function link(){
    if(location.hash!=='#schreibcoach')return;
    if(available())menu();
    else toast('Der Online-Coach ist hier nicht aktiv. Der Selbstcheck bleibt verfügbar.');
    try{history.replaceState(history.state,'',location.pathname+location.search);}catch{}
  }
  function focusAnswer(){
    if(!canHelp())return;
    const inputs=$$('textarea[data-field]');
    const quote=results.get(attempt())?.reply.stelle;
    const field=quote?inputs.find(el=>el.value.includes(quote))||inputs[0]:inputs[0];
    if(!field)return;
    field.focus();field.scrollIntoView({block:'center'});
    const pos=quote?field.value.indexOf(quote):-1;
    if(pos>=0)field.setSelectionRange(pos,pos+quote.length);
  }
  function prepare(){
    if(!canHelp()||pending)return;
    recordInputs();
    const text=inputText(question(),attempt()),previous=results.get(attempt());
    if(text.length<4||countWords(text)<2){
      toast('Schreib zuerst deinen eigenen Satz.');return focusAnswer();
    }
    if(text.length>2000){toast('Bitte kürze den Entwurf auf höchstens 2.000 Zeichen.');return;}
    if(previous?.text===text){
      toast('Dein Tipp steht schon da. Probiere eine eigene Änderung.');
      return focusAnswer();
    }
    if(privateData.test(text)){
      modal('Schütze deine Daten','<p>'+guardText+'</p><div class="row space">'+btn('close','Zum Entwurf','btn','pen')+'</div>');return;
    }
    modal('Tipp zu deinem Entwurf','<div class="coach-preview">'+esc(text)+'</div><p class="coach-disclosure">'+info+'</p>'+
      '<p class="coach-disclosure"><b>Ist alles ausgedacht?</b> Echte Namen und private Angaben gehören nicht in die Übung.</p>'+
      (familyCode?'<span class="coach-ready">'+ic('check',15)+' Familiencode aktiv</span>':
       '<label class="code-field">Familiencode<input type="password" id="family-code" autocomplete="off" maxlength="32" autocapitalize="characters" spellcheck="false" placeholder="Vier Gruppen mit je vier Zeichen"></label><label class="show-code"><input type="checkbox" id="reveal-code"> Code anzeigen</label>')+
      '<p class="coach-message" role="status"></p><div class="row between space">'+btn('close','Abbrechen','link')+
      btn('coachSend','Tipp anfordern','btn','hint')+'</div>');
    const input=$('#family-code');
    $('#reveal-code')?.addEventListener('change',e=>{input.type=e.target.checked?'text':'password'});
    if(input&&matchMedia('(pointer:fine)').matches)input.focus();
    input?.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.repeat&&!e.isComposing){e.preventDefault();send();}});
  }
  async function send(){
    if(!canHelp()||pending||!dialog.open||!$('.coach-preview'))return;
    const q=question(),a=attempt(),text=inputText(q,a);
    if($('.coach-preview').textContent!==text||privateData.test(text)){dialog.close();return;}
    const field=$('#family-code'),button=$('[data-do="coachSend"]'),status=$('.coach-message');
    const code=familyCode||(field?.value||'').replace(/[\s-]/g,'').toUpperCase();
    if(!/^[A-Z2-9]{16}$/.test(code)){
      status.textContent='Prüfe den Familiencode. Er hat vier Gruppen mit je vier Zeichen.';field?.focus();return;
    }
    button.disabled=true;button.textContent='Nessie liest …';
    if(field){field.type='password';field.disabled=true;$('#reveal-code').checked=false;$('#reveal-code').disabled=true;}
    status.textContent='Ich suche einen hilfreichen Tipp für deinen nächsten Versuch.';
    const controller=new AbortController();pending=controller;
    const timeout=setTimeout(()=>controller.abort(),30000);
    try{
      const response=await fetch(endpoint,{
        method:'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
        headers:{'Content-Type':'application/json','Authorization':'Bearer '+code},
        body:JSON.stringify({id:q.id,text}),signal:controller.signal
      });
      if(!status.isConnected||!dialog.open||controller!==pending)return;
      if(response.status===401){
        familyCode='';
        if(field){field.disabled=false;field.select();}else prepareAgain();
        status.textContent='Der Familiencode stimmt noch nicht. Bitte schau noch einmal nach.';return;
      }
      if(response.status===422){status.textContent=guardText;return;}
      if(response.status===429){status.textContent='Kurze Pause! Versuch es in einer Minute wieder.';return;}
      if(response.status===410){status.textContent='Die KI-Runde ist beendet. Nutze den Selbstcheck.';return;}
      if(!response.ok)throw Error();
      const reply=await response.json();
      if(!['gut','stelle','tipp'].every(key=>typeof reply[key]==='string')||!reply.tipp)throw Error();
      if(controller!==pending||!dialog.open||!status.isConnected||!canHelp()||a!==attempt()||inputText(q,a)!==text)return;
      familyCode=code;
      results.set(a,{text,reply});
      dialog.close();
      const area=$('.coach-area');
      if(!area)return;
      area.outerHTML=panel(q,a);
      $('.coach-answer').scrollIntoView({block:'nearest',behavior:motion()?'smooth':'instant'});
      $('[data-do="coachEdit"]')?.focus({preventScroll:true});
    }catch{
      if(dialog.open&&status.isConnected)status.textContent='Nessie bekommt gerade keine Antwort. Dein Entwurf ist noch da. Du kannst den Selbstcheck nutzen.';
    }finally{
      clearTimeout(timeout);
      if(controller===pending)pending=null;
      button.disabled=false;button.innerHTML=ic('hint')+'Tipp anfordern';
      if(field?.isConnected){field.disabled=false;$('#reveal-code').disabled=false;}
    }
    function prepareAgain(){pending=null;prepare();}
  }
  function forget(){
    familyCode='';pending?.abort();pending=null;
    if(dialog.open)dialog.close();
    if(canHelp()&&$('.coach-area'))$('.coach-area').outerHTML=panel(question(),attempt());
    toast('Familiencode aus diesem Tab entfernt.');
  }
  function clear(){
    pending?.abort();pending=null;
    if($('#family-code'))$('#family-code').value='';
  }
  dialog.addEventListener('close',()=>{if(!dialog.open)clear();});
  addEventListener('pagehide',()=>{clear();familyCode='';});
  addEventListener('hashchange',link);
  return {available,panel,menu,link,prepare,send,forget,focusAnswer,info};
})();
