// Ein Ziel, ein Name und dasselbe Symbol in allen drei Einstiegen.
const dock=$('altDock'),panel=$('panel'),openPanel=$('allPages');
const linkKey=a=>a.dataset.live||a.dataset.route;
const wayEntries=[
 ['start','Start','home'],
 ['wissen','Wissen','book','Gesundheit und Umwelt'],
 ['vergleichen','Vergleichen','compare','Nährwerte und Klima'],
 ['kochbuch','Ausprobieren','food','Rezepte und Tagesplan']
];
function initNavigation(){
 for(const [key,name,symbol,desc] of wayEntries){
  for(const area of [dock,$('hybridTop'),...(desc?[$('ways')]:[])]){
   const a=document.createElement('a');
   const home=area===$('ways');
   a.className='way';
   if(key==='kochbuch'){a.dataset.live=key;a.href=site(key)}
   else {a.dataset.route=key;a.href=guideURL(key)}
   a.innerHTML=mealView.icon(symbol)+(home?'<strong>'+name+'</strong><small>'+desc+'</small>':name);
   if(area===header.querySelector('#hybridTop'))area.insertBefore(a,area.querySelector('.previous'));
   else area.append(a);
  }
 }
 function add(parent,key,title=titles[key]){
  const a=document.createElement('a');
  if(key==='kochbuch'||key==='tagesplanung'){
   a.href=site(key);a.dataset.live=key;
   title=key==='kochbuch'?'Ausprobieren · Rezepte':'Tagesplan';
  }else{
   a.dataset.route=key;a.href=guideURL(key);
  }
  a.textContent=title;
  if(key==='alltag')a.setAttribute('aria-label',title);
  parent.append(a);
 }
 const tiles=panel.querySelector('.tiles'),footer=shadow.querySelector('.footerNav');
 for(const key of ['sitemap','start','wissen','vergleichen','kochbuch','tagesplanung','themen','alltag','rechner','grafiken','quellen']){
  for(const area of [tiles,footer])add(area,key,key==='themen'?'Alle Themen und Suche':titles[key]);
 }
 for(const [chapter,groups] of Object.entries(gruppen)){
  const section=document.createElement('section');
  section.className='tree';
  add(section,chapter);
  for(const [id,title] of groups)add(section,chapter+'/'+id,title);
  panel.append(section);
 }
}
function markPrimary(view,id,tool=false,compareTask=false){
 header.dataset.section=view;
 // „ernaehrung“ ist auch der Name des Wissenskapitels.
 const comparing=compareTask||id==='vergleichen'||(tool&&['vergleich','tausch','portionen','gerichte','klein','start','ersatz','tage','ernaehrung'].includes(id));
 const area=['kochbuch','tagesplanung','teller'].includes(id)?'kochbuch':
  comparing?'vergleichen':
  view==='start'?'start':view==='alltag'?'kochbuch':'wissen';
 for(const a of shadow.querySelectorAll('#altDock a,#hybridTop .way,#panel .tiles a,.footerNav a')){
  const primary=a.classList.contains('way');
  const target=primary?area:id==='tagesplanung'?id:view;
  if(linkKey(a)===target)a.setAttribute('aria-current',target===id?'page':'location');
  else a.removeAttribute('aria-current');
 }
 mealView.show(id);
 const bar=$('areaBar');
 const food=['portionen','vergleich','tausch'].includes(id);
 const practice=['kochbuch','tagesplanung'].includes(id);
 const dishChoice=view==='vergleichen'||id==='gerichte'||id==='klein';
 // Im Einzelrezept stehen Rezepte und Tagesplan schon im Seitenpfad.
 const recipe=id==='kochbuch'&&!!window.cookTitle;
 $('bookPlan').hidden=!recipe;
 bar.hidden=recipe||!(food||dishChoice||practice);
 bar.replaceChildren();
 if(bar.hidden)return;
 const title=practice?'Ausprobieren':'Vergleichen';
 const head=document.createElement(id==='vergleichen'?'h1':'strong');
 head.textContent=title;
 const tabs=document.createElement('nav');
 tabs.setAttribute('aria-label',title);
 const items=practice?[
  ['Rezepte','food',site('kochbuch'),id==='kochbuch'],['Tagesplan','plan',site('tagesplanung'),id==='tagesplanung']
 ]:[
  ['Gerichte','food',guideURL('vergleichen'),!food],['Lebensmittel','leaf',food?location.href:mealView.foodURL(),food]
 ];
 for(const [name,symbol,href,on] of items){
  const a=document.createElement('a');
  a.href=href;a.innerHTML=mealView.icon(symbol)+name;
  if(on)a.setAttribute('aria-current',href===location.href?'page':'location');
  tabs.append(a);
 }
 bar.append(head,tabs);
}
openPanel.onclick=()=>{
 const chapter=shadow.querySelector('.subnav').dataset.kapitel;
 const active=shadow.querySelector('.subnav [aria-current]')?.dataset.topic;
 for(const a of panel.querySelectorAll('.tree a')){
  if(linkKey(a)===chapter+(active?'/'+active:''))a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current');
 }
 panel.showModal();
 openPanel.setAttribute('aria-expanded','true');
 panel.scrollTop=0;
};
panel.addEventListener('click',e=>{
 if(!panel.open)return;
 if(e.target.closest('button,a')||e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close();
});
panel.addEventListener('close',()=>openPanel.setAttribute('aria-expanded','false'));
// Eine höhere Leiste kann bei großer Schrift auch den Kopf neu umbrechen.
// In WebKit die Änderung nicht im laufenden Größenabgleich auslösen.
watchSize(()=>requestAnimationFrame(()=>{
 document.documentElement.style.setProperty('--food-dock',dock.offsetHeight+'px');
}),dock);
