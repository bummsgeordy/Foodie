'use strict';
const $=sel=>document.querySelector(sel);
const all=sel=>Array.from(document.querySelectorAll(sel));
const foods={
 brot:[0,'Vollkornbrot'],wrap:[1,'Vollkornwrap'],hafer:[2,'Haferflocken'],
 hummus:[4,'Hummus'],kaese:[7,'Käse'],ei:[5,'Ei, gekocht'],tofu:[15,'Räuchertofu'],
 gurke:[9,'Gurke'],moehre:[8,'Möhre'],apfel:[11,'Apfel'],beeren:[10,'Erdbeeren'],
 joghurt:[6,'Naturjoghurt'],soja:[6,'Sojajoghurt'],nuss:[12,'Walnüsse'],wasser:[3,'Wasserflasche']
};
const presets={
 brot:['brot','hummus','gurke','apfel'],
 wrap:['wrap','tofu','moehre','beeren'],
 hafer:['hafer','joghurt','beeren','apfel']
};
const defaults=Object.keys(presets);
const panels=all('button.slot');
const checked=new Set();
let box=presets.brot.slice();
function choices(){
 const sweet=box[0]==='hafer';
 return [defaults,sweet?['joghurt','soja']:['hummus','kaese','ei','tofu'],sweet?['beeren','moehre']:['gurke','moehre'],sweet?['apfel','nuss']:['apfel','beeren']];
}
function next(i){
 const list=choices()[i];
 return list[(list.indexOf(box[i])+1)%list.length];
}
const label=id=>foods[id][1];
function updateList(){
 const items=[...box,'wasser'];
 for(const key of checked)if(!items.includes(key))checked.delete(key);
 $('#liste').innerHTML=items.map(id=>`<label><input type="checkbox" value="${id}" ${checked.has(id)?'checked':''}>${label(id)}</label>`).join('')+'<p class="fertig" role="status"></p>';
 done();
}
function done(){
 $('.fertig').textContent=checked.size===5?'Alles dabei. Lass es dir schmecken!':'';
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
  b.setAttribute('aria-label',label(id)+'. Tauschen gegen '+label(next(i)));
 });
 all('[data-start]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.start===base)));
 updateList();
}
function setBase(id){
 if(box[0]===id)return;
 box=presets[id].slice();
 render();
}
all('[data-start]').forEach(b=>b.onclick=()=>setBase(b.dataset.start));
panels.forEach((b,i)=>b.onclick=()=>{
 if(!i){setBase(next(0));return}
 box[i]=next(i);
 render();
});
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
gruppen.forEach(button=>button.addEventListener('click',event=>{
 showGroup(button);
 // Auch bei einem Einstieg mitten im Text soll die Änderung im Blick bleiben.
 const target=steckbrief.getBoundingClientRect();
 const source=button.getBoundingClientRect();
 if(event.isTrusted && target.top>source.bottom && target.top+180>innerHeight){
  const shift=Math.min(source.top-16,target.bottom+12-innerHeight);
  if(shift>0)window.scrollBy(0,shift);
 }
}));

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
