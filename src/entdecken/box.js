'use strict';
const $=sel=>document.querySelector(sel);
const all=sel=>Array.from(document.querySelectorAll(sel));
const foods={
 brot:[0,'Vollkornbrot'],wrap:[1,'Vollkornwrap'],hafer:[2,'Haferflocken'],
 hummus:[4,'Hummus'],kaese:[7,'Käse'],ei:[5,'Ei, gekocht'],tofu:[15,'Räuchertofu'],
 gurke:[9,'Gurke'],moehre:[8,'Möhre'],apfel:[11,'Apfel'],beeren:[10,'Erdbeeren'],
 joghurt:[6,'Naturjoghurt'],soja:[6,'Sojajoghurt'],nuss:[12,'Walnüsse'],wasser:[3,'Wasserflasche']
};
// Für Brot und Wrap bleibt die Füllung gleich. Müsli hat eine eigene Auswahl.
// Beide Zusammenstellungen leben nur bis zum Neuladen in dieser Seite.
const herzhaft=['brot','hummus','gurke','apfel'];
const muesli=['hafer','joghurt','beeren','apfel'];
const panels=all('button.slot');
const checked=new Set();
let box=herzhaft;
function choices(){
 const sweet=box===muesli;
 return [['brot','wrap','hafer'],sweet?['joghurt','soja']:['hummus','kaese','ei','tofu'],sweet?['beeren','moehre']:['gurke','moehre'],sweet?['apfel','nuss']:['apfel','beeren']];
}
const titles=['Brot, Wrap oder Müsli?','Was passt dazu?','Was kommt dazu?','Was magst du noch?'];
const label=id=>id==='loeffel'?'Löffel':foods[id][1];
function updateList(){
 const items=[...box,'wasser'];
 if(box===muesli)items.push('loeffel');
 for(const key of checked)if(!items.includes(key))checked.delete(key);
 $('#liste').innerHTML=items.map(id=>`<label><input type="checkbox" value="${id}" ${checked.has(id)?'checked':''}>${label(id)}</label>`).join('')+'<p class="fertig" role="status"></p>';
 done();
}
function done(){
 $('.fertig').textContent=checked.size===all('#liste input').length?'Alles dabei. Lass es dir schmecken!':'';
}
function render(){
 const [base,spread,veg,extra]=box;
 const sweet=base==='hafer';
 const green=veg==='gurke'?'Gurkenscheiben':'geraspelte Möhre';
 const fruit=extra==='apfel'?'Apfelstücke':'Erdbeeren';
 let name,how,why;
 if(sweet){
  name=(veg==='beeren'?'Erdbeer':'Möhren')+'müsli mit '+(extra==='apfel'?'Apfel':'Walnüssen');
  how='Rühre die Flocken in den '+label(spread)+'. Gib '+(veg==='beeren'?'Erdbeerstücke':green)+' und '+(extra==='apfel'?fruit:'gehackte Walnüsse')+' dazu. Denk an den Löffel!';
  why=spread==='joghurt'?'Joghurt liefert Eiweiß und Calcium. Du magst es knusprig? Gib die Flocken erst in der Pause dazu.':'Manchem Sojajoghurt ist Calcium zugesetzt. Schau mit jemandem zu Hause auf die Packung.';
 }else{
  const filling={ei:'Eischeiben',tofu:'dünnen Tofuscheiben',hummus:'Hummus',kaese:'Käse'}[spread];
  const shortName=({ei:'Ei',tofu:'Tofu',kaese:'Käse',hummus:'Hummus'})[spread];
  name=(veg==='gurke'?'Gurken':'Möhren')+(base==='brot'?'brot':'wrap')+' mit '+shortName;
  how=(spread==='hummus'?'Bestreiche ':'Belege ')+(base==='brot'?'dein Brot':'deinen Wrap')+' mit '+filling+'. Leg '+green+' darauf'+(base==='wrap'?' und roll ihn fest ein':'')+'. Pack '+fruit+' dazu.';
  why=({hummus:'Kichererbsen im Hummus liefern Eiweiß und Ballaststoffe. Mit einem Spritzer Zitrone schmeckt er schön frisch.',kaese:'Im Käse stecken Eiweiß und Calcium. Wie schmeckt er in kleinen Würfeln dazu?',ei:'Im Ei steckt Eiweiß. Zerdrück es mit der Gabel, wenn du lieber einen Aufstrich magst.',tofu:'Tofu wird aus Sojabohnen gemacht. Die liefern Eiweiß. Räuchertofu schmeckt besonders würzig.'})[spread];
 }
 $('#idee').innerHTML=`<h3>${name}</h3><p>${how}</p><p class="warum">${why}</p>`;
 panels.forEach((b,i)=>{
  const id=box[i];
  b.querySelector('.art').className='art i'+foods[id][0];
  b.querySelector('.caption').innerHTML=`${label(id)} <svg class="icon" aria-hidden="true"><use href="#tausch"/></svg>`;
  b.setAttribute('aria-label',label(id)+' tauschen');
  b.setAttribute('aria-haspopup','dialog');
 });
 all('[data-start]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.start===base)));
 updateList();
}
function setBase(id){
 if(box[0]===id)return;
 box=id==='hafer'?muesli:herzhaft;
 box[0]=id;
 render();
}
all('[data-start]').forEach(b=>b.onclick=()=>setBase(b.dataset.start));

const picker=$('#auswahl');
$('#schliessen').onclick=()=>picker.close();
picker.addEventListener('click',event=>{
 if(event.target!==picker)return;
 const r=picker.getBoundingClientRect();
 if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)picker.close();
});
function pick(i){
 $('#wahlTitel').textContent=titles[i];
 $('#wahlTipp').textContent=i===0?'Brot und Wrap teilen sich die Füllung. Dein Müsli stellst du getrennt zusammen.':'';
 $('#alternativen').replaceChildren(...choices()[i].map(id=>{
  const option=document.createElement('button');
  option.type='button';
  option.dataset.wahl=id;
  option.setAttribute('aria-pressed',String(box[i]===id));
  option.innerHTML='<span class="art i'+foods[id][0]+'" aria-hidden="true"></span><span>'+(id==='hafer'?'Müsli':label(id))+'</span>';
  option.onclick=()=>{
   if(i===0)setBase(id);
   else{box[i]=id;render()}
   picker.close();
  };
  return option;
 }));
 picker.showModal();
}
panels.forEach((b,i)=>b.onclick=()=>pick(i));

// Nur diese Schaltfläche wechselt die ganze Kombination. Die Grundidee bleibt.
$('#andere').onclick=()=>{
 const lists=choices();
 for(let i=1;i<box.length;i++){
  const list=lists[i];
  box[i]=list[(list.indexOf(box[i])+1)%list.length];
 }
 render();
};
$('#liste').addEventListener('change',e=>{
 const item=e.target;
 if(item.checked)checked.add(item.value);else checked.delete(item.value);
 done();
});
$('#packen').onclick=()=>{
 const list=$('#liste');
 list.hidden=!list.hidden;
 $('#packen').setAttribute('aria-expanded',String(!list.hidden));
 $('#packen span').textContent=list.hidden?'Packliste anzeigen':'Packliste schließen';
 if(!list.hidden)showAnswer($('#packen'),list);
};
// Jede Gruppe zeigt drei Beispiele, eine Einordnung und etwas zum Ausprobieren.
// Gemüse steht mit der ersten Ansicht direkt im HTML und bleibt ohne Skript lesbar.
const details={
 obst:[
  'Obst', [[11,'Apfel'],[10,'Erdbeeren'],[31,'Mandarine']],
  'Äpfel wachsen am Baum, Erdbeeren nah am Boden. Beide liefern Ballaststoffe und Vitamine. Je nach Jahreszeit sind andere Früchte reif.',
  'Schneide Obst in dein Müsli. Wie schmeckt es mit süßen Beeren, wie mit einem säuerlichen Apfel?'
 ],
 beilage:[
  'Getreide und Kartoffeln', [[23,'Weizen'],[2,'Hafer'],[20,'Kartoffeln']],
  'Weizen und Hafer sind Getreide. Kartoffeln wachsen als Knollen in der Erde. Alle drei liefern Stärke. In Vollkornbrot steckt auch die äußere Schicht des Korns mit vielen Ballaststoffen.',
  'Probiere Kartoffeln mit Kräuterquark und Gurke oder Vollkornbrot mit dem gleichen Dip.'
 ],
 huelsen:[
  'Hülsenfrüchte', [[21,'Erbsen'],[22,'Linsen'],[27,'Bohnen']],
  'Diese Samen wachsen in Hüllen, den Hülsen. Sie liefern Eiweiß und Ballaststoffe. Aus Sojabohnen entsteht Tofu, aus Kichererbsen kannst du Hummus machen.',
  'Zerdrücke gekochte Bohnen mit etwas Öl und Zitronensaft. Wie schmeckt das auf deinem Brot?'
 ],
 fette:[
  'Nüsse, Kerne und Öle', [[12,'Nüsse'],[13,'Rapsöl'],[19,'Kürbis mit Kernen']],
  'Im Kürbis stecken Kerne. Sie enthalten wie Nüsse viel Fett. Aus Kernen und Samen kann man Öl pressen. Auch Rapsöl kommt aus winzigen Samen.',
  'Streue ein paar Kürbiskerne über die Suppe oder gib Rapsöl an deinen Salat.'
 ],
 milch:[
  'Milch und Milchprodukte', [[24,'Milch'],[6,'Joghurt'],[7,'Käse']],
  'Aus Milch lassen sich Joghurt und Käse machen. Alle drei liefern Eiweiß und Calcium. Bei pflanzlichen Alternativen ist das unterschiedlich.',
  'Rühre Obst in Naturjoghurt. Wenn du Sojajoghurt magst, schau mit jemandem zu Hause nach, ob Calcium zugesetzt ist.'
 ],
 tier:[
  'Fisch, Eier und Fleisch', [[26,'Lachs'],[5,'Ei'],[25,'Hähnchen']],
  'Alle drei liefern Eiweiß. Lachs enthält außerdem Omega-3-Fettsäuren. In Fleisch steckt unter anderem Eisen. Achte bei Fleisch und Wurst darauf, wie viel und wie oft du davon isst. Auch Tage ohne Fleisch passen gut dazu.',
  'Belege ein Vollkornbrot mit Ei und Tomate. Oder probiere es mit Bohnenaufstrich und Tomate.'
 ],
 wasser:[
  'Getränke', [[32,'Wasser'],[34,'Sprudel'],[33,'Tee ohne Zucker']],
  'Wasser und ungesüßter Früchte- oder Kräutertee löschen deinen Durst. Dein Körper braucht Wasser, um Nährstoffe zu transportieren und sich beim Schwitzen abzukühlen. Denk beim Toben an Trinkpausen.',
  'Magst du es spritzig? Nimm Sprudel. Für mehr Geschmack gib gewaschene Gurkenscheiben, Beeren oder ein paar Minzblätter ins Wasser.'
 ]
};
const steckbrief=$('#steckbrief');
const gemuese=steckbrief.innerHTML;
const gruppen=all('[data-gruppe]');
function showGroup(button){
 const key=button.dataset.gruppe;
 gruppen.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
 if(key==='gemuese'){
  steckbrief.innerHTML=gemuese;
 }else{
  const [name,items,info,idee]=details[key];
  const cards=items.map(([i,title])=>`<li><span class="art i${i}"></span>${title}</li>`);
  steckbrief.innerHTML=`<h3>${name}</h3><ul class="produkte">${cards.join('')}</ul><p>${info}</p><p class="idee">${key==='wasser'?'<span class="art i39" aria-hidden="true"></span>':''}<strong>Zum Ausprobieren</strong> ${idee}</p>`;
 }
}
// Navigation am Handy unten, am großen Bildschirm oben. Aussparungen auch
// bei vergrößerter Schrift und beim Drehen des Geräts freihalten.
const nav=$('header nav');
const links=all('header nav a');
const sections=links.map(a=>$(a.hash));
const mobile=matchMedia('(max-width:945px)');
let topSpace=0,bottomSpace=0;
function activeSection(){
 const line=topSpace+(innerHeight-topSpace-bottomSpace)*.27;
 let index=0;
 sections.forEach((section,i)=>{if(section.getBoundingClientRect().top<=line)index=i});
 links.forEach((a,i)=>{
  if(i===index)a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current');
 });
}
function measureNav(){
 const font=parseFloat(getComputedStyle(document.documentElement).fontSize);
 nav.classList.toggle('weit',mobile.matches && nav.offsetWidth/font<18.8);
 topSpace=mobile.matches?0:$('header').offsetHeight;
 bottomSpace=mobile.matches?nav.offsetHeight:0;
 document.documentElement.style.setProperty('--oben',topSpace+'px');
 document.documentElement.style.setProperty('--unten',bottomSpace+'px');
 activeSection();
}
if('ResizeObserver' in window){
 const resizeNav=new ResizeObserver(measureNav);
 resizeNav.observe(nav);
 resizeNav.observe($('header'));
}
window.addEventListener('scroll',activeSection,{passive:true});
window.addEventListener('resize',measureNav);
window.addEventListener('pageshow',measureNav);
measureNav();

function showAnswer(control,output){
 const bottom=innerHeight-bottomSpace-12;
 const top=topSpace+12;
 const source=control.getBoundingClientRect(),target=output.getBoundingClientRect();
 const delta=Math.min(source.top-top,target.bottom-bottom);
 if(delta>0)window.scrollBy(0,delta);
 else if(source.top<top)window.scrollBy(0,source.top-top);
}

const gallery=$('.familien');
const groupHost=$('.entdecken');
let selected=null;
function placeCard(){
 // Nur nach einer Auswahl die Karte in die Reihe einfügen. Beim Einstieg
 // bleiben alle acht Gruppen zusammen sichtbar. Desktop zeigt sie daneben.
 const narrow=matchMedia('(max-width:850px)').matches;
 const back=$('#alleGruppen');
 if(!selected || !narrow){
  if(steckbrief.parentNode!==groupHost)groupHost.append(steckbrief);
  if(back)back.hidden=true;
  return;
 }
 const columns=getComputedStyle(gallery).gridTemplateColumns.split(' ').length;
 const end=Math.min(gruppen.length,Math.ceil((gruppen.indexOf(selected)+1)/columns)*columns);
 if(gruppen[end-1].nextElementSibling!==steckbrief)gruppen[end-1].after(steckbrief);
 back.hidden=end===gruppen.length;
}
if('ResizeObserver' in window)new ResizeObserver(placeCard).observe(gallery);
window.addEventListener('resize',placeCard);
gruppen.forEach(button=>button.addEventListener('click',()=>{
 const y=button.getBoundingClientRect().top;
 selected=button;
 showGroup(button);
 const back=document.createElement('button');
 back.id='alleGruppen';
 back.type='button';
 back.textContent='Alle Gruppen zeigen';
 back.onclick=()=>{
  selected.focus({preventScroll:true});
  selected=null;
  placeCard();
  gallery.scrollIntoView({block:'start'});
 };
 steckbrief.append(back);
 placeCard();
 // Beim Wechsel in eine tiefere Reihe darf die Auswahl nicht aus dem Bild springen.
 const moved=button.getBoundingClientRect().top-y;
 if(Math.abs(moved)>1)window.scrollBy(0,moved);
 showAnswer(button,steckbrief);
}));

const travel=$('#reiseIdee');
const journeys={
 japan:travel.innerHTML,
 mexiko:'<b>Mexiko · Zwei kleine Tacos</b><p>Füllt zwei Maisfladen mit Tomaten und Avocado. Eine Person zerdrückt die gekochten Bohnen, die andere lässt sie ganz. Probiert beide Füllungen. Welche mögt ihr lieber?</p>',
 indien:'<b>Indien · Was duftet da?</b><p>Dal ist hier ein Linseneintopf. Verteilt ihn auf zwei Schälchen. Würzt eines mit etwas Kreuzkümmel, das andere mit mildem Curry. Vergleicht den Duft und tunkt Fladenbrot hinein.</p>',
 italien:'<b>Italien · Cremig oder mit Biss?</b><p>Mischt kleine Nudeln mit Tomatensoße. Zerdrückt für einen Teller die gekochten Kichererbsen, lasst sie für den anderen ganz. Wie fühlt sich der Unterschied im Mund an?</p>'
};
const countries=all('[data-land]');
countries.forEach(btn=>btn.onclick=()=>{
 countries.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
 travel.innerHTML=journeys[btn.dataset.land];
 showAnswer(btn,travel);
});
const rows=all('[data-sosse]');
rows.forEach(btn=>btn.onclick=()=>{
 rows.forEach(b=>{
  b.setAttribute('aria-pressed',String(b===btn));
  document.getElementById(b.getAttribute('aria-controls')).hidden=b!==btn;
 });
 showAnswer(btn,$('#varianten'));
});

const markierungen=all('.probiert');
const reset=$('#loeschen');
function updateReset(){
 reset.disabled=!markierungen.some(el=>el.checked);
}
$('.wochenfeld').addEventListener('change',updateReset);
reset.addEventListener('click',()=>{
 markierungen.forEach(el=>{el.checked=false});
 updateReset();
 markierungen[0].focus({preventScroll:true});
});
updateReset();
// Die Wochenkarte lässt sich mit den gesetzten Häkchen oder leer ausdrucken.
$('#drucken').addEventListener('click',()=>{
 document.body.classList.add('wochendruck');
 window.print();
});
window.addEventListener('afterprint',()=>document.body.classList.remove('wochendruck'));
render();

// Derselbe Offline-Speicher wie beim Einstieg über die Startseite.
// Die Wochenkarte und die Auswahl der Kinder bleiben im geöffneten Dokument.
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 window.addEventListener('load',()=>{
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{});
 },{once:true});
}
