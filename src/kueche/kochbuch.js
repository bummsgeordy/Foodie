// Eine Datenquelle für Verzeichnis, Diagramm, Kochmodus und Berechnung.
((catalog)=>{
const {recipes,more}=/*DATEN*/;
const $=id=>document.getElementById('kb-'+id);
const clone=o=>JSON.parse(JSON.stringify(o));
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const foods={...Object.fromEntries(catalog.map(f=>[String(f.id),{name:f.n,unit:f.unit,protein:f.p,kcal:f.e,salt:f.s,fat:f.fat,carbs:f.kh,fiber:f.b,sat:f.f,sugar:f.sugar,co2:f.c,proxy:f.proxy,base:f.id}])),...more};
for(const food of Object.values(foods))if(food.base)food.co2=find(food.base).c;
const rules={
 salt:['Salz','g',1.5,'max'],protein:['Eiweiß','g',35,'min'],kcal:['Energie','kcal',550,'max'],carbs:['Kohlenhydrate','g',55,'max'],fat:['Fett','g',20,'max'],
 sat:['Gesättigte Fette','g',6,'max'],sugar:['Zucker','g',15,'max'],fiber:['Ballaststoffe','g',10,'min'],price:['Kosten','€',3,'max'],co2:['Klima','g CO₂e',600,'max']
};
const fmt=(x,d=1)=>Number(x.toFixed(7)).toLocaleString('de-DE',{maximumFractionDigits:d});
const label=(v,k=metric)=>{
 if(!Number.isFinite(v))return 'offen';
 const places=['kcal','co2'].includes(k)?0:['price','salt'].includes(k)?2:1,step=10**(-places);
 return (v>0&&v<step?'< '+fmt(step,places):k==='price'?v.toFixed(2).replace('.',','):fmt(v,places))+' '+rules[k][1];
};
const art=key=>`<svg class="art" viewBox="0 0 120 100" aria-hidden="true"><use href="#m-${key}"/></svg>`;
const preset=()=>Object.fromEntries(Object.entries(rules).map(([k,[,,limit,kind]])=>[k,{limit,kind,day:false,other:0,example:true}]));
let metric='salt',serves=2,recipe=[],dish,goals=preset(),overrides={},session,chosenStep=0;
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
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ß','ss');
const ingredients=r=>r.nodes.flatMap(n=>n.add.map(titleOf)).join(' ');
const lookup=recipes.map(r=>norm([r.name,r.type.join(' '),r.focus,r.devices.join(' '),ingredients(r)].join(' ')));
window.cookTerms=recipes.map(r=>r.name).join(' ');
for(const [id,heading,key] of [['type','Alle Mahlzeiten','type'],['device','Alle Geräte','devices'],['focus','Alle Werte','focus']]){
 const choices=[...new Set(recipes.flatMap(r=>r[key]))].sort((a,b)=>a.localeCompare(b,'de'));
 $(id).innerHTML=`<option value="">${heading}</option>`+choices.map(c=>`<option>${c}</option>`).join('');
}
const filterToggle=$('filterToggle');
filterToggle.onclick=()=>{
 const open=filterToggle.getAttribute('aria-expanded')!=='true';
 filterToggle.setAttribute('aria-expanded',String(open));$('filters').classList.toggle('expanded',open);
};
function list(){
 const q=norm($('query').value.trim()),type=$('type').value,device=$('device').value,focus=$('focus').value,max=+$('time').value;
 const nFilters=[type,device,focus,max].filter(Boolean).length;
 filterToggle.textContent=nFilters?'Filter ('+nFilters+')':'Filter';
 const found=recipes.filter((r,i)=>(!max||r.time<=max)&&(!type||r.type.includes(type))&&(!device||r.devices.includes(device))&&(!focus||r.focus===focus)&&q.split(/\s+/).every(w=>lookup[i].includes(w)));
 $('results').textContent=found.length+' von '+recipes.length+' Rezepten';
 $('list').innerHTML=found.map(r=>{
  const val=summarize(r.nodes.flatMap(n=>n.add),r.key);
  return `<a class="kbCard" href="#kochbuch/${r.id}"><span>${art(r.nodes[5].icon)}</span><span><small>${r.time} Min. · ${r.type[0]} · ${r.devices.join(' + ')}</small><strong>${r.name}</strong>
  <span>${r.idea}</span><small>Grundrezept · ${val.display} ${r.focus} je Portion</small></span><i aria-hidden="true">›</i></a>`;
 }).join('')||'<p>Für diese Kombination gibt es noch kein Rezept. Probiere einen anderen Filter.</p>';
}
for(const id of ['query','type','device','focus','time'])$(id).oninput=list;
$('clear').onclick=()=>{for(const id of ['query','type','device','focus','time'])$(id).value='';list()};
const sheet=$('sheet'),stove=$('stove');
const initial=r=>({recipe:clone(r.nodes),serves:2,metric:r.key,overrides:{},done:[],timers:{},transfer:'',step:0});
function save(){
 if(session)Object.assign(session,{recipe,metric,serves,overrides,lastMetric,step:chosenStep});
}
window.cookLinks=(family,variant,count,scaled)=>{
 const r=recipes.find(r=>r.family===family&&r.variant===variant);
 const link=r&&!scaled?`<a href="#kochbuch/${r.id}/portionen/${count}">Zum Ablauf dieser Variante →</a> · `:'';
 document.getElementById('dishFlow').innerHTML=link+'<a href="#kochbuch">Alle Rezepte</a>';
};
window.cookVisit=(id,part)=>{
 save();
 if(sheet.open)sheet.close();
 if(stove.open)stove.close();
 session=null;window.cookTitle='';
 if(id!=='kochbuch')return;
 dish=recipes.find(r=>r.id===part);
 $('index').hidden=!!dish;$('page').hidden=!dish;
 if(!dish){list();return}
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
 ({recipe,serves,metric,overrides,step:chosenStep}=session);
 lastMetric=['co2','price'].includes(metric)?(session.lastMetric||dish.key):metric;
 $('meta').textContent=dish.time+' Min. · '+dish.active+' Min. aktiv · '+dish.devices.join(' + ');
 $('note').textContent=dish.note||dish.idea;
 $('allergens').textContent='Allergenhinweis zum Grundrezept · '+dish.allergens+'. Bei Änderungen und Allergien bitte alle Packungen prüfen.';
 $('links').innerHTML='<a href="#etikett">Etiketten vergleichen</a> <a href="#einstieg/kapitel/ernaehrung/makro">Nährwerte verstehen</a> '+
 (dish.family?`<a id="kb-shop">Einkaufsliste für das Grundrezept</a>`:'<a href="#teller">Eigene Mahlzeit berechnen</a>');
 $('origin').innerHTML=(dish.source?`Eigene Foodie-Variante mit angepassten Mengen. <a href="${dish.source}">Geteilte Vorlage ↗</a> `:'Eigene Foodie-Rezeptidee. ')+(dish.original?`<a href="${dish.original}">Originalrezept ↗</a>`:'');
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

let swapPlan,lastMetric='salt';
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
function drawGoal(){
 const sum=current(metric),g=goals[metric],v=sum.value;
 const nutrition=!['price','co2'].includes(metric);
 if(nutrition)lastMetric=metric;
 for(const b of $('modes').children)b.setAttribute('aria-pressed',String(b.dataset.mode===(nutrition?'nutrition':metric)));
 $('metric').hidden=!nutrition;
 $('goal').classList.toggle('financial',!nutrition);
 $('reason').hidden=nutrition&&metric!=='sugar';
 $('reason').textContent=metric==='sugar'?'Hier zählt der gesamte Zucker, auch der aus Obst und Milch. Das Beispielziel ist frei gewählt. Die WHO-Empfehlung bezieht sich nur auf freie Zucker.':metric==='price'?'Die Kosten zeigen, was du verbrauchst. Im Vorrat kann schon ein Teil davon liegen. Eigene Preise trägst du unter „Alle Zutaten“ ein.':'Der Anbau und die Herstellung der Zutaten verursachen Treibhausgase. Vergleiche die Beiträge der Zutaten. Das Klimamodell erfasst nur einen Teil der Umweltwirkungen.';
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
 swapPlan=plan();
 $('try').hidden=!swapPlan;
 if(!swapPlan)return;
 const next=totals(swapPlan.candidate,metric).bowl;
 if(!sameGaps(recipe,swapPlan.candidate,metric)||v==null||next.value==null||next.value===v){$('try').hidden=true;return}
 swapPlan.change=label(Math.abs(next.value-v))+' '+(next.value>v?'mehr':'weniger');
 $('try').innerHTML=`<span>${safe(swapPlan.what)}</span><b>${swapPlan.change} →</b>`;
 $('try').setAttribute('aria-label',swapPlan.title+' · '+swapPlan.what+' · '+swapPlan.change+' je Portion. Vorschau öffnen.');
}
const ingredientsText=n=>n.add.map(row=>displayQty(row)+' '+titleOf(row)).join(' · ');
function renderFlow(){
 const values=totals(recipe,metric),g=goals[metric];
 for(const n of recipe){
  const button=$('node-'+n.key),sum=values[n.key];
  const pct=100*sum.value/g.limit;
  const share=(pct>0&&pct<1?'< 1':pct>999?'> 999':pct>100&&pct<100.5?'> 100':pct<100&&pct>=99.5?'< 100':fmt(pct,0))+' %';
  const text=ingredientsText(n)||n.short;
  const short=n.add.length>3?[displayQty(n.add[0])+' '+titleOf(n.add[0]),...n.add.slice(1).map(row=>(row[0]==='starch'?displayQty(row)+' ':'')+titleOf(row))].join(', '):text;
  button.innerHTML=`<span class="nodeArt">${art(n.icon)}</span>
  <span class="nodeMain"><span class="when">${n.minute?'Min. '+n.minute:'Start'}</span><strong>${n.title}</strong></span>
  <span class="nodeText"><span class="long">${safe(text)}</span><span class="short">${safe(short)}</span></span>
  <span class="nodeFoot"><b>${n.in.length?'Σ ':''}${sum.display}</b>${sum.incomplete||values.bowl.incomplete?'':`<span class="share${g.kind==='max'&&pct>100?' excess':''}">${share}</span>`}<span class="chev" aria-hidden="true">›</span></span>`;
  button.setAttribute('aria-label',`Minute ${n.minute} · ${n.title}. ${n.in.length?'Mit '+n.in.map(i=>dishKey(recipe,i).title).join(' und ')+'. ':''}${text}. ${rules[metric][0]} je Portion bis hierhin ${sum.display}. Schritt öffnen`);
 }
 $('scope').innerHTML=`${rules[metric][0]} je Portion <span>·</span> ${values.bowl.incomplete?'Teilsummen':'% vom '+(g.day?'Tagesziel':'Ziel')}`;
 drawEdges();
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
 $('metric').value=['price','co2'].includes(metric)?lastMetric:metric;
 drawGoal();renderFlow();
 $('allFacts').innerHTML=Object.entries(rules).map(([k,[name]])=>`<button data-k="${k}" aria-pressed="${k===metric}"><span>${name}</span><b>${current(k).display}</b></button>`).join('');
 $('breakTitle').textContent=rules[metric][0]+' nach Zutat';
 const rows=recipe.flatMap(n=>n.add.map(row=>({name:titleOf(row),value:contribution(row,metric),step:n.title})));
 $('breakdown').innerHTML=rows.sort((a,b)=>(b.value??-1)-(a.value??-1))
 .map(n=>`<p><span>${safe(n.name)}<small>${n.step}</small></span><b>${label(n.value)}</b></p>`).join('')+
 '<small>Je Portion. Teil bedeutet, dass mindestens eine Angabe fehlt. * Näherung im Klimamodell.</small>';
 $('cook').textContent=session.done.length===recipe.length?'Kochmodus ✓':session.done.length||chosenStep||Object.keys(session.timers).length?'Weiterkochen':'Kochmodus starten';
 sources();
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
 openSheet(item?.title||'Zutaten anpassen',(item?(item.minute?'Min. '+item.minute:'Start')+' · ':'')+'Mengen für '+portions(),pop+`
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
$('metric').innerHTML=Object.entries(rules).filter(([k])=>!['co2','price'].includes(k)).map(([k,[name]])=>`<option value="${k}">${name}</option>`).join('');
$('metric').onchange=e=>{metric=e.target.value;draw()};
$('allFacts').onclick=e=>{const b=e.target.closest('button');if(b){metric=b.dataset.k;draw();($('metric').hidden?$('modes').querySelector('[aria-pressed=true]'):$('metric')).focus({preventScroll:true});$('goal').scrollIntoView({block:'nearest'})}};
$('try').onclick=switchFood;
$('edit').onclick=editGoal;
$('all').onclick=()=>editAmounts();
$('restart').onclick=()=>openSheet('Zurück zum Grundrezept?','Zurücksetzen','<p>Damit setzt du die Mengen, eigenen Rezeptpreise, den Kochfortschritt und die Timer dieses Rezepts sowie alle Vergleichsziele zurück.</p>','Zurücksetzen',()=>{
 Object.assign(session,initial(dish));({recipe,serves,metric,overrides,step:chosenStep}=session);lastMetric=dish.key;goals=preset();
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

// Timer laufen parallel, auch während andere Schritte abgehakt werden.
// Eine absolute Endzeit verhindert Drift, wenn mobile Browser den Tab anhalten.
let pulse;
const clockText=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function tick(){
 if(!session||!stove.open)return;
 for(const el of $('running').querySelectorAll('[data-sec]')){
  const t=session.timers[el.dataset.sec];
  if(!t)continue;
  const seconds=t.until?Math.max(0,Math.ceil((t.until-Date.now())/1000)):t.left;
  el.textContent=seconds?clockText(seconds):'Zeit um';
  if(!seconds){
   el.closest('.kbTimer').classList.add('finished');
   el.nextElementSibling.textContent='Erneut';
   if(!t.announced){t.announced=true;$('alert').textContent=recipe[el.dataset.sec].title+' · Zeit um'}
  }
 }
}
function timers(){
 const active=Object.entries(session.timers);
 $('running').hidden=!active.length;
 $('running').innerHTML=active.map(([i,t])=>`<div class="kbTimer"><span>${recipe[i].title}</span><b data-sec="${i}"></b><button data-pause="${i}">${t.until?'Pause':'Weiter'}</button><button data-stop="${i}" aria-label="Timer für ${recipe[i].title} entfernen">×</button></div>`).join('')+'<span id="kb-alert" role="status"></span>';
 tick();
}
function renderStep(){
 const n=recipe[chosenStep],done=session.done.includes(chosenStep);
$('stoveName').textContent=dish.name;
 $('step').innerHTML=`<div class="kbDots">${recipe.map((step,i)=>`<button data-index="${i}" aria-label="${i+1}. ${step.title}${session.done.includes(i)?', erledigt':''}" ${i===chosenStep?'aria-current="step"':''}>${session.done.includes(i)?'✓':i+1}</button>`).join('')}</div>
 <div class="kbStepTitle">${art(n.icon)}<div><small>Schritt ${chosenStep+1} von ${recipe.length} · ${portions()}</small><h2>${n.title}</h2></div></div>
 ${n.in.length?`<p class="hint">Aus den Schritten ${n.in.map(key=>recipe.findIndex(s=>s.key===key)+1).join(' und ')}</p>`:''}
 <ul>${n.add.map(row=>`<li><b>${displayQty(row)}</b> ${safe(titleOf(row))}</li>`).join('')}</ul>
 <p>${n.text}</p>
 <label class="kbCheck"><input id="kb-done" type="checkbox" ${done?'checked':''}> Schritt erledigt</label>
 ${session.timers[chosenStep]?'':`<div class="kbCountdown"><label>${n.timer?'Minuten':'Eigene Min.'}<input id="kb-duration" type="number" step="0.5" min="0.5" max="300" inputmode="decimal" value="${n.timer||''}" placeholder="Min." required></label><button id="kb-start">Timer starten</button></div>`}
 <small>Timer sind hier sichtbar, solange die Seite geöffnet ist. Bei gesperrtem Bildschirm gibt es keinen Alarm. Prüfe den Garzustand selbst.</small>`;
 for(const el of $('step').querySelectorAll('[data-index]'))el.onclick=()=>move(+el.dataset.index);
 $('done').onchange=e=>{
  session.done=session.done.filter(i=>i!==chosenStep);
  if(e.target.checked)session.done.push(chosenStep);
  const dot=$('step').querySelector('[aria-current]');
  dot.textContent=e.target.checked?'✓':chosenStep+1;
  dot.setAttribute('aria-label',(chosenStep+1)+'. '+n.title+(e.target.checked?', erledigt':''));
  $('next').textContent=nextText();
 };
 if($('start'))$('start').onclick=()=>{
  const input=$('duration');if(!input.reportValidity())return;
  session.timers[chosenStep]={duration:Number(input.value)*60000,until:Date.now()+Number(input.value)*60000};
  timers();renderStep();stove.scrollTop=0;
 };
 $('prev').disabled=!chosenStep;
 $('next').textContent=nextText();
 timers();
}
function nextText(){
 if(chosenStep===recipe.length-1)return session.done.length===recipe.length?'Fertig ✓':'Zum Rezept';
 return 'Weiter →';
}
function move(i){
 chosenStep=i;session.step=i;renderStep();stove.scrollTop=0;
 $('step').querySelector('[aria-current]').focus({preventScroll:true});
}
$('next').onclick=()=>chosenStep<recipe.length-1?move(chosenStep+1):stove.close();
$('prev').onclick=()=>move(chosenStep-1);
$('running').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-stop')){delete session.timers[b.dataset.stop];renderStep();return}
 const t=session.timers[b.dataset.pause];
 if(t.announced){t.until=Date.now()+t.duration;t.announced=false}
 else if(t.until){t.left=Math.max(0,Math.ceil((t.until-Date.now())/1000));t.until=null}
 else t.until=Date.now()+1000*t.left;
 timers();
};
$('exit').onclick=()=>stove.close();
$('cook').onclick=()=>{
 stove.showModal();move(chosenStep);clearInterval(pulse);pulse=setInterval(tick,500);
};
stove.onclose=()=>{clearInterval(pulse);if(session)draw()};
})(foods);
