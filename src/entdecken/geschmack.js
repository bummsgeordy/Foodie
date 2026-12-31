// Beim Start bleibt jedes Kind Gast. Nur ein bewusst gewählter Platz schreibt,
// und nur Vorlieben und ausdrücklich gemerkte Boxen gelangen in diesen Speicher.
const animals={fuchs:'Fuchs',wal:'Wal',katze:'Katze',eule:'Eule',pinguin:'Pinguin',baer:'Bär'};
const places=Object.keys(animals);
const animal=place=>`<svg class="tier" aria-hidden="true" viewBox="0 0 64 64"><use href="#${place}"/></svg>`;
const storageKey=place=>'foodie-entdecken-1-'+place;
const blank=()=>({tastes:{},stars:[]});
let person=blank(),place='',loaded=null,filter='alle',readIssue='';
const dislike=id=>person.tastes[id]===-1;
const liked=id=>person.tastes[id]===1;
const willing=list=>list.filter(id=>!dislike(id));
const prefer=list=>willing(list).sort((a,b)=>Number(liked(b))-Number(liked(a)));
function stored(placeId){
 if(!places.includes(placeId))return null;
 try{return localStorage.getItem(storageKey(placeId))}
 catch{return undefined}
}
// Weder fremde Daten aus dem Speicher in Markup übernehmen noch einen
// beschädigten Platz beim Einlesen mit Voreinstellungen überschreiben.
function restore(raw){
 try{
  const saved=JSON.parse(raw);
  if(!saved||!Array.isArray(saved.stars)||!saved.tastes||typeof saved.tastes!=='object')return null;
  const clean=blank();
  for(const id of ids)if([1,-1].includes(saved.tastes[id]))clean.tastes[id]=saved.tastes[id];
  for(const item of saved.stars){
   if(!item||!Array.isArray(item.items)||!Object.hasOwn(styleNames,item.mode)||
      typeof item.mode!=='string'||(!drinks.includes(item.drink) && item.drink!==null))continue;
   if(item.items.length<1||item.items.length>6||!item.items.some(Boolean)||
      !item.items.every(id=>id===null||ingredients.includes(id)))continue;
   const box=makeBox(item.items,item.mode,item.drink);
   if(new Set(item.items.filter(Boolean)).size!==item.items.filter(Boolean).length)continue;
   if(!clean.stars.some(b=>boxKey(b)===boxKey(box)))clean.stars.push(box);
  }
  return clean;
 }catch{return null}
}
function save(){
 if(!place)return;
 const raw=JSON.stringify(person);
 try{
  if(stored(place)!==loaded)throw Error('changed');
  localStorage.setItem(storageKey(place),raw);
  loaded=raw;
 }catch(err){
  readIssue=err.message==='changed'?'Der Platz hat sich in einem anderen Fenster geändert. Deine neue Auswahl bleibt bis zum Neuladen hier.':'Speichern klappt gerade nicht. Deine Änderungen bleiben bis zum Neuladen hier.';
  place='';loaded=null;say(readIssue);
 }
}
function refreshAvatar(){
 const link=$('.platzLink');
 link.innerHTML=(place?animal(place):icon('herz'))+'<span>'+(place?animals[place]:'Mein Platz')+'</span>';
 link.setAttribute('aria-label',place?'Mein Platz · '+animals[place]:'Mein Platz');
}
function enterPlace(next,account,raw){
 place=next;person=account;loaded=raw;filter='alle';readIssue='';
 $('#vorratSuche').value='';
 occasion='gleich';
 closeModal();
 resetBox();resetHunger();profile();
 clearPair();
 window.scrollTo(0,0);
}
function placesDialog(purpose='open'){
 const slots=places.map(id=>[id,stored(id)]);
 const unavailable=slots.some(([,s])=>s===undefined);
 const full=slots.every(([,s])=>s!==null);
 const occupied=slots.some(([,s])=>s!==null);
 const creating=purpose==='save'||!occupied;
 const title=creating?'Dein Tier auswählen':'Welcher Platz ist deiner?';
 const guide=unavailable?'Dieser Browser erlaubt gerade kein Speichern. Als Gast kannst du trotzdem alles ausprobieren.':
  creating && full?'Alle Plätze sind belegt. Deine aktuelle Auswahl bleibt bis zum Neuladen erhalten.':
  creating?'Wähle ein freies Tier. Deine Vorlieben und Lieblingsboxen bleiben dann in diesem Browser.':'Wähle dein Tier. Wenn du fertig bist, wechsle zurück zum Gast.';
 const buttons=slots.map(([id,s])=>{
  const taken=s!==null;
  const text=id===place?'Du bist hier':taken?'Gespeichert':'Frei';
  return `<button data-platz="${id}" ${id===place||creating&&taken?'disabled':''}>${animal(id)}<b>${animals[id]}</b><span>${text}</span></button>`;
 }).join('');
 modal(title,`<p>${guide}</p>${unavailable?'':`<div class="plaetze">${buttons}</div>
 <p class="klein">Alle, die diesen Browser benutzen, können die Plätze sehen und ändern. Du brauchst keinen Namen. Es wird nichts an Foodie geschickt.</p>`}
 <div class="aktionen">${place?'<button id="gast" class="sekundaer">Als Gast weiter</button>':''}
 ${creating&&occupied&&!unavailable?'<button id="anderesTier" class="leise">Gespeicherten Platz öffnen</button>':'<button id="abbruch" class="leise">Schließen</button>'}</div>`,'platzDialog');
 if($('#abbruch'))$('#abbruch').onclick=closeModal;
 if($('#anderesTier'))$('#anderesTier').onclick=()=>placesDialog('open');
 if($('#gast'))$('#gast').onclick=()=>enterPlace('',blank(),null);
 all('[data-platz]').forEach(button=>button.onclick=()=>{
  const id=button.dataset.platz;
  const old=stored(id);
  if(old===undefined){say('Speichern ist nicht verfügbar.');closeModal();return}
  if(old===null){
   const keepGuest=!place;
   confirmAction('Platz '+animals[id]+' einrichten?',keepGuest?'Deine bisherigen Herzen, Minuszeichen und Lieblingsboxen kommen mit. Änderungen bleiben ab jetzt auf diesem Gerät. Andere am Gerät können sie sehen.':'Dieser Platz startet leer. Dein bisheriger Platz bleibt erhalten. Alle an diesem Gerät können beide Plätze sehen und ändern.','Hier speichern',()=>{
    if(stored(id)!==null){say('Der Platz ist jetzt belegt. Wähle bitte einen anderen.');return}
    const data=keepGuest?person:blank();
    try{
     const raw=JSON.stringify(data);
     localStorage.setItem(storageKey(id),raw);
     if(keepGuest){
      place=id;loaded=raw;readIssue='';profile();syncStar();setback(document.body.dataset.activ==='box'?$('#merken'):$('#wechsel'));
     }else enterPlace(id,data,raw);
     say('Auf diesem Gerät gemerkt. Dein Tier ist '+animals[id]+'.');
    }catch{say('Deine Auswahl bleibt im Fenster. Speichern klappt hier gerade nicht.')}
   });
   return;
  }
  const account=restore(old);
  if(!account){
   confirmAction('Der Platz lässt sich nicht öffnen','Die gespeicherten Angaben sind nicht lesbar. Nur mit deiner Bestätigung werden sie gelöscht.','Diesen Platz löschen',()=>deletePlace(id,old));return;
  }
  const leave=()=>enterPlace(id,account,old);
  if(!place && (person.stars.length||Object.keys(person.tastes).length)){
   confirmAction('Platz wechseln?', 'Deine ungespeicherten Lieblinge als Gast gehen beim Wechsel verloren. Du kannst sie vorher bei einem freien Tier speichern.', 'Wechseln',leave);
  }else leave();
 });
}
function deletePlace(id,raw){
 try{
  if(stored(id)!==raw)throw Error();
  localStorage.removeItem(storageKey(id));
  if(id===place)enterPlace('',blank(),null);
  else profile();
  say('Der Platz ist wieder frei.');
 }catch{say('Löschen klappt gerade nicht. Öffne den Platz bitte erneut.')}
}
$('#wechsel').onclick=()=>placesDialog();

function rate(id,val){
 if(!ids.includes(id))return;
 if(person.tastes[id]===val)delete person.tastes[id];
 else person.tastes[id]=val;
 save();
 refreshAvatar();
 reconcileBoxes();
 resetHunger();
 clearPair();
}
function ratings(id){
 const name=keyName(id);
 return `<span class="noten">
 <button data-stimme="1" data-food="${id}" aria-label="${name} · Mag ich" aria-pressed="${liked(id)}" title="Mag ich">${icon('herz')}</button>
 <button data-stimme="-1" data-food="${id}" aria-label="${name} · Lieber nicht" aria-pressed="${dislike(id)}" title="Lieber nicht">${icon('nein')}</button></span>`;
}
function cupboard(){
 const likedList=ids.filter(liked),skipList=ids.filter(dislike);
 const options=[['alle','Alle'],['gern','Mag ich ('+likedList.length+')'],['nein','Lieber nicht ('+skipList.length+')']];
 $('#vorliebenFilter').innerHTML=options.map(([id,text])=>`<button data-filter="${id}" aria-pressed="${filter===id}">${text}</button>`).join('');
 const rows=Object.entries(groups).map(([group,title])=>{
  const items=groupIds(group).filter(id=>found(id,$('#vorratSuche').value)&&(filter==='alle'||(filter==='gern'?liked(id):dislike(id))));
  if(!items.length)return '';
  return `<section class="geschmacksGruppe"><h4>${title}</h4><div class="produkteWahl">${items.map(id=>
   `<div class="wahlFeld">${picture(id)}<b>${keyName(id)}</b>${ratings(id)}</div>`).join('')}</div></section>`;
 });
 $('#sortiment').innerHTML=rows.join('')||'<p class="leerText">Hier ist noch nichts. <button class="leise" data-filter="alle">Alle Lebensmittel ansehen</button></p>';
}
$('#vorratSuche').oninput=cupboard;
function placeBar(){
 $('#woBinIch').textContent=readIssue || (place?'Dein Tier ist '+animals[place]+'. Änderungen bleiben in diesem Browser.':'Als Gast bleibt deine Auswahl bis zum Neuladen hier.');
 $('#wechsel span').textContent=place?'Platz wechseln':'Platz wählen';
 const saved=places.filter(id=>typeof stored(id)==='string');
 $('#basisPlatz').innerHTML=place?`<div class="speicherLeiste">${animal(place)}<span><b>${animals[place]}</b> Diesen Platz sehen alle an diesem Gerät.</span><button class="sekundaer" id="verlassen">Als Gast weiter</button></div>`:
 `<div class="speicherLeiste">
 <span class="tierTrio">${(saved.length?saved:places.slice(0,3)).map(animal).join('')}</span>
 <span>${saved.length?'Hast du schon ein Tier?':'Willst du beim nächsten Mal weitermachen?'} <b>${saved.length?'Öffne deinen Platz.':'Wähle ein Tier für dich.'}</b></span>
 <button class="primaer" id="einrichten">${saved.length?'Mein Tier wählen':'Auf diesem Gerät merken'}</button></div>`;
 if(place)$('#verlassen').onclick=()=>enterPlace('',blank(),null);
 else $('#einrichten').onclick=()=>placesDialog();
 $('#loeschZeile').innerHTML=place?'<button class="leise" id="platzLoeschen">Platz '+animals[place]+' auf diesem Gerät löschen</button>':'';
 if(place)$('#platzLoeschen').onclick=()=>{
  const id=place,before=loaded;
  confirmAction('Platz '+animals[id]+' löschen?', 'Nur die Vorlieben und Lieblingsboxen von '+animals[id]+' auf diesem Gerät gehen verloren. Die anderen Plätze bleiben erhalten.', 'Platz löschen',()=>deletePlace(id,before));
 };
}
function favoriteList(){
 const heading='<h3>Meine Lieblingsboxen</h3>';
 const list=person.stars.map((data,index)=>{
  const items=data.items.filter(Boolean);
  const omit=[...items,data.drink].filter(dislike);
  return `<article class="liebling">
   <button data-laden="${index}"><span class="miniFach">${items.slice(0,4).map(picture).join('')}</span>
   <span><b>${boxTitle(data)}</b><small>${items.map(keyName).join(' · ')}${data.drink?' · '+keyName(data.drink):''}</small>
   ${omit.length?'<em>Du hast inzwischen „Lieber nicht“ gewählt. Diese Zutaten lassen wir beim Öffnen weg.</em>':''}
   <strong>Box öffnen ${icon('pfeil')}</strong></span></button>
   <button data-entfernen="${index}" aria-label="${boxTitle(data)} aus Lieblingsboxen entfernen">${icon('weg')}</button></article>`;
 });
 $('#schaetze').hidden=!person.stars.length;
 $('#schaetze').innerHTML=heading+'<div class="lieblingsListe">'+list.join('')+'</div>';
}
function profile(){
 refreshAvatar();placeBar();favoriteList();cupboard();
}
$('#geschmack').addEventListener('click',event=>{
 const btn=event.target.closest('button');
 if(!btn)return;
 const {stimme,food,filter:choice,laden,entfernen}=btn.dataset;
 if(choice){filter=choice;$('#vorratSuche').value='';cupboard();setback($('[data-filter="'+choice+'"]'));return}
 if(stimme){
  const before=btn.getBoundingClientRect().top;
  rate(food,Number(stimme));cupboard();placeBar();favoriteList();
  const next=$('[data-food="'+food+'"][data-stimme="'+stimme+'"]');
  if(next){
   window.scrollBy(0,next.getBoundingClientRect().top-before);
   setback(next);bounce(next.querySelector('svg'));
  }else setback($('[data-filter="'+filter+'"]'));
  return;
 }
 if(laden!==undefined){
  loadFavorite(person.stars[Number(laden)]);
  openView('box');return;
 }
 if(entfernen!==undefined){
  const row=person.stars[Number(entfernen)];
  confirmAction('Diese Box entfernen?',boxTitle(row)+' verschwindet aus deinen Lieblingsboxen.','Entfernen',()=>{
   person.stars.splice(person.stars.indexOf(row),1);save();profile();syncStar();
  });
 }
});
