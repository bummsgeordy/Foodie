// Derselbe Offline-Speicher wie beim Einstieg über die Startseite.
// Private Daten gehören nie in den Offline-Cache.
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 window.addEventListener('load',()=>{
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{});
 },{once:true});
}

// Die lose Datei auf dem Mac darf keinen Ordner statt der Startseite öffnen.
if(location.protocol==='file:')$('.zumStart').href='./index.html';

const viewList=all('[data-view]'),mainNav=$('header nav');
const reading=['koerper','vielfalt','klima'];
const pageTitles={start:'Foodie entdecken',wissen:'Wissen',reise:'Geschmacksreise',hunger:'Ich habe Hunger',box:'Pausenbox',geschmack:'Mein Platz',spiele:'Spiele',zusammen:'Was passt zusammen?',garten:'Wo wächst was?',paare:'Küchenpaare'};
const mainTitle=document.title;
function measureNav(){
 const regular=getComputedStyle(mainNav).position!=='fixed';
 topSpace=regular?$('header').offsetHeight:0;
 bottomSpace=regular?0:mainNav.offsetHeight;
 document.documentElement.style.setProperty('--oben',topSpace+'px');
 document.documentElement.style.setProperty('--unten',bottomSpace+'px');
}
function jump(focus=true){
 const key=location.hash==='#raetsel'?'spiele':location.hash.slice(1);
 if(key==='anfang'&&document.body.dataset.activ){setback($('#anfang'));return}
 const anchor=reading.includes(key)?byId(key):null;
 const id=anchor||key==='woche'?'wissen':Object.hasOwn(pageTitles,key)?key:'start';
 const category=['garten','paare','reise','zusammen'].includes(id)?'spiele':id;
 closeModal();
 document.body.dataset.activ=id;
 // Auf Unterseiten steht der Projektname über dem aktuellen Abschnitt.
 const brand=$('#marke');
 if(id==='start'){brand.removeAttribute('role');brand.removeAttribute('aria-level')}
 else{brand.setAttribute('role','heading');brand.setAttribute('aria-level','1')}
 for(const view of viewList)view.hidden=view.dataset.view!==id;
 $('.forschungen').hidden=id!=='wissen';
 $('.quellenWeg').hidden=id==='wissen';
 for(const a of all('header a:not(.brand)')){
  const current=category;
  if(a.hash==='#'+current)a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 }
 if(id==='geschmack')profile();
 if(id==='hunger'||id==='reise')alignDetail(id);
 prepareGame(id);
 document.title=id==='start'?mainTitle:pageTitles[id]+' · Foodie entdecken';
 const page=anchor||byId(id);
 if(focus){
  const title=page.querySelector('h2,h1');
  title.tabIndex=-1;
  setback(title);
  if(!anchor)bounce(page,'seiteDa');
 }
 measureNav();
 if(anchor)window.scrollTo(0,Math.max(0,window.scrollY+anchor.getBoundingClientRect().top-topSpace-10));
 else window.scrollTo(0,0);
 if(id==='paare')revealBoard();
}
function openView(id){
 if(location.hash==='#'+id)jump();
 else location.hash=id;
}
// Echte Links erhalten den Zurück-Knopf, Lesezeichen und alte Direkteinstiege.
window.addEventListener('hashchange',()=>jump());
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
 if(a.classList.contains('skip')){
  e.preventDefault();setback($('#anfang'));return;
 }
 if(a.hash===location.hash){
  e.preventDefault();jump();
 }
});
if('ResizeObserver' in window){
 const resizeNav=new ResizeObserver(measureNav);
 resizeNav.observe(mainNav);resizeNav.observe($('header'));
}
let lastWidth=innerWidth;
window.addEventListener('resize',()=>{
 measureNav();
 // Bei einer Drehung liegen Karten und Spielstand nebeneinander.
 // Die veränderte Höhe der Browserleiste allein darf nicht scrollen.
 if(lastWidth!==innerWidth&&document.body.dataset.activ==='paare'&&!dialog.open){
  requestAnimationFrame(()=>{if(!$('#paare').hidden&&!dialog.open)revealBoard()});
 }
 lastWidth=innerWidth;
});
window.addEventListener('pageshow',measureNav);
window.addEventListener('afterprint',()=>document.body.classList.remove('boxdruck'));
if(!window.FoodieIdeen){
 $('#kleineAuswahl').hidden=false;
 $('#nochmal').onclick=()=>location.reload();
 $('#reisetext').textContent='Eine Idee zum gemeinsamen Ausprobieren.';
}
resetBox();resetHunger();initTravel();
document.documentElement.classList.add('aktiv');
jump(false);
