// Varianten rechnen mit der aktuellen, ungerundeten Portion. Erst die
// Bestätigung verändert die Zutaten. Eine Rücknahme gilt nur in diesem Tab.
// Beim Neuaufbau des Zeitplans verschiebt WebKit teils den Leseort.
// Den Abstand des geöffneten Abschnitts zum Fensterrand erhalten.
function stayAt(part){
 const panel=$(part),top=panel.getBoundingClientRect().top,visit=session;
 if(top>=innerHeight||panel.getBoundingClientRect().bottom<=0)return;
 requestAnimationFrame(()=>{
  if(session!==visit||sheet.open)return;
  const shift=panel.getBoundingClientRect().top-top;
  if(Math.abs(shift)>=1)window.scrollBy(0,shift);
 });
}
function keepPrevious(description,method=false,part='choices'){
 stayAt(part);
 session.previous={recipe,overrides,transfer:session.transfer,checked:new Map(session.checked),
  count:serves,step:chosenStep,description,method,part};
}
function drawPrevious(){
 const entry=session.previous;
 const row=$('undoRow');
 row.hidden=!entry;
 if(entry){
  const target=$(({basket:'ingredientMode',steps:'whenHint',goal:'try'})[entry.part]||'choices');
  if(target.nextElementSibling!==row)target.after(row);
 }
 $('lastChange').textContent=entry?entry.description:'';
}
$('undo').onclick=()=>{
 const saved=session.previous;
 if(!saved)return;
 const interrupt=saved.method&&session.since!=null;
 function undo(){
  stayAt(saved.part);
  recipe=saved.recipe;overrides=saved.overrides;session.transfer=saved.transfer;
  if(saved.count===serves)session.checked=saved.checked;
  if(interrupt)Object.assign(session,{done:[],timers:{},started:{},since:null});
  if(saved.method)chosenStep=saved.step;
  session.previous=null;
  requestAnimationFrame(()=>$(saved.part).focus({preventScroll:true}));
 }
 if(interrupt)openSheet('Letzten Wechsel rückgängig machen?','Kochmodus',
  '<p>Damit setzt du die laufenden Timer und erledigten Schritte zurück. Mit „Abbrechen“ kochst du unverändert weiter.</p>',
  'Rückgängig machen',undo);
 else{undo();draw()}
};
function comparisonTable(values,focus){
 const lines=values.map(([k,{before,after,change}])=>{
  const gaps=[...new Set([...before.gaps,...after.gaps])];
  const why=gaps.length&&k!==focus?'<small>Angaben fehlen für '+safe(gaps.join(', '))+'.</small>':'';
  return `<tr class="${k===focus?'chosen':''}"><th scope="row">${k==='sugar'?'Gesamtzucker':rules[k][0]}</th>${change==='Vergleich offen'?`<td colspan="2">Vergleich offen${why}</td>`:`<td>${safe(before.display)}</td><td>${safe(after.display)}</td>`}</tr>`;
 }).join('');
 return `<h3>Je Portion · ganzes Gericht</h3><table><thead><tr><th scope="col">Wert</th><th scope="col">Bisher</th><th scope="col">Neu</th></tr></thead><tbody>${lines}</tbody></table>
 <small>„Teil“ kennzeichnet eine unvollständige Summe. Nur bei gleichen fehlenden Zutaten in gleicher Menge lässt sich der Unterschied berechnen. * Näherung im Klimamodell.</small>`;
}
const comparisonValuesFor=option=>Object.keys(rules).map(k=>[k,compareChoice(option,k)]);
const allergyHint=()=>'<p class="hint">'+(dish.id==='sesam'?'Sesam bleibt enthalten. ':dish.id==='gurkenbrot'?'Hummus kann Sesam enthalten. ':'')+'Ein Tausch garantiert keine Allergenfreiheit. Prüfe bei Allergien Zutaten und Spurenhinweise auf jeder Packung.</p>';
function changeSummary(option,key,selected=compareChoice(option,key)){
 const {before,after,change}=selected;
 const gaps=[...new Set([...before.gaps,...after.gaps])];
 return `<div class="calculation"><p>${rules[key][0]} je Portion <b>${safe(change)}</b></p>
 ${!before.incomplete&&!after.incomplete?`<p>Ganzer Teller <b>${safe(before.display)} → ${safe(after.display)}</b></p>`:''}
 ${gaps.length?`<small>Angaben fehlen für ${safe(gaps.join(', '))}.${change==='Vergleich offen'?'':' Nur der Unterschied ist berechenbar. Die fehlenden Zutaten bleiben in gleicher Menge enthalten.'}</small>`:''}</div>`;
}
function kitchenTrials(){
 const trials=[];
 const sauce=recipe.flatMap(n=>n.add).find(x=>!x[4]&&x[3]&&['soy','light'].includes(x[0]));
 if(sauce){
  const next=sauce[0]==='soy'?'light':'soy',nodes=clone(recipe);
  const target=nodes.flatMap(n=>n.add).find(x=>!x[4]&&x[3]&&x[0]===sauce[0]);
  target[0]=next;
  const tip=dish.id==='sesam'?'Reibe den Ingwer fein und rühre ihn in die Sauce.':'Schmecke vor dem Nachwürzen ab.';
  trials.push({id:'sauce',button:names[next],title:'Würze wechseln',key:'salt',nodes,prices:overrides,
   description:names[next]+' · '+fmt(sauce[1],3)+' ml je Portion',
   words:`Nimm für ${portions()} statt ${displayQty(sauce)} ${titleOf(sauce)} dieselbe Menge ${next==='light'?'salzreduzierte':'normale'} Sojasauce. Das sind ${fmt(sauce[1],3)} ml je Teller. Die übrigen Zutaten bleiben gleich.`,
   tip:`Die Sauce bleibt flüssig und würzig. ${tip} Die Salzwerte stammen von zwei Beispielprodukten. Prüfe deine Flasche pro 100 ml.`});
 }
 function half(id,name,rows,tip){
  if(!rows.length||rows.some(x=>x[1]*serves/2<.001)||rows.reduce((s,x)=>s+x[1],0)<10)return;
  const nodes=clone(recipe),before=rows.reduce((s,x)=>s+x[1],0);
  const all=recipe.flatMap(n=>n.add);
  nodes.flatMap(n=>n.add).forEach((x,i)=>{if(rows.includes(all[i]))x[1]/=2});
  const per=fmt(before,3)+' g → '+fmt(before/2,3)+' g';
  trials.push({id,button:name+' halbieren',title:name+' halbieren',key:id==='grain'?'carbs':'protein',nodes,prices:overrides,
   description:name+' · '+fmt(before/2,3)+' g trocken je Portion',
   words:`${name}, trocken gewogen · je Teller <b>${per}</b>. Für ${portions()} zusammen <b>${fmt(before*serves,3)} g → ${fmt(before*serves/2,3)} g</b>. Die übrigen Zutaten bleiben gleich.`,
   tip});
 }
 if(groupsFor(dish).includes(grain)){
  const name=pick(recipe,grain)==='mix'?'Reis und Quinoa':pick(recipe,grain)==='brownrice'?'Vollkornreis':'Reis';
  half('grain',name,variantRows(recipe,grain),'Passe die Wassermenge an die Packungsangabe an. Die Garzeit halbiert sich dabei nicht.'+(dish.id==='sesam'?' Dämpfe den Brokkoli bei Bedarf separat.':''));
 }
 if(dish.id==='linsenreis')half('lentils','Linsen',recipe.flatMap(n=>n.add).filter(x=>x[0]==='38575'&&!x[4]),
  'Spüle die Linsen ab und koche sie separat nach Packungsangabe ganz weich. Wie gut du sie verträgst, ist individuell.');
 return trials;
}
function trialButtons(trials){
 return `<div class="kbTrials" role="group" aria-label="Küchenideen pro Portion">${trials.map(option=>{
  const {key}=option,{change}=compareChoice(option,key);
  return `<button type="button" aria-haspopup="dialog" data-trial="${option.id}"><span>${safe(option.button)}</span><small>${rules[key][0]} <span>${safe(change).replaceAll(' ','\u00a0')}</span></small></button>`;
 }).join('')}<button type="button" aria-haspopup="dialog" id="kb-split">Eine Portion aufteilen<small>2 × ½ Portion</small></button></div>`;
}
function previewTrial(option){
 const {id,key,nodes,description}=option;
 const values=comparisonValuesFor(option);
 openSheet(option.title,'Vorschau · '+portions(),`<p>${option.words}</p>
 ${changeSummary(option,key,values.find(([k])=>k===key)[1])}
 <p>${option.tip}</p>${id==='sauce'?allergyHint():''}
 ${comparisonTable(values,key)}`,'Variante übernehmen',()=>{
  keepPrevious(description);
  recipe=nodes;session.transfer='';
  requestAnimationFrame(()=>{
   const trigger=$('choices').querySelector('[data-trial="'+id+'"]')||$('undo');
   trigger.focus({preventScroll:true});
  });
 });
}
// Eine Portion teilen ändert den Einkauf und die Zahl der gekochten Portionen nicht.
function splitPlate(){
 const rows=recipe.flatMap(n=>n.add),byId=new Map();
 for(const row of rows){
  const [id,q]=row,part=byId.get(id);
  if(part)part.amount+=q;else byId.set(id,{name:titleOf(row),amount:q,unit:foods[id].unit});
 }
 const line=(name,half,whole)=>`<tr><th scope="row">${safe(name)}</th><td>${safe(half)}</td><td>${safe(whole)}</td></tr>`;
 const headers='<th scope="col">Je Hälfte</th><th scope="col">Zusammen</th>';
 const values=Object.keys(rules).filter(k=>k!=='co2').map(k=>{
  const half=summarize(rows.map(([id,m,...rest])=>[id,m/2,...rest]),k),whole=current(k);
  return line(k==='sugar'?'Gesamtzucker':rules[k][0],half.display,whole.display);
 }).join('');
 const ingredients=[...byId.values()].map(({name,amount,unit})=>line(name,fmt(amount/2,4)+' '+unit,fmt(amount,4)+' '+unit)).join('');
 openSheet('Eine Portion, zwei Mahlzeiten','Aufteilen · '+portions()+' gekocht',`<p>Teile von <b>einem Teller</b> jeden Bestandteil samt Sauce gleich auf. Beide Hälften ergeben zusammen eine Portion. Der Einkauf bleibt für ${portions()}.</p>
 <table><thead><tr><th scope="col">Wert</th>${headers}</tr></thead><tbody>${values}</tbody></table>
 <small>Gerundet nach dem Teilen. „Teil“ heißt, dass Angaben fehlen. Die Kosten gelten für die verwendeten Zutaten.</small>
 <h3>Zutaten für einen Teller</h3><p class="hint">Mengen wie im Rezept, etwa vor dem Garen. Nach dem Kochen gleichmäßig auf beide Mahlzeiten verteilen.</p>
 <table><thead><tr><th scope="col">Zutat</th>${headers}</tr></thead><tbody>${ingredients}</tbody></table>
 <p>Der Tagesplan zählt zunächst eine Hälfte. Mit „+ ½“ rechnest du die zweite dazu.</p>`,'½ Portion zum Tagesplan',()=>{
  if(window.addPlanRecipe(dish.id,recentRecipe,.5)){sheet.close();window.openDayPlan()}
  return false;
 });
}
