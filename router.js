// Als Einstieg funktionieren neue Verzeichnisse und frühere Hash-Links.
// Alle Einstiege liegen im selben Verzeichnis, auch die Startseite mit eingebettetem Skript.
const homeURL=new URL('.',location.href);
let navigationReady=false;
function rememberURL(state,url){
 try{history.replaceState(state,'',url)}
 catch(error){
  if(error.name!=='SecurityError')throw error;
  // Der erste Aufruf funktioniert auch ohne beschreibbaren Verlauf.
 }
}
const byPath=new Map(Object.entries(paths).map(([id,path])=>[new URL(path,homeURL).pathname,id]));
function hashOf(url){
 const fragment=url.hash.slice(1);
 if(Object.hasOwn(paths,fragment.split('/')[0]))return '#'+fragment;
 const id=byPath.get(url.pathname.replace(/index\.html$/,''));
 return id?'#'+id+(fragment?'/'+fragment.replace(/^abschnitt-/,''):''):'';
}
function urlOf(hash){
 const [id,...parts]=hash.replace(/^#/,'').split('/');
 if(location.protocol==='file:')return new URL(hash.startsWith('#')?hash:'#'+hash,location.href);
 const prefix=Object.hasOwn(paths,parts[0])?'abschnitt-':'';
 return new URL((paths[id]||'')+(parts.length?'#'+prefix+parts.join('/'):'') ,homeURL);
}
const foodLocation={
 get hash(){return hashOf(location)||'#einstieg'},
 set hash(hash){visit(hash)}
};
// Geteilte Links führen direkt zur veröffentlichten Seite, auch aus einer Vorschau.
function shareURL(){
 const view=urlOf(foodLocation.hash);
 const transfer=window.foodTransfer?.();
 if(transfer)view.searchParams.set(transfer.key,transfer.values.join(','));
 if(foodLocation.hash==='#visualisierungen/belag'){
  const from=new URL(location.href).searchParams.get('von');
  if(['umwelt/wasser','alltag/rezepte'].includes(from))view.searchParams.set('von',from);
 }
 if(foodLocation.hash.startsWith('#gerichte/')||foodLocation.hash.startsWith('#klein/')){
  const params=new URL(location.href).searchParams;
  for(const key of ['portionen','tausch','variante'])if(params.has(key)&&/^\d{1,3}$/.test(params.get(key)))view.searchParams.set(key,params.get(key));
 }
 return new URL(view.href.slice(homeURL.href.length),publicURL).href;
}
// Im Verlauf selbst steht nur ein Schlüssel. Eingaben bleiben bis zum Neuladen
// im Arbeitsspeicher des Tabs, auch wenn dieselbe Adresse mehrmals vorkommt.
const readings=new Map();
let sequence=0;
const nextReading=()=>performance.timeOrigin+'-'+(++sequence);
let currentEntry=history.state?.entry||nextReading();
if(!history.state?.entry)rememberURL({...history.state,entry:currentEntry},location.href);
let currentRoute=foodLocation.hash;
function rememberReading(){
 if(!currentEntry||!window.foodReading)return;
 readings.set(currentEntry,{readingY:scrollY,...window.foodReading(currentRoute)});
}
function visitURL(url,extra={},replace=false){
 const next=hashOf(url);
 const bookEntry=history.state?.bookEntry;
 // Neben der normalen Zurück-Navigation auch über „Alle Rezepte“, Pfad und Fußleiste
 // zum zuletzt benutzten Verzeichnis zurückkehren, selbst nach einem Variantenwechsel.
 const list=!replace&&next==='#kochbuch'&&currentRoute.startsWith('#kochbuch/')&&readings.get(bookEntry);
 if(list&&history.state.previous&&hashOf(new URL(history.state.previous))==='#kochbuch'){
  history.back();return;
 }
 if(location.href!==url.href){
  if(replace)history.replaceState({...history.state,...extra},'',url);
  else{
   const previous=location.href;
   if(!currentEntry){
    currentEntry=nextReading();
    rememberURL({...history.state,entry:currentEntry},previous);
   }
   rememberReading();
   if(next.startsWith('#kochbuch/')){
    if(currentRoute==='#kochbuch')extra.bookEntry=currentEntry;
    else if(currentRoute.startsWith('#kochbuch/')&&bookEntry)extra.bookEntry=bookEntry;
   }
   currentEntry=nextReading();
   history.pushState({entry:currentEntry,previous,previousTitle:document.title,...extra},'',url);
  }
  currentRoute=foodLocation.hash;
 }
 if(list)restoreVisit(list);
 else route();
}
function visit(hash,replace=false){
 visitURL(urlOf(hash),{},replace);
}
function updateAddress(){
 const hash=foodLocation.hash;
 if(location.protocol!=='file:'&&location.hash&&Object.hasOwn(paths,location.hash.slice(1).split('/')[0])){
  const destination=urlOf(hash);
  destination.search=location.search;
  rememberURL(history.state,destination);
 }
 const canonical=document.querySelector('link[rel=canonical]');
 if(canonical)canonical.href=new URL(paths[hash.slice(1).split('/')[0]],publicURL);
}
function refreshHref(a){
 const href=a.getAttribute('href');
 if(href?.startsWith('#')&&Object.hasOwn(paths,href.slice(1).split('/')[0])){
  const url=urlOf(href);
  if(a.closest('#dishFigures'))url.searchParams.set('von','alltag/rezepte');
  a.href=url;
 }
}
function upgradeLinks(root){
 if(root.nodeType!==1)return;
 if(root.tagName==='A')refreshHref(root);
 root.querySelectorAll('a[href^="#"]').forEach(refreshHref);
}
document.addEventListener('click',e=>{
 if(!navigationReady)return;
 const a=e.target.closest('a[href]');
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||a.target||a.hasAttribute('download'))return;
 const url=new URL(a.href);
 if(url.origin!==location.origin||(!byPath.has(url.pathname)&&location.protocol!=='file:'))return;
 const hash=hashOf(url);
 if(hash){
  e.preventDefault();
  // Die Gerichte sind Varianten desselben Werkzeugs. Den Einstieg im Verlauf behalten.
  visitURL(url,a.closest('#dishTabs')?{list:history.state?.list||'rechner'}:{});
 }
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('popstate',()=>{
 if(!navigationReady)return;
 // Beim Browser-Zurück gehört die URL schon zum Ziel, die sichtbaren Felder
 // dagegen noch zur verlassenen Seite. So funktioniert auch Vorwärts.
 rememberReading();
 currentEntry=history.state?.entry;
 currentRoute=foodLocation.hash;
 restoreVisit(readings.get(currentEntry));
});
function restoreVisit(saved){
 window.foodReturn=saved;
 try{
  if(saved)window.prepareReading(saved);
  route();
  if(saved)window.restoreReading(saved);
 }finally{window.foodReturn=null}
}
if(window.MutationObserver)new MutationObserver(records=>{
 if(!navigationReady)return;
 for(const item of records)if(item.type==='attributes')refreshHref(item.target);else item.addedNodes.forEach(upgradeLinks);
}).observe(document.body,{subtree:true,childList:true,attributeFilter:['href']});
