// Jede Idee nennt alle Lebensmittel, die sie braucht. Derselbe Satz von IDs
// steuert die Bilder, die Vorlieben und die Übernahme in die Pausenbox.
const situationNames={gleich:'Jetzt gleich',selbst:'Selber machen',kochen:'Mit Erwachsenen',schule:'Schule',sport:'Nach dem Sport',weg:'Unterwegs'};
const kitchenTips={
 gleich:'Ohne Kochen in ein bis drei Minuten. Was ist bei dir zu Hause da?',
 selbst:'Ohne Herd. Was gekocht sein muss, nimmst du fertig und gut gekühlt. Frag beim Schneiden um Hilfe.',
 kochen:'Ihr kocht zusammen. Ein Erwachsener kümmert sich um Ofen, Herd und heißes Wasser.',
 schule:'Nimm deine Trinkflasche mit. Packe die Box kühl ein und beachte eure Klassenregeln.',
 sport:'Trink erst einmal Wasser. Hast du Hunger? Brot oder Hafer liefern Energie, Joghurt oder Bohnen Eiweiß.',
 weg:'Pack Obst am Stück ein. Eine wiederbefüllbare Flasche und eine Dose passen gut in den Rucksack.'
};

let occasion='gleich';
let selectedIdea=null;
function optionsFor(where){
 // Nur bekannte Kombinationen anbieten. Vorlieben beeinflussen die Reihenfolge.
 const rank=item=>item.ingredients.filter(liked).length;
 return ideas.filter(i=>(!where||i.where.includes(where))&&i.ingredients.every(f=>!dislike(f)))
  .sort((a,b)=>rank(b)-rank(a));
}
function resetHunger(){
 selectedIdea=null;
 renderHunger();
}
function renderHunger(){
 const list=optionsFor(occasion);
 const output=$('#mahlzeit'),grid=$('#ideenTafel');
 $('#situation').textContent=situationNames[occasion]+' · '+list.length+(list.length===1?' Idee':' Ideen');
 const omit=ingredients.filter(dislike),picks=ingredients.filter(liked);
 const prefs=$('#deineWahl');
 prefs.hidden=!omit.length&&!picks.length;
 prefs.textContent=(omit.length?(omit.length<=2?'Ohne '+joinWords(omit.map(keyName)):omit.length+' Zutaten weggelassen'):'Deine Lieblinge zuerst')+' · Ändern';
 $('#ausVorrat').hidden=!optionsFor().length;
 $('#naechste').hidden=list.length<2;
 $('#kuechenTipp').textContent=kitchenTips[occasion];
 all('[data-lust]').forEach(btn=>press(btn,occasion===btn.dataset.lust));
 output.hidden=true;
 grid.replaceChildren(output);
 if(!list.length){
  output.hidden=false;
  const next=Object.keys(situationNames).find(k=>optionsFor(k).length);
  const own=willing(ingredients);
  output.innerHTML=`<h3>Was magst du gerade?</h3><p>Für „${situationNames[occasion]}“ ist gerade keine fertige Idee ohne deine abgewählten Zutaten dabei.</p>
   <div class="aktionen">${next?`<button class="primaer" id="anderswo">${situationNames[next]} ausprobieren</button>`:own.length?'<button class="primaer" id="bauDir">Selbst zusammenstellen</button>':''}
   <a class="sekundaer" href="#geschmack">Vorlieben ändern</a></div>`;
  if(next)$('#anderswo').onclick=()=>selectOccasion(next);
  if($('#bauDir'))$('#bauDir').onclick=()=>{restoreBox(makeBox([null,null,null,null],'frei',prefer(drinks)[0]||null),'');openView('box')};
  return;
 }
 output.textContent='';
 grid.insertAdjacentHTML('afterbegin',list.map(({pic,title,ingredients,minutes},i)=>`<button class="speise" data-karte="${i}" aria-expanded="false" aria-controls="mahlzeit">
  ${art(pic)}<b>${title}</b><small>${icon('zeit')} ${minutes} Min. ${ingredients.some(liked)?icon('herz')+'<span class="nurLesen">mit Liebling</span>':''}</small>
 </button>`).join(''));
 all('[data-karte]').forEach((btn,i)=>btn.onclick=e=>{
  if(selectedIdea===list[i])closeSuggestion();
  else openSuggestion(list[i],e.detail===0);
 });
}
function closeSuggestion(){
 const btn=$('[data-karte][aria-expanded=true]');
 selectedIdea=null;
 $('#mahlzeit').hidden=true;
 if(btn){btn.setAttribute('aria-expanded','false');setback(btn);showAnswer(btn,btn)}
}
function openSuggestion(suggestion,focus=false){
 const index=optionsFor(occasion).indexOf(suggestion);
 const card=$('[data-karte="'+index+'"]');
 if(!card)return;
 const y=card.getBoundingClientRect().top;
 selectedIdea=suggestion;
 all('[data-karte]').forEach(b=>b.setAttribute('aria-expanded',String(b===card)));
 const output=$('#mahlzeit');
 const {ingredients:parts,title,steps,tip,minutes,mode}=suggestion;
 const cooking=occasion==='kochen';
 output.innerHTML=`<div class="tellerTitel"><h3 tabindex="-1">${title}</h3><button class="ausblenden" aria-label="Anleitung schließen">${icon('weg')}</button></div>
  <div class="tellerInhalt"><div><p class="lehrsatz">Tippe auf eine Zutat, um sie dir zu merken oder auszuschließen.</p>
  <div class="zutatenBilder">${parts.map(id=>`<button data-kost="${id}" aria-haspopup="dialog" aria-label="${keyName(id)} · Mag ich oder lieber nicht">${picture(id)}<span>${keyName(id)}${liked(id)?icon('herz'):''}</span></button>`).join('')}</div>
  </div><div><p class="schritte">${steps}</p><p class="idee">${tip}</p></div></div>
  <div class="weiterKochen">${!cooking?`<button class="primaer" id="mitnehmen">${icon('dose')} In die Pausenbox</button>`:''}<p>${icon(cooking?'zeit':'kalt')} Etwa ${minutes} Min. · ${cooking?kitchenTips.kochen:coldTip(parts)}</p></div>`;
 $('.ausblenden').onclick=closeSuggestion;
 all('[data-kost]').forEach(btn=>btn.onclick=()=>{
  const id=btn.dataset.kost;
  modal(keyName(id),`<div class="einzelBild">${picture(id)}<p>${foods[id].info}</p></div>
   <div class="aktionen einstufen"><button data-note="1" class="sekundaer">${icon('herz')} ${liked(id)?'Herz entfernen':'Mag ich'}</button>
   <button data-note="-1" class="sekundaer">${icon('nein')} Lieber nicht</button></div>
   <p class="klein">Mit „Lieber nicht“ lassen wir diese Zutat bei neuen Ideen und in deiner offenen Box weg. ${place?'Das merkt sich Platz '+animals[place]+'.':'Das gilt bis zum Neuladen.'}</p>`);
  all('[data-note]').forEach(b=>b.onclick=()=>{
   const negative=b.dataset.note==='-1';
   closeModal();rate(id,Number(b.dataset.note));
   if(!negative){
    openSuggestion(suggestion);
    setback($('[data-kost="'+id+'"]'));
   }else{
    const first=$('[data-karte]')||$('#mahlzeit button')||$('#mahlzeit a');
    setback(first);showAnswer(first,first);
   }
   say(negative?'Weitere Ideen ohne '+keyName(id)+'.':liked(id)?keyName(id)+' gehört zu deinen Lieblingen.':'Herz entfernt.');
  });
 });
 if(!cooking)$('#mitnehmen').onclick=()=>{
  const drink=prefer(drinks)[0]||null;
  restoreBox(makeBox(parts,mode,drink),'Aus „'+situationNames[occasion]+'“ übernommen.');
  openView('box');
 };
 revealDetail('hunger',card,y,focus);
}
function selectOccasion(id){
 occasion=id;resetHunger();
 bounce($('#ideenTafel'),'auftakt');
}
all('[data-lust]').forEach(btn=>btn.onclick=()=>selectOccasion(btn.dataset.lust));
$('#naechste').onclick=()=>{
 const next=mix(optionsFor(occasion)).find(i=>i!==selectedIdea);
 if(next)openSuggestion(next,true);
};

// Zutatenübergreifend auch andere Situationen erreichen.
$('#ausVorrat').onclick=()=>browseIdeas();
function browseIdeas(){
 const list=optionsFor();
 const pool=prefer([...new Set(list.flatMap(i=>i.ingredients))]);
 const title='Was kannst du damit machen?';
 const whereFor=i=>i.where.includes(occasion)?occasion:i.where[0];
 function chooseIngredient(){
  modal('Was hast du da?',`<div class="aktionen wahlFilter"><span>Tippe auf eine Zutat.</span><button class="leise" id="zurListe">Alle Ideen</button></div>
   <div class="kacheln material">${pool.map(id=>`<button data-vorrat="${id}">${picture(id)}<span>${keyName(id)}</span></button>`).join('')}</div>`,'gross');
  $('#zurListe').onclick=()=>chooseIdea();
  all('[data-vorrat]').forEach(b=>b.onclick=()=>chooseIdea(b.dataset.vorrat));
  setback($('#zurListe'));
 }
 function chooseIdea(food=''){
  const option=food?'Mit '+keyName(food):'Was hast du da?';
  modal(title,`<div class="aktionen wahlFilter"><button id="suchenMit" class="sekundaer">${food?picture(food):icon('suche')} ${option}</button>
   ${food?'<button class="leise" id="alleIdeen">Alle Ideen</button>':''}</div>
   <div class="alleIdeen">${list.map((i,n)=>food&&!i.ingredients.includes(food)?'':`<button data-idee="${n}" ${i===selectedIdea?'aria-current="true"':''}>
   <span><b>${i.title}</b><small>${situationNames[whereFor(i)]+' · '}${i.minutes} Min. · ${joinWords(i.ingredients.map(humanName))}</small></span><span class="bilderReihe">${i.ingredients.map(picture).join('')}</span>${icon('pfeil')}</button>`).join('')}</div>`,'gross');
  $('#suchenMit').onclick=chooseIngredient;
  if($('#alleIdeen'))$('#alleIdeen').onclick=()=>chooseIdea();
  all('[data-idee]').forEach(b=>b.onclick=()=>{
   const idea=list[Number(b.dataset.idee)];
   occasion=whereFor(idea);
   closeModal();resetHunger();openSuggestion(idea,true);
  });
  if(food)setback($('#suchenMit'));
 }
 chooseIngredient();
}
