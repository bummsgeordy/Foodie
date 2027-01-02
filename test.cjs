// Rechentests für die mitgelieferte Website. Kein Netzwerk und keine externen Pakete.
// Der kleine DOM-Ersatz prüft Initialisierung und Rechenwege, nicht das Layout.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const materia=require('./src/materia/daten.cjs');
const html=require('./src/etikett/build.cjs').withDrinks(materia.anwenden(fs.readFileSync(__dirname+'/foodie.in','utf8')));
assert.match(html,/<h1 id="everydayTitle">6 kurze Antworten zum Alltag<[/]h1>[^]*?<h2>Was spricht für eine pflanzenbetonte Ernährung[?]<[/]h2>/);
for(const id of ['diet','group']){
 const options=html.split('<select id="'+id+'"')[1].split('</select>')[0];
 assert.ok(options.includes('<option value="plant">Vegan</option>'));
 assert.ok(options.includes('<option value="veg">Vegetarisch</option>'));
}
 assert.match(html, /data-impact="kalender"><div id="calendar"[^>]*><label>Monat<select id="month"/);
 assert.match(html, /data-impact="tabelle" id="allEco">[^]*?<div id="envTable"/);
assert.match(html,/data-impact="chain"><div id="frExplorer"><[/]div><div id="chainModel">/);
assert.doesNotMatch(html,/EF-Gesamtwert|µPt|[.]ef\b/);
// Inhalte und Vergleiche sind auch ohne Klick sichtbar.
assert.match(html,/<select id="wdFactor">[^]*?<option value="7700" selected>/);
const summaries=[...html.matchAll(/<details([^>]*)><summary>(.*?)<\/summary>/g)];
assert.match(html,/id="focusHint">„Balance“ ist meine Voreinstellung/);
assert.match(html,/<summary>Wie entsteht die Reihenfolge\?[^]*?Reihenfolge der anderen ändern/);
for (const name of ['Wie wird gerechnet?', 'Weitere Nährstoffe und Umweltwerte',
 'Was bedeuten die fünf Werte?',
 'Weitere Nährwerte und Umweltwirkungen', 'Was steckt in den Zahlen?', 'Übliche Mengen und Proteinqualität',
 'Fünf Umweltwirkungen für dieselbe Portion', 'Weitere Nährstoffe der Mahlzeit', 'Aminosäuremuster der Mahlzeit',
 'Gewichte und Annahmen','Hinweise zu Zutaten und Hygiene','Filter, Preise &amp; Portionen','Einkaufsliste und Zubereitung', 'Weitere Nährstoffe und Aminosäuren', 'Formeln und Tagesziel',
 'Was steckt in den fünf Phasen?',
 'Woran erkenne ich belastbare Nachweise?', 'Was verraten Eiercode und Zutatenliste?']) {
 assert.match(summaries.find(m=>m[2]===name)?.[1]||'',/\bopen\b/,name);
}
for (const name of ['Alle Produktquellen','Teilen und Datenschutz','Einzelbelege und Datenqualität der aktuellen Gruppe']){
 const item=summaries.find(m=>m[2]===name);
 assert.ok(item&&!item[1].includes('open'),name);
}
for(const meal of ['tag','fruehstueck','mittag','snack','abend']){
 const image=fs.readFileSync(__dirname+'/portionen-'+meal+'.webp');
 assert.equal(image.toString('ascii',8,12),'WEBP');
}
const foot=fs.readFileSync(__dirname+'/orientierung/inhalt.in','utf8').split('<footer>')[1].split('</footer>')[0];
for (const term of ['data-live="autor"', 'https://engert.me/', 'https://github.com/bummsgeordy/Foodie/issues', 'medizinische Beratung', 'Gesundheitsdaten']) assert.ok(foot.includes(term),term);
assert.doesNotMatch(foot,/>\s*@[a-z]|Konzept und Redaktion/i);
const parts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(parts.length,4);
const layout=html.split('<script>')[0]+fs.readFileSync(__dirname+'/src/etikett/inhalt.html','utf8');
const ids=[...layout.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,new Set(ids).size);
const destinations=[...html.matchAll(/<section id="([a-z]+)"(?: hidden)?>/g)].map(x=>x[1]);
assert.equal(destinations.length,21);
assert.equal(html.split('class="oneLine"').length-1,19);
assert.match(html,/<div id="practice">\s*<p class="oneLine">[^<]+<\/p>\s*<div id="mealChoices"/);
assert.doesNotMatch(html,/Pareto-Auswahl|Alle Pareto-Optionen|Überboten von|Dunkel bedeutet viel/);
assert.match(html,/Lieber selten/);
assert.match(html,/Wenn du Fisch isst/);
assert.equal(fs.readFileSync(__dirname+'/eiweissquellen.webp').toString('ascii',8,12),'WEBP');
const defaultValues={wdProtein:37935,wdVeg:38205,wdSwap:60,wdPair:0,wdPairScale:1,wdPortion:75,wdKcal:42,wdMl:330,wdOwn:200,wdFactor:7700,wdDrink:"cola",dishBasis:'portion',dishPeople:1,dishMetric:'c',cutFood:0,diet:'veg',journey:'1',role:'haupt',viewP:'short',scatterAxis:'c',chainPick:'climate',ecoAxis:'water',freq:3,hBase:'m',hSet:'base',hGroup:'start',scope:'all',dailyP:80,dailyK:2000,target:19,domain:60,limit:10,scale:'log'};
const els={};
function element(id){
 return {id,value:defaultValues[id]??'',validity:{valid:true},setAttribute(){},addEventListener(){},showModal(){},close(){},insertAdjacentHTML(){},querySelectorAll(){return []},querySelector(){return element('stub')},get innerHTML(){return this.str||''},set innerHTML(s){this.str=String(s);for(const [,newID] of this.str.matchAll(/\bid="([^"]+)"/g))els[newID]=element(newID)}}
}
for(const id of ids)els[id]=element(id);
const events={};
const document={getElementById(id){assert.ok(els[id],'Unbekannte ID '+id);return els[id]},querySelectorAll(){return []},addEventListener(name,fn){events[name]=fn}};
const db=new Map();
const localStorage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
const env={book:require('./src/kueche/bekannt.json'),routeNames:Object.keys(require('./wege.json')),console,document,events,setTimeout(){},clearTimeout(){},window:{localStorage,addEventListener(){},scrollTo(){},matchMedia(){return {matches:true,addEventListener(){}}}},location:{hash:'',href:'https://foodie.engert.me/'},URL,URLSearchParams,pageState:()=>null,urlOf:hash=>new URL(hash,'https://foodie.engert.me/'),innerWidth:1000,assert,destinations};
parts[3]=parts[3].replace(/\}\)\(\);\s*$/,`
{
 const e=explorer;
 assert.equal(Object.keys(tryNext).length,20);
 assert.ok(destinations.every(id=>id==='einstieg'||tryNext[id]));
 assert.ok(profile.Balance.every(x=>x>0));
 assert.ok(profile['Herz & Blutdruck'][4]>0);
 assert.equal(profile['Nur Nährwerte'][1]+profile['Nur Nährwerte'][5],0);
 assert.equal(heatTone('ca'),'more');assert.equal(heatTone('s'),'less');assert.equal(heatTone('e'),'neutral');
 assert.ok($('nutrientTable').innerHTML.includes('EPA und DHA'));
 assert.match($('nutrientTable').innerHTML,/dailyPart/);
 assert.deepEqual(goals.map((k,i)=>+$('w'+i).value),profile.Balance);
 assert.match($('winners').innerHTML,/dailyPart/);
 assert.equal(board.front[0].f.id,6);
 assert.match(dailyPart('s',3),/>50 %</);
 assert.match(dailyPart('b',30),/>100 %</);
 assert.match(dailyPart('s',9),/>150 %</);
 assert.match(dailyPart('s',.01),/&lt;1 %/);
 assert.equal(dailyPart('s',null),'');
 assert.match(dailyPart('f',10),/>45 %</);
 $('dailyK').value=1800;
 assert.match(dailyPart('f',10),/>50 %</);
 assert.match(dayKey(),/20,0 g/);
 $('dailyK').value=2000;
 assert.equal(readPreferences(window.localStorage),null);
 assert.equal(climateWater([{parts:{c:1,water:10}},{parts:{c:2,water:null}}]),'');
 assert.equal(mapPanel.hidden,true);
 mapButton.onclick();assert.equal(mapPanel.hidden,false);
 mapButton.onclick();assert.equal(mapPanel.hidden,true);
 assert.equal(sitePages.length,6);
 assert.deepEqual([...sitePages.map(([id])=>id)],['einstieg','alltag','start','ernaehrung','gesundheit','umwelt']);
 const mapLinks=[...$('siteLinks').innerHTML.matchAll(/href="#([a-z]+)"/g)].map(m=>m[1]);
 assert.equal(JSON.stringify(mapLinks.sort()),JSON.stringify(routeNames.sort()));
 assert.equal(pageIndex.size,40);
 // Das Kochbuch muss unabhängig von der Aufteilung auf Kochschritte exakt dieselben Mengen enthalten.
 const grams=rows=>Object.entries(rows.reduce((acc,[i,m])=>{acc[i]=(acc[i]||0)+m;return acc},{}))
   .map(([i,m])=>[i,Math.round(m*10000)]).sort();
 for(const dish of menus)for(const [i,variant] of dish.variants.entries()){
  const entry=book.find(x=>x.family===dish.slug&&x.variant===i);
  assert(entry,dish.slug+' '+i);
  assert.deepEqual(grams(entry.nodes.flatMap(x=>x.add)),grams([...dish.base,...variant[1]]),entry.id);
 }
 assert.equal(pageIndex.get('ernaehrung').page[1],'Grundlagen');
 assert.equal(pageIndex.get('gerichte').page[1],'Fünf Gerichte in 15 Varianten');
 assert.equal(pageIndex.get('vergleich').group[0],'start');
 assert.equal(pageIndex.get('teller').group[0],'start');
 assert.equal(pageIndex.get('preise').group[0],'alltag');
 assert.equal(document.title,'Foodie · Ernährung verstehen. Bewusst entscheiden. Genussvoll essen.');

 assert.match($('homeResult').innerHTML,/Spaghetti Bolognese/);
 for(const d of menus){
  $('homeTabs').onclick({target:{dataset:{dish:d.slug}}});
  const body=$('homeResult').innerHTML;
  assert.ok(body.includes(d.title)&&$('homeNotes').innerHTML.includes(d.title));
  assert.equal($('homeRecipe').href,'#gerichte/'+d.slug);
  assert.equal((body.match(/<td /g)||[]).length,18);
  assert.equal((body.match(/class="dailyPart/g)||[]).length,9);
  assert.equal($('homeNotes').innerHTML.includes('tradeWater'),d.slug!=='grill');
  assert.equal(climateWater(plansFor(d)).includes('tradeWater'),d.slug!=='grill');
  for(const v of d.variants){
   const parts=plan(d,v).parts;
   for(const k of ['p','b','s','f','cost','c'])assert.ok(body.includes(F(parts[k],['p','b','f'].includes(k)?1:2)));
  }
  assert.ok(!/undefined|NaN|Infinity/.test(body+$('homeNotes').innerHTML));
 }
 for(const [id,anchors] of Object.entries(sectionsByPage))for(const [slug] of anchors){
  location.hash='#'+id+'/'+slug;route();assert.ok($('pageLinks').innerHTML.includes(location.hash))
 }
 for(const [id,{group}] of pageIndex){
  location.hash='#'+id;route();
  if(group[4])for(const [child] of group[4])assert.ok($('pageLinks').innerHTML.includes('#'+child));
 }
 console.log('Navigation mit sechs Hauptthemen, 38 Zielen und Abschnittslinks geprüft');
 location.hash='#start';route();assert.equal($('pageLinks').hidden,false);
 showHomeDish('spaghetti');
 const valid=(n,v)=>{for(const k of ['out','why','controls','hint','more'])assert.ok(v[k]&&!/NaN|undefined|Infinity|\\[object Object\\]/.test(v[k]),n+' '+k+' '+v[k].slice(0,120))};
 assert.equal(e.order.length,19);
 for(const g of Object.values(portionGroups))for(const id of g.ids){
  const r=e.data(id,g.m);
  for(const k of ['c','fat','kh','f'])assert.equal(r[k],calc(find(id),k,g.m));
 }
 assert.equal(e.data(38618,30).c,180);
 assert.equal(e.data(1,30).c,30);
 // Französisches Modell für die Haupttabelle. Bei fehlenden Angaben kein Nullbalken.
 const gouda=e.data(38277,30),hummus=e.data(43318,30);
 assert.ok(Math.abs(gouda.carbon-163.815447)<1e-8&&Math.abs(hummus.carbon-38.140506)<1e-8);
 assert.ok(Math.abs(gouda.water-18.6236607)<1e-8&&Math.abs(hummus.water-95.241318)<1e-8);
 assert.equal(hummus.c,null);
 for(const a of portionGroups.brot.ids)for(const b of portionGroups.brot.ids)for(const unit of ['mass','protein']){
  e.cfg[33]={a,b,m:30,unit};
  const v=e.draw(33);
  valid(33,v);
  const primary=v.out.split('<details')[0];
  assert.ok(primary.includes('Wasserknappheit')&&!primary.includes('k. A.'));
  const mass=unit==='mass'?30:30*find(a).p/find(b).p;
  const headers=primary.split('<thead>')[1].split('</thead>')[0];
  const weights=Array.from(headers.matchAll(/<strong>([0-9.,]+) g<\\/strong>/g),([,g])=>Number(g.replaceAll('.','').replace(',','.')));
  assert.equal(weights.length,2);
  assert.equal(weights[0],30);
  assert.ok(Math.abs(weights[1]-mass)<=.050001);
  assert.ok(primary.includes('AGRIBALYSE 4.0')&&primary.includes('Quelldaten'));
 }
 delete e.cfg[33];
 e.cfg[19]={group:'bowl',a:38683,b:38285};
 const incomplete=e.draw(19);
 assert.match(incomplete.why,/Skyr/);
 assert.ok(!incomplete.out.includes('class="vxbar"'));
 delete e.cfg[19];
 location.hash='#visualisierungen';route();
 assert.ok($('vxDetail').hidden&&!$('vxBrowse').hidden);
 const links=[...$('vxAll').innerHTML.matchAll(/href="(#visualisierungen\\/[a-z-]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(links).size,19);
 assert.equal($('vxAll').innerHTML.split('<svg ').length,20);
 assert.doesNotMatch($('vxAll').innerHTML,/NaN|undefined|Infinity|<b>\\d/);
 assert.doesNotMatch($('vxPick').innerHTML,/<option[^>]*>\\d/);
 for(const [i,n] of e.order.entries()){
  location.hash=links[i];route();
  assert.ok(!$('vxDetail').hidden&&$('vxBrowse').hidden);
  assert.equal($('vxPick').value,String(n));
  assert.doesNotMatch($('vxTopic').textContent,/\\d/);
  location.hash='#visualisierungen/'+String(n).padStart(2,'0');route();
  assert.equal($('vxPick').value,String(n));
 }

 for(const n of [3,12,15,23]){
  const v=e.draw(n);
  assert.ok(v.out.includes('<details class="vxdet" open>'));
  if(n===15){
   const count=portionGroups.haupt.ids.filter(id=>e.data(id,100).quality!=null).length;
   assert.equal(v.out.split('class="vxAASRank"').length-1,count);
   assert.equal(v.out.split('class="aaLine"').length-1,count*9);
  }
  delete e.cfg[n];
 }
 assert.ok(!e.order.includes(36));
 assert.ok(!links.includes('#visualisierungen/unterschiede'));
 for(const n of [5,6,7,42])delete e.cfg[n];
 const priority=e.draw(42);
 assert.match(priority.hint,/100 g und je 100 kcal/);
 assert.equal(priority.out.split('data-vgoal=').length-1,5);
 for(const key of ['protein','e','cost','d','carbon']){
  e.cfg[42]={key,m:150};const ranked=e.draw(42);
  assert.equal(ranked.out.split('class="vxRank"').length-1,portionGroups.haupt.ids.length);
  const a=portionGroups.haupt.ids.map(id=>e.data(id,150)).sort((x,y)=>['d','protein'].includes(key)?y[key]-x[key]:x[key]-y[key]);
  assert.ok(ranked.out.split('class="vxRank"')[1].includes('data-vfood="'+a[0].id+'"'));
  if(key==='d')assert.ok(ranked.out.includes(F(a[0].d,1)+' g'));
 }
 for(const m of [30,50]){
  e.cfg[5]={m};const v=e.draw(5);
  assert.equal(v.out.split('class="vxSpreadLine"').length-1,3*portionGroups.brot.ids.length);
  assert.ok(v.out.includes(F(e.data(38618,m).cost,2)+' €'));
  assert.ok(v.out.includes(F(e.data(38618,m).e,0)+' kcal'));
 }
 for(const [a,b] of [[41981,37935],[37935,41981],[38683,38683]]){
  e.cfg[6]={a,b,group:a===38683?Object.keys(portionGroups).find(g=>portionGroups[g].ids.includes(a)):'haupt'};
  const v=e.draw(6),x=e.data(a,120),y=e.data(b,120);
  const effects=v.out.split('class="vxDiff"').slice(1);
  assert.equal(effects.length,7);
  ['protein','e','cost','b','s','quality','carbon'].forEach((key,i)=>{
   const diff=(y[key]-x[key])*(['protein','b','quality'].includes(key)?1:-1);
   if(x[key]==null||y[key]==null||diff===0)assert.ok(!effects[i].includes('data-effect'));
   else assert.ok(effects[i].includes(diff>0?'data-effect="better"':'data-effect="worse"'));
  });
 }
 for(const basis of ['600','portion'])for(const metric of ['none','b','co','s','f']){
  e.cfg[7]={basis,metric};const v=e.draw(7);valid(7,v);
  assert.equal(v.out.split('class="vxTrio"').length-1,5);
  assert.equal(v.out.split('class="vxDishLine"').length-1,metric==='none'?15:20);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
   const r=e.recipe(i,j,basis).parts,part=v.out.split('class="vxTrio"')[i+1];
   assert.ok(part.includes(F(r.cost,2)+' €')&&part.includes(F(r.e,0)+' kcal')&&part.includes(F(r.p,1)+' g'));
  }
 }
 for(const n of [5,6,7,42])delete e.cfg[n];
 for(const n of e.order){
  location.hash='#visualisierungen/'+n;route();valid(n,e.draw(n));
  const controls=e.draw(n).controls;
  for(const [,key,options] of controls.matchAll(/<select data-v="([^"]+)">([\\s\\S]*?)<\\/select>/g)){
   for(const [,value] of options.matchAll(/value="([^"]+)"/g)){
    e.choose(key,value);valid(n,e.draw(n));
   }
  }
  // Gleiche Abdeckung für die Schaltflächen, die bisherige Auswahlfelder ersetzen.
  for(const [,value,key] of controls.matchAll(/value="([^"]+)" data-vpick="([^"]+)"/g)){
   e.choose(key,value);valid(n,e.draw(n));
  }
  delete e.cfg[n];
 }
 for(const i of [0,1,2,3,4])for(const j of [0,1,2])for(const basis of ['600','portion']){
  e.cfg[11]={dish:i,variant:j,basis,factor:0};valid(11,e.draw(11));
  // Zwei unabhängig geänderte Mengen, verglichen mit der Summe aller Rezeptzutaten.
  e.cfg[11]={dish:i,variant:j,basis,levels:{0:50,1:150}};
  const adjusted=e.draw(11);valid(11,adjusted);
  const salts=e.recipe(i,j,basis).fs.map(f=>calc(f,'s')??0).sort((a,b)=>b-a);
  const sum=salts.reduce((a,b)=>a+b,0)-salts[0]/2+salts[1]/2;
  assert.ok(adjusted.out.split('vxSaltKey')[0].includes('<b>'+F(sum,2)+' g</b>'),[i,j,basis,sum].join(' · '));
  e.cfg[12]={dish:i,a:j,b:(j+1)%3,basis};valid(12,e.draw(12));
 }
 for(const first of portionGroups.beil.ids)for(const second of portionGroups.trocken.ids)for(const x of [0,44,100]){
  e.cfg[13]={first,second,x};valid(13,e.draw(13))
 }
 for(const g of Object.values(portionGroups)){
  const rows=g.ids.map(id=>e.data(id,g.m)),front=e.frontier(rows);
  for(const a of front)assert.ok(!rows.some(b=>b.protein>=a.protein&&b.cost<=a.cost&&(b.protein!==a.protein||b.cost!==a.cost)));
  assert.ok(front.length);
 }
 for(const p of [37935,38681,41255,45895,38285,38683,6,40199,45370,46106,39798,39702])for(const v of [38205,37929,38203,38211,38529,38192,38433,38256]){
  const a=weightPage.plate(p,v,0),b=weightPage.plate(p,v,80);
  assert.ok(a.e>b.e&&a.b>b.b&&b.ratio>0);
  assert.equal(b.foods.reduce((s,f)=>s+f.m,0),400);
 }
 $('wdUseBread').checked=$('wdUseDrink').checked=true;
 location.hash='#abnehmen';route();assert.match($('wdOutput').innerHTML,/139 kcal/);assert.match($('wdMath').innerHTML,/GL ≈ 42,2/);
 assert.match($('wdCompare').innerHTML,/60 g Roggen&shy;vollkorn&shy;brot/);
 assert.match($('wdCompare').innerHTML,/210 g Tomaten/);
 assert.match($('wdQuality').innerHTML,/2,7 g mehr/);
 for(const [i,gi,gl] of [[0,36,6.318],[1,37,7.16875],[2,39,3.92925],[3,40,7.55],[4,48,22.644],[5,55,17.589],[6,73,42.21225]]){
  $('wdIndex'+i).onclick();
  assert.ok($('wdMath').innerHTML.includes('GI '+gi+'<')&&$('wdMath').innerHTML.includes('GL ≈ '+F(gl)));
  $('wdPortion').value*=2;$('wdPortion').oninput();
  assert.ok($('wdMath').innerHTML.includes('GL ≈ '+F(2*gl)));
 }
 const {days,dayTotals,dailyNeed}=weightPage;
 assert.ok(Math.abs(dailyNeed-2122.0332)<1e-6);
 for(const side of dayTotals)assert.equal(Math.round(side.kcal),Math.round(dailyNeed));
 assert.equal(dayTotals[0].grams,665);
 assert.equal(dayTotals[1].grams,1833);
 assert.ok(Math.abs(dayTotals[0].drink-204.6)<1e-6);
 assert.equal(dayTotals[1].drink,0);
 assert.ok(Math.abs(dayTotals[1].ml/dayTotals[0].ml-2.54)<.01);
 for(const i of [1,2,3,4,0]){
  const [a,b]=i?days.map(d=>d[i-1]):dayTotals;
  assert.equal(Math.round(a.kcal),Math.round(b.kcal));
  assert.ok(b.ml>a.ml&&b.grams>a.grams);
  $('dayView'+i).onclick();
  const figure=$('dayFigure').innerHTML;
  const file='portionen-'+['tag','fruehstueck','mittag','snack','abend'][i]+'.webp';
  assert.ok(figure.includes('src="'+file+'"')&&figure.includes('href="'+file+'"'));
  assert.match(figure,/<img [^>]+alt="[^"]+"/);
  const gauges=[...figure.matchAll(/dayGauge"[^>]*><i style="width:([0-9.]+)%/g)].map(m=>Number(m[1]));
  assert.deepEqual(gauges,[100*a.ml/b.ml,100]);
  assert.ok(figure.includes(F(a.kcal,0)+' kcal')&&figure.includes(F(b.ml/a.ml)+'-mal'));
  assert.equal(($('dayMeals').innerHTML.match(/class="dayPair"/g)||[]).length,i?1:4);
  assert.doesNotMatch(figure,/NaN|undefined|Infinity/);
 }
 assert.match($('wdDaily').innerHTML,/241 kcal weniger/);
 assert.match($('wdTotals').innerHTML,/ kg/);
 assert.ok($('wdTotals').innerHTML.includes(F(241.2*365,0)));
 assert.match($('wdTotals').innerHTML,/0,22/);
 assert.match($('wdTiny').innerHTML,/0,94 kg Fettgewebe/);
 assert.match($('wdScenarios').innerHTML,/8,0 kg/);
 $('wdFactor').value=0;$('wdFactor').onchange();
 assert.doesNotMatch($('wdTiny').innerHTML,/ kg/);
 assert.doesNotMatch($('wdTotals').innerHTML,/ kg/);
 assert.doesNotMatch($('wdScenarios').innerHTML,/ kg/);
 assert.ok($('wdScenarios').innerHTML.includes(F(168*365,0)+' kcal'));
 $('wdFactor').value=7700;$('wdFactor').onchange();
 assert.ok($('wdTotals').innerHTML.includes('0,22'));
 $('wdUseFiber').checked=true;$('wdUseFiber').onchange();
 // 60 g Dinkelvollkornbrötchen statt Weizenbrötchen ergeben 2,52 kcal mehr.
 assert.ok(Math.abs((find(39608).e-find(38113).e)*.6-2.52)<1e-8);
 assert.match($('wdDaily').innerHTML,/239 kcal weniger/);
 $('wdUseDrink').checked=$('wdUseBread').checked=false;$('wdUseBread').onchange();
 assert.match($('wdDaily').innerHTML,/3 kcal mehr/);
 $('wdUseFiber').checked=false;$('wdUseFiber').onchange();assert.match($('wdDaily').innerHTML,/0 kcal Änderung/);
 $('wdUseDrink').checked=true;
 for(const [key,n] of Object.entries({cola:139,milk:132,mate:100,orange:86,apple:92,beer:200,coffee:66,custom:0})){
  $('wdDrink').value=key;$('wdDrink').onchange();
  assert.ok($('wdOutput').innerHTML.includes(n+' kcal weniger pro Tag'));
 }
 $('wdMl').value=400;$('wdKcal').value=42;$('wdKcal').oninput();assert.match($('wdDaily').innerHTML,/168 kcal weniger/);
 $('wdManual').onclick();$('wdOwn').value=100;$('wdOwn').oninput();
 assert.match($('wdDaily').innerHTML,/100 kcal weniger/);
 for(const x of ['700','3.000','36.500','0,09','0,39','4,7'])assert.ok($('wdTotals').innerHTML.includes(x),x);
 $('wdFactor').value=9440;$('wdFactor').onchange();assert.ok($('wdTotals').innerHTML.includes('0,32'));
 assert.equal($('wdScenarios').innerHTML.split('class="wdScenario"').length-1,4);
 assert.ok($('wdScenarios').innerHTML.includes('6,5 kg'));
 $('wdOwn').value='';$('wdOwn').oninput();assert.match($('wdDaily').innerHTML,/prüfen/);
 $('wdAuto').onclick();assert.match($('wdDaily').innerHTML,/168 kcal weniger/);
 $('wdMl').value='';$('wdMl').oninput();assert.match($('wdDaily').innerHTML,/prüfen/);
 $('wdDrink').value='cola';$('wdDrink').onchange();
 for(let i=0;i<weightPage.fiberPairs.length;i++){$('wdPair').value=i;$('wdPair').onchange();assert.equal($('wdPairInfo').textContent, weightPage.fiberPairs[i][3]+' · je '+weightPage.fiberPairs[i][0]+' g.');assert.doesNotMatch($('wdQuality').innerHTML,/undefined|NaN/)}
 assert.equal(find(6).n,'Tempeh');assert.ok(aaRows.includes(find(6)));assert.equal(find(6).b,6.2);assert.equal(find(6).s,.0225);
 location.hash='#start';route();
}

assert.deepEqual(chainData.climate[2],[936,848,147,132,804]);
assert.equal(chainData.climate[2].reduce((a,b)=>a+b),2867);
assert.equal(chainData.land[2].filter(v=>v==null).length,3);
assert.equal(calendar.length,34);
const availableIn=m=>calendar.filter(d=>inSeason(d,m)).map(d=>d[0]);
assert.equal(availableIn(12).length,17);
assert.equal(availableIn(3).length,15);
for(const m of [4,5])assert.ok(availableIn(m).includes('Zwiebeln'));
for(const [name,months] of [['Rosenkohl',[1,2,9,10,11,12]],['Tomaten',[5,6,7,8,9,10]],['Feldsalat',[1,2,3,12]],['Grünkohl',[1,2,3,10,11,12]]]){
 for(let m=1;m<=12;m++)assert.equal(availableIn(m).includes(name),months.includes(m));
}
assert.equal(aaRows.length,89);
const iceberg=find(38529);
assert.ok(!aaRows.includes(iceberg));
assert.equal(iceberg.phe,null);
assert.equal(amino([iceberg,find(38575)]),null);
assert.ok(amino([{...iceberg,m:0},find(38575)]));
assert.match(mealProfile([iceberg]),/Kein vollständiges Aminosäuremuster/);
assert.ok(extrasDetail(iceberg).includes('Phenylalanin</span><b>Wert wird geprüft'));
assert.match(correctionNote(iceberg),/Abschnitt 7[.]6/);
assert.match(correctionNote(find(38563)),/Calciumwert/);
assert.equal(calc(find(38563),'ca',25),63.5);
assert.equal(calc(find(40096),'e',150),189.6);
assert.equal(find(18).lys,7.1);
assert.equal(find(18).s,.33);
assert.equal(find(22).p,14.9);
assert.equal(find(13).ca,120);
assert.equal(find(15).b12,2.5);
assert.ok(find(7).kh==null);
assert.equal(envRows.length,27);
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8,String(x)+' ≠ '+y);
const ch=find(38618),rf=find(1);
near(calc(ch,'c',30),180);near(calc(rf,'c',50),50);
near(calc(rf,'s',50)-calc(ch,'s',30),0.414925);
near(calc(find(37935),'prim'),.36);near(calc(find(37935),'water'),840);
near(calc(find(37935),'land'),.06);near(calc(find(40199),'rock'),24);
assert.equal(num(24,'rock'),'≈ 24');
assert.equal(num(.36,'rock'),'≈ 0,36');
assert.equal(climateText(1104),'≈ 1.100');assert.equal(climateText(0),'0');assert.equal(climateText(null),'–');
assert.equal(climateText(.0048),'≈ 0,0048');
for(const role of Object.keys(portions)){
 const fs=listRole(role);
 for(const weights of Object.values(profile))for(const direct of [false,true]){
  const choices=pareto(fs,weights,direct);
  const all=[...choices.valid,...choices.missing].map(x=>x.f.id);
  assert.equal(fs.length,all.length);
  assert.equal(new Set(all).size,fs.length);
  for(const f of fs){
   const unknown=goals.some((key,i)=>weights[i]>0&&(calc(f,key)==null||key==='c'&&direct&&!!f.proxy));
   assert.equal(choices.missing.some(x=>x.f.id===f.id),unknown);
  }
 }
}
const comparison=pareto(listRole('haupt'),profile.Balance,false);
const tags=highlights(comparison.valid,comparison.active);
assert.ok(comparison.valid.some(x=>x.f.id===38648));
assert.doesNotMatch(tags(find(38648)),/Salz/);
assert.doesNotMatch(tags(find(40199)),/CO₂e/);
assert.match(tags(find(6)),/CO₂e/);
assert.match(foodHint(6),/B₁₂/);assert.match(foodHint(37935),/Gerinnungsmittel/);
assert.equal(totalOf([ch,rf],'b'),null);
assert.equal(diff(ch,rf,'b'),null);
assert.equal(amino([rf]),null);
const bul=find(38917),lin=find(38575),mi=amino([{...bul,m:55},{...lin,m:70}]);
near(mi.ratios[3],100000*(.339*.55+1.89*.70)/((12.4*.55+23.357*.70)*48));
assert.equal(amino([bul,{...lin,m:0}]).score,amino([bul]).score);
assert.ok(mi.score>amino([bul]).score);
console.log('Aminosäuren',mi.lim,mi.score);
for(const [r] of Object.entries(portions)){
 const a=listRole(r);
 for(const [preset,w] of Object.entries(profile)){
  const q=pareto(a,w,false);
  assert.equal(q.missing.length+q.valid.length,a.length);
  assert.ok(q.valid[0]?.front,r+' '+preset);
  for(const x of q.valid)assert.ok(x.front||x.by);
  assert.equal(q.front.map(x=>x.f.id).sort().join(),pareto(a,w.map(x=>x?1:0),false).front.map(x=>x.f.id).sort().join());
  if(r==='haupt'||preset==='Balance')console.log(r,preset,q.valid.length,q.front.length,q.front.slice(0,3).map(x=>x.f.n));
 }
}
let w=[1,1,0,0,0,0],v=[{p:5,c:1,m:100},{p:6,c:1,m:100},{p:6,c:1,m:100},{p:12,c:2,m:100},{p:20,c:null,m:100}].map((x,i)=>({...x,n:String(i)}));
assert.equal(pareto(v,w,false).front.length,3);assert.equal(pareto(v,[1,0,0,0,0,0],false).front.length,1);
assert.ok(!pareto(listRole('brot'),w,true).valid.some(x=>x.f.proxy));
assert.equal(pareto(v,[0,0,0,0,0,1],false).valid.length,0);
for(const k of Object.keys(chainData)){$('chainPick').value=k;chain();assert.ok(!$('stages').innerHTML.includes('NaN'))}
$('hComplete').onclick();
for(const s of Object.keys(hSets)){$('hSet').value=s;$('hGroup').value='all';heat();assert.ok(!/NaN|undefined/.test($('nutrientTable').innerHTML))}
// Für alle 119 Lebensmittel alle Felder genau einmal, auch die Umweltwerte.
$('hComplete').onclick();
assert.equal(($('nutrientTable').innerHTML.match(/<tbody>/g)||[]).length,allGroups.length);
assert.equal(($('nutrientTable').innerHTML.match(/<th scope="row">/g)||[]).length,119*allGroups.length);
const allFields=allGroups.flatMap(([,ks])=>ks);
assert.equal(new Set(allFields).size,allFields.length);
for(const k of [...Object.values(hSets).flatMap(([,ks])=>ks),'cost',...ecoKeys])assert.ok(allFields.includes(k),k);
assert.doesNotMatch($('nutrientTable').innerHTML,/NaN|undefined|Infinity/);
$('hComplete').onclick();
for(let k of ['b','c','e','s','cost']){$('scatterAxis').value=k;drawHome();assert.ok(!/NaN|undefined/.test($('bubble').innerHTML))}
// Einheiten und persönliche Portionen über mehrere Ansichten hinweg.
setW('Klima');assert.match($('winners').innerHTML,/dailyPart/);assert.ok($('compactChoice').innerHTML.includes('Tempeh'));
goals.forEach((g,i)=>$('w'+i).value=0);rankP();
assert.ok($('compactChoice').innerHTML.includes('mindestens ein Ziel'));
assert.equal($('winners').innerHTML,'');
setW('Balance');
$('role').value='brot';custom.brot1=67;
$('diet').value='plant';$('showPortionHeat').onclick();
assert.equal($('hGroup').value,'mine');
assert.ok($('nutrientTable').innerHTML.includes('data-info="1" data-portion="67"'));
assert.ok(!$('nutrientTable').innerHTML.includes('data-info="38618"'));
$('hBase').value='100';heat();assert.ok($('nutrientTable').innerHTML.includes('data-info="1" data-portion="100"'));
$('diet').value='veg';custom={};$('role').value='haupt';
const press=dataset=>events.click({target:{closest(){return {dataset}}}});
press({info:'1',portion:'50'});
assert.ok($('content').innerHTML.includes('data-add="1" data-portion="50"'));
assert.ok($('content').innerHTML.includes('9,5 g Protein'));
press({add:'1',portion:'50'});
assert.equal(meal.length,1);assert.equal(meal[0].m,50);
near(sum('p'),9.5);near(sum('c'),50);
assert.equal(find(1).m,120);
assert.ok($('mealAA').innerHTML.includes('Taifun Räuchertofu'));
loadMeal('pfanne');
assert.ok($('mealAA').innerHTML.includes('Brokkoli'));
assert.ok(!$('mealAA').innerHTML.includes('Rapsöl'));
loadMeal('muesli');
assert.equal(($('mealAA').innerHTML.match(/class="aaLine"/g)||[]).length,9);
assert.equal(($('mealNutrients').innerHTML.match(/<dt>/g)||[]).length,26);
near(amino([bul,lin,find(38746)]).score,amino([bul,lin]).score);
assert.ok(mealProfile([find(38746)]).includes('kein Protein'));
assert.ok(nutrientLine([rf],'b12').includes('Fehlt für'));
assert.ok(nutrientLine([find(38746)],'b12').includes('0,00 µg'));
for(const f of foods){
 const portion={...f,m:31};
 const card=mealProfile([portion])+extraGroups.map(([,keys])=>keys.map(k=>nutrientLine([portion],k)).join('')).join('');
 assert.ok(!/NaN|undefined|Infinity/.test(card),f.n)
}
window.reportMeal(false);assert.ok($('mealDetails').hidden);
assert.equal($('mealAA').innerHTML,'');
console.log('Portionsübergabe, Nährstoffsummen und Mahlzeitenprofile geprüft');
drawEco();assert.ok(!/NaN|undefined/.test($('ecoPlot').innerHTML));
// Packungsgrenzen, Abtropfgewicht und notwendige Stückzahlen
assert.equal(packageLine(45895,240).packs,1);
assert.equal(packageLine(45895,241).packs,2);
assert.equal(packageLine(45895,241).rest,239);
assert.equal(packageLine(38141,550).packs,1);
assert.equal(packageLine(38141,551).packs,2);
near(packageLine(45895,120).cash,1.89);
near(packageLine(45895,120).used,.945);
assert(matchingGaps(menus[2].variants.map(v=>plan(menus[2],v)),'b'));
assert(!matchingGaps(menus[2].variants.map(v=>plan(menus[2],v,true)),'b'));
assert(!matchingGaps(menus[4].variants.map(v=>plan(menus[4],v)),'b'));
// Varianten, Zutaten, Preise, Kataster und Übernahme in die individuelle Mahlzeit.
assert.equal(menus.length,5);
assert.equal(new Set(menus.map(d=>d.slug)).size,5);
assert.equal(cuts.length,11);
assert.equal(cuts.flatMap(c=>c.ids).length,28);
assert.equal(new Set(cuts.flatMap(c=>c.ids)).size,28);
for(const [i,c] of cuts.entries()){
 assert.equal(c.weights.length,3);
 for(const id of c.ids){
  location.hash='#fleisch/'+id;route();
  assert.equal(+$('cutPrep').value,id);
  assert.equal(find(id).cut,i);
  assert.ok($('cutStats').innerHTML.includes(find(id).n));
  assert.ok(!/NaN|undefined|Infinity/.test($('cutStats').innerHTML+$('cutCompare').innerHTML));
  if(id!==c.ids[0]){
   assert.equal(find(id).c,null);
   $('beforeCook').value=150;$('beforeCook').oninput();
   assert.ok($('weightResult').innerHTML.includes('Einkaufsmenge'));
  }
 }
}
near(calc(find(41981),'p',125),23.8775);
near(calc(find(41981),'c',125),1150);
near(calc(find(43896),'c',100),690);
near(calc(find(39213),'land',200),1.4);
near(calc(find(38867),'p',150),34.875);
near(calc(find(42636),'p',110),33.869);
near(calc(find(38440),'c',125),637.5);
assert.equal(find(38763).d,null);
assert.equal(find(38440).b,null);
assert.equal(find(38867).iod,null);
assert.ok(!hasAminoData(find(38324)));
for (const diet of ['veg','plant','all']){
 $('role').value='haupt';$('diet').value=diet;
 assert.equal(selectedPortions().some(f=>f.cut!=null),diet==='all');
 assert.equal(selectedPortions().some(f=>f.animal),diet!=='plant');
}
$('diet').value='veg';
$('group').value='plant';
assert.ok(filter().length>0 && filter().every(f=>!f.animal));
for (const [group,n] of [['cuts',28],['veg',91],['Fleisch',12],['Geflügel',9],['Fisch',3]]){
 $('group').value=group;assert.equal(filter().length,n)
}
$('group').value='';
for (const [i,d] of menus.entries()){
 assert.equal(d.variants.length,3);
 for(const basis of ['portion','600']){
  location.hash='#gerichte/'+d.slug;$('dishBasis').value=basis;route();
  assert.equal(dishIndex,i);
  $('dishPeople').value=4;dishResults();
  for(const name of ['dishSummary','dishBoard','dishMore','dishList','dishScope','dishSociety','dishPrices']){
   assert.ok($(name).innerHTML.length>25);
   assert.ok(!/NaN|undefined|Infinity/.test($(name).innerHTML),name);
  }
  for(const [j,v] of d.variants.entries()){
   const o=plan(d,v,basis==='600'),q=o.parts;
   assert.ok(o.fs.every(f=>f.m>0&&dishRate(f.id)>0&&f.unit==='g'));
   assert.equal(new Set(o.fs.map(f=>f.id)).size,o.fs.length);
   assert.ok(o.fs.every(f=>f.cut==null||find(cuts[f.cut].ids[0]).id===f.id));
   assert.equal(o.fs.some(f=>f.animal),j!==1);
   assert.equal(o.fs.some(f=>f.cut!=null),j===2);
   assert.ok(q.cost>0&&q.cost<15&&q.p>15&&q.c>0&&q.e>380&&q.e<1000);
   assert.ok(o.coverage.c>.94&&o.coverage.c<1);
   assert.equal(o.miss.e.length+o.miss.s.length+o.miss.f.length+o.miss.p.length,0);
   if(basis==='600')near(q.e,600);
   else console.log(d.slug,stylesOfDiet[j],...['e','p','b','f','s','c','cost'].map(k=>q[k].toFixed(3)));
   adoptDish(j);assert.ok(Math.abs(sum('p')-q.p)<.02);assert.ok(Math.abs(sum('price')-q.cost)<.002);
   assert.equal(sum('c'),null);
   assert.ok($('sum').innerHTML.includes('Teilsumme'));
   assert.equal(location.hash,'teller');
  }
 }
}
$('dishPeople').value=1;$('dishBasis').value='portion';
location.hash='#gerichte';route();
const patty=()=>plan(menus[0],menus[0].variants[2]).parts;
const normal=patty();
near(normal.c,(70*.7+160*.2+45*.8+25*.4+20*.2+8*3.3+125*9.2)/1000);
$('dishPrices').onchange({target:{value:String(costBase[41981]+8),validity:{valid:true},dataset:{rate:'41981'}}});
near(patty().cost,normal.cost+1);
$('dishReset').onclick();near(patty().cost,normal.cost);
for(const metric of ['cost','p','s','b','f','animal','c','e']){
 $('dishMetric').value=metric;overviewDishes();
 assert.ok(!/undefined|NaN|Infinity/.test($('dishBoard').innerHTML));
}
// Die Grundpreise funktionieren ohne Eingabe und sind für alle Ansichten gleich.
location.hash='#preise';route();
assert.equal(Object.keys(priceBook).length,119);
assert.equal(priceRows().length,119);
assert.equal(priceDate,'12.12.2026');
assert.ok($('priceExample').innerHTML.includes('1,51 €'));
for(const [kind,count] of Object.entries({e:23,w:55,o:17,a:1,m:3,g:20,own:0})){
 $('priceKind').value=kind;showPrices();
 assert.equal(priceRows().length,count,kind);
 assert.ok(!/undefined|NaN|Infinity/.test($('priceList').innerHTML));
}
$('priceKind').value='';$('priceQuery').value='HAHNCHEN';showPrices();
assert.ok(priceRows().some(f=>f.id===38867));
$('priceQuery').value='';priceLimit=200;showPrices();
for(const f of foods){
 assert.ok(costBase[f.id]>0&&rateOf(f.id)===costBase[f.id]);
 assert.ok($('priceList').innerHTML.includes('data-quote="'+f.id+'"'));
 const p=priceBook[f.id];
 assert.ok($('priceList').innerHTML.includes(originOf(f.id).url));
 if(p.base){
  assert.ok(!priceBook[p.base].base);
  assert.ok(Math.abs(costBase[f.id]*p.cooked-costBase[p.base]*p.raw)<=.00501*p.cooked)
 }
}
near(costBase[41981],12.58);near(costBase[41008],1.10);near(costBase[42409],1.42);near(costBase[40096],2.08);
near(costBase[45895],7.88);near(costBase[38141],6.71);near(costBase[13],2.99);
assert.equal(priceUnit(find(13)),'€/l');assert.equal(find(38746).priceProtein,null);
for(const r of Object.keys(portions))assert.equal(pareto(listRole(r),profile.Preis,false).valid.length,listRole(r).length);
location.hash='#preise/41981';route();
assert.equal(priceRows().length,1);assert.equal(priceRows()[0].id,41981);
const inputPrice=(key,v)=>$('priceList').onchange({target:{value:String(v),validity:{valid:true},dataset:{quote:String(key)}}});
inputPrice(41981,20);near(rateOf(45117),27.78);near(patty().cost,normal.cost+(20-12.58)*.125);
location.hash='#einstieg';route();
assert.ok($('homeResult').innerHTML.includes('Deine Preise'));
showHomeDish('burger');
assert.ok($('homeResult').innerHTML.includes(F(normal.cost+(20-12.58)*.125,2)));
inputPrice(41981,0);showHomeDish('burger');assert.match($('homeResult').innerHTML,/am günstigsten ist die Variante „Mit Fleisch“/i);inputPrice(41981,20);
location.hash='#atlas/preise';route();near(find(41981).pricePortion,2.40);
assert.equal($('scope').value,'price');assert.equal(sort,'priceProtein');
location.hash='#gesellschaft';route();$('budget0').value='41981';$('budget0').onchange();near(+$('eur0').value,20);
location.hash='#teller';route();meal=[];add(41981,125);near(sum('price'),2.5);
const el={value:'10',dataset:{field:'price',i:'0'},validity:{valid:true}};
$('items').oninput({target:el});$('items').onchange({target:el});near(dishRate(41981),10);
inputPrice(45117,0);near(rateOf(45117),0);assert.ok(personal(45117));
$('priceList').onclick({target:{dataset:{original:'45117'}}});near(rateOf(45117),13.89);
$('priceReset').onclick();near(rateOf(41981),12.58);
location.hash='#teller';route();near(sum('price'),1.5725);
location.hash='#start';route();setW('Preis');assert.ok($('winners').innerHTML.includes('€'));setW('Balance');
$('scope').value='base';sort='';refresh();
console.log('119 Preise, Portionskosten, Preisquellen, eigene Eingaben und Preisprofil geprüft');

// Achsen und Kurven für alle proteinführenden Lebensmittel prüfen, inklusive Ausreißern.
let axisCases=0;
for(const f of prot)for(const domain of ['auto','30','60','140']){
 const tests=domain==='auto'?[1,5,10,20,30,60,90,120,140]:[1,+domain/2,+domain];
 for(const t of tests)for(const key of ['energy','carbon']){
  const max=curveXMax(domain,t);
  assert.ok(max>=t);
  const a=curveGeometry([f],key,[true],t,max,310);
  assert.ok(a.tx>=a.left&&a.tx<=a.right+1e-8);
  assert.ok(a.axis.n>=4&&a.axis.n<=6);
  assert.equal(a.points.length,key==='carbon'&&f.c==null?0:1);
  for(const point of a.points){
   assert.ok(point.end>=a.top&&point.ty>=a.top&&point.ty<=a.bottom);
   const fromY=y=>(a.bottom-y)/(a.bottom-a.top)*a.axis.top*a.scale;
   near(fromY(point.end),max*point.slope);near(fromY(point.ty),t*point.slope);
   const m=100*t/f.p;
   near(fromY(point.ty),key==='energy'?m*f.e/100:m*f.c)
  }
  axisCases++
 }
}
for(let t=1;t<=140;t++)assert.ok(curveXMax('auto',t)>=t);
$('domain').value='140';$('target').value='140';preset([38147,38867,41981]);
const fullHeight=curveFrames.energy.axis.top;
$('lineToggle0').onclick();assert.ok(curveFrames.energy.axis.top<fullHeight);
$('lineToggle1').onclick();$('lineToggle2').onclick();assert.equal(curveOn.filter(Boolean).length,1);
$('domain').value='30';compare();assert.equal(+$('target').value,30);
preset([38435,38435,38435]);assert.ok($('carbon').innerHTML.includes('fehlen Klimadaten'));
assert.ok($('curveMessage').textContent.includes('übereinander'));
$('domain').value='auto';$('target').value=20;groupTrio('haupt');
assert.equal(curveFrames.carbon.points.length,3);assert.equal(curveFrames.energy.points.length,3);
assert.ok(curveFrames.energy.axis.top>100);
console.log(axisCases,'Kombinationen aus Skala, Lebensmittel, Ziel und Kurve geprüft');
// Vergleichsmengen, AAS, Preise, Auswahllogik und Umrechnung des französischen Modells.
assert.equal(Object.keys(portionGroups).length,9);
assert.equal(Object.keys(footprintFR).length,56);
assert.equal(Object.values(footprintFR).filter(a=>a.code).length,51);
assert.equal(Object.values(footprintFR).filter(a=>a.status==='detail').length,3);
assert.deepEqual(pfImpacts,['carbon','water','mj','eut','marine']);
for(const id of [38285,46106,38240,14,42704]){
 const r=pfData(id,100);
 for(const k of pfImpacts)assert.equal(r[k],null);
 assert.equal(agFR.compare(id,100,'carbon'),null);
 assert.match(climateDetail(find(id),100,'',false).html,/Nur zur Orientierung.*Kein Wert für den Vergleich/);
 assert.equal(r.a.code,null);
 assert(!('c' in r.a||'dqr' in r.a));
}
for(const {id} of agFR.list.filter(x=>x.status!=='lesson')){
 const row=pfData(id,100);
 assert.ok(!('ef' in row||'ef' in row.a));
 assert.ok(!/µPt|EF-Gesamtwert|Gesamtpunkt/.test(JSON.stringify(row.a)));
}
assert.match(frPairNotes(pfData(38605,150),pfData(38606,150)),/Magermilchpulver.*Laktosespaltung.*dasselbe Modell/);
assert.match(frExample(38596),/Laktosespaltung.*ungekühlt.*gekühlt/);
assert.match(frExample(38440),/Zuchtlachs/);
assert.match(frExample(38002),/Feta aus Schafmilch/);

for(const id of [38178,41493,38957,38324,38318,21,22,38763,42020,42372,41398,41307,42627,45117]){
 const f=find(id),report=climateDetail(f,f.m,'',false);
 assert.ok(report.html.includes('data-fr-jump'));
 assert.match(report.summary,/AGRIBALYSE 4.0/);
 assert.equal(f.c,null);
 if(f.cut!=null)assert.match(report.html,/gegart gewogen/);
}
assert.match(climateDetail(find(38324),.5,'',false).html,/gramm=0.5/);
assert.match(climateDetail(find(39798),100,'',false).html,/Grillen.*Pfanne.*Ofen/);
for(const id of [37936,38681,9]){
 const r=climateDetail(find(id),100,'',false);
 assert.match(r.html,/ifeu · Näherung/);
 assert.ok(r.html.includes(find(id).proxy));
 assert.match(r.summary,/ifeu, Deutschland/);
 assert.ok(!r.html.includes('data-fr-jump'));
}
assert.match(frExample(38763),/ohne Fluoridzusatz/);
const t120=pfData(37935,120),b120=pfData(41981,120),tmp120=pfData(6,120);
near(t120.carbon,125.680656);near(t120.mj,3.31019148);near(t120.water,27.2487108);near(t120.eut,23.8759488);near(t120.marine,.383086488);
near(b120.carbon,4246.61196);near(b120.protein,22.9224);near(b120.cost,1.5096);
near(tmp120.quality,100000*(.175+.193)/20.29/23);near(tmp120.protein,24.348);
near(tmp120.d,20.29/192*100);near(tmp120.carbon,293.161752);
assert.equal(pfData(1,30).quality,null);assert.equal(pfData(38683,150).carbon,null);
assert.equal(pfData(38263,250).quality,null);
assert.equal(find(6).c,.7);assert.equal(find(41981).c,9.2);
assert.deepEqual([37935,6,41981,39213,38867].map(id=>find(id).m),[120,120,120,120,120]);
for(const [r] of Object.entries(portions))assert.equal(new Set(listRole(r).map(f=>f.m)).size,1,r);
for(const [key,g] of Object.entries(portionGroups)){
 location.hash='#portionen/'+key;route();assert.equal($('pfGroup').value,key);
 assert.equal(pfWeight(),g.m);assert.ok(g.sizes.includes(g.m));
 assert.ok(g.pair.every(i=>g.ids.includes(i)));assert.equal(new Set(g.ids).size,g.ids.length);
 groupTrio(key);
 for(const i of [0,1,2])assert.ok(g.ids.includes(+$('pick'+i).value));
 for(const id of g.ids){
  const r=pfData(id,g.m),b=pfData(id,g.m*2);
  assert.equal(r.f.unit,'g');assert.ok(r.d>0&&r.p>0);
  assert.equal(r.quality,b.quality);near(r.p,b.p);near(r.d,b.d);near(r.cost*2,b.cost);
  if(r.a.code)for(const k of pfImpacts){assert.ok(r[k]>0);near(r[k]*2,b[k])}
 }
 for(const v of [false,true])for(const m of [g.sizes[0],g.sizes.at(-1)]){
  $('pfMass').value=m;changePfView(v);
  for(const id of ['pfMatrix','pfEvidence','pfDelta','pfLegend'])assert.ok(!/NaN|undefined|Infinity/.test($(id).innerHTML),key+id);
  for(const id of g.ids)assert.ok($('pfMatrix').innerHTML.includes('data-info="'+id+'" data-portion="'+m+'"'));
  const all=g.ids.map(i=>pfData(i,m));
  for(const k of (v?pfImpacts:pfOverview)){
   const sorted=pfOrder(all,k,1).map(a=>a[k]??Infinity);
   assert.ok(sorted.every((x,j)=>j===0||x>=sorted[j-1]))
  }
 }
}
location.hash='#portionen';route();changePfView(false);
assert.equal(pfWeight(),120);
for(const label of ['französischen Modell','97 % niedriger','Klimawert','roh, 15 % Fett','Mikrowelle'])assert.ok($('pfDelta').innerHTML.includes(label),label);
$('pfReverse').onclick();assert.ok($('pfDelta').innerHTML.includes('höher'));
prices[41981]=20;renderProfile();near(pfData(41981,120).cost,2.4);prices={};
detail(find(41981),120);assert.match($('content').innerHTML,/4[.]247 g CO₂e/);
const demo=pareto(listRole('haupt').filter(f=>f.cut==null),profile.Balance,false);
console.log('Vergleichsbeispiel vegetarisch',demo.valid.length,demo.front.length,demo.front[0].f.n);
console.log('Neun gleich portionierte Gruppen, 56 Profile, 51 Vergleiche, drei Detailmodelle und Tausch geprüft');
location.hash='#start';route();


assert.equal(readPreferences(window.localStorage),null);
toggleMemory(true);
custom.haupt37935=153;prices[37935]=0;mealTouched=true;loadMeal('pfanne');
const saved=readPreferences(window.localStorage);
assert.equal(saved.prices[37935],0);
assert.equal(saved.amounts.haupt37935,153);
assert.equal(saved.meal.length,meal.length);
assert.deepEqual(Object.keys(JSON.parse(window.localStorage.getItem(memoryKey))).sort(),['amounts','meal','pairs','prices','version']);
toggleMemory(false);
persist();assert.equal(window.localStorage.getItem(memoryKey),null);
const invalid=readPreferences({getItem:()=>JSON.stringify({version:1,meal:[[888888,1]],prices:{37935:-7,111111:22}})});
assert.equal(invalid.meal,null);assert.equal(Object.keys(invalid.prices).length,0);
const storage=window.localStorage;window.localStorage={setItem(){throw Error('blocked')}};
toggleMemory(true);assert.equal(memoryOn,false);assert.ok(memoryError);window.localStorage=storage;
console.log('Tagesbezug, Farbskalen, Zielkonflikte und freiwillige Speicherung geprüft');
console.log('28 Fleisch- und Fischvarianten und 15 Rezepte in beiden Bezugsgrößen geprüft');

})();`);
// Auch der kleine DOM-Test nutzt die echten Übergaben zwischen den Rechnern.
const viewHelpers=fs.readFileSync(__dirname+'/router.js','utf8').match(/function viewParts\([\s\S]*?(?=function hashOf\()/)[0];
vm.runInNewContext(viewHelpers+'\n'+materia.quelle().rechner+';\n'+parts.join('\n')+`
assert.equal(foods.length,119);assert.equal(rows.length,119);assert.equal(foods.filter(f=>f.c!=null).length,65);assert.equal(foods.filter(f=>f.proxy).length,40);
for(let f of foods){assert.ok((f.e>0||f.id===38763&&f.e===0&&f.p===0)&&f.p>=0&&f.p<=100&&f.p*4<=f.e+1);assert.ok(src(f).startsWith('https://'));assert.ok(!f.c||f.page);detail(f);assert.ok(!/undefined|NaN/.test($('content').innerHTML));if(f.p){preset([f.id,37935,38618]);assert.ok(!$('compareResult').innerHTML.includes('NaN'));assert.ok(!$('carbon').innerHTML.includes('NaN'))}}
for(let scope of Object.keys(cols)){ $('scope').value=scope;for(let key of cols[scope]){sort=key;refresh();assert.ok(!$('body').innerHTML.includes('undefined'));assert.ok(!/undefined|NaN/.test($('footnote').innerHTML),scope)}}
for(let filter of ['strict','all','none','']){ $('climate').value=filter;for(let t of ['table','bars','plot']){switchTab(t);assert.ok(!$('scatter').innerHTML.includes('NaN'))}}
for(let k of Object.keys(examples)){loadMeal(k);assert.ok(sum('c')>0)}
loadMeal('kaese');let co=sum('c');loadMeal('brot');assert.equal(co-sum('c'),130);add(11,30);assert.equal(sum('c'),null);assert.ok($('sum').innerHTML.includes('Keine Gesamtemission'));console.log('OK');
`,env,{timeout:15000});
