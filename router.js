// Interne Routen behalten ihre bisherigen Schlüssel. Öffentlich hat jedes
// Grundrezept eine lesbare Adresse, auch unter einem Foodie-Unterverzeichnis.
const recipePaths=/* Rezeptadressen */;
const cleanPath=path=>path.replace(/index\.html$/,'');
const recipeEntry=Object.values(recipePaths).some(p=>cleanPath(location.pathname).endsWith('/'+p));
const homeURL=new URL(recipeEntry?'../../':'.',location.href);
const recipeRoute=key=>Object.prototype.hasOwnProperty.call(recipePaths,key);
function publicPath(hash){
 const [id,key]=hash.slice(1).split('/');
 return id==='kochbuch'&&recipeRoute(key)?recipePaths[key]:paths[id]||'';
}
let navigationReady=false;
// Nur in diesem Tab. Die History des Browsers kann einen Neustart überdauern.
const privateReading=new Map();
function pageState(){
 try{
  const state=history.state,local=state&&privateReading.get(state.entry);
  return local?{...state,...local}:state;
 }catch{return null}
}
function historyEntry(state){
 if(!state?.entry)return state;
 const {query,planSession,previous,previousTitle,...publicState}=state;
 const local={query,planSession,previous,previousTitle};
 if(publicState.originTopic&&!/^(ernaehrung|umwelt|alltag)\/[a-z]+$/.test(publicState.originTopic)){
  local.originTopic=publicState.originTopic;
  delete publicState.originTopic;
 }
 privateReading.set(state.entry,local);
 return publicState;
}
function rememberURL(state,url){
 // Manche Browser lassen den Verlauf beim ersten Aufruf nicht überschreiben.
 try{history.replaceState(historyEntry(state),'',url);return true}
 catch{return false}
}
function describePage(text){
 const element=document.querySelector('meta[name=description]');
 if(element)element.content=text;
}
const byPath=new Map(Object.entries(paths).map(([id,path])=>[new URL(path,homeURL).pathname,id]));
for(const [id,path] of Object.entries(recipePaths))byPath.set(new URL(path,homeURL).pathname,'kochbuch/'+id);
// Seiten haben feste Pfade. Nur die Auswahl innerhalb eines Rechners
// steht hinter dem #, z. B. abnehmen.html#portion;lebensmittel=37914.
// So bleiben Auswahl und Mengen auch in einem neuen Tab erhalten.
function viewParts(url){
 const hash=url.hash.slice(1);
 const split=hash.indexOf(';');
 if(split>=0)return [hash.slice(0,split),hash.slice(split+1)];
 return hash.includes('=')?['',hash]:[hash,''];
}
function viewParams(url=location){
 const params=new URLSearchParams(viewParts(url)[1]);
 // Alte Lesezeichen auch bei gesperrtem Verlauf weiter lesen.
 for(const [key,val] of new URLSearchParams(url.search))params.append(key,val);
 return params;
}
function setViewParam(url,key,value){
 const [route,fields]=viewParts(url);
 const params=new URLSearchParams(fields);
 params.set(key,value);
 url.hash=(route?route+';':'')+params.toString();
}
function topicOrigin(){
 return viewParams().get('von')||pageState()?.originTopic;
}
// Nur wenn die Herkunft eine konkrete Auswahl ändert, gehört sie in
// einen kopierbaren Link. Sonst genügt der Pfad im aktuellen Verlauf.
function presetOrigin(route,from){
 return route==='#visualisierungen/belag'&&['umwelt/wasser','alltag/rezepte'].includes(from)||
  route==='#ernaehrung'&&from==='gesundheit/grundlagen'||
  route==='#naehrstoffquellen'&&from==='ernaehrung/mikro';
}
function hashOf(url){
 const [fragment]=viewParts(url);
 if(/^(einstieg\/)?kapitel\/alltag\/rezeptbilanz$/.test(fragment))return '#tagesplanung';
 const id=byPath.get(cleanPath(url.pathname));
 // Google und ältere Lesezeichen kennen auch Adressen ohne #portion.
 if(!fragment&&id==='abnehmen'&&viewParams(url).has('lebensmittel'))return '#abnehmen/portion';
 if(id?.startsWith('kochbuch/')&&/^(?:portionen|anteil)\//.test(fragment))return '#'+id+'/'+fragment;
 if(Object.hasOwn(paths,fragment.split('/')[0]))return '#'+fragment;
 return id?'#'+id+(fragment?'/'+fragment.replace(/^abschnitt-/,''):''):'';
}
function urlOf(hash){
 const [id,...parts]=hash.replace(/^#/,'').split('/');
 if(location.protocol==='file:')return new URL(hash.startsWith('#')?hash:'#'+hash,location.href);
 if(id==='kochbuch'&&recipeRoute(parts[0])){
  const path=recipePaths[parts.shift()];
  return new URL(path+(parts.length?'#'+parts.join('/'):''),homeURL);
 }
 const prefix=Object.hasOwn(paths,parts[0])?'abschnitt-':'';
 return new URL((paths[id]||'')+(parts.length?'#'+prefix+parts.join('/'):'') ,homeURL);
}
const foodLocation={
 get hash(){return hashOf(location)||'#einstieg'},
 set hash(hash){visit(hash)}
};
// Nur echte Themenziele und feste Produktbeispiele teilen. Persönliche
// Mengen, Vorgaben, Herkunftsthemen und unbekannte Fragmente bleiben außen vor.
function shareURL(){
 const route=foodLocation.hash,[id,part,product,amount,...tail]=route.slice(1).split('/');
 let target='#'+(Object.hasOwn(paths,id)?id:'einstieg');
 if(id==='kochbuch'&&recipeRoute(part)){
  target+='/'+part;
  if(!tail.length&&window.publicIngredient?.(part,product,amount))target=route;
 }else if(part&&window.isFoodSection?.(route.slice(1)))target=route;
 const view=urlOf(target);
 return new URL(view.href.slice(homeURL.href.length),publicURL).href;
}
// Im Verlauf selbst steht nur ein Schlüssel. Eingaben bleiben bis zum Neuladen
// im Arbeitsspeicher des Tabs, auch wenn dieselbe Adresse mehrmals vorkommt.
const readings=new Map();
let sequence=0;
const nextReading=()=>performance.timeOrigin+'-'+(++sequence);
let currentEntry=pageState()?.entry||nextReading();
if(!pageState()?.entry)rememberURL({...pageState(),entry:currentEntry},location.href);
let currentRoute=foodLocation.hash;
function rememberReading(){
 if(!currentEntry||!window.foodReading)return;
 readings.set(currentEntry,{readingY:scrollY,...window.foodReading(currentRoute)});
}
function visitURL(url,extra={},replace=false){
 const next=hashOf(url);
 const bookEntry=pageState()?.bookEntry;
 // Neben der normalen Zurück-Navigation auch über „Alle Rezepte“, Pfad und Fußleiste
 // zum zuletzt benutzten Verzeichnis zurückkehren, selbst nach einem Variantenwechsel.
 const list=!replace&&next==='#kochbuch'&&currentRoute.startsWith('#kochbuch/')&&readings.get(bookEntry);
 if(list&&pageState().previous&&hashOf(new URL(pageState().previous))==='#kochbuch'){
  history.back();return;
 }
 if(location.href!==url.href){
  if(replace){
   if(!rememberURL({...pageState(),...extra},url)){location.replace(url);return}
  }
  else{
   const previous=location.href;
   if(!currentEntry){
    currentEntry=nextReading();
    rememberURL({...pageState(),entry:currentEntry},previous);
   }
   rememberReading();
   if(next.startsWith('#kochbuch/')){
    if(currentRoute==='#kochbuch')extra.bookEntry=currentEntry;
    else if(currentRoute.startsWith('#kochbuch/')&&bookEntry)extra.bookEntry=bookEntry;
   }
   currentEntry=nextReading();
   try{history.pushState(historyEntry({entry:currentEntry,previous,previousTitle:document.title,...extra}),'',url)}
   catch{location.assign(url);return}
  }
  currentRoute=foodLocation.hash;
 }
 if(list)restoreVisit(list);
 else route();
}
function visit(hash,replace=false){
 visitURL(urlOf(hash),{},replace);
}
const oldViewKeys=new Set(['von','lebensmittel','profil','gruppe','paar','vergleich','mischung','portionen','variante','tausch']);
function cleanLegacyAddress(){
 if(!location.search)return;
 const url=new URL(location.href);
 const [route,fields]=viewParts(url);
 const params=new URLSearchParams(fields);
 let changed=false,originTopic=pageState()?.originTopic;
 for(const [key,value] of [...url.searchParams]){
  if(!oldViewKeys.has(key))continue;
  changed=true;
  url.searchParams.delete(key);
  if(key==='von'&&!presetOrigin(foodLocation.hash,value))originTopic=value;
  else params.append(key,value);
 }
 if(!changed)return;
 const target=route||(foodLocation.hash==='#abnehmen/portion'?'portion':'');
 const selection=params.toString();
 url.hash=target+(selection&&target?';':'')+selection;
 rememberURL({...pageState(),originTopic},url);
}
function updateAddress(){
 if(foodLocation.hash==='#portionen/pfFrom'){
  const dest=urlOf('#portionen');
  dest.search=location.search;
  rememberURL(pageState(),dest);
 }
 const hash=foodLocation.hash;
 const path=publicPath(hash);
 const oldRecipe=hash.startsWith('#kochbuch/')&&path!==paths.kochbuch&&new URL(path,homeURL).pathname!==location.pathname;
 const oldPlan=hash==='#tagesplanung'&&new URL(path,homeURL).pathname!==location.pathname;
 if(location.protocol!=='file:'&&(oldPlan||oldRecipe||location.hash&&Object.hasOwn(paths,location.hash.slice(1).split('/')[0]))){
  const destination=urlOf(hash);
  destination.search=location.search;
  rememberURL(pageState(),destination);
 }
 cleanLegacyAddress();
 const canonical=document.querySelector('link[rel=canonical]');
 if(canonical)canonical.href=new URL(path,publicURL);
}
function refreshHref(a){
 const href=a.getAttribute('href');
 if(href?.startsWith('#')&&Object.hasOwn(paths,href.slice(1).split('/')[0])){
  const url=urlOf(href);
  if(a.closest('#dishFigures')&&presetOrigin(hashOf(url),'alltag/rezepte'))setViewParam(url,'von','alltag/rezepte');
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
 if(url.origin!==location.origin||(!byPath.has(cleanPath(url.pathname))&&location.protocol!=='file:'))return;
 const hash=hashOf(url);
 if(hash){
  e.preventDefault();
  // Die Gerichte sind Varianten desselben Werkzeugs. Den Einstieg im Verlauf behalten.
  visitURL(url,a.closest('#dishTabs')?{list:pageState()?.list||'rechner'}:{});
 }
});
try{if('scrollRestoration' in history)history.scrollRestoration='manual'}catch{}
window.addEventListener('popstate',()=>{
 if(!navigationReady)return;
 // Beim Browser-Zurück gehört die URL schon zum Ziel, die sichtbaren Felder
 // dagegen noch zur verlassenen Seite. So funktioniert auch Vorwärts.
 rememberReading();
 currentEntry=pageState()?.entry;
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
try{
 new MutationObserver(records=>{
  if(!navigationReady)return;
  for(const item of records)if(item.type==='attributes')refreshHref(item.target);else item.addedNodes.forEach(upgradeLinks);
 }).observe(document.body,{subtree:true,childList:true,attributeFilter:['href']});
}catch{
 // Die erste Umwandlung der Links und die Klicknavigation laufen auch ohne Beobachter.
}
