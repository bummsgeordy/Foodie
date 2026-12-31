// Eine Datenquelle für Verzeichnis, Diagramm, Kochmodus und Berechnung.
const balanceIngredients=((catalog)=>{
const {recipes,more,families}=/*DATEN*/;
const $=id=>document.getElementById('kb-'+id);
const recipePart=(key,value)=>['',key,value].join('/');
const clone=o=>JSON.parse(JSON.stringify(o));
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const foods={...Object.fromEntries(catalog.map(f=>[String(f.id),{name:f.n,unit:f.unit,protein:f.p,kcal:f.e,salt:f.s,sodiumLimit:f.flags?.s==='unquantified-sodium',fat:f.fat,carbs:f.kh,fiber:f.b,sat:f.f,sugar:f.sugar,co2:f.c,proxy:f.proxy,base:f.id}])),...more};
for(const food of Object.values(foods))if(food.base)food.co2=find(food.base).c;
const rules={
 kcal:['Energie','kcal'],protein:['Eiweiß','g'],carbs:['Kohlenhydrate','g'],fat:['Fett','g'],
 sat:['Gesättigte Fette','g'],salt:['Salz','g'],sugar:['Zucker','g'],fiber:['Ballaststoffe','g'],
 price:['Kosten','€',3,'max'],co2:['Klima','g CO₂e',600,'max']
};
const fmt=(x,d=1)=>Number(x.toFixed(7)).toLocaleString('de-DE',{maximumFractionDigits:d});
const label=(v,k=metric,estimate=true)=>{
 if(!Number.isFinite(v))return 'offen';
 if(k==='co2'&&estimate)return climateText(v)+' '+rules[k][1];
 const places=['kcal','co2'].includes(k)?0:['price','salt'].includes(k)?2:1,step=10**(-places);
 return (v>0&&v<step?'< '+fmt(step,places):k==='price'?priceText(v):fmt(v,places))+' '+rules[k][1];
};
const art=key=>`<svg class="art" viewBox="0 0 120 100" aria-hidden="true"><use href="#m-${key}"/></svg>`;
/*Tageswerte*/
const defaultServings=2;
let metric='kcal',serves=defaultServings,recipe=[],dish,goals=preset(),overrides={},session,chosenStep=0;
const sessions=new Map();
const portions=()=>serves===1?'1 Portion':serves+' Portionen';
const displayQty=([id,q])=>fmt(q*serves,3)+'\u00a0'+foods[id].unit;
const names={soy:'Sojasauce',light:'Salzreduzierte Sojasauce',plain:'Sojadrink ohne Zucker',sweet:'Sojadrink Original',skyr:'Skyr Natur Cremig',cream:'Skyr Extra Cremig'};
const titleOf=([id,,name])=>names[id]||name;
/*Suche*/
const dishKey=(rec,key)=>rec.find(n=>n.key===key);
const defaultPrice=id=>foods[id].base?rateOf(foods[id].base):foods[id].price;
const price=id=>overrides[id]??defaultPrice(id);
const {contribution,sameGaps,decimal,priceText}=(/*Rechnung*/)(foods,price,(m,v)=>Materia.contribution(m,v));
const rateFor=prices=>id=>prices[id]??defaultPrice(id);
const priceKey=prices=>JSON.stringify(Object.entries(prices).sort(([a],[b])=>a.localeCompare(b)));
function summarize(rows,k,priceFor=price){
 let v=0,known=0,proxy=false;
 const gaps=new Set(),limits=new Set();
 for(const row of rows){
  const n=contribution(row,k,priceFor);
  if(n==null){
   gaps.add(titleOf(row));
   if(k==='salt'&&foods[row[0]].sodiumLimit)limits.add(titleOf(row));
   continue;
  }
  v+=n;known++;
  if(k==='co2'&&row[1]>0&&foods[row[0]].proxy)proxy=true;
 }
 const incomplete=gaps.size>0;
 const value=known?v:null;
 const display=(incomplete&&known?'Teil · ':'')+label(value,k)+(proxy?'*':'');
 return {value,display,incomplete,gaps:[...gaps],proxy,limits:[...limits]};
}
function totals(rec,k,priceFor=price){
 const rows={},results={};
 for(const n of rec){
  rows[n.key]=[...n.in.flatMap(i=>rows[i]),...n.add];
  results[n.key]=summarize(rows[n.key],k,priceFor);
 }
 return results;
}
const current=k=>totals(recipe,k).bowl;
const saltNote=sum=>sum.limits.length?'Der Salzbeitrag für '+sum.limits.join(', ')+' bleibt offen. Natrium liegt unter der Nachweis- oder Bestimmungsgrenze.':'';
function explainGaps(sum){
 const gaps=sum.gaps.filter(name=>!sum.limits.includes(name));
 return [saltNote(sum),gaps.length?'Es fehlen Werte für '+gaps.join(', ')+'.':''].filter(Boolean).join(' ');
}
/*FreieZucker*/
// Grundrezepte und geänderte Varianten immer pro Person rechnen. Lücken sind keine Nullwerte.
function balancePortion(r){
 const portion={id:r.id,title:r.name,type:r.type,time:r.time};
 // Alle Zutaten genau einmal und ohne Anzeigerundung weiterreichen.
 const rows=r.nodes.flatMap(n=>n.add);
 for(const k of nutrients){
  const sum=summarize(rows,k);
  portion[k]=sum.incomplete?null:sum.value;
  if(sum.incomplete){
   portion[k+'Part']=sum.value;
   if(k==='salt')portion.saltNote=explainGaps(sum);
  }
 }
 const {min,max}=freeSugarRange(rows);
 portion.freeSugar=min;
 portion.freeSugarMax=max;
 return portion;
}
window.cookBalance=()=>recipes.map(balancePortion);
// Eine Gruppe für die Auswahl im Tagesplan. Jede Option nutzt die ungerundete
// Bilanz aus genau den Zutaten, die der Kochmodus für diese Variante verwendet.
// Der Tagesplan ist eine Momentaufnahme. Beim Öffnen im selben Tab dürfen
// zwischenzeitliche Änderungen und Timer im Kochbuch sie nicht überschreiben.
function openPlanned(event,r,nodes,count,prices={},transfer=''){
 if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button>0)return;
 const url=new URL(event.currentTarget.href),addr=hashOf(url);
 const same=s=>s&&(!count||s.serves===count)&&priceKey(s.overrides)===priceKey(prices)&&JSON.stringify(s.recipe)===JSON.stringify(nodes);
 if(same(sessions.get(addr))||!sessions.has(addr)&&!Object.keys(prices).length&&nodes===r.nodes&&(!count||count===defaultServings||addr===swapRoute(r,count)))return;
 event.preventDefault();
 const prefix=addr+recipePart('plan','');
 let key=[...sessions.keys()].find(k=>k.startsWith(prefix)&&same(sessions.get(k)));
 if(!key){
  key=prefix+sessions.size;
  sessions.set(key,{...initial(r),serves:count||defaultServings,recipe:clone(nodes),overrides:{...prices},transfer});
 }
 // Nur der interne Verlauf kennt die Kopie. Die Adresse bleibt teilbar.
 visitURL(url,{planSession:key});
}
function productRow(nodes,product){
 return nodes.flatMap(n=>n.add).find(x=>x[3]&&[x[0],...x[3]].includes(product));
}
// Alte Beispieladressen bleiben lesbar. Eine frei eingetippte Menge wird
// wie eine angepasste Planportion nur innerhalb des Tabs weitergereicht.
window.publicIngredient=(part,product,amount)=>{
 const r=recipeById(part),row=r&&Object.hasOwn(names,product)&&productRow(r.nodes,product);
 return !!row&&String(row[1])===amount;
};
window.cookFromLabel=(event,part,product,amount)=>{
 const r=recipeById(part);
 if(!r||!Object.hasOwn(names,product)||!Number.isFinite(amount)||amount<.1||amount>1000)return;
 const nodes=clone(r.nodes),row=productRow(nodes,product);
 if(!row)return;
 row[0]=product;row[1]=amount;
 const text=`Vom Etikett übernommen · ${fmt(amount,3)} ${foods[product].unit} ${names[product]} je Portion`;
 openPlanned(event,r,nodes,defaultServings,{},text);
};
function planGroup(base,nodes=base.nodes,withParts=false,count,prices={}){
 const group={id:base.family||base.id,title:dishTitle(base),type:base.type,label:'Eiweißquelle',wholeRecipe:!!(base.family||base.blend),options:[]};
 function add(r,list,optionName,choice){
  const info=instructions(list,'',r);
  const original=choice===undefined||choice===pick(r.nodes,proteinGroup(r));
  const photo=original?null:r.photos[choice];
  const route=r.blend?blendKey(r):'#kochbuch/'+r.id+(photo?recipePart('eiweiss',choice):'');
  // Eine gespeicherte Planzeile darf keine späteren Änderungen aus dem offenen Rezept erben.
  const snapshot=r.id===base.id?{...prices}:{};
  const items=list.flatMap(n=>n.add);
  group.options.push({
   ...balancePortion({...r,nodes:list,name:info.name,time:info.time}),
   ...(withParts?comparisonValues(list,r):{}),
   key:route,label:optionName,original,ingredientChoice:choice??null,
   href:urlOf(r.blend||count&&count!==defaultServings&&!photo?swapRoute(r,count||defaultServings):route).href,
   open:e=>openPlanned(e,r,list,count,snapshot),
   cookCount:count||defaultServings,recipePrices:priceKey(snapshot),
   usesRecipePrice:items.some(([id])=>snapshot[id]!=null),
   recipeCost:n=>label(contributionCost(items,rateFor(snapshot),n),'price'),
   signature:ingredientsOf(list),
   ...(base.blend?{blend:r.blend,preset:!r.blend&&ingredientsOf(list)===ingredientsOf(r.nodes)}:{}),
   image:new URL(recipePaths[r.id]+(photo?.file||r.photo.preview||r.photo.file),homeURL).href
  });
 }
 if(base.blend){
  if(base.blend.index===1)group.label='Belag';
  planAlternatives(base,nodes,add);
 }
 else if(base.family){
  for(const r of recipes.filter(other=>other.family===base.family)){
   let list=r===base?nodes:r.nodes;
   if(r!==base&&nodes!==base.nodes)for(const g of groupsFor(r)){
    const chosen=pick(nodes,g);
    if(chosen&&chosen!==pick(list,g))list=withChoice(list,g,chosen,r);
   }
   add(r,list,proteinTitle(r));
  }
 }else{
  const g=proteinGroup(base);
  if(g){
   group.label=g.title;
   for(const [id,label] of g.choices){
    const list=id===pick(nodes,g)?nodes:withChoice(nodes,g,id,base);
    add(base,list,label,id);
   }
  }else add(base,nodes,'');
 }
 return group;
}
// Einzelpreise aus dem geöffneten Rezept gelten nur dort. Der Vergleich
// nutzt wie die Rezeptliste den Grundpreis einschließlich eigener Preislisten.
function contributionCost(items,rate,n){
 const sum=summarize(items,'price',rate);
 return sum.incomplete||sum.value==null?null:sum.value*n;
}
function comparisonValues(list,r){
 const rows=list.flatMap(n=>n.add);
 const parts=rows.map(row=>{
  const food=foods[row[0]];
  return {id:String(row[0]),name:titleOf(row),amount:row[1],unit:food.unit,proxy:!!food.proxy,
   ...Object.fromEntries(['co2','protein','fiber','kcal','fat','carbs','salt','price'].map(k=>[k==='price'?'cost':k,contribution(row,k,defaultPrice)]))};
 });
 const cost=summarize(rows,'price',defaultPrice);
 return {parts,ingredients:parts.map(p=>p.name).join(' '),tools:r.devices,carbon:summarize(rows,'co2'),
  cost:cost.incomplete?null:cost.value};
}
window.cookPlanGroups=(withParts=false)=>recipes.filter(r=>!r.family||r.variant===0).map(r=>planGroup(r,r.nodes,withParts));
/*Tausch*/
function planCurrent(){
 if(window.addPlanRecipe(dish.id,recentRecipe))window.openDayPlan();
}
$('addDay').onclick=$('planQuick').onclick=planCurrent;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ß','ss');
const ingredients=nodes=>nodes.flatMap(n=>n.add.map(titleOf)).join(' ');
const devicePaths={
 Airfryer:'M4 10V8a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2l-1 9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 10h16M10 6h4m-3 7h2v5h-2z',
 Backofen:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm-2 6h18M7 6h.5m4 0h1m4 0h.5M7 12h10v6H7z',
 Mikrowelle:'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm12 0v14m3-10h.2M19 12h.2M5 11q2-2 4 0t4 0m-8 3q2-2 4 0t4 0',
 Topf:'M4 9h16v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V9Zm-2 3h2m16 0h2M4 9q8-7 16 0M10 3h4m-2 0v2',
 Pfanne:'M2 12h14l-2 5a2 2 0 0 1-2 1H6a2 2 0 0 1-2-1l-2-5Zm14 0 6-4M7 9c2-2-2-3 0-5m4 5c2-2-2-3 0-5',
 Grillpfanne:'M4 7h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm11 1 6-6M5 10v7m3.5-7v7m3.5-7v7',
 Pürierstab:'M9 3h6v9H9zM12 12v6m-5 3q5-7 10 0H7M12 6v2',
 Messer:'M3 21C4 15 7 11 13 6l4 4L6 21H3ZM14 7l5-5 3 3-5 5'
};
const deviceIcon=name=>devicePaths[name]?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${devicePaths[name]}"/></svg>`:'';
const deviceTags=r=>`<span class="kbDevices">${r.devices.map(name=>`<span class="kbDevice">${deviceIcon(name)}${safe(name)}</span>`).join(' ')}</span>`;
const dishTitle=r=>families[r.family]?.title||r.name;
const proteinTitle=r=>families[r.family]?.choices[r.variant];
// Zutaten und Zeit müssen zur selben Variante gehören. Eine geänderte
// Eiweißquelle kann auch die Zubereitungsdauer verändern.
const lookup=new Map();
function catalogVersions(r){
 if(!lookup.has(r)){
  const group=proteinGroup(r),initial=group&&pick(r.nodes,group);
  const versions=(group?.choices||[[null,'']]).map(([shown,label])=>{
   const changed=!!group&&initial!==shown;
   const nodes=changed?withChoice(r.nodes,group,shown,r):r.nodes;
   const info=changed?instructions(nodes,'',r):r;
   const search=norm([info.name,r.family?dishTitle(r):'',label,proteinTitle(r),r.keywords,r.type.join(' '),
    r.focus,r.devices.join(' '),r.devices.includes('Airfryer')?'Heißluftfritteuse Air Fryer':'',ingredients(nodes)].join(' '));
   return {r,shown,info,nodes,changed,search};
  });
  lookup.set(r,versions.sort((a,b)=>a.changed-b.changed));
 }
 return lookup.get(r);
}
window.cookDirectory=recipes.map(r=>({
 id:r.id,title:r.name,time:r.time,icon:r.nodes.at(-1).icon,
 foodIds:[...new Set(r.nodes.flatMap(n=>n.add.map(([id])=>Number(foods[id].base??id))).filter(Number.isFinite))]
}));
window.recipeDescription=id=>recipes.find(r=>r.id===id)?.summary;
window.cookTerms=recipes.map(r=>r.name).join(' ');
const meals=['Frühstück','Vorspeise','Hauptmahlzeit','Abendessen','Snack','Nachspeise'];
const mealOrder=type=>meals.includes(type)?meals.indexOf(type):meals.length;
for(const [id,heading,key] of [['type','Alle','type'],['focus','Alle','focus']]){
 const choices=[...new Set(recipes.flatMap(r=>r[key]))].sort((a,b)=>key==='type'?mealOrder(a)-mealOrder(b):a.localeCompare(b,'de'));
 $(id).innerHTML=`<option value="">${heading}</option>`+choices.map(c=>`<option>${c}</option>`).join('');
}
let device='';
const devices=[...new Set(recipes.flatMap(r=>r.devices))].sort((a,b)=>a.localeCompare(b,'de'));
$('device').innerHTML=devices.map(name=>`<button type="button" data-device="${safe(name)}" ${name==='Airfryer'?'aria-label="Airfryer (Heißluftfritteuse)"':''}>${deviceIcon(name)}${safe(name)}</button>`).join(' ');
$('device').onclick=e=>{
 const b=e.target.closest('button');
 if(!b)return;
 device=b.dataset.device===device?'':b.dataset.device;
 list();
};
$('skip').onclick=()=>window.foodReveal($('listHeading'));
$('listDay').onclick=()=>{listDay=!listDay;list()};
const filterToggle=$('filterToggle');
function setFilters(open){
 filterToggle.setAttribute('aria-expanded',String(open));
 $('filters').classList.toggle('expanded',open);
}
filterToggle.onclick=()=>{
 setFilters(filterToggle.getAttribute('aria-expanded')!=='true');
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
// Die Grundrezepte bleiben über ihre festen Adressen erreichbar. Bei einem
// Zutatentausch startet die Detailansicht mit derselben Auswahl wie im Plan.
function catalogChoices(r,others,shown){
 const g=proteinGroup(r);
 if(!g&&!others.length)return '';
 const title=g?.title||'Eiweißquelle';
 const choice=(name,path,current,other)=>{
  const desc=other?.name||dishTitle(r)+' · '+name;
  return `<a${other?` data-recipe="${other.id}"`:''} class="${current?'kbShown':''}" aria-label="${safe(desc)}${current?' · Bild und Werte dieser Variante':''}" href="${safe(urlOf('#kochbuch/'+path).href)}">${current?'<span aria-hidden="true">✓</span> ':''}${safe(name)}</a>`;
 };
 const links=g?g.choices.map(([id,text])=>choice(text,r.id+recipePart('eiweiss',id),id===shown)):
  [r,...others.map(row=>row.r)].map(item=>choice(proteinTitle(item),item.id,item===r,item!==r?item:null));
 return `<div class="kbOther" role="group" aria-label="${safe(dishTitle(r))} · ${title}"${g?' data-swap':''}><span>${title} wählen</span><div>${links.join('')}</div></div>`;
}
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
 $('match').hidden=!q&&!selected.length;
 $('match').classList.toggle('onlyQuick',!q&&selected.length===quick.size);
 $('active').innerHTML=selected.map(([key,val])=>{
  const label=key==='time'?'Bis '+val+' Min.':val;
  return `<button type="button" data-remove-filter="${key}" data-quick="${quick.has(key)}" aria-label="Filter entfernen · ${safe(label)}">${safe(label)} <span aria-hidden="true">×</span></button>`;
 }).join('');
 const sort=$('sort').value;
 // Vergleichbare Grundrezepte. Preisänderungen in einem Einzelrezept bleiben dort.
 const unfiltered=!sort&&!q&&!selected.length;
 const proposal=!sort?comparisonRecipe:null;
 const words=q.split(/\s+/).filter(Boolean);
 // Beim Grundrezept steht die Eiweißquelle nicht zwingend in der Adresse.
 const matchesProposal=x=>x.r.id===proposal?.id&&x.shown===proposal.ingredientChoice&&!!x.r.blend===!!proposal.blend;
 const found=[];
 for(const r of recipes){
  if(type&&!r.type.includes(type)||device&&!r.devices.includes(device)||focus&&r.focus!==focus)continue;
  if(proposal?.blend&&proposal.id===r.id){
   const mix=proposal.dish;
   const search=norm([mix.name,ingredients(mix.nodes),mix.type.join(' '),mix.devices.join(' ')].join(' '));
   if((!max||mix.time<=max)&&words.every(w=>search.includes(w)||search.includes(w.replace(/([aou])e/g,'$1')))){
    found.push({r:mix,shown:null,info:mix,nodes:mix.nodes,changed:false});
    continue;
   }
  }
  const matches=catalogVersions(r).filter(({info,search})=>(!max||info.time<=max)&&
   words.every(w=>search.includes(w)||search.includes(w.replace(/([aou])e/g,'$1'))));
  if(!matches.length)continue;
  found.push(matches.find(matchesProposal)||matches[0]);
 }
 const rows=found.map(({r,shown,info,nodes,changed})=>{
  const k=['protein','salt'].includes(sort)?sort:'kcal';
  const items=nodes.flatMap(n=>n.add);
  const sum=summarize(items,k),amounts=items.map(([id,m])=>{
   const rate=defaultPrice(id);
   return Number.isFinite(rate)?rate*m/1000:null;
  });
  const price=amounts.includes(null)?null:amounts.reduce((a,b)=>a+b,0);
  const value=sort==='price'?price:sort==='time'?info.time:sum.incomplete?null:sum.value;
  return {r,price,sum,k,value,items,shown,info,nodes,changed};
 });
 if(sort==='name')rows.sort((a,b)=>dishTitle(a.r).localeCompare(dishTitle(b.r),'de'));
 else if(sort)rows.sort((a,b)=>{
  if(a.value==null||b.value==null)return Number(a.value==null)-Number(b.value==null);
  return (a.value-b.value)*(sort==='protein'?-1:1);
 });
 $('listDay').setAttribute('aria-pressed',String(listDay));
 $('listBasis').hidden=!listDay;
 $('listBasis').innerHTML=listDay?'Eine Portion als Anteil am Tageswert. '+dayBasis(true):'';
 // Nur passende Varianten gruppieren. Der erste Treffer bestimmt Bild, Werte und Sortierposition.
 const groups=new Map();
 for(const row of rows){
  const key=row.r.family||row.r.id;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(row);
 }
 const count=groups.size;
 $('listHeading').textContent=count>1?(count-1)+(count===2?' weiteres Gericht':' weitere Gerichte'):count?'Ein Treffer oben':'Kein Treffer';
 $('skip').hidden=count<2;
 $('skip').textContent=count>1?(count-1)+' weitere ↓':'';
 const cards=[...groups.values()];
 const meal=r=>type||r.type[0];
 if(!sort)cards.sort(([a],[b])=>mealOrder(meal(a.r))-mealOrder(meal(b.r))||meal(a.r).localeCompare(meal(b.r),'de'));
 // Der Vergleich kommt zuerst, sofern die gewählte Variante die Filter erfüllt.
 // Eine ausdrücklich gewählte Sortierung hat immer Vorrang.
 const slot=proposal?cards.findIndex(group=>group.some(matchesProposal)):-1;
 const first=cards.splice(Math.max(0,slot),1)[0];
 if(slot>=0)first.unshift(...first.splice(first.findIndex(matchesProposal),1));
 const totals=new Map();
 if(!sort)for(const [{r}] of cards)totals.set(meal(r),(totals.get(meal(r))||0)+1);
 function card([{r,sum,k,price,items,shown,info,changed},...others]){
  const section=meal(r);
  const energy=k==='kcal'?sum.display:summarize(items,'kcal').display;
  const nutrient=k==='salt'?sum.display+' Salz':(k==='protein'?sum:summarize(items,'protein')).display+' Eiweiß';
  const cost=label(price,'price');
  const stats=sort==='price'?[cost,energy,nutrient]:k==='kcal'?[energy,nutrient,cost]:[nutrient,energy,cost];
  const alternatives=r.blend?'':catalogChoices(r,others,shown);
  const route=proposal&&matchesProposal({r,shown})?hashOf(new URL(proposal.href)):'#kochbuch/'+r.id+(changed?recipePart('eiweiss',shown):'');
  const name=changed||r.blend?info.name:dishTitle(r);
  const main=`<a class="kbCard" data-recipe="${r.id}" aria-label="${safe(info.name)}" href="${safe(urlOf(route).href)}"><span aria-hidden="true">${dishPicture(r,true,r.photos[shown]||r.photo)}</span><span><small>${info.time} Min. · ${safe(section)}</small><strong>${safe(name)}</strong>${r.blend?`<span class="kbWith">${safe(r.blend.label)}</span>`:r.family&&!alternatives?`<span class="kbWith">Mit ${safe(proteinTitle(r))}</span>`:''}${deviceTags(r)}
  <small>${stats.map(value=>`<span class="kbMeasure">${value}</span>`).join(' · ')} je Portion</small>${listDay?catalogPortion(items):''}</span><i aria-hidden="true">›</i></a>`;
  return (alternatives?`<div class="kbSelectable${r.family?' kbFamily':''}">${main}${alternatives}</div>`:main);
 }
 $('first').hidden=!first;
 $('firstTitle').textContent=slot>=0?'Dein Vergleich':!count?'':count===1?'Dein Treffer':unfiltered?'Zum Einstieg':'Erster Treffer';
 const preview=$('fromCompare');
 preview.innerHTML=first?card(first):'';
 if(first){
  const {r,nodes}=first[0];
  preview.querySelector('.kbCard').onclick=slot>=0?proposal.open:e=>openPlanned(e,r,nodes);
 }
 $('grid').innerHTML=cards.map((group,i)=>{
  const section=meal(group[0].r);
  const heading=totals.size>1&&(!i||section!==meal(cards[i-1][0].r))?
   `<h3 class="kbMealHeading">${safe(section)} <small>${totals.get(section)}</small></h3>`:'';
  return heading+card(group);
 }).join('')+(count?'':'<p>Entferne einen Filter oder ändere deinen Suchbegriff.</p>');
 // Eine explizit gewählte Variante darf keine frühere, anders bearbeitete
 // Fassung laden. Bereits laufende Kochvorgänge bleiben separat erhalten.
 for(const a of $('list').querySelectorAll('[data-swap] a'))a.onclick=event=>{
  const hash=hashOf(new URL(a.href));
  if(!sessions.has(hash))return;
  const [,id,,choice]=hash.split('/');
  const r=recipes.find(item=>item.id===id),g=proteinGroup(r);
  if(pick(sessions.get(hash).recipe,g)!==choice)openPlanned(event,r,withChoice(r.nodes,g,choice,r));
 };
 listMetadata();
}
for(const id of [...filters,'sort'])$(id).oninput=list;
$('clear').onclick=()=>{device='';for(const id of filters)$(id).value='';list();$('query').focus({preventScroll:true})};
function showCooking(){
 const open=[...sessions].filter(([,s])=>s.since!==null&&s.done.length<s.recipe.length);
 $('resume').hidden=!open.length;
 $('resume').innerHTML=open.map(([url,s])=>`<a href="${safe(urlOf(url.split(recipePart('plan',''))[0]).href)}"><strong>Weiterkochen · ${safe(s.heading)}</strong><small>${s.serves} ${s.serves===1?'Portion':'Portionen'} · ${s.done.length} von ${s.recipe.length} Schritten erledigt →</small><small data-timer-state="${safe(url)}"></small></a>`).join('');
 for(const [index,link] of [...$('resume').querySelectorAll('a')].entries()){
  const [addr]=open[index];
  if(!addr.includes(recipePart('plan','')))continue;
  link.onclick=e=>{
   if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button>0)return;
   e.preventDefault();
   visitURL(new URL(link.href),{planSession:addr});
  };
 }
 trackTimers();
}
const sheet=$('sheet'),stove=$('stove');
const initial=r=>({previous:null,recipe:clone(r.nodes),serves:defaultServings,overrides:{},shopping:false,onlyOpen:false,checked:new Map(),done:[],timers:{},started:{},since:null,transfer:'',step:0});
function save(){
 if(session)Object.assign(session,{recipe,serves,overrides,step:chosenStep});
}
window.cookLinks=(family,variant,count,scaled,share)=>{
 const r=recipes.find(r=>r.family===family&&r.variant===variant);
 const flow=document.getElementById('dishFlow');
 const active=foodLocation.hash.startsWith('#gerichte');
 const option=!scaled&&active?(variant===3&&Number.isFinite(share)?window.cookSwap(family==='curry'?3:0,share,count):
  r?selectionOf(r,r.nodes,count,swapRoute(r,count)):null):null;
 if(active)comparisonRecipe=recentRecipe=option;
 const link=option?`<a href="${safe(option.href)}">Rezept kochen · ${safe(option.title)} →</a>`:
  scaled?'<span class="fine">600 kcal dienen dem Vergleich. Im Kochbuch gilt die Rezeptportion.</span>':'';
 flow.innerHTML=link+'<a href="#kochbuch">Alle Rezepte</a>';
 if(option)flow.firstChild.onclick=option.open;
 return option;
};
function showOrigin(){
 const e=dish.evidence,original=e.kind==='original',own=e.kind==='eigen';
 const link=(url,title)=>`<a href="${safe(url)}">${safe(title)} ↗</a>`;
 const author=own?'':e.author.split(' (')[0];
 const credit=e.credit?safe(e.credit):own?(dish.family?'Foodie · Vergleichsrezept':'Foodie · eigene Rezeptidee'):
  original?`nach <a href="${safe(e.url)}" lang="en" aria-label="${safe(e.title)} · ${safe(e.author)}">${safe(author)} ↗</a>`:
  `nach ${link(e.url,author)} · Original offen`;
 $('origin').innerHTML=`<strong>Rezeptquelle</strong> · ${credit} <button type="button" class="link" id="kb-readProof" aria-controls="kb-proof">Quellenabgleich ↓</button>`;
 const source=own?'':`<p>${original?'Originalrezept':'Vorlage'} von ${safe(e.author)} · ${link(e.url,e.title)}${original&&dish.source?' · '+link(dish.source,'Zwischenschritt auf RecipeTables'):''}</p>`;
 const refs=e.refs?`<h4>${e.credit?'Hygiene und Rechenwerte':own?'Vergleichsquellen zur Zubereitung':'Weitere Fundstelle'}</h4>
  <ul>${e.refs.map(r=>`<li>${link(r.url,r.title)}</li>`).join('')}</ul>`:'';
 $('template').innerHTML=`<h3>Abgleich des Grundrezepts</h3>
  ${source}<p>${safe(e.note)}</p><p>${safe(e.check)}</p>${refs}
  <p class="hint">Stand ${e.date||"20.12.2026"} · Mengen, Zubereitung und Zeitplan anhand der Quellen geprüft. Die Foodie-Fassung wurde nicht probegekocht.</p>`;
 $('readProof').onclick=()=>{
  $('proof').open=true;
  jumpTo('proof');
  $('proof').querySelector('summary').focus({preventScroll:true});
 };
}
// Die Listenposition wird relativ zur ersten sichtbaren Karte gespeichert.
// So verschiebt eine neue „Weiterkochen“-Zeile die Auswahl nicht.
window.cookReading=()=>{
 if(session)return {metric,lastMetric,allNutrients};
 const card=[...$('list').querySelectorAll('[data-recipe]')].find(a=>a.getBoundingClientRect().bottom>48);
 return {
  fields:Object.fromEntries([...filters,'sort'].map(id=>[id,$(id).value])),
  device,listDay,expanded:filterToggle.getAttribute('aria-expanded')==='true',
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
 hidePreview();
 save();
 if($('picker').open)$('picker').close();
 if(sheet.open)sheet.close();
 if(stove.open)stove.close();
 session=null;window.cookTitle='';
 if(id!=='kochbuch'){structured(null);return}
 dish=recipeById(part);
 const [,,prod,quantity,people]=foodLocation.hash.slice(1).split('/');
 if(dish&&prod==='anteil'&&/^\d{1,3}$/.test(quantity)&&/^[1-6]$/.test(people)){
  const i=part==='gurkenbrot'?1:part==='spaghetti-soja'?0:part.startsWith('curry-')?3:-1;
  const mix=swapDish(i,+quantity);
  if(mix?.blend&&mix.id===part)dish=mix;
 }
 $('index').hidden=!!dish;$('page').hidden=!dish;
 // Beim Zurückgehen dieselbe Überschrift wieder vor das Verzeichnis setzen.
 const title=document.querySelector('#kochbuch h1');
 if(dish)$('heading').prepend(title);
 else document.getElementById('kitchen').before(title);
 const saved=window.foodReturn?.book;
 if(!dish){
  if(saved?.fields){
   device=saved.device;listDay=!!saved.listDay;
   for(const [key,value] of Object.entries(saved.fields))$(key).value=value;
   setFilters(saved.expanded!==false);
  }
  showCooking();list();return;
 }
 window.cookTitle=dish.name;
 // Der Rückweg nutzt den vorhandenen Verlauf mit den gewählten Mengen.
 const previous=pageState()?.previous;
 const ref=previous&&hashOf(new URL(previous)).slice(1).split('/')[0];
 const back=new Map([['vergleich','Eiweißvergleich'],['portionen','Portionsvergleich'],['klein','Zutatentausch'],['visualisierungen','Grafik'],['abnehmen','Rechner'],['wirkung','Studie'],['etikett','Etikettenvergleich'],['beratung','Küchenfragen'],['gerichte','Rezeptvergleich']]).get(ref);
 $('retrace').hidden=!back;
 $('retrace').textContent=ref==='beratung'?'← Zurück zu den Küchenfragen':back?'← Zurück zu'+(back==='Grafik'||back==='Studie'?'r ':'m ')+back:'';
 $('retrace').onclick=()=>history.back();
 const planned=pageState()?.planSession;
 const addr=planned?.startsWith(foodLocation.hash+recipePart('plan',''))&&sessions.has(planned)?planned:foodLocation.hash;
 if(!sessions.has(addr)){
  const s=initial(dish);
  if(dish.blend)s.serves=+people;
  if(prod==='eiweiss'){
   const g=proteinGroup(dish);
   if(g?.choices.some(([id])=>id===quantity))s.recipe=withChoice(s.recipe,g,quantity,dish);
  }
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
 ({recipe,serves,overrides,step:chosenStep}=session);
 metric=saved?.metric??'kcal';
 lastMetric=saved?.lastMetric??'kcal';allNutrients=saved?.allNutrients??true;
 $('links').innerHTML='<a href="#vergleich">Gleich viel Eiweiß vergleichen</a> <a href="#bedarf">Eiweißbedarf berechnen</a> <a href="#etikett">Etiketten vergleichen</a> <a href="#einstieg/kapitel/ernaehrung/makro">Nährwerte verstehen</a> '+
 (dish.blend?'<a id="kb-remix">Tauschanteil ändern →</a>':dish.family?`<a id="kb-shop">Varianten vergleichen und Einkaufsliste für das Grundrezept ansehen</a>`:'<a href="#tagesplanung">Eigene Mahlzeit planen</a>');
 $('links').insertAdjacentHTML('beforeend',' <a href="#beratung">Küchenfragen · Portionen, Würze und Einkauf</a>');
 showOrigin();
 $('parts').open=false;$('proof').open=false;
 draw();
};

const goalStatus=(v,k)=>{
 const g=goals[k],base=g.day?g.other:0,total=base+v;
 if(isNutrient(k)){
  const pct=ratio(total,g);
  const scope=referenceScope(k,g);
  return {total,base,met:true,message:pct?pct+' '+scope:'Tageswert offen'};
 }
 const diff=Number((total-g.limit).toFixed(8));
 const met=g.kind==='min'?diff>=0:diff<=0;
 const near=k==='co2'&&climateText(total)===climateText(g.limit);
 const message=near?'Etwa auf Zielhöhe':diff===0?'Ziel genau erreicht':diff>0?(g.kind==='min'?label(diff,k)+' über dem Mindestziel':label(diff,k)+' über dem Ziel'):(g.kind==='min'?label(-diff,k)+' bis zum Ziel':label(-diff,k)+' Spielraum');
 return {total,base,met,message};
};
const goalText=k=>{
 const g=goals[k];
 if(isNutrient(k)){
  if(sugarReference(k,g))return 'Gesamtzucker · EU-Referenz '+referenceText(k,g)+' zum Vergleich';
  const source=g.example?g.source:'Eigene Einstellung';
  return hasRef(g)?referenceText(k,g)+(g.day?' am Tag':' je Portion')+' · '+safe(source):'Tageswert offen';
 }
 return (g.example?'Beispiel':'Dein Ziel')+' · '+(g.kind==='max'?'max. ':'mind. ')+label(g.limit,k,false)+(g.day?' am Tag':' je Portion');
};
const bar=(v,k)=>{
 const {total,base,met}=goalStatus(v,k);
 const denominator=Math.max(total,goals[k].limit);
 return `<span class="meter ${met?'':'outside'}" aria-hidden="true"><i style="width:${base/denominator*100}%"></i><b style="width:${v/denominator*100}%"></b><em style="left:calc(${goals[k].limit/denominator*100}% - 2px)"></em></span>`;
};

let swapPlan,lastMetric='kcal';
// Die Bilanz und die kompakte Zeile am Zeitplan teilen eine Auswahl.
// Kosten und Klima lassen die letzte Nährwertansicht unverändert.
function selectMode(key){
 if(key==='nutrition'){
  if(isNutrient(metric))allNutrients=!allNutrients;
  metric=lastMetric;
 }else{
  if(isNutrient(key))allNutrients=false;
  metric=key;
 }
 draw();
}
$('modes').onclick=e=>{
 const mode=e.target.closest('[data-mode]')?.dataset.mode;
 if(mode)selectMode(mode);
};
const switches=[$('modes').querySelector('[data-mode=nutrition]'),$('direct').querySelector('[data-direct=nutrition]')];
for(const button of switches){
 button.innerHTML='Nährwerte <small aria-hidden="true"><span>Alle Werte</span> ⇄ <span>Einzelwert</span></small>';
}
function drawMode(nutrition,showDay,sum){
 const currentView=allNutrients?'Alle Werte':'Einzelwert';
 const nextView=allNutrients?'Einzelwert':'Alle Werte';
 const label=nutrition?'Nährwerte · '+currentView+' · Zu „'+nextView+'“ wechseln':'Nährwerte · '+currentView+' anzeigen';
 for(const button of switches){
  button.dataset.nutritionView=allNutrients?'all':'single';
  button.setAttribute('aria-label',label);
  button.title=label;
 }
 $('fastMetrics').hidden=!showDay;
 $('planSingle').hidden=showDay;
 if(showDay){
  for(const button of $('fastMetrics').children)button.querySelector('b').textContent=current(button.dataset.metric).display;
 }else{
  const pct=nutrition&&!sum.incomplete&&!sugarReference(metric,goals[metric])?ratio(sum.value,goals[metric]):'';
  $('planSingle').querySelector('b').textContent=sum.display+(pct?' · '+pct:'');
 }
}
function plan(){
 const candidate=clone(recipe),goal=goals[metric];
 if(isNutrient(metric)&&(!hasRef(goal)||goal.kind==='ref'))return null;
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
/*Klima*/
function drawGoal(){
 const sum=current(metric),g=goals[metric],v=sum.value;
 const nutrition=isNutrient(metric);
 if(nutrition)lastMetric=metric;
 const showDay=nutrition&&allNutrients;
 drawMode(nutrition,showDay,sum);
 for(const b of $('direct').children)b.setAttribute('aria-pressed',String(b.dataset.direct===(nutrition?'nutrition':metric)));
 for(const b of $('modes').children)b.setAttribute('aria-pressed',String(b.dataset.mode===(nutrition?'nutrition':metric)));
 for(const group of [$('metric'),$('fastMetrics')]){
  for(const b of group.children)b.setAttribute('aria-pressed',String(b.dataset.metric===metric));
 }
 $('metric').hidden=!nutrition||showDay;
 $('dayRows').hidden=!showDay;
 $('result').hidden=showDay;
 const inactive=showDay?$('result'):$('dayRows');
 if(inactive.childElementCount)inactive.replaceChildren();
 $('dayInfo').hidden=!nutrition;
 $('dayBasis').innerHTML=nutrition?dayBasis(showDay||metric==='protein'):'';
 if(nutrition&&!$('dayLinks').childElementCount)$('dayLinks').innerHTML=day.sources();
 $('edit').hidden=showDay||sum.incomplete||(nutrition&&!hasRef(g));
 $('edit').textContent=metric==='sugar'?'Gesamtzucker vergleichen':nutrition&&g.kind==='max'?'Grenze ändern':nutrition&&g.example?'Eigenes Ziel setzen':'Ziel ändern ✎';
 $('resetGoal').hidden=showDay||!nutrition||g.example;
 $('resetGoal').textContent=['kcal','protein','sat'].includes(metric)?'Wert aus dem Rechner übernehmen':'Standardwert übernehmen';
 $('reason').hidden=nutrition;
 $('reason').textContent=nutrition?'':metric==='price'?'Die Kosten zeigen, was du verbrauchst. Im Vorrat kann schon ein Teil davon liegen. Eigene Preise trägst du unter „Zutaten anpassen“ ein.':'CO₂e fasst die Klimawirkung verschiedener Treibhausgase zusammen.';
 if(showDay){
  $('dayRows').innerHTML=allDayRows();
 }else if(sugarReference(metric,g)){
  $('result').innerHTML=`<div class="kbSugarDetails">${sugarPanel(sum,true)}</div>`;
 }else if(sum.incomplete){
  $('result').innerHTML=`<div class="big"><strong>${sum.display}</strong></div><div class="ref">Je Portion · ${safe(explainGaps(sum))} Kein Zielvergleich möglich.</div>`;
 }else{
  const stat=goalStatus(v,metric);
  const daily=g.day&&(!nutrition||stat.base>0);
  $('result').innerHTML=`<div class="big"><strong>${sum.display}</strong> ${metric==='sugar'?'Gesamtzucker ':''}je Portion</div>
  ${daily?`<p class="daily">Heute eingeplant · ${metric==='co2'?label(stat.base,metric,false)+' plus diese Portion · ':label(stat.base)+' + '+label(v)+' = '}<b>${label(stat.total)}</b></p>`:''}
  <div class="ref">${goalText(metric)}</div>
  ${nutrition?targetBar(metric,stat.total,g):bar(v,metric)}
  ${nutrition&&!hasRef(g)?'':`<div class="status ${stat.met?'':'over'}">${safe(stat.message)}</div>`}
  ${metric==='protein'?proteinComparison(stat.total,g):''}`;
 }
 if(nutrition&&!showDay){
  if(metric==='sugar'&&!g.example){
   $('result').insertAdjacentHTML('beforeend',`<div class="kbSugarDetails">${sugarPanel(sum,true)}</div>`);
  }
  if(metric==='fiber'&&sum.incomplete&&sum.value>0&&g.kind==='min'&&hasRef(g)){
   const pct=ratio(sum.value,g);
   $('result').innerHTML=`<div class="big"><strong>${safe(sum.display)}</strong> je Portion</div>
    <div class="ref">${goalText(metric)}</div>
    ${targetBar(metric,sum.value,g)}
    <div class="status">Rund ${safe(pct)} ${referenceScope(metric,g)}</div>
    <p class="kbGuidance">${safe(explainGaps(sum))}</p>`;
  }
  const hint=guidance(metric,g);
  if(hint)$('result').insertAdjacentHTML('beforeend',`<p class="kbGuidance">${safe(hint)}</p>`);
 }
 drawClimateContext();
 swapPlan=showDay?null:plan();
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
/*Zutaten*/

// Die kompakte Sprungzeile bezieht sich nur auf dieses Rezept und ergänzt den Seitenkopf.
const sections=[...$('jump').children];
// Auf schmalen Geräten stehen Tagesanteil und Planaktion bei der Bilanz.
// Beim Drehen des Geräts wandern dieselben Bedienelemente mit ihren Eingaben.
let singleColumn=window.innerWidth<=980;
const planLine=$('overview').parentElement;
function placeRecipeInfo(){
 const active=document.activeElement,keep=planLine.contains(active);
 if(singleColumn)$('goal').prepend(planLine);
 else $('jump').before(planLine);
 if(keep)active.focus({preventScroll:true});
 placeCaption();
}
function placeCaption(){
 const caption=$('caption');
 if(!caption)return;
 if(singleColumn)$('classicTitle').after(caption);
 else $('intro').append(caption);
}
placeRecipeInfo();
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
// Ein Sprung aus den Küchenfragen bleibt im Tab. Weder die gewählte Frage
// noch ein Fachgebiet wird Bestandteil der Rezeptadresse.
window.cookExample=(event,link)=>{
 const url=new URL(link.href),part=hashOf(url).split('/')[1],r=recipeById(part);
 const key=link.dataset.kitchenStep;
 if(!r)return;
 // Für eine Vorführung mit den Mengen der Frage beginnen. Ein bereits
 // angepasstes Gericht, Einkaufshäkchen und laufende Timer unangetastet lassen.
 const bread=key==='bread'&&r.id==='gurkenbrot';
 const nodes=bread?withChoice(r.nodes,groupsFor(r).find(g=>g.title==='Belag'),'38277',r):r.nodes;
 const source=sessions.get(hashOf(url));
 const separate=bread||source&&(source.since!=null||source.checked.size||source.onlyOpen||source.shopping||
  source.serves!==defaultServings||Object.keys(source.overrides).length||ingredientsOf(source.recipe)!==ingredientsOf(nodes));
 if(separate){
  const addr=hashOf(url)+recipePart('plan','')+sessions.size;
  sessions.set(addr,{...initial(r),recipe:clone(nodes),
   transfer:bread?'Küchenbeispiel mit Gouda · Dein bisheriges Rezept bleibt erhalten.':'Küchenbeispiel mit Grundmengen · Dein bisheriges Rezept bleibt erhalten.'});
  visitURL(url,{planSession:addr});
 }else visitURL(url);
 event.preventDefault();
 if(key)showExample(key);
};
function showExample(key){
 if(!session)return;
 if(key==='basket'||key==='shopping'){
  if(key==='shopping'&&!session.shopping){session.shopping=true;drawIngredients()}
  jumpTo('basket');return;
 }
 jumpTo('choices');
 if(key==='split')splitPlate();
 else if(key==='bread')$('choices').querySelector('[data-choice="43318"]')?.click();
 else if(key==='brownrice')$('choices').querySelector('[data-choice="brownrice"]:not(:disabled),[data-choice="37919"]:not(:disabled)')?.click();
 else $('choices').querySelectorAll('[data-trial]').forEach(btn=>{if(btn.dataset.trial===key)btn.click()});
}
function jumpTo(part){
 const controls=$('valueBar');
 const inset=part==='steps'&&getComputedStyle(controls).position==='sticky'?controls.offsetHeight:0;
 window.foodReveal($(part==='steps'?'planTitle':part),$('jump').offsetHeight+inset);
 markSection();
}
for(const button of sections)button.onclick=()=>jumpTo(button.dataset.section);
// Der Wert wechselt direkt im Ablauf. Die Karte unter der festen Leiste bleibt im Blick,
 // auch wenn Beträge, Einheiten oder Teilsummen die Zeilenhöhe verändern.
const picker=$('picker');
function chooseValue(key){
 const edge=$('valueBar').getBoundingClientRect().bottom;
 const cards=()=>[...$('work').querySelectorAll('[data-task]')];
 const anchor=cards().findIndex(el=>el.getBoundingClientRect().bottom>edge+8);
 const top=()=>cards()[anchor]?.getBoundingClientRect().top;
 const before=top(),fromQuick=$('fastMetrics').contains(document.activeElement);
 if(picker.open)picker.close();
 selectMode(key);
 if(fromQuick&&$('fastMetrics').hidden)$('readout').focus({preventScroll:true});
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
$('planSingle').onclick=()=>{
 jumpTo('goal');
 $('modes').querySelector('[aria-pressed=true]').focus({preventScroll:true});
};
$('showVariants').onclick=()=>jumpTo('choices');
$('showIngredients').onclick=()=>jumpTo('basket');
window.addEventListener('scroll',markSection,{passive:true});
window.addEventListener('resize',()=>{
 const narrow=window.innerWidth<=980;
 if(singleColumn!==narrow){
  singleColumn=narrow;
  placeRecipeInfo();
 }
 markSection();
});
function stepInstruction(n){
 if(dish.id!=='zucchini')return n.text;
 const zucchini=recipe[0].add.find(row=>row[0]==='courgette');
 if(!zucchini)return n.text;
 const grams=zucchini[1]*serves,roast=grams*50/270;
 return n.text.replace('Knapp ein Fünftel',fmt(roast)+' g')
  .replace('Die kleinere Menge Zucchini',fmt(roast)+' g Zucchini')
  .replace('Die rohen Zucchiniwürfel',fmt(grams-roast)+' g rohe Zucchiniwürfel');
}
function preparationNotes(){
 const pantry=$('pantry');
 pantry.hidden=dish.id!=='zucchini';
 pantry.textContent='';
 if(pantry.hidden)return;
 const extra=35*serves;
 const measures=serves===2&&JSON.stringify(recipe)===JSON.stringify(dish.nodes)?
  'Für zwei entsprechen die Mengen etwa ⅓ kleiner Knoblauchzehe, 3 Halmen Schnittlauch, 1 TL Öl und ½ TL Zitronensaft. ':'';
 pantry.textContent=measures+`Außerdem brauchst du Muskatnuss, nach Wunsch weißer Pfeffer und bis zu ${extra} ml Fond als Reserve. Für das optionale Kräuteröl brauchst du 5 g glatte Petersilie, 3 TL Olivenöl und eine winzige Prise Salz. Diese Extras sind nicht in der Bilanz enthalten.`;

}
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
 if(foodLocation.hash.startsWith('#kochbuch/')){
  recentRecipe=selectionOf(dish,recipe,serves,foodLocation.hash,overrides);
 }
 if($('remix')){
  const url=urlOf('#klein/'+dish.blend.slug);
  setViewParam(url,'tausch',dish.blend.percent);
  setViewParam(url,'portionen',serves);
  $('remix').href=url.href;
 }
 if($('shop')){
  const link=urlOf('#gerichte/'+dish.family);setViewParam(link,'variante',dish.variant);
  setViewParam(link,'portionen',serves);$('shop').href=link.href;
 }
 $('minus').disabled=serves<=1;$('plus').disabled=serves>=6;
 $('serves').innerHTML=serves+'<span class="people">'+(serves===1?' Portion':' Portionen')+'</span>';
 $('transfer').hidden=!session.transfer;$('transfer').textContent=session.transfer;
 drawGoal();drawChoices();drawPrevious();drawPlan();drawIngredients();preparationNotes();
 session.heading=window.cookTitle;
 const original=JSON.stringify(recipe)===JSON.stringify(dish.nodes);
 drawDishImage(original);
 if(original&&!dish.blend&&serves===defaultServings)recipeMetadata();
 else structured(null);
 $('idea').textContent=original?dish.idea:'';
 $('idea').hidden=!$('idea').textContent;
 $('overview').textContent='Je Portion · '+current('kcal').display+' · '+current('protein').display+' Eiweiß · '+current('price').display;
 const shares=['kcal','protein'].map(k=>{
  const s=current(k),value=s.incomplete?'':ratio(s.value,dayTarget(k));
  const source=k==='protein'&&dayTarget(k).example!==false?' ('+day.get().basis+')':'';
  return value?value+' '+rules[k][0]+source:'';
 }).filter(Boolean);
 const own=['kcal','protein'].some(k=>dayTarget(k).example===false);
 const context=own?'Eigener Tageswert':!day.get().valid?'Tageswerte offen':day.get().example?'Beispieltag':'Dein Tag';
 const summary=document.createElement('span');
 summary.className='kbPortionShare';
 const destination=document.createElement('a');
 destination.href=urlOf('#bedarf').href;
 destination.textContent=own?'Rechner':context;
 destination.setAttribute('aria-label',destination.textContent+' im Bedarfsrechner ansehen');
 if(own)summary.append(document.createTextNode(context+' · '));
 summary.append(destination);
 if(shares.length)summary.append(document.createTextNode(' · '+shares.join(' · ')));
 if(day.get().scope==='Alltag ohne Training'&&!own)summary.append(document.createTextNode(' (ohne Training)'));
 $('overview').append(summary);
 $('allFacts').innerHTML=Object.entries(rules).map(([k,[name]])=>`<button data-k="${k}" aria-pressed="${k===metric}"><span>${name}</span><b>${current(k).display}</b></button>`).join('');
 const climate=current('co2');
 $('climateGaps').hidden=!climate.incomplete;
 $('climateGaps').textContent=climate.incomplete?'Klimawerte fehlen für '+climate.gaps.join(', ')+'. '+(climate.value==null?'Gesamtwert offen.':'Die Teilsumme lässt sich nicht mit einer vollständigen Mahlzeit vergleichen.'):'';
 $('saltNote').textContent=saltNote(current('salt'));
 $('saltNote').hidden=!$('saltNote').textContent;
 $('breakTitle').textContent=(metric==='sugar'?'Gesamtzucker':rules[metric][0])+' nach Zutat';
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
 const g=goals[metric],u=rules[metric][1],nutrition=isNutrient(metric);
 const sugar=metric==='sugar';
 const ceiling=nutrition&&g.kind==='max';
 const title=sugar?'Vergleich für Gesamtzucker':(ceiling?'Meine Grenze für ':'Mein Ziel für ')+rules[metric][0];
 openSheet(title,'Eigene Nährwertziele',`
 ${sugar?'<p>Hier stellst du einen eigenen Vergleich für Gesamtzucker ein. Die Grenze für freie Zucker bleibt an den Energiebedarf gekoppelt.</p>':''}
 <p>Wähle einen Vergleichswert für alle Rezepte. ${sugar?'Die 90 g auf dem EU-Etikett sind nur ein Vergleichswert.':nutrition?'Damit ersetzt du für diesen Nährwert die Tagesvorgabe.':'Die Startwerte sind frei gewählte Beispiele.'} Deine Einstellungen bleiben bis zum Neuladen im Tab.</p>
 <label for="kb-period">Zeitraum</label><select id="kb-period" data-choice="Zeitraum"><option value="meal">Je Portion</option><option value="day" ${g.day?'selected':''}>Für den ganzen Tag</option></select>
 <div class="two"><div><label for="kb-kind">Richtung</label><select id="kb-kind" data-choice="Richtung">${nutrition?'<option value="ref" '+(g.kind==='ref'?'selected':'')+'>Vergleichswert</option>':''}<option value="max" ${g.kind==='max'?'selected':''}>Höchstens</option><option value="min" ${g.kind==='min'?'selected':''}>Mindestens</option></select></div>
 <label>Wert in ${u}<input id="kb-limit" type="number" step="any" min="0.01" max="100000" required inputmode="decimal" value="${g.limit??''}"></label></div>
 ${nutrition&&g.example&&g.lo!==g.hi?'<p class="hint">Der Rechner zeigt einen Bereich von '+referenceText(metric,g)+'. Für dein eigenes Ziel gib einen einzelnen Wert an.</p>':''}
 <label id="kb-otherField" ${g.day?'':'hidden'}>Übrige Mahlzeiten heute in ${u}<input id="kb-other" type="number" step="any" min="0" max="100000" required inputmode="decimal" value="${g.other}" ${g.day?'':'disabled'}></label>
 <p class="hint">Eine Portion zählt einmal. Die Anzahl der gekochten Portionen verändert den Vergleichswert nicht.</p>`,sugar?'Vergleich übernehmen':ceiling?'Grenze übernehmen':'Ziel übernehmen',()=>{
 const limit=+$('limit').value;
 goals[metric]={day:$('period').value==='day',limit,lo:limit,hi:limit,other:+$('other').value,kind:$('kind').value,example:false};
 });
 const limits={[g.day?'day':'meal']:g.limit};
 $('period').onchange=()=>{
  const day=$('period').value==='day';
  limits[day?'meal':'day']=$('limit').value;
  $('limit').value=limits[$('period').value]??'';
  $('otherField').hidden=$('other').disabled=!day;
 };
}

function formNumber(field,min,max,optional=false){
 const value=decimal(field.value,min,max),empty=optional&&field.value.trim()==='';
 field.setCustomValidity(value!==null||empty?'':'Bitte eine Zahl zwischen '+fmt(min,3)+' und '+fmt(max,0)+' eingeben.');
 return value;
}
function editAmounts(key,showPrices=false){
 const item=key?dishKey(recipe,key):null,stage=item||dishKey(recipe,'bowl');
 const draft=clone(recipe),localPrices={...overrides};
 const list=item?[dishKey(draft,key)]:draft;
 const pop=item?`<div class="explain">${art(item.icon)}<p>${item.text}</p></div>`:'<p>Die Mengen gelten für alle Portionen zusammen. Eine Zutat kann in mehreren Schritten vorkommen.</p>';
 openSheet(item?.title||'Zutaten anpassen',(item?timeRange(windows[recipe.indexOf(item)])+' · ':'')+'Mengen für '+portions(),pop+`
 <div id="kb-quantities"></div><div id="kb-live" class="calculation"></div>
 <details id="kb-extra" open><summary>Zutat hinzufügen</summary>
 <p class="hint">Nur die Rechnung ändert sich. Wähle eine passende Zutat und beachte ihre Zubereitung und mögliche Allergene.</p>
 <div ${item?'hidden':''}><label for="kb-where">Im Schritt</label><select id="kb-where" ${item?'':'data-choice="Im Schritt"'}>${list.map(n=>`<option value="${n.key}" ${n.key===stage.key?'selected':''}>${n.title}</option>`).join('')}</select></div>
 <label>Zutat<select id="kb-food">${Object.keys(foods).sort((a,b)=>foods[a].name.localeCompare(foods[b].name,'de')).map(id=>`<option value="${id}">${safe(foods[id].name)} (${foods[id].unit})</option>`).join('')}</select></label>
 <button type="button" id="kb-add">Zur Zutatenliste hinzufügen</button></details>
 <details id="kb-pricesHost" ${showPrices||metric==='price'?'open':''}><summary>Preise im Rezept</summary><p class="hint">Nur für dieses Rezept, in Euro pro kg oder Liter. Lass das Feld leer, wenn der Grundpreis gelten soll.</p><div id="kb-prices"></div></details>
 <small>Veränderte Mengen können die Garzeit und die Konsistenz beeinflussen.</small>`,'Übernehmen',()=>{
  const pricesChanged=priceKey(overrides)!==priceKey(localPrices);
  const ingredientsChanged=ingredientsOf(draft)!==ingredientsOf(recipe);
  if(!pricesChanged&&!ingredientsChanged)return true;
  keepPrevious(pricesChanged?(ingredientsChanged?'Zutaten und Preise angepasst':'Preise angepasst'):'Zutaten angepasst',false,item?'steps':'basket');
  recipe=draft;overrides=localPrices;session.transfer='';return true;
 });
 function rows(){
  const root=$('quantities');
  root.innerHTML=list.map(n=>`${item?'':`<h3>${n.title}</h3>`}
   ${n.in.map(p=>`<div class="from"><span>${dishKey(draft,p).title} je Portion</span><b data-from="${p}"></b></div>`).join('')}
   ${n.add.map((row,j)=>{
    const [id,m,name,opts]=row,token=n.key+'-'+j,orig=dishKey(dish.nodes,n.key).add[j];
    const options=opts?.length?[orig[0],...opts]:[];
    const choice=options.length?`<select id="kb-alt-${token}" aria-label="Variante für ${safe(name)}" data-choice="Variante für ${safe(name)}" data-alt="${token}">${options.map(o=>`<option value="${o}" ${o===id?'selected':''}>${safe(names[o]||foods[o].name)}</option>`).join('')}</select>`:'';
    const remove=row[4]?`<button type="button" data-remove="${token}">Zutat entfernen</button>`:'';
    return `${choice}<label class="quantity"><span>${safe(titleOf(row))}<small data-portionvalue="${token}"></small></span><input data-q="${token}" type="text" inputmode="decimal" autocomplete="off" value="${+(m*serves).toFixed(6)}" required><span>${foods[id].unit}</span></label>${remove}`;
   }).join('')}`).join('');
  function at(token){
   const [id,index]=token.split('-');return [dishKey(draft,id).add,+index];
  }
  for(const field of root.querySelectorAll('[data-q]'))field.oninput=()=>{
   const [a,i]=at(field.dataset.q);
   const total=formNumber(field,.001,60000);
   if(total!==null)a[i][1]=total/serves;
   update();
  };
  for(const sel of root.querySelectorAll('[data-alt]'))sel.onchange=()=>{
   const [a,i]=at(sel.dataset.alt);
   a[i][0]=sel.value;a[i][2]=names[sel.value]||foods[sel.value].name;
   const label=root.querySelector('[data-q="'+sel.dataset.alt+'"]').closest('label');
   label.firstElementChild.firstChild.textContent=titleOf(a[i]);
   pricesForm();update();
  };
  for(const btn of root.querySelectorAll('[data-remove]'))btn.onclick=()=>{
   const [a,i]=at(btn.dataset.remove);
   if([...$('form').querySelectorAll('input:invalid')].some(f=>f.dataset.q!==btn.dataset.remove)){ $('form').reportValidity();return }
   a.splice(i,1);rows();
  };
  pricesForm();update();
 }
 function pricesForm(){
  const invalid=new Map([...$('prices').querySelectorAll('input:invalid')].map(f=>[f.dataset.kbprice,f.value]));
  $('prices').innerHTML=[...new Set(draft.flatMap(n=>n.add.map(([id])=>id)))].map(id=>`<label class="quantity"><span>${safe(foods[id].name)} · €/${foods[id].unit==='ml'?'l':'kg'}</span><input data-kbprice="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="${defaultPrice(id)==null?'offen':fmt(defaultPrice(id),4)}" value="${localPrices[id]==null?'':String(localPrices[id]).replace('.',',')}"></label>`).join('');
  for(const field of $('prices').querySelectorAll('input')){
   if(invalid.has(field.dataset.kbprice)){field.value=invalid.get(field.dataset.kbprice);formNumber(field,0,9999,true)}
   field.oninput=()=>{
   const id=field.dataset.kbprice;
   const rate=formNumber(field,0,9999,true);
   if(!field.value.trim())delete localPrices[id];else if(rate!==null)localPrices[id]=rate;
   update();
   };
  }
 }
 function update(){
  const delta=$('delta');delta.hidden=false;
  if(!$('form').checkValidity()){delta.textContent='Bitte prüfe Mengen und Preise.';$('live').textContent='';return}
  const rate=rateFor(localPrices);
  const vals=totals(draft,metric,rate),v=vals.bowl,cost=totals(draft,'price',rate).bowl,carbon=totals(draft,'co2').bowl;
  for(const el of $('quantities').querySelectorAll('[data-portionvalue]')){
   const [key,j]=el.dataset.portionvalue.split('-'),row=dishKey(draft,key).add[j];
   el.textContent=rules[metric][0]+' · '+summarize([row],metric,rate).display+' je Portion';
  }
  const stat=v.incomplete?null:goalStatus(v.value,metric);
  delta.innerHTML=`<span>${rules[metric][0]} je Portion <b>${v.display}</b></span><b class="${stat&&!stat.met?'over':''}">${stat?stat.message:'Daten fehlen'}</b>`;
  if(showPrices)delta.innerHTML=cost.incomplete?'Preis offen · '+safe(explainGaps(cost)):`<span>Für ${portions()} <b>${safe(label(cost.value*serves,'price'))}</b></span><b>${safe(cost.display)} je Portion</b>`;
  $('live').innerHTML=`<b>Je Portion</b>
  ${item&&key!=='bowl'?`<p>Bis zu diesem Schritt <b>${vals[key].display}</b></p>`:''}
  <p>${rules[metric][0]} der fertigen Portion <b>${v.display}</b></p>
  ${metric!=='price'?`<p>Kosten <b>${cost.display}</b></p>`:''}
  ${metric!=='co2'?`<p>Klima <b>${carbon.display}</b>${carbon.incomplete?' · '+safe(explainGaps(carbon)):''}</p>`:''}
  <small>${stat?goalText(metric):safe(explainGaps(v))}</small>`;
  for(const el of $('quantities').querySelectorAll('[data-from]'))el.textContent=vals[el.dataset.from].display;
 }
 $('add').onclick=()=>{
  if(!$('form').reportValidity())return;
  const id=$('food').value,n=dishKey(draft,$('where').value);
  if(!list.includes(n))return;
  n.add.push([id,10/serves,foods[id].name,null,true]);
  rows();
  const field=$('quantities').querySelector('[data-q="'+n.key+'-'+(n.add.length-1)+'"]');
  field.focus();field.select();
 };
 rows();
 if(showPrices){
  const first=$('prices').querySelector('input');
  $('pricesHost').scrollIntoView({block:'start'});
  first.focus({preventScroll:true});first.select();
 }
}
function switchFood(){
 const plan=swapPlan,option={nodes:plan.candidate,prices:overrides};
 const values=comparisonValuesFor(option);
 const selected=values.find(([k])=>k===metric)[1];
 const before=selected.before.value,next=selected.after.value;
 const soy=metric==='salt'&&plan.title==='Produkt wechseln';
 openSheet(plan.title,'Vergleich für '+portions(),`<p>${safe(plan.old)} durch <b>${safe(plan.what)}</b> ersetzen. Alle übrigen Zutaten bleiben gleich.</p>
 ${changeSummary(option,metric,selected)}
 ${selected.before.incomplete||selected.after.incomplete?'':`<p>${goalText(metric)}</p>
 <p>${goalStatus(before,metric).message} → <b>${goalStatus(next,metric).message}</b></p>`}
 ${soy?'<p>Die Sauce würzt bei gleicher Flüssigkeitsmenge. Schmecke vor dem Nachwürzen ab und prüfe den Salzgehalt auf deiner Flasche.</p>':''}
 ${allergyHint()}${comparisonTable(values,metric)}`,'Variante übernehmen',()=>{
  keepPrevious('Menge oder Produkt angepasst',false,'goal');
  recipe=plan.candidate;session.transfer='';
 });
}
$('minus').onclick=()=>{serves=Math.max(1,serves-1);draw()};
$('plus').onclick=()=>{serves=Math.min(6,serves+1);draw()};
$('metric').innerHTML=Object.entries(rules).filter(([k])=>!['co2','price'].includes(k)).map(([k,[name]])=>`<button type="button" data-metric="${k}">${name}</button>`).join('');
// Am Anfang des Zeitplans direkt wählbar. Beim Scrollen bleibt die kompakte Auswahl oben.
$('fastMetrics').innerHTML=nutrients.map(k=>`<button type="button" data-metric="${k}">${rules[k][0]}<b></b></button>`).join('');
$('fastMetrics').onclick=e=>{
 const key=e.target.closest('[data-metric]')?.dataset.metric;
 if(key)chooseValue(key);
};
$('metric').onclick=e=>{if(e.target.dataset.metric)selectMode(e.target.dataset.metric)};
$('dayRows').onclick=e=>{
 const b=e.target.closest('button[data-day-key]');
 if(!b)return;
 selectMode(b.dataset.dayKey);
 const selected=$('metric').querySelector('[aria-pressed=true]');
 if($('jump').offsetHeight)jumpTo('goal');
 else $('goal').scrollIntoView({block:'nearest'});
 selected.focus({preventScroll:true});
};
$('resetGoal').onclick=()=>{
 goals[metric]=preset()[metric];draw();
 $('metric').querySelector('[aria-pressed=true]').focus({preventScroll:true});
};
$('allFacts').onclick=e=>{
 const b=e.target.closest('button');
 if(!b)return;
 selectMode(b.dataset.k);
 ($('metric').hidden?$('modes'):$('metric')).querySelector('[aria-pressed=true]').focus({preventScroll:true});
 if($('jump').offsetHeight)jumpTo('goal');else $('goal').scrollIntoView({block:'nearest'});
};
$('try').onclick=switchFood;
$('edit').onclick=editGoal;
$('all').onclick=()=>editAmounts();
$('restart').onclick=()=>openSheet('Zurück zum Grundrezept?','Zurücksetzen','<p>Damit setzt du die Mengen, Haken auf der Zutatenliste, eigenen Rezeptpreise, den Kochfortschritt und die Timer dieses Rezepts sowie alle Vergleichsziele zurück.</p>','Zurücksetzen',()=>{
 Object.assign(session,initial(dish));({recipe,serves,overrides,step:chosenStep}=session);metric=lastMetric='kcal';allNutrients=true;goals=preset();
});
$('print').onclick=()=>window.print();
function cookPlan(){
 const group=dish.id.split('-')[0];
 // Die Zutaten kommen erst zusammen, wenn alle Vorgänger fertig sind.
 // Eine gemeinsam genutzte Pfanne und parallel laufende Vorbereitungen
 // können weitere Bedingungen stellen, ohne Zutaten doppelt zu zählen.
 const needs=recipe.map(n=>n.in.map(key=>recipe.findIndex(source=>source.key===key))),during=[];
 if(group==='zucchini')needs[2].push(1); // Erst rösten, dann in derselben Pfanne Zucchini braten.
 if(group==='sesam')during[3]=0; // Über dem Reis mitdämpfen.
 if(['curry-tofu','curry-haehnchen'].includes(dish.id))needs[2]=[1]; // dieselbe Pfanne
 if(dish.id==='bowl-lachs')during[1]=0; // Ofen beim Reis vorheizen
 if(dish.id==='miso')during[3]=1; // Ofen beim Gemüse vorheizen
 const tips={
  zucchini:'Die Pfanne zuerst für Kerne und Croûtons verwenden, danach für die Zucchini. Während die Kartoffel gart, ist Zeit für die Garnitur.',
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
 const info=instructions(recipe,dish.blend?'Für die Einlage die Mengen aus der Einkaufsliste verwenden.':tips[group]);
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
  const before=pending.filter(k=>k!==workflow.during[i]).map(stepNumber).sort((a,b)=>a-b);
  const label=before.length?'Nach '+before.join(' + '):'Mit '+stepNumber(workflow.during[i]);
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
 $('timeline').innerHTML=stepOrder.map(k=>`<button data-index="${k}" ${k===i?'aria-current="step"':''}><span>${stepNumber(k)}. ${safe(recipe[k].title)}</span><small></small></button>`).join('');
 $('parallel').textContent=workflow.tip;
 const missing=pending.map(k=>(k===workflow.during[i]?'Beginnen':'Abschließen')+' · '+recipe[k].title);
 const canTime=!done&&!pending.length&&!session.timers[i];
 const timerHint=dish.id==='zucchini'?({1:'Beim Rösten der Brotwürfel starten.',2:'Erst starten, wenn der Fond köchelt.',4:'Beim Zugeben der rohen Würfel starten. Beim Klingeln die gebratenen zugeben.'})[i]:null;
 const countdown=canTime?`<label class="kbTimeInput">${n.timer?'Timer in Minuten':'Eigener Timer in Minuten'}<input id="kb-duration" type="number" step="0.5" min="0.5" max="300" inputmode="decimal" value="${n.timer||''}" placeholder="Min." required></label>`:'';
 const timing=dish.id==='sesam'&&i===3?'Start 5–7 Min. vor Ende der Reiszeit · Dauer '+windows[i].duration+' Min.':timeRange(windows[i]);
 $('detail').innerHTML=`<div class="kbStepTitle">${art(n.icon)}<div><small>Schritt ${stepNumber(i)} · ${portions()}</small><h2 tabindex="-1">${safe(n.title)}</h2></div></div>
 <small class="kbTiming">${timing}</small>
 ${pending.length?`<p class="kbWait">Vorher noch offen<br>${missing.map(safe).join('<br>')}</p>`:''}
 ${n.add.length?`<ul>${n.add.map(row=>`<li><b>${displayQty(row)}</b> ${safe(titleOf(row))}</li>`).join('')}</ul>`:''}
 <p>${safe(stepInstruction(n))}</p>
 ${countdown}
 ${canTime&&n.timer&&n.timer!==windows[i].duration?'<small>'+safe(timerHint||'Der Timer misst einen Teil des Schritts. Die Dauer enthält auch die Vorbereitung.')+'</small>':''}`;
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
// Einzelne Lebensmittel und eigene Mahlzeiten haben dieselbe Bezugsmenge
// wie ein Rezept für eine Person. Preise und Namen gehen nicht in die Rechnung ein.
return items=>balancePortion({nodes:[{add:items.map(({id,m})=>[String(id),Number(m),foods[id].name])}]});
})(foods);
