// Die Bildwahl gehört zum Browser. Sie verändert weder Spielstand noch laufende Antworten.
const lookKey=storageKey+'.look';
let artMode='original';
try{if(localStorage.getItem(lookKey)==='nord')artMode='nord';}catch{}
const artFile=(name,look=artMode)=>asset((look==='nord'?'nord/':'')+name+'.webp');
function setLook(look,remember=true){
  if(!['original','nord'].includes(look))return;
  artMode=look;
  if(remember)try{localStorage.setItem(lookKey,look);}catch{}
  document.documentElement.dataset.look=look;
  $('meta[name=theme-color]').content=look==='nord'?'#f8f6ed':'#f5faf8';
  $('link[rel=icon]').href=artFile('n-0');
  $$('img[data-art]').forEach(node=>node.src=artFile(node.dataset.art));
}
function artLink(){
  const m=location.hash.match(/^#(nordisch|original)(?:\/(hoerspiel(?:-[a-z]+)?|schreibcoach))?$/i);
  if(!m)return false;
  setLook(m[1].toLowerCase()==='nordisch'?'nord':'original');
  try{history.replaceState(history.state,'',location.pathname+location.search+(m[2]?'#'+m[2]:''));}catch{}
  return true;
}
if(!artLink())setLook(artMode,false);
addEventListener('hashchange',artLink);

function pictureCards(){
  return '<div class="picture-cards"><span><strong>12 Bildkarten zum Ausschneiden</strong><small>Pro Lerntag eine A4-Seite mit sechs Spielen und einer Hörgeschichte per QR-Code.</small></span>'+paperPDF(2)+'</div>';
}
function showLooks(){
  const option=(look,name,blurb)=>{
    const preview=key=>'<img alt="" src="'+artFile(key,look)+'" draggable="false">';
    return btn('look:'+look,'<span class="look-preview">'+preview('loch')+'</span>'+
      '<span class="look-strip">'+[2,3,6].map(i=>preview('map-'+i)).join('')+'</span>'+
      '<span class="look-name"><strong>'+name+'</strong><span>'+ic('check',18)+'</span></span><small>'+blurb+'</small>',
      'look-option','','aria-pressed="'+(artMode===look)+'"');
  };
  modal('Nessies Bilderwelten','<div class="look-options">'+
    option('original','Original','Leuchtende Farben und ein Hauch Magie')+
    option('nord','Nordisch','Klare Formen, Papier und Druckfarbe')+
    '</div><p class="look-note">'+ic('shield',17)+'<span>Du kannst jederzeit wechseln. Deine Sterne und Aufgaben bleiben erhalten.</span></p>'+pictureCards(),true);
}
function chooseLook(look){
  dialog.close();
  setLook(look);
  toast(look==='nord'?'Nordische Bilder ausgewählt':'Originalbilder ausgewählt');
}
