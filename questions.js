// Geschlossene Aufgaben haben prüfbare Antworten, offene eine Vergleichslösung.
// Das erste Element einer Auswahl ist die Lösung. Die Anzeige wird gemischt.
const bank=Object.create(null);
function add(q){
  if(bank[q.id]) throw Error('Doppelte Aufgabe '+q.id);
  bank[q.id]=q;
}
const names={words:'Wortschatz', verbs:'Irregular verbs',perfect:'Present Perfect',time:'Perfect oder Progressive?',since:'Since oder for?',voice:'Passiv',mix:'Grammatik-Mix',read:'Reading',listen:'Listening',retell:'Mediation',write:'Writing'};
function pick(id,tag,title,choices,hint,why,extra={}){
  add({id,tag,kind:'pick',title,choices,answers:[[choices[0]]],hint,why,...extra});
}
function fill(id,tag,title,cue,solution,hint,why,extra={}){
  add({id,tag,kind:'fill',title,cue,answers:solution.split('|').map(s=>s.split('~')),hint,why,...extra});
}
function build(id,tag,title,parts,hint,why,extra={}){
  const blocks=parts.split('|');
  add({id,tag,kind:'build',title,blocks,answers:[[blocks.join(' ')]],hint,why,...extra});
}
function own(id,tag,title,cue,model,checks,hint,extra={}){
  add({id,tag,kind:'own',title,cue,model,checks,hint,...extra});
}
const readings={
  dinner:{title:'An awkward dinner',source:'Frei nach Unit 2, S. 38 und 41',lines:[
    'Holly wanted a fresh start in Glasgow, so she packed her new blue and orange clothes.',
    'At dinner, Aunt Kirsty put a plate of haggis on the table.',
    'Holly asked for vegetables because she had stopped eating meat at the age of ten.',
    'Her older sister Amber laughed about Holly’s old pink jacket and backpack.',
    'Holly looked down at the table and became very quiet.',
    'Gwen quickly asked how old the house was. She wanted to help her friend.',
    'Then Uncle James started a quiz about Glasgow.',
    'Holly got both answers right, but Amber tried to take the credit.'
  ]},
  festival:{title:'The smallest stage in town',source:'Eine neue Geschichte zum Fringe',lines:[
    'Ella’s band had a problem on the first Saturday of the Edinburgh Fringe.',
    'Rain was coming through the roof of the café where they wanted to play.',
    'A bookseller offered them the narrow passage next to her shop. In Edinburgh, a passage like this is called a close.',
    'There was only room for two musicians, so Ella left her drums in the café.',
    'Her brother played the guitar and Ella sang. At first, only a dog was listening.',
    'A boy in a green jacket made a short video and sent it to his friends.',
    'Ten minutes later, half the street was singing with them.',
    'The band has been playing outside the bookshop every August since that day.'
  ]},
  bell:{title:'The bell that saved the show',source:'Eine neue Geschichte aus den Highlands',lines:[
    'Our school band has been practising for the summer show for weeks.',
    'Yesterday, on the way to the castle, our drummer Max left his sticks on the bus.',
    'The driver found them, but the next bus to the castle was due at eight. Our show started at seven.',
    'While we were looking for something to use, a girl in a yellow raincoat offered us a little silver bell.',
    'Max rang the bell and the rest of us clapped our hands to the beat.',
    'The audience loved the new sound. Even the girl in the raincoat joined us on stage.',
    'After the show we learnt her name. It was Isla, our bus driver’s daughter.'
  ]},
  crane:{title:'A different view of the river',source:'Eine neue Geschichte zu Glasgow, S. 43',lines:[
    'When I was little, my grandad often took me to the river near Glasgow.',
    'He had a job in the shipbuilding industry and loved telling stories about the huge cranes.',
    'Last Saturday, we went back to the river for a school project. I wanted to take a picture of the tallest crane.',
    'It was so foggy that we could not see the top. I put my camera back in my backpack.',
    'Instead, I asked Grandad to draw the ship he remembered best.',
    'He drew a tiny boat next to a giant ship. The tiny one was a birthday present he once made for me.',
    'I took a photo of his drawing. It has been on our classroom wall since Monday.'
  ]}
};
function evidence(id,reading,title,line,hint,why){
  add({id,tag:'read',kind:'evidence',reading,title,answers:[[String(line)]],hint,why});
}
const verbTips={
  0:'gone ist die dritte Form. Eine abgeschlossene Reise mit Rückkehr beschreibt man oft mit been to.',
  1:'saw allein steht im Simple Past. Nach have oder has brauchst du seen.',
  2:'written hat zwei t. wrote ist die zweite Form.',
  3:'Im Simple Past gehören was und were zusammen. Gib beide ein, z. B. was/were.',
  4:'Das d am Ende der Grundform wird zum t.',
  5:'Nach have oder has brauchst du die Form mit -en.',
  10:'Das w bleibt stehen. Die dritte Form endet auf -n.',
  13:'Sprich den Vokalwechsel laut mit. i, a, u.',
  14:'Das Kleidungsstück wird getragen. Dafür nimmst du worn.',
  15:'Nichts ändert sich. Der zweite Teil off bleibt dabei.',
  16:'Die beiden letzten Formen werden ohne a geschrieben.',
  20:'Drei gleiche Schreibweisen. In der Grundform hörst du ein langes i, danach zweimal ein kurzes e wie in red.',
  27:'Der gleiche Vokalwechsel wie bei sing.',
  31:'Für die dritte Form üben wir britisches Englisch. In den USA hört man auch gotten.',
  61:'Das zweite Wort bleibt stehen. Beim ersten verschwindet das a.'
};
const dictationContext={
  15:'Gesucht ist ein Familienmitglied.',18:'Es geht um eine Zeitspanne.',
  21:'Nutze die britische Schreibweise.',32:'Es geht ums Essen.',
  42:'Gesucht ist die Bezeichnung für eine Person aus Schottland.',
  45:'Das Wort steht im Passiv vor der handelnden Person.',
  58:'Es geht um eine Gasse. Den Artikel darfst du weglassen.'
};
for(const v of vocab){
  const {i,en,de,page,hint,example,word}=v;
  const alternatives=i===23?'to campaign for~campaign for~to campaign (for)~campaign (for)':en===word?word:en+'~'+word;
  const other={word:i,sound:'v'+i,ref:'S. '+page};
  fill('v'+i,'words',de,'Schreib die englische Vokabel aus dem Buch.',alternatives,hint,example,other);
  fill('d'+i,'words','Was hörst du?','Schreib das englische Wort oder die Wendung.'+(dictationContext[i]?' '+dictationContext[i]:''),alternatives,'Auf Deutsch heißt es „'+de+'“. '+hint,example,{...other,dictate:true});
  const escaped=word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const phrase=example.replace(new RegExp('\\b'+escaped+'\\b','i'),'___');
  if(phrase!==example)fill('c'+i,'words',phrase,de+' · Setze das Wort passend ein.',word,hint,example,{...other,gap:true});
  own('w'+i,'write','Dein Satz mit „'+en+'“','Schreib einen eigenen englischen Satz. Die Vokabel bedeutet hier „'+de+'“.',example,
    ['Ich habe das Wort passend verwendet.','Mein Satz hat ein Subjekt und ein Verb.','Satzanfang und Satzzeichen stimmen.'],hint,{word:i,goal:'sentence',ref:'S. '+page});
}
fill('c3','words','What ___ your new school ___?','Wie ist deine neue Schule so? · Setze zwei Wörter ein.','is|like','Bei der Frage passt eine Form von be direkt nach What. Am Ende steht like.','What is your new school like?',{word:3,gap:true,sound:'v3',ref:'S. 190'});
for(const v of verbs){
  const {i,inf,past,pp,de}=v;
  const trio=[inf,past,pp];
  const tip=verbTips[i]||((past===pp)?'Die zweite und dritte Form sind gleich.':'Sprich die Reihe mit. Die dritte Form beginnt mit '+pp[0]+' und hat '+pp.replace(/ /g,'').length+' Buchstaben.');
  const meta={verb:i,sound:'b'+i,ref:'3 Formen'};
  fill('p'+i,'verbs',inf+'  ·  '+past+'  ·  ___','Ergänze das Past Participle. „'+de+'“',pp,tip,trio.join(' – '),{...meta,forms:[2]});
  fill('b'+i,'verbs',de,'Schreib alle drei Formen.'+(i===3?' Gib bei Form 2 beide Varianten ein.':''),trio.join('|'),tip,trio.join(' – '),{...meta,forms:[0,1,2],labels:['Infinitive','Simple Past','Past Participle']});
  fill('t'+i,'verbs',inf+'  ·  ___  ·  ___','Ergänze die beiden Formen. „'+de+'“'+(i===3?' Gib bei Form 2 beide Varianten ein.':''),trio.slice(1).join('|'),tip,trio.join(' – '),{...meta,forms:[1,2],labels:['Simple Past','Past Participle']});
}
function pairs(id,nums){
  add({kind:'match',id,tag:'words',title:'Welche Paare gehören zusammen?',cue:'Tippe je ein englisches und ein deutsches Wort an.',nums,hint:'Starte mit einem Wort, das du schon kennst.',why:'Lies zwei Paare laut vor. Bilde mit einem davon einen Satz.'});
}
pairs('welcome',[8,14,7,10]);
pairs('symbols',[9,11,12,13]);
pairs('music',[25,26,28,29]);
pairs('inventions',[43,44,47,51]);
pairs('kitchen',[32,33,54,55]);
pairs('harbour',[38,39,62,64]);
pairs('alley',[58,60,61,63]);
pairs('extras',[0,1,2,4]);
pairs('winners',[27,30,31,42]);
pairs('verbwords',[20,23,36,41]);
pick('hello','words','Was bedeutet „backpack“?',['Rucksack','Regenmantel','Schlagzeug'],'Was trägst du auf dem Rücken?','I packed my raincoat in my backpack.',{sound:'v16'});
build('warm','perfect','Sag, dass du Nessie schon gesehen hast.','I|have|already|seen|Nessie.','Beginne mit I. Die dritte Form von see steht hinter already.','Ein Erlebnis bis heute. Nach have folgt hier already und dann seen.');
pick('warm2','voice','Which sentence means „Der Schlüssel wurde gefunden“?',['The key was found.','The key found a map.','The key is lost.'],'Hat der Schlüssel selbst etwas gemacht?','Der Schlüssel wurde gefunden. Für die Vergangenheit brauchst du was und die dritte Form found.');
pick('twice','time','We ___ Edinburgh twice so far.',['have visited','have been visiting','has visited'],'Zählst du fertige Besuche oder geht es um die Dauer?','Zwei abgeschlossene Besuche bis heute. Dazu passt das Present Perfect Simple.');
pick('form1','mix','The band has been playing for two hours.',['Present Perfect Progressive','Present Perfect Passive','Present Perfect Simple'],'Schau direkt hinter been.','Die Band spielt selbst. Die Endung -ing betont die Dauer.');
pick('form2','mix','The song has been played twice.',['Present Perfect Passive','Present Perfect Progressive','Present Perfect Simple (aktiv)'],'Spielt das Lied selbst oder wird es gespielt?','Das Lied wird gespielt. Hinter been steht hier das Past Participle played.');
pick('form3','mix','I have written three messages.',['Present Perfect Simple (aktiv)','Present Perfect Progressive','Present Perfect Passive'],'Achte auf written und auf die Zahl.','Drei fertige Nachrichten sind das Ergebnis. have + written.');
pick('stative','time','I ___ Isla for three years.',['have known','have been knowing','have been known'],'Bei einem Zustand wie know hilft dir ein Signalwort allein nicht.','know beschreibt hier einen Zustand. Trotz for nimmst du have known.');
pick('by','voice','Wann gehört „by Alexander Fleming“ unbedingt in die Antwort?',['Wenn gefragt ist, wer Penicillin entdeckt hat.','In jedem Passivsatz.','Wenn du nur das Jahr nennen sollst.'],'Welche Information liefert by?','by nennt den Handelnden. Ist er unbekannt oder unwichtig, kannst du ihn weglassen.');
pick('active','mix','Which headline is passive?',['A tartan bag has been found.','A driver has found a bag.','A driver is looking for a bag.'],'Suche die Sache, mit der etwas passiert.','A tartan bag ist das neue Subjekt. has been found ist Present Perfect Passive.');
pick('agent','voice','Someone stole my bag. Was gehört in die Meldung?',['My bag was stolen.','My bag has stolen someone.','My bag was stole.'],'Die unbekannte Person kannst du weglassen.','steal – stole – stolen. Simple Past Passive braucht was und die dritte Form.');
pick('ing','time','How long has Ella ___ the drums?',['been playing','been played','playing'],'Ella trommelt selbst. Es geht um die Dauer.','How long + has + Ella + been + playing? So fragst du nach der Dauer.');
pick('who','voice','They invited us. Welche Umformung stimmt?',['We were invited.','Us were invited.','We was invited.'],'Aus dem Objekt wird das Subjekt. Welches Wort ist die Subjektform von us?','us wird we. Zur Mehrzahl passt were. Die Zeitform bleibt gleich.');
pick('sinceclause','since','We’ve been friends ___ we met at school.',['since','for'],'Der Moment, in dem ihr euch getroffen habt, ist der Start.','Auch ein kleiner Satz kann einen Startpunkt beschreiben.');
for(const [i,x] of ['Monday','three weeks','I was seven','two hours','last summer','a long time','1996','half an hour','last Friday','five days','midnight','ten minutes'].entries()){
  const a=i%2?'for':'since';
  pick('sf'+i,'since','___ '+x,[a,a==='for'?'since':'for'],'Kannst du den Beginn markieren oder die Dauer messen?',i%2?'„'+x+'“ nennt die Länge des Zeitraums.':'„'+x+'“ nennt den Startpunkt.');
}

// Lücken werden in Leserichtung ausgefüllt. ~ trennt erlaubte Varianten.
const gaps=[
['pp1','perfect','I ___ a real kilt before.','never / wear','have never worn','Frage nach einer Erfahrung. Setze never zwischen Hilfsverb und dritter Form.','wear – wore – worn. Bei I nimmst du have.'],
['pp2','perfect','Isla ___ the map. Now we can go!','just / find','has just found','Das Ergebnis zählt. Isla ist eine Person.','has + just + found. Die Karte ist jetzt da.'],
['pp3','perfect','___ you ever ___ the bagpipes?','hear','Have|heard','In Fragen rückt have oder has an die erste Stelle.','hear – heard – heard. Have steht vor you.'],
['pp4','perfect','He ___ his story yet.','not / finish','has not finished','Für eine Verneinung mit he kommt not direkt hinter das Hilfsverb.','yet steht hier am Ende. has not finished geht auch als hasn’t finished.'],
['pp5','perfect','We ___ three pictures so far.','take','have taken','Drei Fotos sind ein zählbares Ergebnis.','take – took – taken. Bei we verwendest du have.'],
['pp6','perfect','I ___ to London yet.','not / be','have not been','Verwende die dritte Form von be, wenn du über den Besuch einer Stadt sprichst.','I haven’t been to London yet. Ein Besuch bleibt weiterhin möglich.'],
['pp7','perfect','My cousins ___ all the sandwiches. There are none left.','eat','have eaten','Achte auf die Mehrzahl und die leere Tüte.','Sie sind alle weg. Hier steht das Ergebnis im Vordergrund.'],
['pp8','perfect','The singer ___ two prizes this year.','win','has won','Zwei Preise in diesem Jahr. Versuche die dritte Form von win.','win – won – won. The singer ist Einzahl.'],
['pp9','perfect','___ your friend ___ to Glasgow? She isn’t here.','go','Has|gone','Deine Freundin ist gerade weg. Du fragst nach dem Ergebnis.','Has your friend gone to Glasgow? Sie ist noch nicht zurück.'],
['pr1','time','We ___ by the loch ___ two hours.','wait · betone die Dauer · since oder for','have been waiting|for','Die Tätigkeit dauert an. Zwei Stunden sind eine Zeitspanne.','We have been waiting by the loch for two hours. Nach have been steht die -ing-Form.'],
['pr2','time','It ___ ___ eight o’clock. I’m still getting wet!','rain · betone den Verlauf · since oder for','has been raining|since','Das Wetter hat sich seit acht Uhr nicht geändert.','It has been raining since eight o’clock. Ein Startpunkt braucht since.'],
['pr3','time','How long ___ Ethan ___ the drums?','play · frage nach der Dauer im Progressive','has|been playing','Vor Ethan steht das erste Hilfsverb. Dahinter kommen noch zwei Wörter.','How long has Ethan been playing the drums? Bei he passt has.'],
['pr4','time','They ___ ___ the weekend. Their phones are still buzzing!','chat · betone den Verlauf · since oder for','have been chatting|since','Hier geht es um eine laufende Tätigkeit. Bei chat wird das t verdoppelt.','They have been chatting since the weekend. Das Wochenende nennt den Beginn.'],
['pr5','time','I ___ all morning, and I’m still on page one.','write · betone die Tätigkeit','have been writing','Beim Schreiben fällt das stumme e vor -ing weg.','I have been writing all morning. Hier geht es um die Tätigkeit.'],
['pr6','time','She ___ around Scotland ___ five days now.','travel · betone die Dauer · since oder for','has been travelling~has been traveling|for','She verlangt has. Fünf Tage beschreiben eine Dauer.','Britisches Englisch schreibt travelling mit zwei l. Im amerikanischen Englisch geht auch traveling.'],
['pr7','time','We ___ much recently. Our instruments are dusty.','not / practise · Present Perfect Progressive','have not been practising~have not been practicing','Das not steht direkt nach dem ersten Hilfsverb.','We haven’t been practising much recently. Im britischen Englisch schreibt man das Verb mit s.'],
['pr8','time','How long ___ you ___ for this trip?','plan · Present Perfect Progressive','have|been planning','In der Frage steht das erste Hilfsverb vor you. Verdopple den letzten Buchstaben von plan.','How long have you been planning for this trip?'],
['pr9','time','Holly ___ a vegetarian since she was ten.','be · beschreibe den Zustand','has been','Vegetarierin zu sein ist ein Zustand.','Obwohl hier since steht, passt das Present Perfect Simple von be. Danach folgt ein Nomen, kein Passiv.'],
['pr10','time','The two girls ___ each other since primary school.','know','have known','Wissen und kennen sind hier Zustände.','know – knew – known. Kein -ing für diesen Zustand.'],
['pa1','voice','Haggis ___ with mashed potatoes.','often / eat · Simple Present Passive','is often eaten','Das Gericht wird gegessen. Einzahl. often steht hinter dem Hilfsverb.','is + often + eaten. Das Gericht ist das Subjekt.'],
['pa2','voice','The drums ___ every Friday.','play · Simple Present Passive','are played','Die Trommeln werden gespielt. Mehrzahl und Gegenwart.','are + played. Wer spielt, ist hier unwichtig.'],
['pa3','voice','The little bridge ___ in 1980.','build · Simple Past Passive','was built','Eine Brücke und ein abgeschlossenes Jahr.','was + built. build – built – built.'],
['pa4','voice','My bagpipes ___ yesterday.','steal · Simple Past Passive','were stolen','bagpipes ist im Englischen Plural. Nutze die dritte Form von steal.','were + stolen. Der Täter ist unbekannt.'],
['pa5','voice','Shinty ___ in Scotland since Celtic times.','play · Present Perfect Passive','has been played','Mit dem Sport passiert etwas. Er wird gespielt. Hinter been muss eine dritte Form stehen.','has been played. Vergleiche mit dem Aktivsatz People have been playing shinty.'],
['pa6','voice','Three old houses ___ so far.','pull down · Present Perfect Passive','have been pulled down','Die Häuser werden abgerissen. Achte auf die Mehrzahl und das kleine Wort down.','have + been + pulled down. Der zweite Teil des Verbs bleibt dabei.'],
['pa7','voice','___ this jacket ___ in Glasgow?','make · Frage im Simple Past Passive','Was|made','Bei der Frage steht die Vergangenheitsform von be vor dem Subjekt.','Was this jacket made in Glasgow? make – made – made.'],
['pa8','voice','The seats ___ yet.','not / sell · Present Perfect Passive','have not been sold','Verneine das erste Hilfsverb. Es sind mehrere Plätze.','The seats haven’t been sold yet. sell – sold – sold.'],
['pa9','voice','Two flags ___ to the castle last night.','bring · Simple Past Passive','were brought','Zwei Flaggen, gestern. Die dritte Form von bring ist unregelmäßig.','bring – brought – brought. Zur Mehrzahl passt were.'],
['pa10','voice','Our songs ___ all over Scotland.','sing · Simple Present Passive','are sung','Die Lieder singen nicht selbst. sing wechselt von i über a zu u.','Our songs are sung all over Scotland. Form 3 ist sung.'],
['pa11','voice','A new stage ___ just ___ in the hall.','build · Present Perfect Passive','has|been built','Das erste Hilfsverb steht vor just. Danach kommen zwei weitere Wörter.','A new stage has just been built in the hall.'],
['pa12','voice','At midnight, fireworks ___ by the harbour.','set off · Simple Present Passive','are set off','Mehrzahl. set bleibt in allen Formen gleich.','Fireworks are set off. Das off gehört zum Verb.'],
['pa13','voice','Dolly the sheep ___ in 1996.','clone · Simple Past Passive','was cloned','Ein Schaf, ein abgeschlossenes Jahr.','Dolly the sheep was cloned in 1996. Das stumme e bleibt hier vor dem d.'],
['pa14','voice','___ your tickets ___ yet?','find · Frage im Present Perfect Passive','Have|been found','tickets ist Mehrzahl. Bei der Frage wandert nur das erste Hilfsverb nach vorn.','Have your tickets been found yet? find – found – found.'],
['pa15','voice','We ___ to the castle every year.','invite · Simple Present Passive','are invited','Wir erhalten die Einladung. Das Subjekt we braucht die Mehrzahl.','We are invited to the castle every year.'],
['pa16','voice','That song ___ at every concert since 2019.','sing · Present Perfect Passive','has been sung','Das Lied wird gesungen. Die dritte Form ist weder sing noch sang.','That song has been sung at every concert since 2019.'],
['mx1','mix','The musicians ___ outside since ten. They are still there.','play · betone die anhaltende Tätigkeit','have been playing','Die Musiker spielen selbst. Du beschreibst die Dauer.','have been playing. Nach been kommt bei dieser Tätigkeit eine -ing-Form.'],
['mx2','mix','This tune ___ three times today.','play · das Stück wird gespielt','has been played','Das Stück kann nicht selbst spielen. Was kommt nach been?','has been played. Die dritte Form zeigt dir das Passiv.'],
['mx3','mix','The musicians ___ three tunes so far.','play · zähle fertige Stücke','have played','Die Musiker spielen selbst. Das Ergebnis ist zählbar.','have played. Drei fertige Stücke, also Present Perfect Simple.'],
['mx4','mix','The musicians ___ to the town hall last night.','take · sie wurden gebracht','were taken','Achte auf last night und die Mehrzahl.','were taken. Das abgeschlossene Ereignis verlangt hier Simple Past Passive.']
];
gaps.forEach(g=>fill(...g,{gap:true}));
const transformations=[
  ['move1','People wear kilts at the festival.','Kilts are worn at the festival.','Beginne mit Kilts. Lass „people“ weg.','Gegenwart, Mehrzahl. wear – wore – worn.'],
  ['move2','Alexander Fleming discovered penicillin in 1928.','Penicillin was discovered by Alexander Fleming in 1928.~Penicillin was discovered in 1928 by Alexander Fleming.','Beginne mit Penicillin und nenne den Entdecker.','Das Jahr bleibt erhalten. Der Entdecker wird mit by angefügt.'],
  ['move3','Someone has found the key.','The key has been found.','Beginne mit The key und lass „someone“ weg.','Das Present Perfect bleibt. be wird zu has been. Dahinter steht found.'],
  ['move4','Isla wrote these stories.','These stories were written by Isla.','Beginne mit These stories und nenne die Autorin.','stories ist Plural. Deshalb were, dann die dritte Form written.'],
  ['move5','They built this castle in 1500.','This castle was built in 1500.','Beginne mit This castle. Lass „they“ weg.','Simple Past bleibt Simple Past. Ein Gebäude braucht was.'],
  ['move6','People have sold all the tickets.','All the tickets have been sold.','Beginne mit All the tickets. Lass „people“ weg.','have been + sold. Das neue Subjekt ist Plural.'],
  ['move7','They invited me.','I was invited.','Beginne mit dem passenden Pronomen. Lass „they“ weg.','Das Objekt me wird zum Subjekt I. I braucht was.'],
  ['move8','Charles Macintosh invented the raincoat.','The raincoat was invented by Charles Macintosh.','Beginne mit The raincoat und nenne den Erfinder.','Die Person ist wichtig, also by Charles Macintosh.'],
  ['move9','People tell this story every winter.','This story is told every winter.','Beginne mit This story. Lass „people“ weg.','Simple Present Passive und die dritte Form von tell.'],
  ['move10','My friends have taken these photos.','These photos have been taken by my friends.','Beginne mit These photos und nenne die Personen.','Die Bilder sind das neue Subjekt. has wäre bei mehreren Bildern falsch.']
];
for(const [id,title,sol,cue,why] of transformations)fill(id,'voice',title,'Schreib den ganzen Satz im Passiv. '+cue,sol,'Behalte die Zeitform bei. Such die passende Form von be und hänge die dritte Verbform an.',why,{sentence:true});
build('rail','time','Frag, wie lange sie schon warten.','How long|have|they|been|waiting?','Fragewort, erstes Hilfsverb, Subjekt, Rest.','Bei einer Frage steht das erste Hilfsverb vor dem Subjekt.');
build('b1a','voice','Baue den Passivsatz über die Brücke.','The bridge|was|built|by|my grandad.','Beginne mit der Brücke. Was geschah mit ihr?','was built ist Simple Past Passive. by nennt den Erbauer.');
build('b1b','voice','Die Nachricht ist geschickt worden.','The message|has|been|sent.','Die Nachricht ist das Subjekt. Es geht um das Ergebnis im Passiv.','has been + sent. send – sent – sent.');
build('b1c','perfect','Frag nach einer Erfahrung.','Have|you|ever|eaten|haggis?','Have steht ganz vorne.','Have you ever eaten haggis? Die dritte Form ist eaten.');
build('b1d','voice','Die Fahnen wurden im letzten Jahr hergestellt.','The flags|were|made|last year.','Starte mit den Fahnen.','were passt zur Mehrzahl und zum Simple Past. make – made – made.');
build('b1e','time','Wir üben schon seit Montag.','We|have|been|practising|since|Monday.','Eine laufende Tätigkeit seit einem Startpunkt.','Nach have been kommt die -ing-Form. since steht vor dem Tag.');

// Leseverstehen mit nummerierten Sätzen und eigenen Antworten.
evidence('dinner1','dinner','Which line shows that Holly feels uncomfortable?',5,'Suche nach Hollys Körpersprache.','In Zeile 5 blickt Holly auf den Tisch und wird ganz still.');
evidence('dinner2','dinner','Which line explains why Gwen changes the subject?',6,'Gwen stellt plötzlich eine Frage über das Haus.','Zeile 6 erklärt Gwens Absicht. Sie will ihrer Freundin helfen.');
evidence('dinner3','dinner','Which line tells us why Holly asks for vegetables?',3,'Suche im Text nach ihrer Ernährung.','Zeile 3 verrät, seit wann Holly kein Fleisch mehr isst.');
evidence('fest1','festival','Which line explains why Ella can’t play the drums at the new venue?',4,'Wo steht, wie viel Platz im Durchgang ist?','Nur zwei Personen mit wenig Ausrüstung passen hinein. Ella lässt das Schlagzeug im Café.');
evidence('fest2','festival','Which line proves that playing there has become a tradition?',8,'Es wiederholt sich jedes Jahr.','„every August since that day“ zeigt in Zeile 8, dass die Band immer wiederkommt.');
evidence('bell1','bell','Which line shows that the sticks would arrive too late?',3,'Vergleiche die beiden Uhrzeiten.','In Zeile 3 kommt der Bus erst um acht. Die Show beginnt schon um sieben.');
evidence('bell2','bell','Which line proves that the audience enjoyed the new idea?',6,'Suche eine Reaktion.','Zeile 6 beschreibt die Reaktion des Publikums.');
evidence('cr1','crane','Which line shows why the first plan failed?',4,'Weshalb wird die Kamera weggepackt?','In Zeile 4 verhindert Nebel die Aufnahme.');
evidence('cr2','crane','Which line shows that the boat had a personal meaning?',6,'Suche das Geschenk.','In Zeile 6 erfährst du, dass das kleine Boot ein Geburtstagsgeschenk war.');
function readAnswer(id,reading,title,model,points,hint){
  own(id,'read',title,'Antworte auf Englisch in ganzen Sätzen. Nenne die Textstelle, etwa „(line 3)“, oder zitiere kurz.',model,[...points,'Ich habe einen vollständigen Satz und einen passenden Beleg.'],hint,{reading,goal:'evidence'});
}
readAnswer('r1','dinner','How does Amber make Holly feel, and how does Holly react?','Amber makes Holly feel uncomfortable by laughing at her pink clothes. Holly looks down and becomes quiet (lines 4–5).',['Ich nenne Ambers Verhalten und Hollys Reaktion.'],'Achte auf den Unterschied zwischen dem Verhalten der Schwestern.');
readAnswer('r2','festival','Why did the band need a new place to play?','The band had to move because rain was coming through the café roof (line 2).',['Ich erkläre den Grund für den Ortswechsel.'],'Warum konnten sie nicht im Café bleiben?');
readAnswer('r3','festival','How did more people find out about the gig?','A boy shared a video with his friends (line 6). Soon lots of people were singing along (line 7).',['Ich beschreibe den Film und seine Wirkung.'],'Suche nach dem Jungen mit der grünen Jacke.');
readAnswer('r4','bell','How did Max and the others make music without the sticks?','Max used the silver bell and the other musicians clapped their hands (lines 4–5).',['Ich erkläre, was Max tat und wie die anderen mitmachten.'],'Achte auf zwei verschiedene Geräusche.');
readAnswer('r5','crane','What did the narrator photograph in the end, and where can you see the picture now?','The narrator took a photo of Grandad’s drawing. The photo is on the classroom wall (line 7).',['Ich nenne das Motiv und den Ort.'],'Suche nach dem Foto, das schließlich gezeigt wird.');
readAnswer('r6','crane','Why did the narrator put the camera away?','It was too foggy to see the top of the crane (line 4).',['Ich nenne das Wetter und die Folge für die Aufnahme.'],'Woran scheitert der ursprüngliche Plan?');
function listen(id,track,q,options,hint,why){
  pick(id,'listen',q,options,hint,why,{track});
}
listen('boat1','boat','What is the message mainly about?',['A missing boat and a surprising discovery','A fishing lesson at a school','A new bridge across the loch'],'Welche beiden Dinge findet Isla nacheinander?','Zuerst taucht das vermisste Boot auf, dann führt ein Zettel zu einer kleinen Glocke.');
listen('boat2','boat','Where was the silver bell?',['Under a yellow raincoat','Inside the green bottle','Under the old bridge'],'Höre auf die Anweisung auf dem Zettel.','In der Flasche ist nur ein Zettel. Die Glocke liegt unter dem Regenmantel.');
listen('boat3','boat','What happened when Isla rang the bell?',['A head appeared in the water.','The fisherman lost his hat.','The boat sailed away.'],'Achte auf den letzten Teil.','Ein kleiner Kopf mit rotem Schal taucht auf. Klingt das nach jemandem, den du kennst?');
listen('light1','light','What caused the strange flashes?',['A light on a dog’s collar','A lighthouse keeper','A camera on a hill'],'Hör genau hin, was auf dem Foto zu sehen war.','Das blinkende Licht war am Halsband eines kleinen Hundes.');
listen('light2','light','Why did the children tell their dad?',['They thought somebody needed help.','They wanted to buy a dog.','They were waiting for a parcel.'],'Es geht um ihre erste Vermutung.','Der erste Gedanke der Kinder war, dass jemand Hilfe brauchte.');
listen('light3','light','What did they find the next morning?',['Biscuits and a thank you card','A light and a map','A blue collar and a key'],'Welche Überraschung liegt vor der Tür?','Der Besitzer bedankte sich mit Keksen und einer Karte.');
listen('gig1','gig','Why was the concert moved?',['It was too windy outside.','The castle was closed.','The band had lost its drums.'],'Achte auf die Wetterbeschreibung.','Wegen des Windes findet das Konzert in der Stadthalle statt.');
listen('gig2','gig','Where and when should the musicians meet?',['At the side door at 4:30','At the main entrance at 4:30','At the side door at 6:00'],'Die Band trifft sich schon vor dem Beginn der Show.','half past four bedeutet 16.30 Uhr. Der Treffpunkt ist der Seiteneingang.');
listen('gig3','gig','What can the players leave at home?',['The big drums','Their tickets','Their jackets'],'Was gibt es bereits zweimal?','Auf der Bühne stehen schon zwei Schlagzeuge.');
listen('ann1','annie','Why is the girl in the story sad?',['She has lost a toy.','Her scarf has been stolen.','She cannot find her dog.'],'Achte auf die Erklärung nach because.','Der Legende nach vermisst Annie ihr Lieblingsspielzeug.');
listen('ann2','annie','What did the speaker actually see?',['A teddy bear in a tartan scarf','Annie’s ghost','A girl carrying a doll'],'Achte auf den Unterschied zwischen Legende und eigener Beobachtung.','Die Erzählstimme hat nur einen Teddybären gesehen.');
listen('stat1','station','Where was the backpack found?',['In the last carriage','By the station café','On platform seven'],'Unterscheide Fundort und Abholort.','Der Rucksack lag unter einem Sitz im letzten Wagen.');
listen('stat2','station','Where can you collect it at half past three?',['At the office next to the café','On platform seven','In the last carriage'],'Die Ansage beschreibt zwei Abholorte je nach Uhrzeit.','Ab drei Uhr liegt die Tasche im Büro neben dem Café.');
own('ret1','retell','Tell a friend what happened.','Erzähle die Bootsgeschichte in 3–4 eigenen englischen Sätzen nach. Lass unwichtige Details weg.',
  'Isla was looking for her boat. A fisherman found it near a bridge. A message in a bottle led her to a bell. When she rang it, a little head appeared in the water.',
  ['Das vermisste Boot und der Fund kommen vor.','Ich verbinde Flasche, Hinweis und Glocke.','Ich erzähle die Überraschung mit eigenen Worten.'],'Baue die Geschichte mit First …, Then … und Finally … auf.',{goal:'retell',track:'boat'});
own('ret2','retell','Erklär die Lichtgeschichte zu Hause.','Gib auf Deutsch kurz wieder, was die Kinder dachten, was wirklich los war und wie die Geschichte ausging.',
  'Zwei Kinder hielten ein Blinken für einen Hilferuf und holten ihren Vater. Auf dem Foto einer Nachbarin erkannten sie das Licht am Halsband eines vermissten Hundes. Sie brachte ihn heim. Am nächsten Tag bedankte sich der Besitzer mit Keksen und einer Karte.',
  ['Die Vermutung der Kinder wird klar.','Hund, Halsband und Heimkehr werden erklärt.','Die Nachricht ist in meinen eigenen Worten verständlich.'],'Konzentriere dich auf das Missverständnis und die Auflösung.',{goal:'german',track:'light'});
own('ret3','retell','Retell the legend of Annie.','Gib die Geschichte aus Edinburgh auf Englisch wieder. Trenne die Legende von dem, was die Erzählstimme selbst gesehen hat.',
  'Some people say a young ghost lives in a narrow street in Edinburgh. The girl misses her toy. A visitor gave her a doll, and other people started leaving toys too. The speaker only saw a teddy bear.',
  ['Ich mache deutlich, dass es eine Legende ist.','Ich beschreibe Annies Problem und die Reaktion der Besucher.','Ich nenne die echte Beobachtung und formuliere selbst.'],'Du kannst mit „People say …“ beginnen. Dann beschreibst du die Beobachtung.',{goal:'retell',track:'annie'});
own('ret4','retell','Schick der Band eine Nachricht.','Dein Freund hat die Ansage nicht verstanden. Fasse auf Deutsch knapp zusammen, wo und wann ihr euch trefft, was ihr dalassen könnt und warum sich der Plan geändert hat.',
  'Es ist draußen zu windig. Deshalb spielen wir in der Stadthalle. Wir treffen uns um 16.30 Uhr am Seiteneingang. Die großen Trommeln können zu Hause bleiben, denn es gibt schon welche auf der Bühne.',
  ['Der Grund und der neue Ort sind klar.','Uhrzeit und Eingang sind genau genannt.','Ich sage, was schon auf der Bühne steht.'],'Sortiere beim Hören nach Grund, Treffpunkt und Ausrüstung.',{goal:'german',track:'gig'});

const ownSentences=[
['own1','Ein Erlebnis in Schottland','Schreib einen ganzen Satz im Present Perfect über etwas, das du schon gemacht oder noch nie erlebt hast. Nutze eine Vokabel aus der Unit.','I have never worn a tartan kilt.','Ich habe have oder has plus eine dritte Form.','Ich spreche über eine Erfahrung und benutze ein Unit-Wort.','I have already … oder I have never …'],
['own2','Und wie lange schon?','Schreib über ein Hobby, das du immer noch ausübst. Verwende das Present Perfect Progressive mit since oder for.','I have been playing the drums for two years.','Nach have oder has stehen been und ein Verb mit -ing.','since nennt den Start oder for die Dauer.','I have been … since …'],
['own3','Was passiert normalerweise?','Schreib im Simple Present Passive einen Satz über schottisches Essen oder Kleidung.','Kilts are worn at some festivals.','Mein Subjekt ist die Sache, mit der etwas passiert.','Ich habe am, is oder are und eine dritte Form.','Beginne mit „Haggis …“ oder „Kilts …“.'],
['own4','Gestern am Loch','Sag im Simple Past Passive, was gestern gefunden wurde und von wem.','A small key was found by a fisherman yesterday.','Ich habe was oder were und eine dritte Form.','Ich habe yesterday benutzt und die Person mit by angeschlossen.','Was wurde gefunden? Beginne damit. find – found – found.'],
['own5','Was hat sich verändert?','Erfinde einen Satz im Present Perfect Passive. Was ist in einer Stadt seit Montag gebaut oder verändert worden?','Two new signs have been put up since Monday.','Ich benutze have oder has + been + dritte Form.','Ich nenne den Startpunkt mit since.','Beginne mit „A new stage …“. Nutze z. B. build, paint oder open.']
];
for(const [id,title,cue,model,a,b,hint] of ownSentences)own(id,'write',title,cue,model,[a,b,'Ich habe einen ganzen Satz mit Satzzeichen geschrieben.'],hint,{goal:'sentence'});
const chatChecks=['Die Nachrichten wechseln wie in einem echten Gespräch.','Ich nenne eine Tätigkeit und ihre Dauer mit have/has been …-ing.','Ich nenne ein Ergebnis oder Erlebnis mit have/has + dritter Form.','Ein nächster Plan, passende Wörter und Satzzeichen sind dabei.'];
const blogChecks=['Ich nenne Ort, Besonderheit und eine Empfehlung.','Jeder Absatz hat einen eigenen Gedanken.','Ich habe treffende Adjektive und Wörter aus der Unit benutzt.','Ich kann ein Passiv und ein Present Perfect in meinem Text zeigen.','Ich habe die Hilfsverben, dritten Verbformen und die Schreibweise geprüft.'];
own('chat','write','Nachrichten aus Schottland','Schreib beide Seiten eines Chats auf Englisch. Was machst du schon eine Weile? Was hast du schon erlebt? Was kommt als Nächstes? Übungsziel sind sechs Nachrichten.',
  'How is your trip going?\nGreat! We’ve been exploring Edinburgh for two hours.\nHave you tried any Scottish food yet?\nYes, I’ve already had vegetarian haggis. It was delicious!\nWhat are you doing next?\nWe’re going to watch a band at the castle. I’ll send you a video!',chatChecks,
  'Denk an „How long …?“, „I’ve already …“ und „Next we’re going to …“.',{goal:'chat'});
own('chat2','write','Eine Nachricht vom See','Schreib sechs englische Nachrichten. Wie lange suchst du schon nach Nessie? Was hast du gerade gefunden? Was ist dein nächster Plan? Wechsle zwischen Freund oder Freundin und dir.',
  'Any news from Loch Ness?\nYes! I’ve been looking for Nessie since breakfast.\nHave you seen anything yet?\nI’ve just found a bottle with a tiny map in it!\nReally? What are you going to do now?\nI’ll follow the map with my cousin. Wish me luck!',chatChecks,
  'Erst die Frage, dann deine Antwort. Die Suche dauert an, der Fund ist ein Ergebnis.',{goal:'chat'});
own('blog','write','Ein Festival für euren Reiseblog','Describe the Edinburgh Fringe for your school blog. Say where and when it takes place, what you can do and why it is worth visiting. Schreib auf Englisch, gern etwa 70–100 Wörter in drei Absätzen. Übe je einen Satz im Passiv und im Present Perfect.',
  'Are you looking for a lively place to visit in August? Try the Edinburgh Fringe in Scotland’s historic capital. The festival has been held there since 1947.\n\nYou can watch street performers or enjoy a gig in a tiny café. Colourful posters are put up all over town. I have already seen two amazing bands here.\n\nMy favourite part is the music in the narrow streets. Come with a friend and discover a new favourite song!',blogChecks,
  'Beginne mit einer Frage. Nutze lively, historic oder colourful. Am Ende darfst du eine persönliche Empfehlung geben.',{goal:'blog',facts:'Edinburgh · August · seit 1947 · Straßenkunst, Musik und Comedy · schmale Gassen'});
own('blog2','write','Edinburgh Castle','Describe Edinburgh Castle for a travel guide. Gib einen Überblick, zwei Ideen für den Besuch und deine Empfehlung. Übungsziel sind etwa 70–100 englische Wörter in klaren Absätzen. Nutze das Passiv und das Present Perfect.',
  'Edinburgh Castle stands high above the old streets of Scotland’s capital. It was built on a huge rock. Have you ever seen a castle in such a fantastic place?\n\nInside, you can explore historic rooms and learn about Scotland. You can also look down at the city and take photos of the busy streets.\n\nI have visited the castle twice and I still love the view. Take a friend and enjoy it together!',blogChecks,
  'Du kannst mit dem Ort beginnen. Ideen für den Schluss sind „My favourite …“ oder „Don’t miss …“.',{goal:'blog',facts:'Edinburgh · auf einem hohen Felsen · alte Räume · Aussicht über die Altstadt'});
own('blog3','write','Eine Attraktion am Fluss','Describe a Scottish tourist attraction in 3–5 sentences. Stell den Titan-Kran bei Glasgow für eine Reisewebsite vor. Sprich deine Leser direkt an.',
  'Have you ever seen a giant crane by the river? The Titan Crane was used for shipbuilding near Glasgow. Its huge metal arms are easy to spot from far away. Bring your camera for a fantastic photo!',
  ['Ich nenne den Ort und den Bezug zum Schiffbau.','Ich spreche meine Leser an und benutze passende Adjektive.','Ich habe die Verbformen geprüft.'],
  'Starte mit „Have you ever …?“ und erkläre, wozu der Kran früher diente.',{goal:'short',facts:'Titan Clydebank · nahe Glasgow · am Fluss · Schiffbau · riesiger Kran'});
own('legend','retell','A Scottish story','Lies die frei erzählte Legende. Gib ihre wichtigsten Aussagen auf Englisch in eigenen Worten wieder. Vier bis fünf Sätze reichen zum Üben.',
  'In the story, a dog called Bobby loses his best friend. He stays near the man’s grave for many years. People in Edinburgh give him food and look after him. A statue reminds visitors of the loyal dog.',
  ['Ich nenne Bobby, seinen Besitzer und das Problem.','Ich erzähle von seiner Treue und den Leuten, die helfen.','Ich erwähne die Statue und benutze eigene Formulierungen.'],
  'Lege vier Stichwörter fest und versuche es, ohne auf den Text zu schauen.',
  {goal:'retell',sourceText:'According to an Edinburgh legend, a little dog named Bobby used to walk through the city with his owner at night. When the man died, Bobby kept returning to the place where he was buried. For years, the dog waited there, even in terrible weather. Local people made sure he had enough to eat. Today, people can see a statue of Bobby in Edinburgh.'});
const missions=[
  ['Die erste Spur','Wortschatz & Warm-up',3,'Nessie hat im See einen goldenen Schlüssel gefunden. Auf dem Griff stehen englische Wörter. Hilfst du beim Entziffern?','hello welcome p1 warm warm2','Im Griff steckt ein Zettel mit einer winzigen Burg. Auf zum Burgtor!'],
  ['Die Verbenburg','Drei Verbformen',5,'Das Tor öffnet sich mit der dritten Verbform. Sprich die drei Formen nach jeder Antwort einmal laut mit.','p0 t2 p3 t4 b1 p14 t16 b1c','Hinter dem Tor findest du ein Zugticket ohne Uhrzeit.'],
  ['Der Zeitexpress','Perfect & Progressive',6,'Der Schaffner fragt, was schon geschafft ist und was noch läuft. Verwechsele die beiden Anzeigen nicht.','twice pp1 sf0 pr1 rail pr2 stative own2','Dein Ticket leuchtet. Nächster Halt ist eine dunkle Gasse in Edinburgh.'],
  ['Spuk in der Gasse','Passiv in drei Zeiten',7,'Eine Laterne flackert. Jemand hat eine Nachricht hinterlassen. Oft weißt du hier nur, was passiert ist.','agent b1a pa2 pa3 pa5 b1b move1 move3 own4','Eine geheimnisvolle Stimme flüstert „Look for a red boat.“'],
  ['Die Flaschenpost','Hören & Nacherzählen',5,'Isla hat eine Sprachnachricht geschickt. Höre erst auf die Geschichte, dann noch einmal auf die Details.','boat1 boat2 boat3 ret1','Ein Kopf mit rotem Schal? Nessie grinst. Du bist auf der richtigen Spur!'],
  ['Das erste Schloss','Textbelege & Chat',8,'In einer Truhe am Ufer liegt ein Bericht von einem Konzert. Lies genau und schicke danach einen eigenen Chat.','bell1 r4 bell2 chat','Die Truhe hat zwei Schlösser. Deine sechs Buchstaben öffnen das erste!'],
  ['Zurück am See','Deine Wiederholung',4,'Ein Hochlandrind bewacht deinen Rucksack. Darin stecken kurze Aufgaben von gestern und ein neuer Fund.','p2 v14 pa4 pp3 sf3','Unter dem Rucksack klebt ein Foto von einem Kran am Fluss.'],
  ['Der Hafen von Glasgow','Passiv & Satzumbau',6,'Am Hafen werden Schiffe gebaut, aber wer hat die Nachrichten geschrieben? Dreh die Perspektive um.','harbour t15 who move4 pa6 move2 move7 own5','Am Kran hängt eine Karte. Auf der Rückseite blinkt ein Leuchtturm.'],
  ['Das Leuchtfeuer','Grammatik & Hörspur',6,'Ein Signal blitzt am Hang auf. Knacke zuerst die drei ähnlichen Sätze und dann das Geheimnis des Lichts.','mx1 mx2 mx3 light1 light2 light3 ret2','Im Umschlag mit der Dankeskarte liegen zwei Tickets für das Fringe.'],
  ['Bühne frei!','Lesen mit Belegen',5,'Ellas Band braucht einen Plan B. Schlüpfe in die Rolle einer Reporterin und belege deine Antworten.','fest1 r2 fest2 r3','Im Gitarrenkoffer liegt ein Brief. Das Siegel zeigt eine Distel.'],
  ['Post aus Edinburgh','Dein eigener Text',9,'Die Redaktion eurer Schülerzeitung sucht einen Reisetipp. Sammle zwei Wörter und verfasse deinen eigenen Beitrag.','v0 v1 blog','Nessie entdeckt eine letzte Inschrift auf dem Schlüssel.'],
  ['Der goldene Schlüssel','Mini-Probe ohne Tipps',12,'Die letzte Runde ist eine kleine Probe. Arbeite ohne Tipps. Erst am Ende vergleichst du alle Antworten in Ruhe.','v9 c55 b0 b2 pa8 pr6 pp5 move5 stat1 stat2 cr1 r5','Der Schlüssel dreht sich. Ein letztes Wort fehlt noch!']
].map(([title,topic,min,intro,ids,outro],i)=>({i,title,topic,min,intro,ids:ids.split(' '),outro}));
const sets={
  perfect:'twice pp1 pp2 pp3 pp4 pp5 pp6 pp7 pp8 pp9 pr9 pr10 b1c warm own1',
  progressive:'pr1 pr2 pr3 pr4 pr5 pr6 pr7 pr8 rail b1e ing stative own2',
  since:'sf0 sf1 sf2 sf3 sf4 sf5 sf6 sf7 sf8 sf9 sf10 sf11 sinceclause',
  passive:'pa1 pa2 pa3 pa4 pa5 pa6 pa7 pa8 pa9 pa10 pa11 pa12 pa13 pa14 pa15 pa16 b1a b1b b1d by agent who own3 own4 own5',
  move:transformations.map(a=>a[0]).join(' '),
  mix:'mx1 mx2 mx3 mx4 form1 form2 form3 active pp3 pp4 pr3 pr9 pa2 pa11 pa14 pa16 move6 move8',
  reading1:'dinner1 dinner2 dinner3 r1',reading2:'fest1 r2 fest2 r3',reading3:'cr1 r6 cr2 r5',reading4:'bell1 r4 bell2',
  listening1:'boat1 boat2 boat3 ret1',listening2:'light1 light2 light3 ret2',listening3:'gig1 gig2 gig3 ret4',listening4:'ann1 ann2 ret3',listening5:'stat1 stat2',
  own:'own1 own2 own3 own4 own5',pairs:'welcome symbols music inventions kitchen harbour alley extras winners verbwords',
  test:'c38 v47 v64 v11 b6 t7 b17 pp4 pr4 pa9 move10 ann1 ann2 ret3 dinner2 r1'
};


// In der Fehlerpost wird ein einzelnes Wort ausgewählt und verbessert.
names.edit='Nessies Fehlerpost';
const lettersToEdit=[
  ['I have never [saw] a Highland cow.','seen','Es geht um eine Erfahrung mit see.','Welche Form kommt nach have never?','see – saw – seen. Nach have folgt die dritte Form.','b1'],
  ['She has been playing the drums [since] two years.','for','Sie spielt schon zwei Jahre.','Zwei Jahre kannst du als Zeitspanne messen.','Eine Dauer braucht for. Ein Startpunkt wäre since 2024.'],
  ['We have been waiting [for] last Friday.','since','Wir warten schon seit letztem Freitag.','Letzten Freitag hat das Warten begonnen.','Der Freitag markiert den Start. Dafür brauchst du since.'],
  ['These songs [is] sung by everyone.','are','Mehrere Lieder werden immer von allen gesungen.','Welche Form von be passt zu mehreren Liedern?','These songs ist Mehrzahl. Im Simple Present Passive passt are sung.'],
  ['The bridge was [build] in 1980.','built','Die Brücke wurde 1980 gebaut.','Achte auf die Form nach was im Passiv.','build – built – built. Im Passiv folgt die dritte Form auf be.','b4'],
  ['The key has been [took] by a seagull.','taken','Eine Möwe hat den Schlüssel mitgenommen. Behalte das Passiv bei.','Der Schlüssel wird mitgenommen. Welche Form von take passt nach been?','take – took – taken. Im Present Perfect Passive steht nach been die dritte Form.','b7'],
  ['I have been [write] a story all morning.','writing','Die Geschichte ist immer noch nicht fertig.','Das Schreiben dauert an. Welche Endung zeigt das?','Beim Progressive folgt nach been ein Verb mit -ing. Das stumme e von write fällt weg.'],
  ['The tickets [has] been sold.','have','Mehrere Karten sind verkauft worden.','Brauchst du das Hilfsverb für eine oder für mehrere Karten?','Zu mehreren Karten passt have. Die vollständige Passivform lautet have been sold.'],
  ['Nessie has never [ate] haggis.','eaten','Nessie hat noch nie Haggis gegessen.','Überlege, wie die drei Formen von eat heißen.','eat – ate – eaten. Nach has never steht die dritte Form.','b5'],
  ['They have [wore] kilts before.','worn','Sie haben schon einmal Kilts getragen.','Denk an die drei Formen von wear.','wear – wore – worn. Bei dieser Erfahrung brauchst du have worn.','b14'],
  ['The boats [was] found yesterday.','were','Mehrere Boote wurden gestern gefunden.','Die Boote bleiben in der Mehrzahl. Achte auf das Hilfsverb.','Simple Past Passive bei mehreren Booten heißt were found.'],
  ['My friend has just [went] to Edinburgh.','gone','Dein Freund ist gerade nach Edinburgh gefahren und noch dort. Benutze go.','Nach just brauchst du hier die dritte Form.','go – went – gone. Dein Freund ist noch nicht zurück.','b0'],
  ['We have been [swiming] since noon.','swimming','Beim Schwimmen ist Nessie ein Buchstabe abhandengekommen.','Vor der Endung -ing verdoppelt sich hier der letzte Buchstabe.','In swimming stehen zwei m. Bei running verdoppelst du das n.'],
  ['The letter was written [from] Angus.','by','Angus ist der Verfasser des Briefes.','Wie wird im Passiv eine handelnde Person angeschlossen?','Mit by sagst du, wer den Brief geschrieben hat.','v45'],
  ['I packed my raincoat in my [bakpack].','backpack','Im Rucksack versteckt sich ein Schreibfehler.','Setze back und pack zusammen.','Beide Teile von backpack enden auf ck.','v16'],
  ['I saw a purple [thisle] on the hill.','thistle','Die Distel hat einen Buchstaben verloren.','In der zweiten Hälfte steckt ein stummes t.','thistle hat zwei t. Das zweite steht direkt hinter dem s.','v14']
];
sets.edit=lettersToEdit.map(([draft,fix,note,hint,why,sound],i)=>{
  const tokens=draft.split(' '),error=tokens.findIndex(w=>w.startsWith('['));
  if(error<0||tokens.filter(w=>w.includes('[')).length!==1)throw Error('Fehlerpost '+i);
  const old=tokens[error].slice(1,tokens[error].indexOf(']'));
  const title=draft.replace('['+old+']',old);
  const id='edit'+i;
  add({id,tag:'edit',kind:'editor',title,tokens:title.split(' '),error,old,note,hint,why,sound,
      cue:'Tippe das falsche Wort an und schreibe die richtige Form. '+note,
      answers:[[fix]],model:draft.replace('['+old+']',fix)});
  return id;
}).join(' ');

// Die Bahnhofsuhr. Zwei eigenständige Fahrten mit je sieben Aufgaben nur zu since und for.
const clockTrips=[
  [
    ['Nessie has been at the station ___ eight o’clock.','since','Kannst du die Angabe auf der Uhr zeigen?','Acht Uhr ist ein bestimmter Moment. Dort hat das Warten begonnen.'],
    ['It’s eleven now. She has been waiting ___ three hours.','for','Wie lange ist es von acht bis elf?','Drei Stunden kannst du messen. Das ist die Dauer.'],
    ['The train has been late ___ a long time.','for','Eine Zeitspanne muss keine Zahl enthalten.','A long time sagt, wie lange es schon so ist.'],
    ['Nessie has known the driver ___ they met at the festival.','since','Ihr Treffen war der Anfang der Bekanntschaft.','Auch ein ganzer Satz kann den Start beschreiben. They met nennt das Ereignis.'],
    ['The station café has been closed ___ last Friday.','since','Findest du last Friday im Kalender?','Der letzte Freitag ist ein bestimmter Tag. An diesem Tag wurde das Café geschlossen.'],
    ['The little clock has been broken ___ the last two days.','for','Entscheide, was die ganze Angabe the last two days meint.','Die letzten beiden Tage bilden zusammen eine Zeitspanne. Last allein verrät die Lösung noch nicht.'],
    ['The train has been here ___ five minutes. It has been here ___ noon.','for|since','Es ist 12.05 Uhr. Der Zug ist um 12 Uhr angekommen.','Five minutes ist die Dauer. Noon ist der Startpunkt. Beides beschreibt dieselbe Wartezeit.']
  ],
  [
    ['Finn has been on the train ___ half an hour.','for','Könntest du eine halbe Stunde mit einer Stoppuhr messen?','Eine halbe Stunde ist eine Dauer.'],
    ['The train has been moving ___ half past two.','since','Half past two bedeutet 14.30 Uhr.','Die Uhrzeit zeigt, wann der Zug losgefahren ist.'],
    ['It has been raining ___ we left Glasgow.','since','Welches Ereignis markiert den Anfang?','We left Glasgow nennt den Moment der Abfahrt.'],
    ['Finn has had his red backpack ___ years.','for','Auch ohne genaue Zahl kannst du eine Dauer ausdrücken.','Years sagt, wie lange Finn den Rucksack schon hat.'],
    ['The new railway line has been open ___ 2022.','since','Ist das ein bestimmtes Jahr oder eine Anzahl von Jahren?','2022 zeigt den Beginn im Kalender. Bei einer Dauer hieße es etwa for four years.'],
    ['The band has been playing ___ the whole journey.','for','Denk an die Länge der Fahrt.','The whole journey umfasst eine Zeitspanne. Die Band spielt die ganze Fahrt über.'],
    ['We have been back ___ four o’clock. So we have been back ___ twenty minutes.','since|for','Ihr wart um 16 Uhr wieder da. Jetzt ist es 16.20 Uhr.','Four o’clock zeigt den Start. Twenty minutes misst die Zeit bis jetzt.']
  ]
].map((trip,j)=>trip.map(([title,answer,hint,why],i)=>{
  const id='clock'+j+'x'+i;
  if(i<3)pick(id,'since',title,[answer,answer==='for'?'since':'for'],hint,why,{cue:'Was gehört in die Lücke?',ref:'Die Bahnhofsuhr'});
  else fill(id,'since',title,i===6?'Beschreibe dieselbe Zeit zweimal. Setze since oder for in beide Lücken ein.':'Schreibe since oder for in die Lücke.',answer,hint,why,{gap:true,ref:'Die Bahnhofsuhr'});
  return id;
}));
