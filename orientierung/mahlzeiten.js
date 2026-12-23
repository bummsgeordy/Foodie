// Bestandteil von initPlanung. Nur ausdrücklich gespeicherte Rezepte gehen
// in den Browserspeicher. Tagesplan, Suchbegriffe und Referenzwerte bleiben außen vor.
const libraryKey='foodie.mahlzeiten.v1';
let library=[],storedText;
function showNotice(message){
 $('planNotice').textContent=message;
 reveal($('planNotice'));
}
function readLibrary(){
 const raw=localStorage.getItem(libraryKey);
 const rows=raw===null?[]:JSON.parse(raw);
 if(!Array.isArray(rows)||!rows.every(r=>r&&typeof r.title==='string'&&r.title.trim()&&r.title.length<=60&&
  typeof r.method==='string'&&r.method.length<=4000&&validYield(r.servings)&&
  Array.isArray(r.items)&&r.items.every(x=>x&&Number.isFinite(x.m)&&catalog.some(f=>f.id===x.id))&&valid(r.items))){
  throw Error('Ungültige Mahlzeiten');
 }
 library=rows;
 storedText=raw;
 renderLibrary();
}
function writeLibrary(next){
 try{
  if(storedText===undefined)throw Error('Speicher nicht lesbar');
  if(localStorage.getItem(libraryKey)!==storedText){
   showNotice('Der Speicher hat sich geändert. Lade die Seite vor dem Speichern neu. Dabei wird der Tagesplan geleert.');
   return false;
  }
  const raw=next.length?JSON.stringify(next):null;
  if(raw===null)localStorage.removeItem(libraryKey);
  else localStorage.setItem(libraryKey,raw);
  storedText=raw;
 }catch{
  showNotice('Die Änderung konnte in diesem Browser nicht gespeichert werden. Du kannst im Tab weiterplanen.');
  return false;
 }
 library=next;
 renderLibrary();
 return true;
}
function storeMeal(snapshot,previous){
 if(previous&&!library.includes(previous)){
  showNotice('Diese Mahlzeit wurde inzwischen gelöscht. Bitte brich die Bearbeitung ab.');
  return false;
 }
 if(library.some(r=>r!==previous&&r.title===snapshot.title&&r.servings===snapshot.servings&&r.method===snapshot.method&&
  r.items.length===snapshot.items.length&&r.items.every(({id,m},i)=>snapshot.items[i].id===id&&snapshot.items[i].m===m))){
  showNotice('Diese Mahlzeit ist schon unter „Meine Mahlzeiten“ gespeichert.');
  return false;
 }
 return writeLibrary(previous?library.map(r=>r===previous?snapshot:r):[snapshot,...library]);
}
function renderLibrary(){
 const go=$('planSavedGo'),box=$('planSaved');
 go.hidden=!library.length;
 go.textContent='Meine Mahlzeiten ('+library.length+')';
 box.replaceChildren();
 for(const recipe of library){
  const card=document.createElement('div');
  card.className='planStored';
  card.innerHTML=`<h3></h3><p class="small"></p><p class="planInstructions"></p><p class="small"></p>
   <div class="planControls"><button type="button">+ 1 Portion</button>
    <button type="button">Bearbeiten</button><button type="button">Löschen</button></div>`;
  card.querySelector('h3').textContent=recipe.title;
  const [ingredients,method,values]=card.querySelectorAll('p');
  ingredients.textContent=portions(recipe.servings)+' · '+describe(recipe.items);
  method.textContent=recipe.method;
  values.textContent='Je Portion · '+contribution(portionOf(recipe),1);
  const [insert,modify,remove]=card.querySelectorAll('button');
  for(const button of [insert,modify,remove])button.setAttribute('aria-label',button.textContent+' · '+recipe.title);
  insert.onclick=()=>{
   putMeal(recipe);
   reveal($('planNotice'));
  };
  modify.onclick=()=>edit({kind:'meal',saved:recipe});
  remove.onclick=()=>{
   if(!window.confirm('„'+recipe.title+'“ auf diesem Gerät löschen? Der Tagesplan bleibt unverändert.'))return;
   if(!writeLibrary(library.filter(r=>r!==recipe)))return;
   if(editing?.saved===recipe)editing=edited=null;
   if(!library.length)switchMode('food');
   showNotice('„'+recipe.title+'“ wurde auf diesem Gerät gelöscht.');
  };
  box.append(card);
 }
}
$('planSavedGo').onclick=()=>switchMode('saved');
remember.onclick=()=>{
 if(remember.hidden||remember.disabled)return;
 const snapshot=snapshotDraft(),previous=editing?.kind==='meal'&&editing.saved;
 if(!storeMeal(snapshot,previous))return;
 cancel();
 switchMode('saved');
 $('planLibrary').querySelector('h2').focus({preventScroll:true});
 reveal($('planSavedGo'));
 $('planNotice').textContent='Gespeichert. Mit „+ 1 Portion“ übernimmst du die Mahlzeit in den Tagesplan.';
};
try{readLibrary()}catch{
 // Kein Schreibversuch beim Start. Auch ohne Browserspeicher bleibt der Rechner nutzbar.
 $('planSavedGo').hidden=true;
}

// Zutaten als vollständige Einträge übernehmen. Keine Rundung, keine doppelte
// Buchung und kein Bezug auf eine später geänderte Vorlage.
const selection=$('planSelection'),checks=$('planChecks'),groupButton=$('planGroup');
let available=[];
function closeBundle(){
 selection.hidden=true;
 groupButton.setAttribute('aria-expanded','false');
 groupButton.textContent='Lebensmittel zusammenfassen';
 $('planGroupName').value='';
 checks.replaceChildren();
}
function refreshBundle(foods){
 $('planBundle').hidden=foods.length<2;
 if(foods.length!==available.length||foods.some((e,i)=>e!==available[i]))closeBundle();
 available=foods;
 if(!selection.hidden)foods.forEach((entry,i)=>checks.children[i].lastChild.textContent=entry.name);
}
const chosen=()=>available.filter((entry,i)=>checks.children[i]?.firstChild.checked);
checks.onchange=()=>$('planJoin').disabled=chosen().length<2;
groupButton.onclick=()=>{
 if(!selection.hidden){closeBundle();return}
 for(const entry of available){
  const label=document.createElement('label');
  const box=document.createElement('input');
  box.type='checkbox';
  box.checked=true;
  label.append(box,document.createTextNode(entry.name));
  checks.append(label);
 }
 selection.hidden=false;
 groupButton.setAttribute('aria-expanded','true');
 groupButton.textContent='Auswahl abbrechen';
 checks.onchange();
 reveal(groupButton);
};
$('planJoin').onclick=()=>{
 const selected=chosen();
 if(selected.length<2)return;
 const items=selected.flatMap(entry=>entry.items);
 const title=$('planGroupName').value.trim()||mealTitle(items);
 for(const [key,entry] of plan){
  if(!selected.includes(entry))continue;
  if(entry===editing){editing=edited=null;if(mode==='food')renderDraft()}
  entry.row.remove();
  plan.delete(key);
 }
 putMeal({items,title});
 const row=list.lastElementChild;
 row.tabIndex=-1;
 row.focus({preventScroll:true});
 reveal(row);
 $('planNotice').textContent=selected.length+' Lebensmittel zusammengefasst. Deine Tagesbilanz bleibt gleich.';
};
