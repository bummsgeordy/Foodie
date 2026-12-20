// Eine Datenquelle für Verzeichnis, Diagramm, Kochmodus und Berechnung.
((catalog)=>{
const {recipes,more}=/*DATEN*/;
const $=id=>document.getElementById('kb-'+id);
const clone=o=>JSON.parse(JSON.stringify(o));
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const foods={...Object.fromEntries(catalog.map(f=>[String(f.id),{name:f.n,unit:f.unit,protein:f.p,kcal:f.e,salt:f.s,fat:f.fat,carbs:f.kh,fiber:f.b,sat:f.f,sugar:f.sugar,co2:f.c,proxy:f.proxy,base:f.id}])),...more};
for(const food of Object.values(foods))if(food.base)food.co2=find(food.base).c;
const rules={
 kcal:['Energie','kcal',550,'max'],protein:['Eiweiß','g',35,'min'],carbs:['Kohlenhydrate','g',55,'max'],fat:['Fett','g',20,'max'],
 sat:['Gesättigte Fette','g',6,'max'],salt:['Salz','g',1.5,'max'],sugar:['Zucker','g',15,'max'],fiber:['Ballaststoffe','g',10,'min'],price:['Kosten','€',3,'max'],co2:['Klima','g CO₂e',600,'max']
};
const fmt=(x,d=1)=>Number(x.toFixed(7)).toLocaleString('de-DE',{maximumFractionDigits:d});
const label=(v,k=metric)=>{
 if(!Number.isFinite(v))return 'offen';
 const places=['kcal','co2'].includes(k)?0:['price','salt'].includes(k)?2:1,step=10**(-places);
 return (v>0&&v<step?'< '+fmt(step,places):k==='price'?v.toFixed(2).replace('.',','):fmt(v,places))+' '+rules[k][1];
};
const art=key=>`<svg class="art" viewBox="0 0 120 100" aria-hidden="true"><use href="#m-${key}"/></svg>`;
const preset=()=>Object.fromEntries(Object.entries(rules).map(([k,[,,limit,kind]])=>[k,{limit,kind,day:false,other:0,example:true}]));
let metric='kcal',serves=2,recipe=[],dish,goals=preset(),overrides={},session,chosenStep=0;
const sessions=new Map();
const portions=()=>serves===1?'1 Portion':serves+' Portionen';
const displayQty=([id,q])=>fmt(q*serves,3)+'\u00a0'+foods[id].unit;
const names={soy:'Sojasauce',light:'Salzreduzierte Sojasauce',plain:'Sojadrink ohne Zucker',sweet:'Sojadrink Original',skyr:'Skyr Natur Cremig',cream:'Skyr Extra Cremig'};
const titleOf=([id,,name])=>names[id]||name;
const dishKey=(rec,key)=>rec.find(n=>n.key===key);
const defaultPrice=id=>foods[id].base?rateOf(foods[id].base):foods[id].price;
const price=id=>overrides[id]??defaultPrice(id);
const contribution=([id,m],k)=>{
 const value=k==='price'?price(id):foods[id][k];
 if(!Number.isFinite(value))return null;
 return value*m/(k==='price'?1000:k==='co2'?1:100);
};
function summarize(rows,k){
 let v=0,known=0,proxy=false;
 const gaps=new Set();
 for(const row of rows){
  const n=contribution(row,k);
  if(n==null){gaps.add(titleOf(row));continue}
  v+=n;known++;
  if(k==='co2'&&foods[row[0]].proxy)proxy=true;
 }
 const incomplete=gaps.size>0;
 const value=known?v:null;
 const display=(incomplete&&known?'Teil · ':'')+label(value,k)+(proxy?'*':'');
 return {value,display,incomplete,gaps:[...gaps],proxy};
}
function totals(rec,k){
 const rows={},results={};
 for(const n of rec){
  rows[n.key]=[...n.in.flatMap(i=>rows[i]),...n.add];
  results[n.key]=summarize(rows[n.key],k);
 }
 return results;
}
const current=k=>totals(recipe,k).bowl;
// Grundrezepte und geänderte Varianten immer pro Person rechnen. Lücken sind keine Nullwerte.
function balancePortion(r){
 const portion={id:r.id,title:r.name,type:r.type,time:r.time};
 for(const k of ['protein','kcal','salt']){
  const sum=totals(r.nodes,k).bowl;
  portion[k]=sum.incomplete?null:sum.value;
 }
 return portion;
}
window.cookBalance=()=>recipes.map(balancePortion);
$('addDay').onclick=()=>{
 const changed=JSON.stringify(recipe)!==JSON.stringify(dish.nodes);
 const copy=changed?{...balancePortion({...dish,nodes:recipe,name:window.cookTitle}),href:urlOf(foodLocation.hash).href}:null;
 if(window.addPlanRecipe(dish.id,copy))visit('#einstieg/kapitel/alltag/rezeptbilanz');
};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ß','ss');
const ingredients=r=>r.nodes.flatMap(n=>n.add.map(titleOf)).join(' ');
const devicePaths={
 Airfryer:'M4 10V8a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2l-1 9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 10h16M10 6h4m-3 7h2v5h-2z',
 Backofen:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm-2 6h18M7 6h.5m4 0h1m4 0h.5M7 12h10v6H7z',
 Mikrowelle:'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm12 0v14m3-10h.2M19 12h.2M5 11q2-2 4 0t4 0m-8 3q2-2 4 0t4 0',
 Topf:'M4 9h16v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V9Zm-2 3h2m16 0h2M4 9q8-7 16 0M10 3h4m-2 0v2',
 Pfanne:'M2 12h14l-2 5a2 2 0 0 1-2 1H6a2 2 0 0 1-2-1l-2-5Zm14 0 6-4M7 9c2-2-2-3 0-5m4 5c2-2-2-3 0-5',
 Grillpfanne:'M4 7h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm11 1 6-6M5 10v7m3.5-7v7m3.5-7v7',
 Messer:'M3 21C4 15 7 11 13 6l4 4L6 21H3ZM14 7l5-5 3 3-5 5'
};
const deviceIcon=name=>devicePaths[name]?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${devicePaths[name]}"/></svg>`:'';
const deviceTags=r=>`<span class="kbDevices">${r.devices.map(name=>`<span class="kbDevice">${deviceIcon(name)}${safe(name)}</span>`).join(' ')}</span>`;
const lookup=recipes.map(r=>norm([r.name,r.type.join(' '),r.focus,r.devices.join(' '),r.devices.includes('Airfryer')?'Heißluftfritteuse Air Fryer':'',ingredients(r)].join(' ')));
window.cookDirectory=recipes.map(({id,name})=>({id,title:name}));
window.cookTerms=recipes.map(r=>r.name).join(' ');
for(const [id,heading,key] of [['type','Alle Mahlzeiten','type'],['focus','Alle Werte','focus']]){
 const choices=[...new Set(recipes.flatMap(r=>r[key]))].sort((a,b)=>a.localeCompare(b,'de'));
 $(id).innerHTML=`<option value="">${heading}</option>`+choices.map(c=>`<option>${c}</option>`).join('');
}
let device='';
const devices=[...new Set(recipes.flatMap(r=>r.devices))].sort((a,b)=>a.localeCompare(b,'de'));
$('device').innerHTML=devices.map(name=>`<button type="button" data-device="${safe(name)}">${deviceIcon(name)}${name==='Airfryer'?'Airfryer (Heißluftfritteuse)':safe(name)}</button>`).join(' ');
$('device').onclick=e=>{
 const b=e.target.closest('button');
 if(!b)return;
 device=b.dataset.device===device?'':b.dataset.device;
 list();
};
const filterToggle=$('filterToggle');
filterToggle.onclick=()=>{
 const open=filterToggle.getAttribute('aria-expanded')!=='true';
 filterToggle.setAttribute('aria-expanded',String(open));$('filters').classList.toggle('expanded',open);
};
// Suchbegriffe, Schnellfilter und die vollständige Auswahl verwenden denselben Zustand.
const filters=['query','type','focus','time'];
function filter(key,value){
 if(key==='device')device=value;
 else $(key).value=value;
 list();
}
$('quick').onclick=e=>{
 const b=e.target.closest('button');
 if(b)filter(b.dataset.choiceFilter,b.getAttribute('aria-pressed')==='true'?'':b.value);
};
$('active').onclick=e=>{
 const b=e.target.closest('button');
 if(!b)return;
 const i=[...$('active').children].indexOf(b);
 filter(b.dataset.removeFilter,'');
 const visible=[...$('active').children].filter(item=>item.offsetWidth);
 (visible[i]||visible.at(-1)||(filterToggle.offsetWidth?filterToggle:$('query'))).focus({preventScroll:true});
};
function list(){
 const q=norm($('query').value.trim()),type=$('type').value,focus=$('focus').value,max=+$('time').value;
 const selections={time:$('time').value,type,device,focus};
 for(const b of $('device').children)b.setAttribute('aria-pressed',String(b.dataset.device===device));
 const quick=new Set();
 for(const b of $('quick').children){
  const on=selections[b.dataset.choiceFilter]===b.value;
  b.setAttribute('aria-pressed',String(on));
  if(on)quick.add(b.dataset.choiceFilter);
 }
 const selected=Object.entries(selections).filter(([,val])=>val);
 filterToggle.querySelector('span').textContent=selected.length?'Filter ('+selected.length+')':'Filter';
 const found=recipes.filter((r,i)=>(!max||r.time<=max)&&(!type||r.type.includes(type))&&(!device||r.devices.includes(device))&&(!focus||r.focus===focus)&&q.split(/\s+/).every(w=>lookup[i].includes(w)));
 $('match').hidden=!q&&!selected.length;
 $('match').classList.toggle('onlyQuick',!q&&selected.length===quick.size);
 $('active').innerHTML=selected.map(([key,val])=>{
  const label=key==='time'?'Bis '+val+' Min.':val;
  return `<button type="button" data-remove-filter="${key}" data-quick="${quick.has(key)}" aria-label="Filter entfernen · ${safe(label)}">${safe(label)} <span aria-hidden="true">×</span></button>`;
 }).join('');
 $('listHeading').textContent=$('match').hidden?'Alle '+recipes.length+' Rezepte':found.length===1?'1 Rezept':found.length+' Rezepte';
 const sort=$('sort').value;
 // Vergleichbare Grundrezepte. Preisänderungen in einem Einzelrezept bleiben dort.
 const rows=found.map(r=>{
  const k=['protein','salt'].includes(sort)?sort:'kcal';
  const items=r.nodes.flatMap(n=>n.add);
  const sum=summarize(items,k),amounts=items.map(([id,m])=>{
   const rate=defaultPrice(id);
   return Number.isFinite(rate)?rate*m/1000:null;
  });
  const price=amounts.includes(null)?null:amounts.reduce((a,b)=>a+b,0);
  const value=sort==='price'?price:sort==='time'?r.time:sum.incomplete?null:sum.value;
  return {r,price,sum,k,value,items};
 });
 if(sort==='name')rows.sort((a,b)=>a.r.name.localeCompare(b.r.name,'de'));
 else if(sort)rows.sort((a,b)=>{
  if(a.value==null||b.value==null)return Number(a.value==null)-Number(b.value==null);
  return (a.value-b.value)*(sort==='protein'?-1:1);
 });
 $('list').innerHTML=rows.map(({r,sum,k,price,items})=>{
  const energy=k==='kcal'?sum.display:summarize(items,'kcal').display;
  const nutrient=k==='salt'?sum.display+' Salz':(k==='protein'?sum:summarize(items,'protein')).display+' Eiweiß';
  const cost=label(price,'price');
  const stats=sort==='price'?[cost,energy,nutrient]:k==='kcal'?[energy,nutrient,cost]:[nutrient,energy,cost];
  return `<a class="kbCard" data-recipe="${r.id}" href="#kochbuch/${r.id}"><span>${art(r.nodes[5].icon)}</span><span><small>${r.time} Min. · ${r.type[0]}</small><strong>${r.name}</strong>${deviceTags(r)}
  <small>${stats.join(' · ')} je Portion</small></span><i aria-hidden="true">›</i></a>`;
 }).join('')||'<p>Für diese Kombination gibt es noch kein Rezept. Entferne einen Filter oder ändere deinen Suchbegriff.</p>';
}
for(const id of [...filters,'sort'])$(id).oninput=list;
$('clear').onclick=()=>{device='';for(const id of filters)$(id).value='';list();$('query').focus({preventScroll:true})};
function showCooking(){
 const open=[...sessions].filter(([,s])=>s.since!==null&&s.done.length<s.recipe.length);
 $('resume').hidden=!open.length;
 $('resume').innerHTML=open.map(([url,s])=>`<a href="${safe(url)}"><strong>Weiterkochen · ${safe(s.heading)}</strong><small>${s.serves} ${s.serves===1?'Portion':'Portionen'} · ${s.done.length} von ${s.recipe.length} Schritten erledigt →</small><small data-timer-state="${safe(url)}"></small></a>`).join('');
 trackTimers();
}
const sheet=$('sheet'),stove=$('stove');
const initial=r=>({recipe:clone(r.nodes),serves:2,overrides:{},onlyOpen:false,checked:new Map(),done:[],timers:{},started:{},since:null,transfer:'',step:0});
function save(){
 if(session)Object.assign(session,{recipe,serves,overrides,step:chosenStep});
}
window.cookLinks=(family,variant,count,scaled)=>{
 const r=recipes.find(r=>r.family===family&&r.variant===variant);
 const link=r&&!scaled?`<a href="#kochbuch/${r.id}/portionen/${count}">Zum Ablauf dieser Variante →</a> · `:'';
 document.getElementById('dishFlow').innerHTML=link+'<a href="#kochbuch">Alle Rezepte</a>';
};
function showOrigin(){
 const template=dish.source?`<a href="${safe(dish.source)}">RecipeTables ↗</a>`:'';
 let text='Allgemeines Rezept von Foodie nach gängigen Varianten. Eine einzelne Originalquelle ist nicht bekannt.';
 if(dish.original){
  text=`Foodie-Variante nach dem Originalrezept <a href="${safe(dish.original)}" lang="en">${safe(dish.originalTitle)} ↗</a> von ${safe(dish.originalCredit)}.`;
 }else if(template){
  text=`Foodie-Variante nach der Vorlage auf ${template}. Die Vorlage nennt keine Originalquelle.`;
  if(dish.sameTitle)text+=` Ein Rezept mit demselben Titel steht in <a href="${safe(dish.sameTitle)}">${safe(dish.issue)} ↗</a>.`;
 }
 const credit=dish.original?`nach <a href="${safe(dish.original)}" lang="en" aria-label="${safe(dish.originalTitle)} · ${safe(dish.originalCredit)}">${safe(dish.originalCredit)} ↗</a>`:template?'nach '+template:'Foodie · allgemeines Rezept';
 $('origin').innerHTML='<strong>Rezeptquelle</strong> · '+credit;
 $('template').innerHTML=text+(template&&dish.original?` Die Vorlage auf ${template} verweist auf das Originalrezept. Foodie hat Mengen und Zubereitung angepasst.`:'');
}
// Die Listenposition wird relativ zur ersten sichtbaren Karte gespeichert.
// So verschiebt eine neue „Weiterkochen“-Zeile die Auswahl nicht.
window.cookReading=()=>{
 if(session)return {metric,lastMetric,flowView};
 const card=[...$('list').querySelectorAll('[data-recipe]')].find(a=>a.getBoundingClientRect().bottom>48);
 return {
  fields:Object.fromEntries([...filters,'sort'].map(id=>[id,$(id).value])),
  device,expanded:filterToggle.getAttribute('aria-expanded')==='true',
  focus:document.activeElement?.dataset?.recipe,
  anchor:card?.dataset.recipe,top:card?.getBoundingClientRect().top
 };
};
window.cookListOffset=state=>{
 const cards=[...$('list').querySelectorAll('[data-recipe]')];
 if(state.focus)cards.find(a=>a.dataset.recipe===state.focus)?.focus({preventScroll:true});
 const card=state.anchor&&cards.find(a=>a.dataset.recipe===state.anchor);
 return card?scrollY+card.getBoundingClientRect().top-state.top:null;
};
window.cookVisit=(id,part)=>{
 save();
 if($('picker').open)$('picker').close();
 if(sheet.open)sheet.close();
 if(stove.open)stove.close();
 session=null;window.cookTitle='';
 if(id!=='kochbuch')return;
 dish=recipes.find(r=>r.id===part);
 $('index').hidden=!!dish;$('page').hidden=!dish;
 const saved=window.foodReturn?.book;
 if(!dish){
  if(saved?.fields){
   device=saved.device;
   for(const [key,value] of Object.entries(saved.fields))$(key).value=value;
   filterToggle.setAttribute('aria-expanded',String(saved.expanded));
   $('filters').classList.toggle('expanded',saved.expanded);
  }
  showCooking();list();return;
 }
 window.cookTitle=dish.name;
 const [,,prod,quantity]=foodLocation.hash.slice(1).split('/');
 const addr=foodLocation.hash;
 if(!sessions.has(addr)){
  const s=initial(dish);
  if(prod==='portionen'&&/^[1-6]$/.test(quantity))s.serves=+quantity;
  if(Object.hasOwn(names,prod)&&Number.isFinite(+quantity)&&+quantity>=.1&&+quantity<=1000){
   const row=s.recipe.flatMap(n=>n.add).find(x=>[x[0],...(x[3]||[])].includes(prod));
   if(row){
    row[0]=prod;row[1]=+quantity;
    s.transfer=`Vom Etikett übernommen · ${fmt(+quantity,3)} ${foods[prod].unit} ${names[prod]} je Portion`;
   }
  }
  sessions.set(addr,s);
 }
 session=sessions.get(addr);
 // Nur beim Vor- oder Zurückblättern die Ansicht der Lesestelle übernehmen.
 flowView=saved?.flowView??true;
 ({recipe,serves,overrides,step:chosenStep}=session);
 metric=saved?.metric??'kcal';
 lastMetric=saved?.lastMetric??'kcal';
 $('links').innerHTML='<a href="#etikett">Etiketten vergleichen</a> <a href="#einstieg/kapitel/ernaehrung/makro">Nährwerte verstehen</a> '+
 (dish.family?`<a id="kb-shop">Einkaufsliste für das Grundrezept</a>`:'<a href="#teller">Eigene Mahlzeit berechnen</a>');
 showOrigin();
 $('parts').open=false;$('proof').open=false;
 draw();
};

const goalStatus=(v,k)=>{
 const g=goals[k],base=g.day?g.other:0,total=base+v;
 const diff=Number((total-g.limit).toFixed(8));
 const met=g.kind==='min'?diff>=0:diff<=0;
 const message=diff===0?'Ziel genau erreicht':diff>0?(g.kind==='min'?label(diff,k)+' über dem Mindestziel':label(diff,k)+' über dem Ziel'):(g.kind==='min'?label(-diff,k)+' bis zum Ziel':label(-diff,k)+' Spielraum');
 return {total,base,met,message};
};
const goalText=k=>{
 const g=goals[k];
 return (g.example?'Beispiel':'Dein Ziel')+' · '+(g.kind==='max'?'max. ':'mind. ')+label(g.limit,k)+(g.day?' am Tag':' je Portion');
};
const bar=(v,k)=>{
 const {total,base,met}=goalStatus(v,k);
 const denominator=Math.max(total,goals[k].limit);
 return `<span class="meter ${met?'':'outside'}" aria-hidden="true"><i style="width:${base/denominator*100}%"></i><b style="width:${v/denominator*100}%"></b><em style="left:calc(${goals[k].limit/denominator*100}% - 2px)"></em></span>`;
};

let swapPlan,lastMetric='kcal';
$('modes').onclick=e=>{
 const mode=e.target.dataset.mode;
 if(!mode)return;
 metric=mode==='nutrition'?lastMetric:mode;
 draw();
};
function plan(){
 const candidate=clone(recipe),goal=goals[metric];
 const rows=candidate.flatMap(n=>n.add);
 let row=rows.find(([id,,,,added])=>!added&&({salt:['soy','light'],sugar:['sweet','plain'],fat:['skyr','cream']})[metric]?.includes(id));
 if(row){
  const before=displayQty(row)+' '+titleOf(row);
  row[0]=({soy:'light',light:'soy',sweet:'plain',plain:'sweet',skyr:'cream',cream:'skyr'})[row[0]];
  return {candidate,title:'Produkt wechseln',old:before,what:displayQty(row)+' '+titleOf(row)};
 }
 const main=rows.filter(r=>!r[4]&&contribution(r,metric)>0).sort((a,b)=>contribution(b,metric)-contribution(a,metric))[0];
 if(!main||main[1]<.5||main[1]>4000)return null;
 const old=displayQty(main)+' '+titleOf(main);
 main[1]=Math.round(main[1]*(goal.kind==='min'?1.25:.75)*10)/10;
 return {candidate,title:'Menge vergleichen',old,what:displayQty(main)+' '+titleOf(main)};
}
function sameGaps(a,b,k){
 const missing=rec=>rec.flatMap(n=>n.add).filter(r=>contribution(r,k)==null).map(r=>[r[0],r[1]]);
 return JSON.stringify(missing(a))===JSON.stringify(missing(b));
}
/*Klima*/
function drawGoal(){
 const sum=current(metric),g=goals[metric],v=sum.value;
 const nutrition=!['price','co2'].includes(metric);
 if(nutrition)lastMetric=metric;
 $('readout').setAttribute('aria-pressed',String(nutrition));
 $('readout').setAttribute('aria-label','Nährwert ändern'+(nutrition?' · '+rules[metric][0]:''));
 for(const b of $('direct').querySelectorAll('[data-direct]'))b.setAttribute('aria-pressed',String(b.dataset.direct===metric));
 for(const b of $('modes').children)b.setAttribute('aria-pressed',String(b.dataset.mode===(nutrition?'nutrition':metric)));
 $('metric').hidden=!nutrition;
 for(const b of $('metric').children)b.setAttribute('aria-pressed',String(b.dataset.metric===metric));
 $('reason').hidden=nutrition&&metric!=='sugar';
 $('reason').textContent=metric==='sugar'?'Hier zählt der gesamte Zucker, auch der aus Obst und Milch. Das Beispielziel ist frei gewählt. Die WHO-Empfehlung bezieht sich nur auf freie Zucker.':metric==='price'?'Die Kosten zeigen, was du verbrauchst. Im Vorrat kann schon ein Teil davon liegen. Eigene Preise trägst du unter „Zutaten anpassen“ ein.':'CO₂e fasst die Klimawirkung verschiedener Treibhausgase zusammen.';
 $('edit').hidden=sum.incomplete;
 if(sum.incomplete){
  $('result').innerHTML=`<div class="big"><strong>${sum.display}</strong></div><div class="ref">Je Portion · Es fehlen Werte für ${safe(sum.gaps.join(', '))}. Kein Zielvergleich möglich.</div>`;
 }else{
 const stat=goalStatus(v,metric);
 $('result').innerHTML=`<div class="big"><strong>${sum.display}</strong> je Portion</div>
 <div class="ref">${goalText(metric)}</div>
 ${bar(v,metric)}
 <div class="status ${stat.met?'':'over'}">${stat.message}</div>
 ${g.day?`<p class="daily">Heute eingeplant · ${label(stat.base)} + ${label(v)} = <b>${label(stat.total)}</b></p>`:''}`;
 }
 drawClimateContext();
 swapPlan=plan();
 $('try').hidden=!swapPlan;
 if(!swapPlan)return;
 const next=totals(swapPlan.candidate,metric).bowl;
 if(!sameGaps(recipe,swapPlan.candidate,metric)||v==null||next.value==null||next.value===v){$('try').hidden=true;return}
 swapPlan.change=label(Math.abs(next.value-v))+' '+(next.value>v?'mehr':'weniger');
 $('try').innerHTML=`<span>${safe(swapPlan.what)}</span><b>${swapPlan.change} →</b>`;
 $('try').setAttribute('aria-label',swapPlan.title+' · '+swapPlan.what+' · '+swapPlan.change+' je Portion. Vorschau öffnen.');
}
/*Varianten*/
const ingredientsText=n=>n.add.map(row=>displayQty(row)+' '+titleOf(row)).join(' · ');
/*Zeitplan*/
function renderFlow(){
 workflow=cookPlan();
 windows=recipeWindows(dish,recipe,workflow);
 const values=totals(recipe,metric),g=goals[metric];
 for(const n of recipe){
  const button=$('node-'+n.key),sum=values[n.key],period=windows[recipe.indexOf(n)];
  const pct=100*sum.value/g.limit;
  const share=(pct>0&&pct<1?'< 1':pct>999?'> 999':pct>100&&pct<100.5?'> 100':pct<100&&pct>=99.5?'< 100':fmt(pct,0))+' %';
  const text=ingredientsText(n)||n.short;
  const short=n.add.length>3?[displayQty(n.add[0])+' '+titleOf(n.add[0]),...n.add.slice(1).map(row=>(row[0]==='starch'?displayQty(row)+' ':'')+titleOf(row))].join(', '):text;
  button.innerHTML=`<span class="nodeArt">${art(n.icon)}</span>
  <span class="nodeMain"><span class="when">${timeSlot(period)}<span class="kbStart">${startLabel(period)}</span> <b class="kbDuration">${durationLabel(period)}</b></span><strong>${n.title}</strong></span>
  <span class="nodeText"><span class="long">${safe(text)}</span><span class="short">${safe(short)}</span></span>
  <span class="nodeFoot"><b>${n.in.length?'Σ ':''}${sum.display}</b>${sum.incomplete||values.bowl.incomplete?'':`<span class="share${g.kind==='max'&&pct>100?' excess':''}">${share}</span>`}<span class="chev" aria-hidden="true">›</span></span>`;
  button.setAttribute('aria-label',`${timeRange(period)} · ${n.title}. ${n.in.length?'Mit '+n.in.map(i=>dishKey(recipe,i).title).join(' und ')+'. ':''}${text}. ${rules[metric][0]} je Portion bis hierhin ${sum.display}. Schritt öffnen`);
 }
 drawClock(values);
}
function drawEdges(){
 const graph=$('graph');if(!graph?.offsetWidth||!recipe.length)return;const rect=graph.getBoundingClientRect();
 const box=id=>{
  const r=$('node-'+id).getBoundingClientRect();
  return {x:r.x-rect.x+r.width/2,y:r.y-rect.y,b:r.bottom-rect.y,l:r.left-rect.x,w:r.width};
 };
 const paths=[],markers=[];
 const arrow=(x,y)=>markers.push(`<path d="M${x-4.5} ${y-6} l4.5 5 4.5 -5" />`);
 const path=d=>paths.push(`<path d="${d}"/>`);
 const join=(x,y,end,mid)=>{
  const s=Math.sign(end-x),r=Math.min(10,Math.abs(end-x),(mid-y)*.85);
  path(`M${x} ${y} V${mid-r} Q${x} ${mid} ${x+s*r} ${mid} H${end}`);
 };
 for(const n of recipe.filter(n=>n.in.length)){
  const end=box(n.key),src=n.in.map(box),y=end.y-4;
  if(src.length===1){
   const narrow=box('tofu').y>src[0].y+5,x=narrow?10:end.x;
   path(`M${x} ${src[0].b} V${y}`);arrow(x,y);
  }else{
   const first=src[0],last=src[1],cy=(Math.max(first.b,last.b)+end.y)/2-2;
   const x=Math.min(last.x-18,Math.max(first.x+18,end.x));
   for(const a of src)join(a.x,a.b,x,cy);
   path(`M${x} ${cy} V${y}`);arrow(x,y);
   markers.push(`<circle cx="${x}" cy="${cy}" r="3.1" fill="currentColor"/>`);
  }
 }
 $('edges').innerHTML=paths.join('')+markers.join('');
}

function drawIngredients(){
 // Eine Zeile pro Lebensmittel. Die Teilmengen erst nach dem Addieren runden.
 const groups=new Map();
 for(const row of recipe.flatMap(n=>n.add)){
  const [id]=row;
  if(!groups.has(id))groups.set(id,[]);
  groups.get(id).push(row);
 }
 $('ingredientsTitle').textContent='Zutaten für '+portions();
 for(const id of session.checked.keys())if(!groups.has(id))session.checked.delete(id);
 $('ingredients').innerHTML=[...groups].map(([id,rows])=>{
  const total=displayQty([id,rows.reduce((sum,row)=>sum+row[1],0)]);
  if(session.checked.get(id)!==total)session.checked.delete(id);
  const parts=rows.length>1?`<small>${rows.map(displayQty).join(' + ')}</small>`:'';
  return `<li><label><input type="checkbox" data-food="${id}" value="${total}" ${session.checked.has(id)?'checked':''}>
   <span>${safe(titleOf(rows[0]))}</span> <b>${total}</b>${parts}</label></li>`;
 }).join('');
 updateShopping();
}
function updateShopping(){
 const items=[...$('ingredients').children];
 const open=items.length-session.checked.size;
 $('openCount').textContent=open?open+' von '+items.length+' noch offen':'Alle Zutaten abgehakt';
 $('onlyOpen').setAttribute('aria-pressed',String(!!session.onlyOpen));
 for(const item of items)item.hidden=!!session.onlyOpen&&item.querySelector('input').checked;
}
$('onlyOpen').onclick=()=>{
 session.onlyOpen=!session.onlyOpen;
 updateShopping();
};
$('ingredients').onchange=({target:box})=>{
 const id=box.dataset.food;
 const refocus=session.onlyOpen&&document.activeElement===box;
 const index=refocus?[...$('ingredients').querySelectorAll('li:not([hidden]) input')].indexOf(box):0;
 if(box.checked)session.checked.set(id,box.value);else session.checked.delete(id);
 updateShopping();
 if(refocus){
  const remaining=$('ingredients').querySelectorAll('li:not([hidden]) input');
  (remaining[index]||remaining[index-1]||$('onlyOpen')).focus({preventScroll:true});
 }
};

// Die kompakte Sprungzeile bezieht sich nur auf dieses Rezept und ergänzt den Seitenkopf.
const sections=[...$('jump').children];
function markSection(){
 if(!session||!$('jump').offsetHeight)return;
 const line=$('jump').getBoundingClientRect().bottom+24;
 const active=sections.filter(b=>$(b.dataset.section).getBoundingClientRect().top<=line).at(-1)||sections[0];
 for(const b of sections){
  if((b===active)!==b.hasAttribute('aria-current')){
   if(b===active)b.setAttribute('aria-current','location');
   else b.removeAttribute('aria-current');
  }
 }
}
function jumpTo(part){
 window.foodReveal($(part),$('jump').offsetHeight);
 markSection();
}
for(const button of sections)button.onclick=()=>jumpTo(button.dataset.section);
// Der Wert wechselt direkt im Ablauf. Die Karte unter der festen Leiste bleibt im Blick,
 // auch wenn Beträge, Einheiten oder Teilsummen die Zeilenhöhe verändern.
const picker=$('picker');
function chooseValue(key){
 const edge=$('valueBar').getBoundingClientRect().bottom;
 const cards=()=>[...$(flowView?'graph':'work').querySelectorAll(flowView?'.node':'[data-task]')];
 const anchor=cards().findIndex(el=>el.getBoundingClientRect().bottom>edge+8);
 const top=()=>cards()[anchor]?.getBoundingClientRect().top;
 const before=top();
 if(picker.open)picker.close();
 metric=key;
 draw();
 if(before!=null&&before<innerHeight){
  const shift=top()-before;
  if(Math.abs(shift)>1)window.scrollBy(0,shift);
 }
}
$('readout').onclick=()=>{
 $('pickValues').innerHTML=Object.entries(rules).map(([key,[name]])=>
  `<button type="button" data-pick="${key}" aria-pressed="${metric===key}"><span>${name}</span><b>${current(key).display}</b></button>`).join('');
 picker.showModal();
 picker.scrollTop=0;
 $('pickValues').querySelector('[aria-pressed=true]').focus({preventScroll:true});
};
$('pickerClose').onclick=()=>picker.close();
picker.onclick=e=>{
 const b=e.target.closest('[data-pick]');
 if(b)chooseValue(b.dataset.pick);
 else if(e.target===picker){
  const r=picker.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)picker.close();
 }
};
$('direct').onclick=e=>{
 const key=e.target.closest('[data-direct]')?.dataset.direct;
 if(key)chooseValue(key);
};
$('showVariants').onclick=()=>jumpTo('choices');
$('showIngredients').onclick=()=>jumpTo('basket');
window.addEventListener('scroll',markSection,{passive:true});
window.addEventListener('resize',markSection);
function sources(){
 const ids=[...new Set(recipe.flatMap(n=>n.add.map(r=>r[0])))];
 $('sources').innerHTML=ids.map(id=>{
  const f=foods[id],p=f.base?originOf(f.base):null;
  const ref=f.url?`<a href="${f.url}">${safe(f.name)} ↗</a>`:f.base?`<button type="button" class="link" data-info="${f.base}" data-portion="${recipe.flatMap(n=>n.add).filter(r=>r[0]===id).reduce((sum,r)=>sum+r[1],0)}">${f.name} ↗</button>`:safe(f.name);
  const priceRef=f.priceUrl||p?.url;
  return `<p>${ref} · ${f.source||'Foodie-Datensatz'}<br>
   ${overrides[id]!=null||f.base&&personal(f.base)?'Eigener Preis':priceRef?`<a href="${priceRef}">Preisbeispiel ↗</a>`:'Preis'} · ${label(price(id),'price')} je ${f.unit==='ml'?'l':'kg'} · Klima ${f.co2!=null?fmt(f.co2,3)+' kg CO₂e je '+(f.unit==='ml'?'l':'kg'):'offen'}${f.proxy?' · Näherung '+safe(f.proxy):''}${f.priceNote?'<br>'+safe(f.priceNote):''}</p>`;
 }).join('');
}
function draw(){
 save();
 if($('shop')){
  const link=urlOf('#gerichte/'+dish.family);link.searchParams.set('variante',dish.variant);
  link.searchParams.set('portionen',serves);$('shop').href=link.href;
 }
 $('minus').disabled=serves<=1;$('plus').disabled=serves>=6;
 $('serves').innerHTML=serves+'<span class="people">'+(serves===1?' Portion':' Portionen')+'</span>';
 $('transfer').hidden=!session.transfer;$('transfer').textContent=session.transfer;
 drawGoal();drawChoices();renderFlow();drawIngredients();
 session.heading=window.cookTitle;
 $('idea').textContent=JSON.stringify(recipe)===JSON.stringify(dish.nodes)?dish.idea:'';
 $('idea').hidden=!$('idea').textContent;
 $('overview').textContent='Je Portion · '+current('kcal').display+' · '+current('protein').display+' Eiweiß · '+current('price').display;
 $('allFacts').innerHTML=Object.entries(rules).map(([k,[name]])=>`<button data-k="${k}" aria-pressed="${k===metric}"><span>${name}</span><b>${current(k).display}</b></button>`).join('');
 $('breakTitle').textContent=rules[metric][0]+' nach Zutat';
 const rows=recipe.flatMap(n=>n.add.map(row=>({name:titleOf(row),value:contribution(row,metric),step:n.title})));
 $('breakdown').innerHTML=rows.sort((a,b)=>(b.value??-1)-(a.value??-1))
 .map(n=>`<p><span>${safe(n.name)}<small>${n.step}</small></span><b>${label(n.value)}</b></p>`).join('')+
 '<small>Je Portion. Teil bedeutet, dass mindestens eine Angabe fehlt. * Näherung im Klimamodell.</small>';
 showCookStatus();
 sources();markSection();
}
let submit;
function openSheet(title,tag,content,button,action){
 $('label').textContent=tag;$('delta').hidden=true;$('delta').innerHTML='';
 $('contents').innerHTML=`<h2 id="kb-modalTitle">${title}</h2>`+content;
 $('save').textContent=button;$('cancel').hidden=!action;
 submit=action;sheet.showModal();sheet.scrollTop=0;sheet.focus({preventScroll:true});
}
$('close').onclick=$('cancel').onclick=()=>sheet.close();
sheet.onclick=e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)sheet.close()}};
$('form').onsubmit=e=>{
 e.preventDefault();
 if(submit&&submit()===false)return;
 sheet.close();
 draw();
};
function editGoal(){
 const g=goals[metric],u=rules[metric][1];
 openSheet('Mein Ziel für '+rules[metric][0],'Eigene Nährwertziele',`
 <p>Wähle einen Vergleichswert für alle Rezepte. Die Startwerte sind frei gewählte Beispiele. Deine Einstellungen bleiben bis zum Neuladen im Tab.</p>
 <label>Zeitraum<select id="kb-period"><option value="meal">Je Portion</option><option value="day" ${g.day?'selected':''}>Für den ganzen Tag</option></select></label>
 <div class="two"><label>Richtung<select id="kb-kind"><option value="max">Höchstens</option><option value="min" ${g.kind==='min'?'selected':''}>Mindestens</option></select></label>
 <label>Ziel in ${u}<input id="kb-limit" type="number" step="any" min="0.01" max="100000" required inputmode="decimal" value="${g.limit}"></label></div>
 <label id="kb-otherField" ${g.day?'':'hidden'}>Übrige Mahlzeiten heute in ${u}<input id="kb-other" type="number" step="any" min="0" max="100000" required inputmode="decimal" value="${g.other}" ${g.day?'':'disabled'}></label>
 <p class="hint">Eine Portion zählt einmal. Die Anzahl der gekochten Portionen verändert dein Ziel nicht.</p>`,'Ziel übernehmen',()=>{
 goals[metric]={day:$('period').value==='day',limit:+$('limit').value,other:+$('other').value,kind:$('kind').value,example:false};
 });
 const limits={[g.day?'day':'meal']:g.limit};
 $('period').onchange=()=>{
  const day=$('period').value==='day';
  limits[day?'meal':'day']=$('limit').value;
  $('limit').value=limits[$('period').value]??'';
  $('otherField').hidden=$('other').disabled=!day;
 };
}

function editAmounts(key){
 const item=key?dishKey(recipe,key):null,stage=item||dishKey(recipe,'bowl');
 const draft=clone(recipe),localPrices={...overrides};
 const list=item?[dishKey(draft,key)]:draft;
 const pop=item?`<div class="explain">${art(item.icon)}<p>${item.text}</p></div>`:'<p>Die Mengen gelten für alle Portionen zusammen. Eine Zutat kann in mehreren Schritten vorkommen.</p>';
 openSheet(item?.title||'Zutaten anpassen',(item?timeRange(windows[recipe.indexOf(item)])+' · ':'')+'Mengen für '+portions(),pop+`
 <div id="kb-quantities"></div><div id="kb-live" class="calculation"></div>
 <details id="kb-extra"><summary>Zutat hinzufügen</summary>
 <p class="hint">Nur die Rechnung ändert sich. Wähle eine passende Zutat und beachte ihre Zubereitung und mögliche Allergene.</p>
 <label>Im Schritt<select id="kb-where">${list.map(n=>`<option value="${n.key}" ${n.key===stage.key?'selected':''}>${n.title}</option>`).join('')}</select></label>
 <label>Zutat<select id="kb-food">${Object.keys(foods).sort((a,b)=>foods[a].name.localeCompare(foods[b].name,'de')).map(id=>`<option value="${id}">${safe(foods[id].name)} (${foods[id].unit})</option>`).join('')}</select></label>
 <button type="button" id="kb-add">Zur Zutatenliste hinzufügen</button></details>
 <details id="kb-pricesHost"><summary>Grundpreise im Rezept anpassen</summary><p class="hint">In Euro pro kg oder Liter. Das Feld leer lassen, um die Vorgabe zu verwenden.</p><div id="kb-prices"></div></details>
 <small>Veränderte Mengen können die Garzeit und die Konsistenz beeinflussen.</small>`,'Übernehmen',()=>{
  recipe=draft;overrides=localPrices;session.transfer='';return true;
 });
 function rows(){
  const root=$('quantities');
  root.innerHTML=list.map(n=>`${item?'':`<h3>${n.title}</h3>`}
   ${n.in.map(p=>`<div class="from"><span>${dishKey(draft,p).title} je Portion</span><b data-from="${p}"></b></div>`).join('')}
   ${n.add.map((row,j)=>{
    const [id,m,name,opts]=row,token=n.key+'-'+j,orig=dishKey(dish.nodes,n.key).add[j];
    const options=opts?.length?[orig[0],...opts]:[];
    const choice=options.length?`<select aria-label="Variante für ${safe(name)}" data-alt="${token}">${options.map(o=>`<option value="${o}" ${o===id?'selected':''}>${safe(names[o]||foods[o].name)}</option>`).join('')}</select>`:'';
    const remove=row[4]?`<button type="button" data-remove="${token}">Zutat entfernen</button>`:'';
    return `${choice}<label class="quantity"><span>${safe(titleOf(row))}<small data-portionvalue="${token}"></small></span><input data-q="${token}" type="number" step="any" inputmode="decimal" min="0.001" max="60000" value="${+(m*serves).toFixed(6)}" required><span>${foods[id].unit}</span></label>${remove}`;
   }).join('')}`).join('');
  function at(token){
   const [id,index]=token.split('-');return [dishKey(draft,id).add,+index];
  }
  for(const field of root.querySelectorAll('[data-q]'))field.oninput=()=>{
   const [a,i]=at(field.dataset.q);
   if(field.validity.valid)a[i][1]=+field.value/serves;
   update();
  };
  for(const sel of root.querySelectorAll('[data-alt]'))sel.onchange=()=>{
   const [a,i]=at(sel.dataset.alt);
   a[i][0]=sel.value;a[i][2]=names[sel.value]||foods[sel.value].name;
   sel.nextElementSibling.firstElementChild.textContent=titleOf(a[i]);pricesForm();update();
  };
  for(const btn of root.querySelectorAll('[data-remove]'))btn.onclick=()=>{
   const [a,i]=at(btn.dataset.remove);a.splice(i,1);rows();
  };
  pricesForm();update();
 }
 function pricesForm(){
  $('prices').innerHTML=[...new Set(draft.flatMap(n=>n.add.map(([id])=>id)))].map(id=>`<label class="quantity"><span>${safe(foods[id].name)} · €/${foods[id].unit==='ml'?'l':'kg'}</span><input data-kbprice="${id}" type="number" step="any" inputmode="decimal" min="0" max="9999" placeholder="${defaultPrice(id)??'offen'}" value="${localPrices[id]??''}"></label>`).join('');
  for(const field of $('prices').querySelectorAll('input'))field.oninput=()=>{
   const id=field.dataset.kbprice;
   if(!field.value)delete localPrices[id];else if(field.validity.valid)localPrices[id]=+field.value;
   update();
  };
 }
 function update(){
  const delta=$('delta');delta.hidden=false;
  if(!$('form').checkValidity()){delta.textContent='Bitte prüfe Mengen und Preise.';$('live').textContent='';return}
  const prev=overrides;overrides=localPrices;
  const vals=totals(draft,metric),v=vals.bowl,cost=totals(draft,'price').bowl,carbon=totals(draft,'co2').bowl;
  for(const el of $('quantities').querySelectorAll('[data-portionvalue]')){
   const [key,j]=el.dataset.portionvalue.split('-'),row=dishKey(draft,key).add[j];
   el.textContent=rules[metric][0]+' · '+summarize([row],metric).display+' je Portion';
  }
  overrides=prev;
  const stat=v.incomplete?null:goalStatus(v.value,metric);
  delta.innerHTML=`<span>${rules[metric][0]} je Portion <b>${v.display}</b></span><b class="${stat&&!stat.met?'over':''}">${stat?stat.message:'Daten fehlen'}</b>`;
  $('live').innerHTML=`<b>Je Portion</b>
  ${item&&key!=='bowl'?`<p>Bis zu diesem Schritt <b>${vals[key].display}</b></p>`:''}
  <p>${rules[metric][0]} der fertigen Portion <b>${v.display}</b></p>
  ${metric!=='price'?`<p>Kosten <b>${cost.display}</b></p>`:''}
  ${metric!=='co2'?`<p>Klima <b>${carbon.display}</b></p>`:''}
  <small>${stat?goalText(metric):'Es fehlen Werte für '+safe(v.gaps.join(', '))}</small>`;
  for(const el of $('quantities').querySelectorAll('[data-from]'))el.textContent=vals[el.dataset.from].display;
 }
 $('add').onclick=()=>{
  const id=$('food').value,n=dishKey(draft,$('where').value);
  if(!list.includes(n))return;
  n.add.push([id,10/serves,foods[id].name,null,true]);
  rows();$('extra').open=false;
  const field=$('quantities').querySelector('[data-q="'+n.key+'-'+(n.add.length-1)+'"]');
  field.focus();field.select();
 };
 rows();
}
function switchFood(){
 const plan=swapPlan;
 const lines=Object.entries(rules).map(([k,[name]])=>`<tr class="${k===metric?'chosen':''}"><th>${name}</th>${sameGaps(recipe,plan.candidate,k)?`<td>${current(k).display}</td><td>${totals(plan.candidate,k).bowl.display}</td>`:'<td colspan="2">Vergleich offen</td>'}</tr>`).join('');
 const before=current(metric).value,next=totals(plan.candidate,metric).bowl.value;
 openSheet(plan.title,'Vergleich für '+portions(),`<p>${safe(plan.old)} durch <b>${safe(plan.what)}</b> ersetzen. Alle übrigen Zutaten bleiben gleich.</p>
 <div class="calculation"><b>${plan.change} ${rules[metric][0]} je Portion</b>${current(metric).incomplete?'<p>Nur der Unterschied ist berechenbar. Alle Zutaten mit fehlenden Angaben bleiben gleich.</p>':`<p>${goalText(metric)}</p>
 <p>${goalStatus(before,metric).message} → <b>${goalStatus(next,metric).message}</b></p>`}</div>
 <h3>Je Portion</h3><table><thead><tr><th></th><th>Bisher</th><th>Neu</th></tr></thead><tbody>${lines}</tbody></table>
 <small>„Teil“ kennzeichnet unvollständige Angaben. * Näherung im Klimamodell. Prüfe bei Änderungen Garzeit, Konsistenz und Allergene.</small>`,'Variante übernehmen',()=>{recipe=plan.candidate;session.transfer=''});
}
$('minus').onclick=()=>{serves=Math.max(1,serves-1);draw()};
$('plus').onclick=()=>{serves=Math.min(6,serves+1);draw()};
$('metric').innerHTML=Object.entries(rules).filter(([k])=>!['co2','price'].includes(k)).map(([k,[name]])=>`<button type="button" data-metric="${k}">${name}</button>`).join('');
$('metric').onclick=e=>{if(e.target.dataset.metric){metric=e.target.dataset.metric;draw()}};
$('allFacts').onclick=e=>{
 const b=e.target.closest('button');
 if(!b)return;
 metric=b.dataset.k;draw();
 ($('metric').hidden?$('modes'):$('metric')).querySelector('[aria-pressed=true]').focus({preventScroll:true});
 if($('jump').offsetHeight)jumpTo('goal');else $('goal').scrollIntoView({block:'nearest'});
};
$('try').onclick=switchFood;
$('edit').onclick=editGoal;
$('all').onclick=()=>editAmounts();
$('restart').onclick=()=>openSheet('Zurück zum Grundrezept?','Zurücksetzen','<p>Damit setzt du die Mengen, Haken auf der Zutatenliste, eigenen Rezeptpreise, den Kochfortschritt und die Timer dieses Rezepts sowie alle Vergleichsziele zurück.</p>','Zurücksetzen',()=>{
 Object.assign(session,initial(dish));({recipe,serves,overrides,step:chosenStep}=session);metric=lastMetric='kcal';goals=preset();
});
$('print').onclick=()=>window.print();
for(const key of ['rice','tofu','sauce','side','pan','bowl']){
 const b=document.createElement('button');b.id='kb-node-'+key;b.className='node '+key;b.setAttribute('aria-haspopup','dialog');
 b.onclick=()=>editAmounts(key);$('graph').append(b);
}
if(window.ResizeObserver){
 const observer=new ResizeObserver(drawEdges);
 for(const el of [$('graph'),...$('graph').querySelectorAll('.node')])observer.observe(el);
}
window.addEventListener('resize',drawEdges);
window.addEventListener('beforeprint',()=>requestAnimationFrame(drawEdges));
window.addEventListener('afterprint',drawEdges);

// Timer laufen parallel. Die Pfeile in n.in berechnen Zutatensummen. Für den
// Kochmodus zählen dagegen die tatsächlich benötigten Zwischenergebnisse.
function cookPlan(){
 const group=dish.id.split('-')[0];
 const needs=[[],[],[],[0],[1,2],[3,4]],during=[];
 if(group==='sesam'){
  // Der Brokkoli gart auf dem Reis. Beide müssen vor dem Anrichten fertig sein.
  needs[3]=[];during[3]=0;needs[5].unshift(0);
 }
 if(['hoisin','grill','bowl'].includes(group)){
  // Paprika, Brokkoli und Erbsen lassen sich separat zubereiten.
  needs[3]=[];needs[5].unshift(0);
 }
 if(['curry-tofu','curry-haehnchen'].includes(dish.id))needs[2]=[1]; // dieselbe Pfanne
 if(dish.id==='bowl-lachs')during[1]=0; // Ofen beim Reis vorheizen
 if(dish.id==='miso')during[3]=1; // Ofen beim Gemüse vorheizen
 const tips={
  knuspertofu:'Während der Airfryer vorheizt, den Kohl schneiden. Den Apfel erst unterheben, wenn die Stifte rösten.',
  backkartoffel:'Die Kartoffeln nach den ersten 20 Minuten im Korb wenden. Während sie weiterbacken, die Salsa mischen.',
  linsenpaprika:'Während die Paprikahälften vorgaren, die Füllung mischen. Den Spinat erst zum Servieren unterheben.',
  sesam:'Während der Reis kocht, Tofu braten und Sauce rühren. Brokkoli in den letzten 5–7 Minuten mitgaren.',
  ramen:'Während die Brühe köchelt, Miso anrühren und den Tofu in der Pfanne braten.',
  rotkohl:'Während der Kohl röstet, Kartoffeln aufsetzen und Zwiebeln schmoren.',
  rauchtofu:'Während der Tofu mariniert, Belag schneiden und Senfcreme rühren.',
  miso:'Während der Tempeh mariniert, Gemüse vorbereiten, Ofen vorheizen und Dressing rühren.',
  hoisin:'Während der Reis kocht, Tofu braten. Die Glasur und die rohe Paprika kannst du schon vorbereiten.',
  ingwer:'Während der Reis gart, Tofu braten und die Erdnusssauce anrühren.',
  hafer:'Während der Hafer warm wird und quillt, Apfel raspeln und Nüsse hacken.',
  tempeh:'Während der Bulgur gart, Tempeh braten und die Apfelglasur rühren.',
  blech:'Während das Gemüse im Ofen ist, Gurke würfeln und Hummus anrühren.',
  snack:'Während die Kichererbsen rösten, den Currydip vorbereiten.',
  suppe:'Während die Nudeln garen, Pilze und Tofu braten und die Brühe mischen.',
  gurkenbrot:'Brot, Gurke und Belag kannst du in beliebiger Reihenfolge vorbereiten.',
  brotzeit:'Das Brot und die Beilagen kannst du unabhängig voneinander vorbereiten.',
  gemuesepfanne:'Während der Tofu brät, Gemüse vorbereiten und das Brot schneiden.',
  linsenreis:'Während die Linsen garen, Reis separat aufsetzen und Paprika braten.',
  burger:'Während die Kartoffelspalten backen, Patty und Belag getrennt vorbereiten.',
  spaghetti:'Das Nudelwasser nebenbei aufkochen. Die Garzeit der Pasta auf die Sauce abstimmen.',
  curry:'Während der Reis kocht, das Curry zubereiten. Erst kurz vor dem Servieren den Spinat zugeben.',
  grill:'Während die Kartoffeln backen, Grillgut und Pilze vorbereiten. Brokkoli separat dämpfen.',
  bowl:'Während der Reis kocht, Belag und Sauce vorbereiten. Erbsen separat garen und später zum Reis geben.'
 };
 // Nach dem Abwiegen der Pasta oder dem Mischen des Dressings ist der
 // Topf zwar frei, die Nudeln sollen aber erst zum Servieren fertig sein.
 const later=needs.map((keys,i)=>!keys.length||group==='spaghetti'&&i===3||['miso','rauchtofu'].includes(group)&&i===4);
 const info=instructions(recipe,tips[group]);
 return {needs,during,later,tip:info.tip,time:info.time};
}
let pulse,workflow;
const finished=i=>session.done.includes(i);
const started=i=>!!session.started[i];
const clockText=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const seconds=t=>t.until?Math.max(0,Math.ceil((t.until-Date.now())/1000)):t.left;
const minute=()=>session.since==null?0:Math.max(0,Math.floor((Date.now()-session.since)/60000));
// Auch außerhalb des Dialogs zählt die verbleibende Zeit bis zum nächsten Signal.
let resumePulse;
function timerLabel(s){
 const timers=Object.values(s.timers);
 if(!timers.length)return '';
 const running=timers.filter(t=>t.until);
 if(!running.length)return 'Pausiert';
 const left=Math.min(...running.map(seconds));
 return left?clockText(left):'Zeit um';
}
function trackTimers(){
 clearInterval(resumePulse);
 const recipeSession=session;
 let previous;
 function update(){
  if(stove.open||session!==recipeSession||!foodLocation.hash.startsWith('#kochbuch')){
   clearInterval(resumePulse);return;
  }
  let ticking=false;
  function refresh(s,el){
   const label=timerLabel(s),count=Object.keys(s.timers).length;
   if(label&&/^[0-9]/.test(label))ticking=true;
   write(el,label?(count>1?count+' Timer':'Timer')+' · '+label:'');
   return label;
  }
  if(session){
   const label=refresh(session,$('cook').querySelector('[data-timer-state]'));
   if(label!==previous)window.cookTimerStatus?.(label);
   previous=label;
  }else{
   for(const el of $('resume').querySelectorAll('[data-timer-state]'))refresh(sessions.get(el.dataset.timerState),el);
  }
  if(!ticking)clearInterval(resumePulse);
  return ticking;
 }
 if(update())resumePulse=setInterval(update,500);
}
function showCookStatus(){
 const title=session.done.length===recipe.length?'Kochmodus ✓':session.since!=null||session.done.length||windows[chosenStep].start>0||Object.keys(session.timers).length?'Weiterkochen':'Kochmodus starten';
 $('cook').innerHTML=title+'<small data-timer-state></small>';
 trackTimers();
}
function waiting(i){
 const pending=workflow.needs[i].filter(k=>!finished(k)),first=workflow.during[i];
 if(first!=null&&!started(first))pending.push(first);
 return pending;
}
function schedule(i){
 const n=recipe[i],t=session.timers[i],pending=waiting(i);
 if(finished(i))return {state:'done',label:'✓ Erledigt',rank:Infinity};
 if(pending.length){
  const before=pending.filter(k=>k!==workflow.during[i]).map(k=>k+1);
  const label=before.length?'Nach '+before.join(' + '):'Mit '+(workflow.during[i]+1);
  return {state:'wait',label,rank:Infinity};
 }
 if(t&&!seconds(t))return {state:'due',label:'Zeit um',rank:-1};
 if(started(i))return {state:'active',label:!t?'In Arbeit':t.until?'Läuft':'Pausiert',rank:1000};
 // Der tatsächliche Reis-Timer hat Vorrang vor den Minuten im Beispielplan.
 if(dish.id==='sesam'&&i===3&&(session.timers[0]||finished(0))){
  if(finished(0))return {state:'ready',label:'Jetzt',rank:0};
  const rice=session.timers[0];
  if(!rice.until)return {state:'later',label:'Reis pausiert',rank:900};
  const delay=Math.ceil(seconds(rice)/60)-7;
  if(delay>0)return {state:'later',label:'In '+delay+' Min.',rank:delay};
  return {state:'ready',label:'Jetzt',rank:0};
 }
 const delay=windows[i].start-minute();
 if(delay>0&&workflow.later[i])
  return {state:'later',label:session.since==null?'Ab Minute '+windows[i].start:'In '+delay+' Min.',rank:delay};
 return {state:'ready',label:'Jetzt',rank:0};
}
function write(el,value){if(el.textContent!==value)el.textContent=value}
function tick(){
 if(!session||!stove.open)return;
 const due=[];
 for(const el of $('running').querySelectorAll('[data-sec]')){
  const i=+el.dataset.sec,t=session.timers[i],s=seconds(t);
  write(el,s?clockText(s):'Zeit um');
  if(!s){
   el.closest('.kbTimer').classList.add('finished');
   write(el.nextElementSibling,'Erneut');
   due.push(recipe[i].title);
  }
 }
 write($('alert'),due.length>1?due.length+' Timer abgelaufen. Bitte prüfen.':due.length?due[0]+' · Zeit um. Bitte prüfen.':'');
 const states=recipe.map((_,i)=>schedule(i));
 const all=session.done.length===recipe.length;
 write($('elapsed'),all?'Guten Appetit!':session.since==null?'Zeitplan · ca. '+workflow.time+' Min.':'Seit Start · '+minute()+' Min.');
 for(const el of $('timeline').children){
  const i=+el.dataset.index,{state,label}=states[i];
  if(el.dataset.state!==state)el.dataset.state=state;
  write(el.querySelector('small'),label);
 }
 // Erst fällige Timer, dann freie Arbeiten, zuletzt schon laufende Schritte.
 const pending=waiting(chosenStep);
 const picks=states.map((s,i)=>i).filter(i=>i!==chosenStep&&Number.isFinite(states[i].rank));
 const next=picks.sort((a,b)=>states[a].rank-states[b].rank||windows[a].start-windows[b].start)[0];
 const target=pending.find(i=>Number.isFinite(states[i].rank))??next;
 const nav=$('next'),s=states[target];
 nav.dataset.target=target??'';
 const parallel=recipe.some((_,i)=>started(i)&&!finished(i));
 write(nav.firstElementChild,!s?'':pending.includes(target)?'Zuerst':s.state==='active'?'Zurück zu':s.state==='due'?'Bitte prüfen':s.state==='later'?s.label:parallel?'Parallel möglich':'Jetzt möglich');
 write(nav.lastElementChild,s?recipe[target].title+' →':'Zum Rezept');
}
function timers(){
 const active=Object.entries(session.timers);
 $('running').hidden=!active.length;
 $('running').innerHTML=active.map(([i,t])=>{
  const title=safe(recipe[i].title);
  return `<div class="kbTimer"><button data-show="${i}">${title}</button><b data-sec="${i}"></b><button data-pause="${i}">${t.until?'Pause':'Weiter'}</button><button data-stop="${i}" aria-label="Timer für ${title} entfernen">×</button></div>`;
 }).join('');
 tick();
}
function launchLabel(){
 const input=$('duration'),start=$('start');
 if(!input)return;
 const valid=input.validity.valid;
 start.innerHTML=valid?`${started(chosenStep)?'Timer starten':'Mit Timer starten'}<span>${fmt(+input.value)} Min.</span>`:'Timer einstellen';
 start.classList.toggle('primary',valid&&!started(chosenStep));
 $('begin').classList.toggle('primary',!valid);
}
function renderStep(){
 const i=chosenStep,n=recipe[i],done=finished(i),pending=waiting(i);
 $('stoveName').textContent=window.cookTitle;
 $('progress').textContent=session.done.length+' von '+recipe.length+' erledigt';
 $('timeline').innerHTML=recipe.map((step,k)=>`<button data-index="${k}" ${k===i?'aria-current="step"':''}><span>${k+1}. ${safe(step.title)}</span><small></small></button>`).join('');
 $('parallel').textContent=workflow.tip;
 const missing=pending.map(k=>(k===workflow.during[i]?'Beginnen':'Abschließen')+' · '+recipe[k].title);
 const canTime=!done&&!pending.length&&!session.timers[i];
 const countdown=canTime?`<label class="kbTimeInput">${n.timer?'Timer in Minuten':'Eigener Timer in Minuten'}<input id="kb-duration" type="number" step="0.5" min="0.5" max="300" inputmode="decimal" value="${n.timer||''}" placeholder="Min." required></label>`:'';
 const timing=dish.id==='sesam'&&i===3?'Start 5–7 Min. vor Ende der Reiszeit · Dauer '+windows[i].duration+' Min.':timeRange(windows[i]);
 $('detail').innerHTML=`<div class="kbStepTitle">${art(n.icon)}<div><small>Schritt ${i+1} · ${portions()}</small><h2 tabindex="-1">${safe(n.title)}</h2></div></div>
 <small class="kbTiming">${timing}</small>
 ${pending.length?`<p class="kbWait">Vorher noch offen<br>${missing.map(safe).join('<br>')}</p>`:''}
 ${n.add.length?`<ul>${n.add.map(row=>`<li><b>${displayQty(row)}</b> ${safe(titleOf(row))}</li>`).join('')}</ul>`:''}
 <p>${safe(n.text)}</p>
 ${countdown}
 ${canTime&&n.timer&&n.timer!==windows[i].duration?'<small>Der Timer misst einen Teil des Schritts. Die Dauer enthält auch die Vorbereitung.</small>':''}`;
 $('start').hidden=!canTime;
 $('begin').hidden=started(i);
 $('begin').disabled=!!pending.length;
 $('begin').textContent=pending.length?'Vorschau':'Ohne Timer starten';
 $('done').hidden=!started(i);
 $('done').disabled=!!pending.length;
 $('done').textContent=done?'Rückgängig':'Erledigt ✓';
 $('done').classList.toggle('primary',!done);
 if(canTime){
  $('duration').oninput=launchLabel;
  launchLabel();
 }
 timers();
}
function move(i){
 chosenStep=i;session.step=i;renderStep();stove.scrollTop=0;
 $('detail').querySelector('h2').focus({preventScroll:true});
}
function begin(duration){
 const i=chosenStep;
 if(waiting(i).length||finished(i))return;
 session.since??=Date.now();
 session.started[i]??={};
 if(duration)session.timers[i]={duration,until:Date.now()+duration};
 move(i);
}
$('begin').onclick=()=>begin();
$('start').onclick=()=>{
 const input=$('duration');
 if(!input)return;
 if(!input.value){input.focus();return}
 if(input.reportValidity())begin(Number(input.value)*60000);
};
$('done').onclick=()=>{
 const i=chosenStep;
 if(!started(i)||waiting(i).length)return;
 if(finished(i)){
  // Auch abhängige Häkchen entfernen. Andere Zweige und laufende Timer bleiben erhalten.
  session.done=session.done.filter(k=>k!==i);
  const timer=session.started[i].timer;
  if(timer)session.timers[i]=timer;
  for(let k=0;k<recipe.length;k++){
   if(finished(k)&&waiting(k).length){
    session.done.splice(session.done.indexOf(k),1);
    delete session.started[k];
   }
  }
 }else{
  session.done.push(i);
  session.started[i].timer=session.timers[i];
  delete session.timers[i];
 }
 move(i);
};
$('timeline').onclick=e=>{const b=e.target.closest('[data-index]');if(b)move(+b.dataset.index)};
$('next').onclick=()=>{
 const key=$('next').dataset.target;
 if(key==='')stove.close();else move(+key);
};
$('running').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-show')){move(+b.dataset.show);return}
 if(b.hasAttribute('data-stop')){delete session.timers[b.dataset.stop];renderStep();return}
 const t=session.timers[b.dataset.pause];
 if(!seconds(t))t.until=Date.now()+t.duration;
 else if(t.until){t.left=seconds(t);t.until=null}
 else t.until=Date.now()+1000*t.left;
 timers();
 $('running').querySelector('[data-pause="'+b.dataset.pause+'"]').focus({preventScroll:true});
};
$('exit').onclick=()=>stove.close();
$('cook').onclick=()=>{
 workflow=cookPlan();$('alert').textContent='';
 stove.showModal();move(chosenStep);clearInterval(pulse);pulse=setInterval(tick,500);
};
stove.onclose=()=>{if(!stove.open){clearInterval(pulse);if(session)draw()}};
})(foods);
