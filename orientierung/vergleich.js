// Ein Vergleich für Startseite und Unterseite. Die Küche liefert Rezeptvarianten,
// Mengen, Preise und Datenlücken aus demselben Bestand wie der Tagesplan.
const mealView=(()=>{
const container=document.createElement('div');
let ui;
// Inhaltsblocker können ein nachträgliches attachShadow sperren.
try{ui=container.attachShadow({mode:'open'})}catch{ui=container;container.id='mealView'}
const style=document.createElement('style');
style.textContent=/* Vergleichsstil */;
if(ui===container)style.textContent='#mealView{'+style.textContent.replaceAll(':host','&')+'}';
ui.append(style);
const root=document.createElement('div');
root.id='content';
const dialog=document.createElement('dialog');
dialog.id='modal';dialog.setAttribute('aria-labelledby','mealHeading');
ui.append(root,dialog);
const $=id=>ui.querySelector('#'+id);
const foods=catalog.map(f=>({id:String(f.id),unit:f.unit,title:f.n,land:f.land,water:f.water,status:f.proxy?'Ersatz':'',category:f.proxy||''}));
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const symbols={
 tag:'M3 3h10l9 9-10 10-9-9ZM8 7a1 1 0 1 1-.01 0',
 pan:'M3 10h18v7q0 3-3 3H6q-3 0-3-3zM1 14h2m18 0h2M3 7q9-6 18 0H3zm9-3V2',
 shop:'M2 9h20l-3 11H5zM6 9l4-6m8 6-4-6M9 13v3m6-3v3',
 chat:'M3 4h18v13H9l-6 4ZM7 9h10M7 13h7',
 wallet:'M21 7H5a2 2 0 0 1 0-4h13v4M3 5v14a2 2 0 0 0 2 2h16V7m0 5h-5v4h5',
home:'M3 10 12 3 21 10 M5 9v12h5v-7h4v7h5V9',search:'M16 16l5 5 M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',go:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',out:'M6 18 18 6M6 6h12v12',food:'M2 12h20a10 10 0 0 1-20 0m5 9h10M7 3q-2 2 0 4t0 2M12 2q-2 2 0 4t0 3M17 3q-2 2 0 4t0 2',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',compare:'M3 21V3m0 18h18M8 16v-6m5 6V4m5 12V8',plan:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M8 3v4m8-4v4M3 10h18m-13 5 3 3 5-5',menu:'M4 5h.2M9 5h12M4 12h.2M9 12h12M4 19h.2M9 19h12',split:'M3 3h7v18H3zM14 3h7v18h-7z',x:'M5 5l14 14m0-14L5 19',leaf:'M3 21 16 8M6 18Q0 3 21 3q0 20-15 15M10 14v-4',heart:'M12 21 3 12C-2 3 8 .1 12 7c4-7 14-4 9 5Z',globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',calc:'M5 2h14v20H5zM8 6h8m-8 5h1m3 0h1m3 0h.1M8 15h1m3 0h1m3 0h.1M8 19h1m3 0h4',check:'M4 12l5 5L20 6',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',add:'M12 4v16M4 12h16'};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${symbols[k]}"/></svg>`;
const pic=(key,alt='',cls='')=>`<img class="${cls}" src="${esc(plates.find(e=>e.o.key===key).o.image)}" alt="${esc(alt)}">`;
const link=(k,t,cls='')=>`<a href="${url(k)}" target="_blank" rel="noopener noreferrer" class="${cls}">${t} ↗</a>`;
const open=(key,html,cls='')=>key.startsWith('applyMeal/')?`<a class="${cls}" data-recipe="${key.split('/')[1]}" href="${esc(plates[+key.split('/')[1]].o.href)}">${html}</a>`:key.startsWith('!')?`<a class="${cls}" target="_blank" rel="noopener noreferrer" href="${url(key.slice(1))}">${html}</a>`:`<button class="${cls}" data-go="${key}">${html}</button>`;
const action=(k,t,main=false,i='go')=>open(k,t+' '+icon(k.startsWith('!')?'out':i),'action'+(main?' main':''));
const chip=(type,v,t,on)=>`<button class="chip" data-${type}="${v}" aria-pressed="${!!on}">${on?icon('check'):''}${esc(t)}</button>`;
const row=(k,t,d='',i='')=>open(k,(i?icon(i):'')+`<span><strong>${t}</strong>${d?'<small>'+d+'</small>':''}</span>`+icon(k.startsWith('!')?'out':'go'),'row');
const fmt=(n,d=1)=>n.toLocaleString('de-DE',{maximumFractionDigits:d});
const actions=(one,two)=>`<div class="flex actions">${one}${two}</div>`;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ß/g,'ss');
const match=(s,q)=>norm(q.trim()).split(/\s+/).every(w=>norm(s).includes(w));
const field=(id,ph,val='')=>`<label class="field">${icon('search')}<input type="search" autocomplete="off" id="${id}" aria-label="${ph}" placeholder="${ph}" value="${esc(val)}"></label>`;

const url=k=>({eco:guideURL('umwelt'),data:site('atlas')})[k]||new URL(k,homeURL).href;
function modal(title,body){
 dialog.innerHTML=`<div class="dialogtop"><h2 id="mealHeading">${title}</h2><button class="icon" data-close aria-label="Schließen">${icon('x')}</button></div>`+body;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
const plates=[];
function refresh(){
 plates.splice(0,plates.length,...window.cookPlanGroups(true).flatMap(g=>g.options.map((o,i)=>({g,o,i}))));
}
refresh();
const findPlate=(id,i)=>plates.findIndex(e=>e.g.id===id&&e.i===i);
const presets=[
 ['gemuesepfanne','Gemüsepfanne',1,0],
 ['backkartoffel','Backkartoffel',0,1],
 ['linsenpaprika','Paprika',0,1],
 ['spaghetti','Bolognese',2,1],
 ['curry','Curry',2,1]
];
const plateTitle={gemuesepfanne:'Gemüsepfanne',backkartoffel:'Backkartoffel',linsenpaprika:'Gefüllte Paprika',spaghetti:'Bolognese',curry:'Spinatcurry',sesam:'Sesam-Ingwer',burger:'Burger',grill:'Grillteller',ramen:'Ramen',bowl:'Reis-Bowl',gurkenbrot:'Gurkenbrot',suppe:'Pilzbrühe',snack:'Kichererbsen',blech:'Ofenkartoffeln',miso:'Miso-Nudeln',rotkohl:'Rotkohlsteaks',ingwer:'Ingwerpfanne',tempeh:'Paprika & Bulgur',hoisin:'Hoisinpfanne',knuspertofu:'Erdnusskruste'};
const titleFor=e=>plateTitle[e.g.id]||e.g.title;
const variant=e=>e.o.label||'Original';
const short=e=>e.o.label?titleFor(e)+' · '+e.o.label:titleFor(e);
const climateSource='https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf';
const pairIds=[findPlate('gemuesepfanne',1),findPlate('gemuesepfanne',0)];
let picking=1,extended=false,detailKey='',compared=false;
const twins=()=>pairIds.map(i=>plates[i]);
const carbonFormat=new Intl.NumberFormat('de-DE',{maximumSignificantDigits:2});
const kg=v=>carbonFormat.format(v/1000)+' kg';
const impactNames={carbon:'Klimawirkung',protein:'Eiweiß',kcal:'Energie',fiber:'Ballaststoffe',fat:'Fett',carbs:'Kohlenhydrate',salt:'Salz',cost:'Zutatenpreis'};
const unitOf={protein:' g',kcal:' kcal',fiber:' g',fat:' g',carbs:' g',salt:' g',cost:' €'};
const measure=(o,k)=>k==='carbon'?o.carbon.value:o[k];
const amountText=(k,v)=>k==='carbon'?kg(v):k==='cost'?v.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €':fmt(v,k==='kcal'?0:k==='salt'?2:1)+unitOf[k];
const gaps=o=>o.parts.filter(p=>p.co2==null).map(p=>p.id+' '+p.amount+' '+p.unit).sort().join('|');
const comparable=(k,a,b)=>measure(a,k)!=null&&measure(b,k)!=null&&(k!=='carbon'||gaps(a)===gaps(b));
function amount(o,k,m=1){
 const v=measure(o,k);if(v==null)return 'offen';
 return (k==='carbon'&&o.carbon.incomplete?'Teil ':'')+amountText(k,v*m);
}
function diffText(a,b,k,m=1){
 if(!comparable(k,a,b))return 'offen';
 const n=(measure(b,k)-measure(a,k))*m;
 if(Math.abs(n)<.00001)return 'gleich';
 if(amount(a,k,m)===amount(b,k,m))return '≈ gleich';
 const v=amountText(k,Math.abs(n));
 if(parseFloat(v.replace(',','.'))===0)return 'fast gleich';
 return (n<0?'−':'+')+v;
}
const demoButton=(key,val,label,active)=>`<button data-${key}="${val}" aria-pressed="${active}">${label}</button>`;
function switcher(){
 const [a,b]=twins();
 return `<div class="strip" role="group" aria-label="Beispielpaar wählen">${presets.map(([id,n])=>demoButton('pair',id,n,a.g.id===id&&b.g.id===id&&a!==b)).join('')}</div>`;
}
function plateButtons(){
 const [a,b]=twins();
 return `<div class="twins">${[a,b].map((e,i)=>`<button data-go="pickMeal/${i}" aria-label="${i?'Alternative':'Ausgangsgericht'} ändern · ${esc(short(e))}">${pic(e.o.key)}<span><small>${i?'Alternative':'Ausgang'}</small><strong>${esc(titleFor(e))}</strong>${e.o.label?'<span>'+esc(e.o.label)+'</span>':''}<em>Ändern ${icon('search')}</em></span></button>`).join('')}<button class="reverse" data-reverse="yes" aria-label="Ausgang und Alternative tauschen" title="Ausgang und Alternative tauschen">⇄</button></div>`;
}
function mealResults(q){
 const hit=plates.map((e,i)=>[e,i]).filter(([e])=>match([short(e),e.o.title,...e.g.type,e.o.ingredients].join(' '),q));
 return hit.map(([e,i])=>`<button class="row findMeal" data-choosemeal="${i}" aria-pressed="${i===pairIds[picking]}">${pic(e.o.key)}<span><strong>${esc(short(e))}</strong><small>${e.o.time} Min. · ${amount(e.o,'protein')} Eiweiß</small></span>${icon(i===pairIds[picking]?'check':'go')}</button>`).join('')||'<p class="space">Kein passendes Gericht. Versuche „Pfanne“ oder „Tofu“.</p>';
}
function chooseMeal(i){
 picking=i;
 const choices=twins()[i].g;
 modal(i?'Alternative wählen':'Ausgangsgericht wählen',field('mealquery','Gericht oder Zutat suchen')+(choices.options.length>1?`<div class="space"><b>${esc(titleFor(twins()[i]))}</b><div class="choices">${choices.options.map((o,n)=>chip('choosemeal',findPlate(choices.id,n),o.label,pairIds[i]===findPlate(choices.id,n))).join('')}</div></div>`:'')+`<div id="mealResults" class="space">${mealResults('')}</div>`);
}
function explainPair(){
 const [a,b]=twins();
 if(a===b)return 'Beide Seiten zeigen dieselbe Portion. Wähle eine andere Variante zum Vergleich.';
 if(a.g!==b.g)return 'Verglichen wird je eine Rezeptportion. Größe und Zusammensetzung beider Mahlzeiten unterscheiden sich.';
 const ingredients=ingredientPair();
 if(ingredients){
  const [before,after]=ingredients.map(({m})=>fmt(m,2)+' g');
  const same={gemuesepfanne:'Erbsen, Möhren, Brot und Öl',backkartoffel:'Kartoffel und Kichererbsen-Salsa',linsenpaprika:'Linsen und Gemüse',spaghetti:'Nudeln und die übrigen Zutaten',curry:'Reis, Spinat und Tomaten'};
  const name=(item,e)=>item.food.id==='38236'?'Sojagranulat (trocken)':item.food.id==='41981'?'Rinderhack (roh)':esc(variant(e));
  return `${after} ${name(ingredients[1],b)} statt ${before} ${name(ingredients[0],a)}. ${same[a.g.id]||'Die übrigen Zutaten'} bleiben gleich.`;
 }
 return 'Verglichen wird die ganze Portion. Welche Zutaten sich ändern, siehst du im Rechenweg.';
}
function note(){
 const [a,b]=twins().map(e=>e.o);
 let note='Klima in kg CO₂e bis zur Supermarktkasse. Gerundete Modellwerte, teils geschätzt.';
 if(!comparable('carbon',a,b))note='Unterschiedliche Datenlücken. Die Klimasummen sind nicht direkt vergleichbar.';
 else if(a.carbon.incomplete)note='Klima in kg CO₂e. Beide Teilsummen lassen dieselben Zutaten in gleicher Menge aus.';
 return `<div class="fine">${note} ${twins().some(e=>e.o.fiber==null||e.o.salt==null)?'Offen bedeutet, dass Angaben fehlen. ':''} ${open('sourceNotes','Quellen und Rechenweg')}</div>`;
}
function halfSwap(){
 const [a,b]=twins();
 if(a.g.id!==b.g.id)return '';
 const id=a.g.id;
 const route={spaghetti:'bolognese',curry:'curry',gurkenbrot:'brot'}[id];
 const choices=[a.i,b.i].sort().join();
 if(!route||choices!==(id==='gurkenbrot'?'0,1':'1,2'))return '';
 const title=id==='curry'?'Curry halb und halb':'Hälfte tauschen';
 const note=id==='curry'?' · 60 g Hähnchen + 60 g Tofu':id==='gurkenbrot'?' · je 15 g Belag':' · Hack und Soja';
 return `<a class="halfSwap" data-half-swap href="${guideURL(['alltag',route,'halb'].join('/'))}"><span>${title}<small>${note}</small></span>${icon('go')}</a>`;
}
function after(){
 const current=1,b=twins()[current];
 return `<section class="nextStep" tabindex="-1"><div><div class="label">${icon('food')} Ausprobieren</div><h2>${esc(short(b))}</h2><p>${b.o.time} Min. · ${amount(b.o,'cost')} je Portion · ${b.o.tools.join(' + ')}</p>${actions(action('applyMeal/'+pairIds[current],'Zum Rezept',true),action('takeMeal/'+pairIds[current],'In den Tagesplan',false,'add'))}</div>${pic(b.o.key)}</section>`;
}
function aggregate(o){
 const map=new Map();
 for(const p of o.parts){const key=p.id+'-'+p.name;const prev=map.get(key);
 if(prev){prev.amount+=p.amount;for(let k of ['co2','protein','fiber','kcal','fat','carbs','salt','cost'])prev[k]=prev[k]==null||p[k]==null?null:prev[k]+p[k]}
 else map.set(key,{...p})}
 return [...map.values()];
}
function method(){
 const [a,b]=twins();
 modal('Wie entstehen die Zahlen?',`<p>Die Angaben gelten für jeweils eine Portion. Foodie addiert die Beiträge der Zutaten vor dem Runden. Darum kann sich die Differenz der angezeigten Zahlen leicht vom Ergebnis unterscheiden.</p>
 <p>${explainPair()}</p>
 <p class="hint space">CO₂e fasst die Klimawirkung verschiedener Treibhausgase zusammen. Flächenbedarf, Wasser und Tierwohl sind darin nicht enthalten.</p>
 ${[a,b].map((e,i)=>`<h3 class="space">${i?'Alternative':'Ausgang'} · ${esc(short(e))}</h3>
 <div class="gridPart legend"><b>Zutat</b><span>Menge</span><span>Eiweiß</span><span>CO₂e</span></div>
 ${aggregate(e.o).map(p=>`<div class="gridPart"><span>${esc(p.name)}</span><span>${fmt(p.amount,2)} ${p.unit}</span><span>${p.protein==null?'–':fmt(p.protein)+' g'}</span><span>${p.co2==null?'offen':carbonFormat.format(p.co2)+' g'+(p.proxy?'*':'')}</span></div>`).join('')}
 <p class="small space">${link(e.o.href,'Rezept und Herkunft bei Foodie')}</p>`).join('')}
 <p class="small space">* Näherungswert. Fehlende Beiträge bleiben offen. Eine Klimadifferenz zeigen wir nur bei vollständiger Zuordnung oder wenn genau dieselben Mengen derselben Zutaten fehlen. Eiweißangaben zeigen die Menge. Die Proteinqualität wird separat erläutert.</p>
 <h3 class="space">Datenquellen</h3><p class="small">Lebensmittel und Beispielpreise aus dem Foodie-Bestand. Die Klimafaktoren beziehen sich auf den Einkauf in Deutschland bis zur Supermarktkasse. Fahrt und Zubereitung zu Hause sind nicht eingerechnet.</p>
 ${row('!'+climateSource+'#page=5','ifeu · Ökologische Fußabdrücke','Reinhardt, Gärtner und Wagner, 2020 · Bezugsjahr 2019')+row('!data','Lebensmitteldaten und Zuordnungen','Nährwerte, Preise und Umweltwerte')+row('!grundlagen-proteinqualitaet.html','Eiweißqualität','Aminosäuren und Verdaulichkeit')+row('!eco','Umwelt und Gesellschaft','Fläche, Wasser und Tierwohl')}`);
}


function ingredientPair(){
 const pair=twins();
 // Nur bei demselben Grundgericht und genau einem ersetzten Bestandteil.
 const amounts=pair.map(e=>{const sums={};for(const p of e.o.parts)sums[p.id]=(sums[p.id]||0)+p.amount;return sums});
 const different=amounts.map((list,i)=>Object.entries(list).filter(([id,m])=>Math.abs(m-(amounts[1-i][id]||0))>.00001));
 if(pair[0].g!==pair[1].g||different.some(a=>a.length!==1))return null;
 const items=different.map(([[id,m]])=>({food:foods.find(f=>f.id===String(id)),m}));
 if(items.some(({food:f})=>!f||f.unit!=='g')||items[0].food===items[1].food)return null;
 return items;
}
function foodURL(){
 const items=ingredientPair();
 if(!items)return site('portionen');
 const ids=items.map(x=>+x.food.id);
 const group=Object.entries(portionGroups).find(([,g])=>ids.every(id=>g.ids.includes(id)));
 const [x,y]=items.map(item=>item.m);
 if(group&&x===y&&group[1].sizes.includes(x))return transferURL('portionen/'+group[0],'vergleich',[...ids,x,'werte']);
 // Ein Tausch kann unterschiedliche Mengen oder Lebensmittelgruppen umfassen.
 if([x,y].every(n=>Number.isInteger(n)&&n>=1&&n<=1000))return transferURL('tausch','paar',[...ids,x,y]);
 return site('portionen');
}
function footprint(){
 const items=ingredientPair();
 if(!items||items.some(({food:f})=>f.land==null||f.water==null))return `<h3>Fläche und Wasser</h3><p>Für diese Kombination lässt sich kein verlässlicher Vergleich eines einzelnen Zutatenpaars zeigen.</p><button class="action space" data-pair="gemuesepfanne">Am Beispiel der Gemüsepfanne ansehen</button>`;
 const kinds={'38867':'Hähnchen¹','37935':'Tofu','41981':'Rinderhack','38236':'Sojagranulat','38141':'Ei¹'};
 const factorTxt=items.map(({food:f})=>f.id==='38867'?'¹ Hähnchen im Durchschnitt.':f.id==='38141'?'¹ Ei ohne Schale.':f.status==='Ersatz'?'Näherung über '+esc(f.category)+'.':'').filter(Boolean).join(' ');
 return `<h3>Fläche und Wasser der getauschten Zutaten</h3>
 <div class="landline"><b>Je Portion</b>${items.map(({food:f,m})=>'<b>'+esc(kinds[f.id]||f.title)+'<br>'+fmt(m,1)+' g</b>').join('')}</div>
 ${[['Fläche','land',' m²·a'],['Wasser','water',' l']].map(([n,k,u])=>`<div class="landline"><b>${n}</b>${items.map(({food:f,m})=>'<span>'+carbonFormat.format(f[k]*m/1000)+u+'</span>').join('')}</div>`).join('')}
 <p class="small">Flächen- und Wasseräquivalente berücksichtigen die Art der Flächennutzung und die Wasserknappheit vor Ort. Die Liter sind ein gewichteter Vergleichswert. ${factorTxt} ${link(climateSource+'#page=19','ifeu · Tabelle 7')}</p>`;
}
function environment(){
 return `<section class="beyond"><div><div class="label">${icon('globe')} Umwelt & Gesellschaft</div>
 <h2>Was sagt die Klimazahl nicht?</h2>
 <p>Wie viel Fläche wird beansprucht? Wie knapp ist Wasser am Produktionsort? Auch Arbeitsbedingungen und Tierwohl verdienen einen eigenen Blick.</p>
 ${open('!eco','Umwelt & Gesellschaft ↗')}</div>
 <div class="land">${footprint()}</div></section>`;
}
// Das Kochbuch übernimmt die konkrete Variante im selben Tab.
window.comparedMeal=()=>compared?twins()[1].o:null;
function handle(d,b){
 if(d.go==='hideParts'){
  const selector='[data-expand="'+detailKey+'"]';
  root.querySelector(selector).click();
  root.querySelector(selector).scrollIntoView({block:'start'});
  return true;
 }
 if(d.expand)detailKey=detailKey===d.expand?'':d.expand;
 else if(d.go==='moreResults'){extended=!extended;if(!extended&&!mainKeys.includes(detailKey))detailKey=''}
 else if(d.pair){
  const [id,,i,j]=presets.find(t=>t[0]===d.pair);
  pairIds.splice(0,2,findPlate(id,i),findPlate(id,j));
 }else if(d.reverse)pairIds.reverse();
 else if(d.choosemeal!==undefined){
  pairIds[picking]=Number(d.choosemeal);$('modal').close();
 }
 else return false;
 const jumpToPair=b.closest('.land');
 const oldY=scrollY,oldTop=b.getBoundingClientRect().top;

 const target=d.choosemeal!==undefined?['go','pickMeal/'+picking]:Object.entries(d)[0];
 compared=true;
 window.rememberComparison(twins()[1].o);
 render();
 const matchBtn=[...$('content').querySelectorAll('button')].find(x=>x.dataset[target[0]]===target[1]);
 matchBtn?.focus({preventScroll:true});scrollTo(0,d.expand&&matchBtn?oldY+Math.min(matchBtn.getBoundingClientRect().top-oldTop,0):oldY);
 if(d.expand&&matchBtn&&(matchBtn.getBoundingClientRect().top<105||detailKey&&matchBtn.getBoundingClientRect().top>innerHeight*.44))matchBtn.scrollIntoView({block:'start'});
 if(jumpToPair)$('content').querySelector('.pickHead').scrollIntoView();
 return true;
}


const mainKeys=['carbon','protein','fiber','kcal'];
const allKeys=[...mainKeys,'carbs','fat','salt','cost'];
const metricTitle=k=>k==='carbon'?'Klima · CO₂e':impactNames[k];
function contributionLabel(k,v){
 if(v==null)return 'offen';
 if(v===0)return amountText(k,0);
 if(k==='carbon')return carbonFormat.format(v)+' g';
 if(k==='cost'&&v<.005)return '< 0,01 €';
 if(k==='kcal'&&v<.5)return '< 1 kcal';
 if(k==='salt'&&v<.005)return '< 0,01 g';
 if(!['cost','kcal','salt'].includes(k)&&v<.05)return '< 0,1 g';
 return amountText(k,v);
}
function bars(values,labels,allowed){
 const max=Math.max(0,...values.filter(x=>x!=null));
 return values.map((n,i)=>`<span class="reading"><span>${esc(labels[i])}</span>${allowed&&max&&n!=null?`<span class="ruler"><i style="width:${100*n/max}%"></i></span>`:''}</span>`).join('');
}
function contributions(k){
 const key=k==='carbon'?'co2':k;
 const [a,b]=twins().map(e=>e.o);
 const parts=[a,b].map(o=>new Map(aggregate(o).map(p=>[p.id+'-'+p.name,p])));
 const names=[...new Set(parts.flatMap(map=>[...map.keys()]))];
 const sorted=names.map(id=>parts.map(m=>m.get(id))).sort((x,y)=>Math.max(...y.map(p=>p?.[key]||0))-Math.max(...x.map(p=>p?.[key]||0)));
 const max=Math.max(...sorted.flat().map(p=>p?.[key]||0));
 const anyGap=sorted.flat().some(p=>p&&p[key]==null);
 const anyProxy=k==='carbon'&&sorted.flat().some(p=>p?.proxy&&p.co2!=null);
 return `<div class="parts" id="detail-${k}">
 <h3>${k==='carbon'?'Welche Zutaten prägen die Klimabilanz?':impactNames[k]+' nach Zutaten'}</h3>
 <div class="partLine partHead"><span>${k==='carbon'?'CO₂e je Portion':'Je Portion'}</span>${twins().map(e=>`<span>${esc(twins()[0].g===twins()[1].g&&e.o.label?variant(e):short(e))}</span>`).join('')}</div>
 ${sorted.map(pair=>`<div class="partLine"><span>${esc((pair[0]||pair[1]).name)}<small>${[...new Set(pair.filter(Boolean).map(p=>fmt(p.amount,2)+' '+p.unit))].join(' → ')}</small></span>
 ${pair.map(p=>!p?'<span>–</span>':`<span class="reading"><span>${esc(contributionLabel(k,p[key]))}${k==='carbon'&&p.proxy&&p.co2!=null?'*':''}</span>
 ${p[key]!=null&&max?`<span class="ruler"><i style="width:${p[key]/max*100}%"></i></span>`:''}
 </span>`).join('')}</div>`).join('')}
 <p class="fine">Alle Balken hier haben dieselbe Skala.${k==='carbon'?' Angaben in g CO₂e.':''} Ein Strich bedeutet, dass die Zutat fehlt.${anyProxy?' * Näherung.':''}${anyGap?' „Offen“ heißt, dass der Wert unbekannt ist.':''}</p>
 ${open('sourceNotes','Quellen und Rechenweg')+open('hideParts','Zuklappen ↑')}</div>`
}
function rows(){
 const [a,b]=twins().map(e=>e.o);
 const swapped=ingredientPair();
 const [left,right]=twins();
 const heads=[left,right].map((entry,i)=>{
  const name=left.g===right.g&&entry.o.label?entry.o.label:titleFor(entry);
  return `<span>${esc(name)}${swapped?`<small>${fmt(swapped[i].m,2)} g</small>`:''}</span>`;
 }).join('');
 return `<div class="results">
 <div class="metricLine colNames"><span>Je Portion</span>${heads}<span>Änderung</span></div>
 ${(extended?allKeys:mainKeys).map(k=>{
  const delta=diffText(a,b,k),openNow=k===detailKey;
  const direction=k!=='carbon'?'':delta.startsWith('−')?'lower':delta.startsWith('+')?'higher':'';
  return `<button type="button" class="metricLine" data-expand="${k}" data-result="${k}" aria-label="${metricTitle(k)}, Ausgang ${amount(a,k)}, Alternative ${amount(b,k)}, Änderung ${delta}. Zutaten ${openNow?'ausblenden':'zeigen'}" aria-expanded="${openNow}" ${openNow?'aria-controls="detail-'+k+'"':''}>
  <span class="metricTitle"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>${metricTitle(k)}</span>
  ${bars([a,b].map(o=>measure(o,k)),[a,b].map(o=>amount(o,k)),comparable(k,a,b))}
  <strong class="${direction}">${delta}</strong></button>${openNow?contributions(k):''}`
 }).join('')}
 </div><div class="resultActions">${open('moreResults',extended?'Weniger Werte ↑':'Auch Kohlenhydrate, Fett, Salz und Kosten ↓')}</div>`
}
function plateComparison(){
 const [a,b]=twins().map(e=>e.o);
 const dc=diffText(a,b,'carbon'),dp=diffText(a,b,'protein');
 const transfer=foodURL();
 const explain=dc==='offen'?'Klima nicht direkt vergleichbar':dc.endsWith('gleich')?'Ähnliche Klimawirkung':dc.startsWith('−')?'Weniger Treibhausgase':'Mehr Treibhausgase';
 return `<section class="pickHead" tabindex="-1"><h2>Was ändert sich pro Portion?</h2>${switcher()}</section>
 <div class="pairBox"><div class="plates">${plateButtons()}${halfSwap()}<p class="pairText">${explainPair()}${container.parentNode?.id==='exampleFull'&&!ingredientPair()?' Unter „Lebensmittel“ kannst du einzelne Zutaten frei vergleichen.':''}</p>
 <div class="readingNote" role="status"><strong>${explain}${dp.startsWith('−')?' und weniger Eiweiß':dp.startsWith('+')?' und mehr Eiweiß':dp==='offen'?'':', ähnlich viel Eiweiß'}</strong>
 <p class="meaning">Ob du mehr Eiweiß brauchst, hängt davon ab, wie viel du über den Tag bereits zu dir nimmst.</p>
 ${open('need','Meinen Bedarf einordnen '+icon('go'))}</div></div>
 <div class="detailsSide"><p class="tapHint">${icon('compare')} Wert wählen und Zutaten vergleichen</p>${rows()}${dc==='offen'?'':'<div class="key meaning"><span class="lower">− weniger</span><span class="higher">+ mehr</span> Treibhausgase</div>'}${note()}
 ${transfer===site('portionen')?'':`<a class="foodJump" data-food-pair href="${esc(transfer)}">Die beiden Zutaten einzeln vergleichen →</a>`}</div></div>`
}


function render(){
 root.innerHTML=`<div class="impact mix">${plateComparison()}${environment()}${after()}</div>`;
 const tab=shadow.querySelector('#areaBar a:last-child');
 if(tab&&container.parentNode?.id==='exampleFull')tab.href=foodURL();
 for(const a of root.querySelectorAll('[data-recipe]'))a.addEventListener('click',plates[+a.dataset.recipe].o.open);
}
function show(id){
 if(dialog.open)dialog.close();
 if(id==='start'&&foodLocation.hash!=='#einstieg')return;
 if(id==='start'||id==='vergleichen'){
  if(id==='vergleichen')compared=true;
  refresh();
  if(id==='vergleichen')window.rememberComparison(twins()[1].o);
  shadow.getElementById(id==='start'?'exampleStart':'exampleFull').append(container);
  render();
 }
}
ui.addEventListener('input',e=>{
 if(e.target.id==='mealquery')$('mealResults').innerHTML=mealResults(e.target.value);
});
ui.addEventListener('click',e=>{
 const a=e.target.closest('a[data-recipe],a[data-food-pair],a[data-half-swap]');
 if(a){
  if(!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){
   e.preventDefault();compared=true;window.rememberComparison(twins()[1].o);visitURL(new URL(a.href));
  }
  return;
 }
 const b=e.target.closest('button');
 if(!b){
  if(e.target===dialog){
   const r=dialog.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  }
  return;
 }
 const d=b.dataset;
 if(d.close!==undefined)return dialog.close();
 if(handle(d,b))return;
 const [key,id]=(d.go||'').split('/');
 if(key==='sourceNotes')method();
 if(key==='pickMeal')chooseMeal(+id);
 if(key==='need')visit('#bedarf');
 if(key==='takeMeal'){
  if(window.addComparisonPortion(plates[+id].o.key))window.openDayPlan();
 }
});
return {show,foodURL,icon};
})();
