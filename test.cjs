
// Rechentests für die mitgelieferte Website. Kein Netzwerk und keine externen Pakete.
// Der kleine DOM-Ersatz prüft Initialisierung und Rechenwege, nicht das Layout.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const parts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(parts.length,4);
const ids=[...html.split('<script>')[0].matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,new Set(ids).size);
const defaultValues={dishBasis:'portion',dishPeople:1,dishMetric:'c',cutFood:0,diet:'veg',journey:'1',role:'haupt',viewP:'short',plotAxis:'c',chainPick:'climate',envAxis:'water',freq:3,hBase:'m',hSet:'base',hGroup:'start',scope:'base',dailyP:80,dailyK:2000,target:20,domain:60,limit:10,scale:'log'};
const els={};
function element(id){
 return {id,value:defaultValues[id]??'',validity:{valid:true},addEventListener(){},showModal(){},close(){},insertAdjacentHTML(){},querySelectorAll(){return []},querySelector(){return element('stub')},get innerHTML(){return this.str||''},set innerHTML(s){this.str=String(s);for(const [,newID] of this.str.matchAll(/\bid="([^"]+)"/g))els[newID]=element(newID)}}
}
for(const id of ids)els[id]=element(id);
const events={};
const document={getElementById(id){assert.ok(els[id],'Unbekannte ID '+id);return els[id]},querySelectorAll(){return []},addEventListener(name,fn){events[name]=fn}};
const env={console,document,events,setTimeout(){},clearTimeout(){},window:{addEventListener(){},scrollTo(){}},location:{hash:''},innerWidth:1000,assert};
parts[3]=parts[3].replace(/\}\)\(\);\s*$/,`
assert.equal(aaRows.length,90);assert.equal(envRows.length,27);
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8,String(x)+' ≠ '+y);
const ch=find(38618),rf=find(1);
near(calc(ch,'c',30),180);near(calc(rf,'c',50),50);
near(calc(rf,'s',50)-calc(ch,'s',30),0.414925);
near(calc(find(37935),'prim'),.45);near(calc(find(37935),'water'),1050);
near(calc(find(37935),'land'),.075);near(calc(find(40199),'rock'),20);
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
for(const s of Object.keys(hSets)){$('hSet').value=s;$('hGroup').value='all';heat();assert.ok(!/NaN|undefined/.test($('heat').innerHTML))}
for(let k of ['b','c','e','s','cost']){$('plotAxis').value=k;drawHome();assert.ok(!/NaN|undefined/.test($('bubble').innerHTML))}
// Einheiten und persönliche Portionen über mehrere Ansichten hinweg.
setW('Klima');assert.ok($('compactChoice').innerHTML.includes('Tempeh'));
goals.forEach((g,i)=>$('w'+i).value=0);rankP();
assert.ok($('compactChoice').innerHTML.includes('mindestens ein Ziel'));
assert.equal($('winners').innerHTML,'');
setW('Balance');
$('role').value='brot';custom.brot1=67;
$('diet').value='plant';$('showPortionHeat').onclick();
assert.equal($('hGroup').value,'mine');
assert.ok($('heat').innerHTML.includes('data-info="1" data-portion="67"'));
assert.ok(!$('heat').innerHTML.includes('data-info="38618"'));
$('hBase').value='100';heat();assert.ok($('heat').innerHTML.includes('data-info="1" data-portion="100"'));
$('diet').value='veg';custom={};$('role').value='haupt';
const press=dataset=>events.click({target:{closest(){return {dataset}}}});
press({info:'1',portion:'50'});
assert.ok($('content').innerHTML.includes('data-add="1" data-portion="50"'));
assert.ok($('content').innerHTML.includes('9,5 g Protein'));
press({add:'1',portion:'50'});
assert.equal(meal.length,1);assert.equal(meal[0].m,50);
near(sum('p'),9.5);near(sum('c'),50);
assert.equal(find(1).m,100);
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
assert.ok($('priceExample').innerHTML.includes('1,57 €'));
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
near(costBase[41981],12.58);near(costBase[41008],1.32);
near(costBase[45895],7.88);near(costBase[38141],6.71);near(costBase[13],2.99);
assert.equal(priceUnit(find(13)),'€/l');assert.equal(find(38746).priceProtein,null);
for(const r of Object.keys(portions))assert.equal(pareto(listRole(r),profile.Preis,false).valid.length,listRole(r).length);
location.hash='#preise/41981';route();
assert.equal(priceRows().length,1);assert.equal(priceRows()[0].id,41981);
const inputPrice=(key,v)=>$('priceList').onchange({target:{value:String(v),validity:{valid:true},dataset:{quote:String(key)}}});
inputPrice(41981,20);near(rateOf(45117),27.78);near(patty().cost,normal.cost+(20-12.58)*.125);
location.hash='#atlas/preise';route();near(find(41981).pricePortion,2.50);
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

console.log('28 Fleisch- und Fischvarianten und 15 Rezepte in beiden Bezugsgrößen geprüft');

})();`);
vm.runInNewContext(parts.join('\n')+`
assert.equal(foods.length,119);assert.equal(rows.length,119);assert.equal(foods.filter(f=>f.c!=null).length,62);assert.equal(foods.filter(f=>f.proxy).length,38);
for(let f of foods){assert.ok((f.e>0||f.id===38763&&f.e===0&&f.p===0)&&f.p>=0&&f.p<=100&&f.p*4<=f.e+1);assert.ok(src(f).startsWith('https://'));assert.ok(!f.c||f.page);detail(f);assert.ok(!/undefined|NaN/.test($('content').innerHTML));if(f.p){preset([f.id,37935,38618]);assert.ok(!$('compareResult').innerHTML.includes('NaN'));assert.ok(!$('carbon').innerHTML.includes('NaN'))}}
for(let scope of Object.keys(cols)){ $('scope').value=scope;for(let key of cols[scope]){sort=key;refresh();assert.ok(!$('body').innerHTML.includes('undefined'));assert.ok(!/undefined|NaN/.test($('footnote').innerHTML),scope)}}
for(let filter of ['strict','all','none','']){ $('climate').value=filter;for(let t of ['table','bars','plot']){switchTab(t);assert.ok(!$('scatter').innerHTML.includes('NaN'))}}
for(let k of Object.keys(examples)){loadMeal(k);assert.ok(sum('c')>0)}
loadMeal('kaese');let co=sum('c');loadMeal('brot');assert.equal(co-sum('c'),130);add(11,30);assert.equal(sum('c'),null);assert.ok($('sum').innerHTML.includes('Keine Gesamtemission'));console.log('OK');
`,env,{timeout:15000});

