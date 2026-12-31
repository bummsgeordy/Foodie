// Brote und Wraps teilen ihre Füllung. Salat, Dip, Müsli und die freie Box
// behalten jeweils einen eigenen Entwurf. Die Lebensmittel bleiben austauschbar.
const breads=['brot','rolle','knaecke','toast','brezel','waffel'];
const toppings=['hummus','kaese','ei','tofu','quark','avocado','falafel','mozzarella','kicher','bohne'];
const greens=['gurke','moehre','paprika','tomate','salat','radieschen','erbse','mais','bete'];
const fruits=groupIds('obst'),seeds=['nuss','kerne','sonne'];
const moreFruits=[...fruits,...seeds];
const sides=[...moreFruits,...greens,'avocado'];
const layouts={
 brot:[breads,toppings,greens,sides],
 wrap:[['wrap'],toppings,greens,sides],
 hafer:[['hafer'],['joghurt','soja','lakto'],['beeren',...fruits.filter(f=>f!=='beeren'),'moehre'],moreFruits],
 salat:[['nudel','reis','couscous','kartoffel'],['mozzarella','kicher','bohne','ei','linse','tofu','kaese','falafel','quark','joghurt'],['tomate',...greens.filter(id=>id!=='tomate'),'brokkoli','lauch'],[...greens,'lauch','sonne','kerne']],
 dip:[['moehre','paprika','gurke','brezel','knaecke','waffel','brokkoli','kartoffel'],['hummus','quark','avocado','joghurt','kicher','bohne','linse'],[...greens,'lauch','brokkoli'],['knaecke',...greens,'falafel','rolle','waffel','brot','lauch']],
 frei:[breads,toppings,greens,moreFruits]
};
const choicesFor=mode=>layouts[mode];
let boxes,current='brot',undo=null,highlight=null,notice='';
const keyFor=mode=>mode==='wrap'?'brot':mode;
const today=()=>boxes[keyFor(current)];
const startBox=(box,checked=[])=>({...box,checked:new Set(checked)});
function available(values){return values.filter(Boolean)}
function packItems(box){
 const items=available([...box.items,box.drink]);
 if(items.some(id=>['hafer','joghurt','soja','lakto','kiwi','linse','bohne','kicher','erbse','mais','couscous','reis'].includes(id)))items.push('loeffel');
 if(items.includes('nudel')||items.includes('kartoffel')||box.mode==='salat')items.push('gabel');
 if(items.some(id=>cold.includes(id)))items.push('kuehl');
 return items;
}
function resetBox(){
 const drink=prefer(drinks)[0]||null;
 boxes={};
 current=dislike('brot') && willing(breads).length===0?(dislike('wrap')?(dislike('hafer')?'frei':'hafer'):'wrap'):'brot';
 for(const mode of ['brot','hafer','salat','dip','frei']){
  const used=[];
  const itemMode=mode==='brot'&&current==='wrap'?current:mode;
  const items=choicesFor(itemMode).map(list=>{
   const id=mode==='frei'?null:prefer(list).find(f=>!used.includes(f))||null;
   if(id)used.push(id);return id;
  });
  boxes[mode]=startBox(makeBox(items,itemMode,drink));
 }
 highlight=null;notice='';undo=null;
 $('#liste').hidden=true;
 renderBox();
}
function reconcileBoxes(){
 undo=null;notice='';highlight=null;
 for(const entry of Object.values(boxes)){
  const opts=choicesFor(entry.mode);
  entry.items=entry.items.map((id,i)=>{
   if(!dislike(id))return id;
   if(i>3||entry.mode==='frei')return null;
   return prefer(opts[i]).find(f=>!entry.items.includes(f))||null;
  });
  if(dislike(entry.drink))entry.drink=prefer(drinks)[0]||null;
  for(const key of entry.checked)if(!packItems(entry).includes(key))entry.checked.delete(key);
 }
 renderBox();
}
function rememberChange(){
 undo={current,boxes:Object.fromEntries(Object.entries(boxes).map(([id,b])=>[id,startBox(makeBox(b.items,b.mode,b.drink),b.checked)]))};
 notice='';highlight=null;
}
function restoreBox(data,from){
 rememberChange();
 current=data.mode;
 const items=data.items.map(id=>dislike(id)?null:id);
 while(items.length<4)items.push(null);
 const drink=dislike(data.drink)?prefer(drinks)[0]||null:data.drink;
 boxes[keyFor(current)]=startBox(makeBox(items,current,drink));
 $('#liste').hidden=true;
 notice=from;
 renderBox();
}
function loadFavorite(data){restoreBox(data,'Deine gemerkte Box ist da. Du kannst sie weiter verändern.')}
function setBase(base){
 if(base===current)return;
 rememberChange();
 current=base;
 const box=today();
 if(base==='brot'||base==='wrap'){
  const baseId=base==='wrap'?'wrap':prefer(breads)[0];
  const duplicate=box.items.indexOf(baseId);
  if(duplicate>0)box.items[duplicate]=null;
  box.items[0]=baseId && !dislike(baseId)?baseId:null;
  box.mode=base;
 }
 highlight=box.items[0];
 renderBox();
}
// Auch in einer gemerkten Box gehört zur unveränderten Idee die passende Anleitung.
function knownIdea(box){
 const items=available(box.items);
 return ideas.find(i=>!i.where.includes('kochen')&&items.length===i.ingredients.length&&items.every((id,n)=>id===i.ingredients[n]))||gameIdea(items);
}
function chosenPlan(box){
 return boxPlans[box.mode]?.find(row=>row[0]===box.items.join(' '));
}
function boxTitle(box){
 const idea=knownIdea(box);
 if(idea)return idea.title;
 const preset=chosenPlan(box);
 if(preset)return preset[1];
 const [first,second]=box.items;
 const addition=second?' mit '+({beeren:'Erdbeeren',ei:'Ei',kicher:'Kichererbsen',nuss:'Nüssen',kerne:'Kürbiskernen'}[second]||humanName(second)):'';
 if(box.mode==='hafer'&&first==='hafer')return 'Müsli'+addition;
 if(first&&box.mode==='salat')return ({reis:'Reissalat',nudel:'Nudelsalat',couscous:'Couscous-Salat',kartoffel:'Kartoffelsalat'}[first]||'Salat')+addition;
 if(first&&box.mode==='dip')return humanName(first)+' zum Dippen';
 if(box.mode!=='frei'&&first)return humanName(first)+addition;
 const names=available(box.items).map(humanName);
 if(!names.length)return 'Noch Platz für deine Ideen';
 return names.length>2?names[0]+', '+names[1]+' & mehr':joinWords(names);
}
function howTo(box){
 const idea=knownIdea(box);
 if(idea)return idea.steps;
 const plan=chosenPlan(box);
 if(plan)return plan[2];
 const [first,second,third,fourth]=box.items;
 if(!box.items.some(Boolean))return 'Tippe auf ein Plus. Fang mit etwas an, das du gerne isst.';
 if(box.mode==='frei'||!first||!second||!third||!fourth){
  if(available(box.items).length===1)return 'Du kannst ein weiteres Fach füllen oder es bei dieser Zutat belassen.';
  return 'Pack saftige und knusprige Zutaten getrennt ein. So bleibt alles knackig.';
 }
 if(first==='hafer'){
  return 'Gib die Flocken in eine Schüssel. Rühre '+(second==='lakto'?'laktosefreien Joghurt':keyName(second))+' hinein. '+(third==='moehre'?'Nimm fein geraspelte Möhre. ':'')+'Gib die restlichen Zutaten kurz vor dem Essen dazu.';
 }
 if(box.mode==='salat'){
  return 'Nimm fertig gekochte, gut gekühlte '+({reis:'Reiskörner',nudel:'Nudeln',kartoffel:'Kartoffeln',couscous:'Couscouskörner'}[first]||'Zutaten')+'. Gib alles in kleinen Stücken in eine Dose und mische es erst vor dem Essen. Hülsenfrüchte immer fertig gegart nehmen.';
 }
 if(box.mode==='dip'){
  const prep=['bohne','kicher','linse'].includes(second)?'Spüle fertig gekochte '+keyName(second)+' ab. Zerdrücke sie mit etwas Wasser zu einer Creme.':second==='avocado'?'Löffle eine halbierte Avocado aus und zerdrücke das Fruchtfleisch.':'Fülle '+keyName(second)+' in ein kleines Döschen mit Deckel.';
  return prep+' Packe die anderen Zutaten in mundgerechten Stücken getrennt ein und probiere, was du gern eintunkst.';
 }
 const base=first==='wrap'?'den Wrap':first==='rolle'?'das Brötchen':first==='toast'?'den Toast':'das Brot';
 const filling={hummus:'Bestreiche '+base+' mit Hummus.',kaese:'Belege '+base+' mit Käse.',ei:'Zerdrücke das hart gekochte Ei.',tofu:'Nimm dünne Scheiben verzehrfertigen Räuchertofu.',quark:'Verstreiche den Kräuterquark.',avocado:'Zerdrücke das Fruchtfleisch mit einer Gabel.',falafel:'Halbiere verzehrfertige Falafel.',mozzarella:'Zupfe Mozzarella in kleine Stücke.',bohne:'Zerdrücke fertig gekochte Bohnen.',kicher:'Zerdrücke fertig gekochte Kichererbsen.'};
 if(['brezel','knaecke','waffel'].includes(first))return 'Pack '+humanName(first)+' und die anderen Zutaten in getrennte Fächer. So kannst du sie in der Pause frisch kombinieren.';
 const veg={gurke:'Gurkenscheiben',moehre:'geraspelte Möhre',paprika:'Paprikastreifen',tomate:'Tomatenscheiben',salat:'Salatblätter',radieschen:'Radieschenscheiben',mais:'abgetropften Mais',erbse:'gekochte Erbsen',bete:'gekochte Rote Bete in Scheiben'}[third];
 const spread=filling[second];
 if(!veg||!spread)return 'Pack die Zutaten getrennt ein oder lass dir beim Schneiden und Belegen helfen.';
 return (first==='rolle'?'Lass das Brötchen aufschneiden. ':'')+spread+' Leg '+veg+' dazu.'+(first==='wrap'?' Rolle den Wrap fest ein.':'')+' Packe den Rest ins freie Fach.';
}
// Rückmeldung zur letzten Änderung + höchstens ein passender, ausführbarer Tipp.
function insight(box){
 const items=available(box.items);
 const has=id=>items.includes(id);
 const selected=highlight&&[...items,box.drink].includes(highlight)?highlight:null;
 const fact=selected||items.find(id=>proteins.includes(id))||items[0]||box.drink;
 let line=foods[fact]?.info||'Du kannst deine Box jederzeit ändern.';
 if(!items.length && !selected)line='Du entscheidest, wie viel du einpacken magst. Nicht jedes Fach muss voll sein.';
 const rich=items.find(id=>['hummus','kicher','linse','bohne','kerne','hafer','tofu'].includes(id));
 const fresh=items.find(id=>['paprika','kiwi','beeren','mandarine'].includes(id));
 if(rich&&fresh&&(!selected||[rich,fresh].includes(selected))){
  const plant={hummus:'im Hummus',kicher:'in Kichererbsen',linse:'in Linsen',bohne:'in Bohnen',kerne:'in Kürbiskernen',hafer:'im Hafer',tofu:'im Tofu'}[rich];
  line='Ein gutes Team! Das Vitamin C aus '+keyName(fresh)+' hilft deinem Körper, das Eisen '+plant+' aufzunehmen.';
 }
 if(!items.length)return {fact,line};
 const vacancy=box.items.indexOf(null);
 const free=vacancy<0 && items.length<6?items.length:vacancy;
 function option(index,list,why){
  const next=prefer(list).find(id=>!has(id));
  if(!next||index<0)return null;
  return {line,fact,why,index,next};
 }
 let tip=null;
 if(has('toast')||has('brezel')){
  const which=has('toast')?'toast':'brezel';
  tip=option(box.items.indexOf(which),['brot','rolle','knaecke'],which==='toast'?'Vollkorn hat mehr Ballaststoffe und lässt sich genauso schnell belegen.':'Mal etwas mit mehr Ballaststoffen? Vollkorn passt genauso gut dazu.');
 }
 const heart=items.some(id=>proteins.includes(id));
 if(!tip&&!heart&&free>=0)tip=option(free,box.mode==='hafer'?['joghurt','soja']:['hummus','quark','kaese','ei','tofu'],'Magst du noch etwas mit Eiweiß dazu? Dein Körper braucht es zum Wachsen.');
 if(!tip&&rich&&!fresh)tip=option(free,box.mode==='hafer'?['beeren','kiwi','mandarine']:['paprika','mandarine','beeren'],'Vitamin C hilft deinem Körper, pflanzliches Eisen aufzunehmen.');
 if(!tip&&!items.some(id=>['bunt','obst'].includes(foods[id].group)))tip=option(free,box.mode==='hafer'?fruits:['gurke','paprika','apfel','birne'],'Etwas Frisches zum Knabbern passt dazu.');
 if(!tip&&!items.some(id=>foods[id].group==='basis'||id==='kartoffel'))tip=option(free,['brot','knaecke','rolle'],'Noch Hunger? Vollkorn liefert Ballaststoffe und kann länger satt machen.');
 if(!tip&&selected==='joghurt')tip=option(box.items.indexOf('joghurt'),['lakto'],'Verträgst du Milchzucker schlecht? Es gibt auch Joghurt ohne Laktose. Bei Milchallergie passt er nicht.');
 if(!tip&&selected==='apfel')tip=option(box.items.indexOf('apfel'),['mandarine','kiwi'],'Lust auf anderes Obst? Probiere mal, was dir gut schmeckt und bekommt.');
 if(!tip&&selected==='kaese')tip=option(box.items.indexOf('kaese'),['quark','hummus'],'Du magst es lieber cremig? Probiere einen Aufstrich.');
 if(!tip && box.mode==='hafer' && !items.some(id=>['nuss','kerne'].includes(id)))tip=option(free,['kerne','nuss'],'Ein bisschen Knuspern passt zum cremigen Müsli.');
 if(!tip&&selected==='gurke')tip=option(box.items.indexOf('gurke'),['paprika','moehre'],'Du magst es knackig? Versuch eine andere Farbe.');
 return tip||{line,fact};
}

function slotLabel(id,index){
 const label=id?keyName(id):index==='drink'?'Getränk':'Zutat wählen';
 return `${id?picture(id):icon('plus')}<span class="caption">${label} ${id?icon('tausch'):''}</span>`;
}
function renderBox(){
 const box=today();
 const entries=available(box.items);
 const used=box.items.map((f,i)=>f?i+1:0);
 box.items.length=Math.max(4,...used);
 const panel=$('.dose');
 // Der WebKit-Dialog kehrt zum ursprünglichen Knopf zurück, auch wenn
 // sich seine Zutat oder die Zahl der Fächer geändert hat.
 while(panel.children.length>box.items.length)panel.lastElementChild.remove();
 box.items.forEach((id,i)=>{
  const slot=panel.children[i]||panel.appendChild(document.createElement('button'));
  slot.className=id?'slot':'slot offen';
  slot.dataset.slot=i;
  slot.setAttribute('aria-label',id?keyName(id)+' tauschen':'Fach '+(i+1)+' füllen');
  slot.setAttribute('aria-haspopup','dialog');
  slot.innerHTML=slotLabel(id,i);
 });
 panel.classList.toggle('mehrFaecher',box.items.length>4);
 const cup=$('.trinken');
 cup.innerHTML=slotLabel(box.drink,'drink');
 cup.setAttribute('aria-label',box.drink?keyName(box.drink)+' tauschen':'Getränk wählen');
 cup.setAttribute('aria-haspopup','dialog');
 all('[data-start]').forEach(btn=>{
  press(btn,btn.dataset.start===current);
 });
 $('#weitereZutat').hidden=entries.length>=6;
 $('#rueck').hidden=!undo;
 $('#andere').disabled=!willing(ingredients).length;
 const tip=insight(box);
 $('#idee').innerHTML=`<h3>${boxTitle(box)}</h3><p class="anleitung">${howTo(box)}</p>
  <div class="entdeckung">${icon('tipp')}<p>${tip.line}</p></div>
  ${tip.next ? `<div class="wechselTipp"><p>${tip.why}</p>
   <button id="anregen" data-dazu="${tip.next}">${picture(tip.next)}<span>${box.items[tip.index]?humanName(box.items[tip.index])+' durch '+keyName(tip.next)+' ersetzen':keyName(tip.next)+' dazu'}</span>${icon(box.items[tip.index]?'tausch':'plus')}</button></div>`:''}`;
 if(tip.next)$('#anregen').onclick=()=>{
  applyChoice(tip.index,tip.next);
  const target=$('[data-slot="'+tip.index+'"]');
  setback(target);
  showAnswer(target,$('.entdeckung'));
 };
 if(highlight){
  const pos=box.drink===highlight?'drink':box.items.indexOf(highlight);
  bounce($('[data-slot="'+pos+'"] .art'));
  bounce($('.entdeckung'),'auftakt');
 }
 syncStar();
 updateList();
 showBoxPlans();
}
function updateList(){
 const box=today(),items=packItems(box);
 const list=$('#liste'),button=$('#packen');
 button.setAttribute('aria-expanded',String(!list.hidden));
 $('#packen span').textContent=list.hidden?'Packliste':'Schließen';
 const names={gabel:'Gabel',loeffel:'Löffel',kuehl:'Kühltasche und Kühlakkus'};
 for(const id of box.checked)if(!items.includes(id))box.checked.delete(id);
 list.innerHTML=`<h3>Packliste</h3>${items.map(id=>`<label><input type="checkbox" value="${id}" ${box.checked.has(id)?'checked':''}>${names[id]||foods[id].pack||keyName(id)}</label>`).join('')}<p class="fertig" role="status"></p><button id="druckBox" class="leise">Packliste drucken</button>`;
 $('#druckBox').onclick=()=>{document.body.classList.add('boxdruck');window.print()};
 showDone();
}
function showDone(){
 const filled=today().items.some(Boolean);
 const finished=filled&&today().checked.size===packItems(today()).length;
 $('.fertig').textContent=finished?'Alles dabei. Lass es dir schmecken!':filled?'':'Wähle zuerst etwas für deine Box.';
 if(finished)bounce($('.fertig'));
}
$('#liste').addEventListener('change',e=>{
 const item=e.target,checked=today().checked;
 if(item.checked)checked.add(item.value);else checked.delete(item.value);
 showDone();effect('fold');
});
$('#packen').onclick=()=>{
 const list=$('#liste');list.hidden=!list.hidden;updateList();
 if(!list.hidden)showAnswer($('#packen'),list);
};
function starIndex(){
 return person.stars.findIndex(b=>boxKey(b)===boxKey(today()));
}
function syncStar(){
 const active=starIndex()!==-1;
 $('#box .seitenkopf a').hidden=!person.stars.length;
 const button=$('#merken');press(button,active);
 button.disabled=!today().items.some(Boolean);
 $('#merken span').textContent=active?'Gemerkt':'Box merken';
 const message=$('#merkHinweis');
 message.textContent=notice;
 if(active){
  message.textContent=place?'Bei '+animals[place]+' auf diesem Gerät gespeichert. ':'Als Gast bis zum Neuladen gemerkt. ';
  const link=document.createElement('a');
  link.href='#geschmack';link.textContent=place?'Meine Boxen':'Auf dem Gerät speichern';
  if(!place){
   link.setAttribute('aria-haspopup','dialog');
   link.onclick=e=>{e.preventDefault();placesDialog('save')};
  }
  message.append(link);
 }
}
$('#merken').onclick=()=>{
 const index=starIndex(),box=today();
 if(index!==-1){
  person.stars.splice(index,1);notice='Aus deinen Lieblingsboxen entfernt.';
 }else if(box.items.some(Boolean)){
  person.stars.unshift(makeBox(box.items,box.mode,box.drink));
  bounce($('#merken .icon'));effect('bud');
 }
 save();refreshAvatar();syncStar();
};
function applyChoice(i,id){
 const box=today();
 if(dislike(id)||id&&box.items.includes(id))return;
 rememberChange();
 if(i==='drink')box.drink=id;
 else{
  // Frei gewählte Zusammensetzungen werden als Mix geführt.
  const allowed=choicesFor(current)[i];
  if(id && i<4 && current!=='frei' && !allowed.includes(id)){
   current='frei';
   boxes.frei=startBox(makeBox(box.items,'frei',box.drink),box.checked);
  }
  today().items[i]=id;
 }
 highlight=id;
 renderBox();
 effect('pop');
}
function pick(i,allFood=false){
 const box=today(),isDrink=i==='drink',isExtra=!isDrink&&(i>=4||current==='frei');
 const value=isDrink?box.drink:box.items[i];
 const first=i===0&&['brot','wrap','hafer'].includes(current);
 const list=isDrink?drinks:first?['brot','wrap','hafer',...breads.slice(1)]:choicesFor(current)[i]||[];
 const wide=!isDrink&&(allFood||isExtra);
 const titles=['Brot, Wrap oder Müsli?','Was passt dazu?','Was kommt dazu?','Was magst du noch?'];
 const title=isDrink?'Was möchtest du trinken?':wide?'Wähle eine Zutat':i===0&&!first?'Womit willst du anfangen?':titles[i];
 const shown=ids=>prefer(ids).filter(id=>id===value||!box.items.includes(id));
 const tiles=values=>shown(values).map(id=>`<button data-wahl="${id}" aria-pressed="${value===id}" data-sound="pop">${picture(id)}<span>${first&&!wide&&id==='hafer'?'Müsli':keyName(id)}</span>${liked(id)?icon('herz'):''}</button>`).join('');
 const rows=wide?Object.entries(groups).filter(([id])=>id!=='getraenk').map(([group,text])=>{
  const buttons=tiles(groupIds(group));
  return buttons?`<h4>${text}</h4><div class="kacheln">${buttons}</div>`:'';
 }).join(''):tiles(list);
 const actions=`<div class="aktionen">${!wide&&!isDrink?'<button class="leise" id="mehrWahl">Alle Zutaten zeigen</button>':''}${value?'<button class="leise" id="entnehmen">'+(isDrink?'Getränk weglassen':'Fach leeren')+'</button>':''}</div>`;
 modal(title,`${wide?'<p class="klein">Tippe auf ein Bild, um es einzupacken.</p><label class="suche"><span class="nurLesen">Zutat suchen</span><input id="zutatenSuche" type="search" placeholder="Zutat suchen" autocomplete="off" spellcheck="false"></label><p id="keinFund" class="klein" role="status" hidden>Hier passt gerade nichts. Such nach einer anderen Zutat.</p>':''}
 ${wide&&value?actions:''}
 <div id="alternativen" class="${wide?'gruppenWahl':'kacheln'}">${rows||'<p class="leerText">Hier ist gerade keine passende Zutat übrig.</p>'}</div>
 ${wide?'':actions}
 ${ids.some(dislike)?'<p class="klein">Deine Auswahl gilt. <a href="#geschmack">Vorlieben ändern</a></p>':''}`,
 wide?'gross':'zutatenDialog',()=>$('#box [data-slot="'+i+'"]')||$('#weitereZutat'));
 boxSearch();
 const more=$('#mehrWahl'),remove=$('#entnehmen');
 if(more)more.onclick=()=>pick(i,true);
 if(remove)remove.onclick=()=>{applyChoice(i,null);closeModal()};
 all('[data-wahl]').forEach(btn=>btn.onclick=()=>{
  const id=btn.dataset.wahl;
  if(first&&!wide&&id!==value&&['wrap','hafer'].includes(id))setBase(id);
  else if(first&&!wide&&id!==value&&current!=='brot'){
   setBase('brot');
   const old=today().items.indexOf(id);
   if(old>0)today().items[old]=null;
   today().items[0]=id;highlight=id;renderBox();
  }else if(id!==value)applyChoice(i,id);
  closeModal();
  if(id!==value && matchMedia('(max-width:750px)').matches)showAnswer($('[data-slot="'+i+'"]'),$('.entdeckung'));
 });
}
$('.pause').addEventListener('click',e=>{
 const b=e.target.closest('[data-slot]');
 if(b)pick(b.dataset.slot==='drink'?'drink':Number(b.dataset.slot));
});
all('[data-start]').forEach(btn=>btn.onclick=()=>setBase(btn.dataset.start));
$('#weitereZutat').onclick=()=>{
 const items=today().items;
 const empty=items.indexOf(null);
 pick(empty>=0?empty:items.length,true);
};
$('#rueck').onclick=()=>{
 if(!undo)return;
 current=undo.current;boxes=undo.boxes;undo=null;
 highlight=null;notice='Letzte Änderung zurückgenommen.';renderBox();
 setback($('#andere'));
};
$('#leer').onclick=()=>restoreBox(makeBox([null,null,null,null],'frei',today().drink),'Fülle die Fächer nach Lust und Laune.');
$('#andere').onclick=()=>{
 const old=today();
 rememberChange();
 const used=[],m=current;
 const items=choicesFor(m).map((opts,i)=>{
  const choices=prefer(mix(opts)).filter(id=>!used.includes(id));
  const take=i===0&&['brot','wrap','hafer'].includes(m)&&old.items[i]?old.items[i]:choices.find(id=>id!==old.items[i])||choices[0]||null;
  used.push(take);return take;
 });
 if(!items.some(Boolean)){
  current='frei';
  items[0]=prefer(mix(ingredients))[0]||null;
 }
 if(items.every((id,i)=>id===old.items[i])&&old.items.length===4)notice='Mehr Auswahl findest du mit „Extra dazu“ oder einer anderen Box.';
 const next=startBox(makeBox(items,current,old.drink),old.checked);
 boxes[keyFor(current)]=next;
 renderBox();bounce($('.dose'),'auftakt');
};

$('#zeigeBoxen').onclick=()=>{
 const heading=$('#boxIdeenTitel');
 setback(heading);
 window.scrollTo(0,Math.max(0,window.scrollY+heading.getBoundingClientRect().top-topSpace-16));
};
function showBoxPlans(){
 const allPlans=boxPlans[current]||[],grid=$('#boxIdeen');
 $('.boxSammlung').hidden=!allPlans.length;
 const ranked=allPlans.map(([keys,title])=>({items:keys.split(' '),title}))
  .filter(p=>p.items.every(id=>!dislike(id)))
  .sort((a,b)=>b.items.filter(liked).length-a.items.filter(liked).length);
 const box=today();
 const title={brot:'Brote und Brötchen',wrap:'Wraps',hafer:'Müslis',salat:'Salate',dip:'Snacks zum Dippen',frei:'Bunt gemischt'}[current];
 const count=ranked.length+(ranked.length===1?' Idee':' Ideen');
 $('#zeigeBoxen').hidden=!ranked.length;
 $('#zeigeBoxen').textContent=count+' ↓';
 $('#boxIdeenTitel').textContent=title+' · '+count;
 $('.boxSammlung>p').hidden=!ranked.length;
 grid.innerHTML=ranked.map(({items,title},i)=>`<button class="speise" data-plan="${i}" aria-pressed="${items.join()===box.items.join()}">
  <span class="kleineBox">${items.map(id=>`<span>${picture(id)}</span>`).join('')}</span><b>${title}</b><span class="nurLesen">${items.map(keyName).join(', ')}</span></button>`).join('')
  ||'<p>Mit deiner Auswahl passt gerade keine fertige Box. Oben kannst du selbst mischen oder <a href="#geschmack">deine Vorlieben ändern</a>.</p>';
 all('[data-plan]').forEach((btn,i)=>btn.onclick=()=>{
  if(box.items.join()!==ranked[i].items.join())restoreBox(makeBox(ranked[i].items,current,box.drink),'Du kannst alle Fächer verändern.');
  setback($('.dose button'));bounce($('.dose'),'auftakt');
  window.scrollTo(0,Math.max(0,window.scrollY+$('.boxBogen').getBoundingClientRect().top-topSpace-8));
 });
 const packInfo=$('#boxKuehlen');
 packInfo.textContent=box.items.some(id=>['reis','nudel','couscous','kartoffel','brokkoli'].includes(id))?
  'Nur fertig gegarte Zutaten einpacken. Nach dem Kochen rasch abkühlen, sofort in den Kühlschrank stellen und mit Kühlakkus mitnehmen.':
  'Packe leicht verderbliche Zutaten und geschnittenes Obst oder Gemüse in eine Kühltasche mit Kühlakkus.';
}
