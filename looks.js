// Die Bildwahl gehört zum Browser. Sie verändert weder Spielstand noch laufende Antworten.
const lookKey=storageKey+'.look';
const artThemes=[
  {id:'original',name:'Original',path:'',paper:'#f5faf8',text:'Leuchtende Farben und ein Hauch Magie'},
  {id:'nord',name:'Nordisch',path:'nord/',paper:'#f8f6ed',text:'Klare Formen, Papier und Druckfarbe'},
  {id:'farbspiel',name:'Farbspiel',path:'farbspiel/',paper:'#fffbf1',text:'Papierschnitt in Rot, Rosa und Gelb'}
];
const findArt=id=>artThemes.find(t=>t.id===id);
const defaultLook='nord';
let artMode=defaultLook;
try{artMode=findArt(localStorage.getItem(lookKey))?.id||defaultLook;}catch{}
const artFile=(name,look=artMode)=>asset(findArt(look).path+name+'.webp');
function setLook(look,remember=true){
  const theme=findArt(look);
  if(!theme)return;
  artMode=look;
  if(remember)try{localStorage.setItem(lookKey,look);}catch{}
  document.documentElement.dataset.look=look;
  $('meta[name=theme-color]').content=theme.paper;
  $('link[rel=icon]').href=artFile('n-0');
  $$('img[data-art]').forEach(node=>node.src=artFile(node.dataset.art));
}
function artLink(){
  const m=location.hash.toLowerCase().match(/^#([a-z]+)(?:\/(hoerspiel(?:-[a-z]+)?|schreibcoach|papier(?:-[a-z0-9]+)?))?$/);
  const theme=m&&artThemes.find(t=>t.name.toLowerCase()===m[1]);
  if(!theme)return false;
  setLook(theme.id);
  try{history.replaceState(history.state,'',location.pathname+location.search+(m[2]?'#'+m[2]:''));}catch{}
  return true;
}
if(!artLink())setLook(artMode,false);
addEventListener('hashchange',artLink);

function pictureCards(){
  const colour=artMode==='farbspiel';
  return '<div class="picture-cards"><span><strong>12 Bildkarten · '+(colour?'Farbspiel':'Nordisch')+'</strong><small>Pro Lerntag eine A4-Seite zum Ausschneiden. Beide Ausgaben haben dieselben Aufgaben und Hörspiele.</small></span>'+paperPDF(colour?3:2)+'</div>';
}
function showLooks(){
  const option=({id,name,text})=>{
    const preview=key=>'<img alt="" src="'+artFile(key,id)+'" draggable="false">';
    return btn('look:'+id,'<span class="look-preview">'+preview('loch')+'</span>'+
      '<span class="look-strip">'+[2,3,6].map(i=>preview('map-'+i)).join('')+'</span>'+
      '<span class="look-name"><strong>'+name+'</strong><span>'+ic('check',18)+'</span></span><small>'+text+'</small>',
      'look-option','','aria-pressed="'+(artMode===id)+'"');
  };
  modal('Nessies Bilderwelten','<div class="look-options">'+artThemes.map(option).join('')+
    '</div><p class="look-note">'+ic('shield',17)+'<span>Du kannst jederzeit wechseln. Deine Sterne und Aufgaben bleiben erhalten.</span></p>'+pictureCards(),true);
}
function chooseLook(look){
  dialog.close();
  setLook(look);
  toast(findArt(artMode).name+' ausgewählt');
}
