
// Rechentests für die mitgelieferte Website. Kein Netzwerk und keine externen Pakete.
// Der kleine DOM-Ersatz prüft Initialisierung und Rechenwege, nicht das Layout.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const parts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(parts.length,4);
const ids=[...html.split('<script>')[0].matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,new Set(ids).size);
const defaultValues={journey:'1',role:'haupt',viewP:'short',plotAxis:'c',chainPick:'climate',envAxis:'water',freq:3,hBase:'m',hSet:'base',hGroup:'start',scope:'base',dailyP:80,dailyK:2000,target:20,domain:60,limit:10,scale:'log'};
const els={};
function element(id){
 return {id,value:defaultValues[id]??'',validity:{valid:true},addEventListener(){},showModal(){},insertAdjacentHTML(){},querySelectorAll(){return []},querySelector(){return element('stub')},get innerHTML(){return this.str||''},set innerHTML(s){this.str=String(s);for(const [,newID] of this.str.matchAll(/\bid="([^"]+)"/g))els[newID]=element(newID)}}
}
for(const id of ids)els[id]=element(id);
const document={getElementById(id){assert.ok(els[id],'Unbekannte ID '+id);return els[id]},querySelectorAll(){return []},addEventListener(){}};
const env={console,document,window:{addEventListener(){},scrollTo(){}},location:{hash:''},innerWidth:1000,assert};
parts[3]=parts[3].replace(/\}\)\(\);\s*$/,`
assert.equal(aaRows.length,54);assert.equal(envRows.length,19);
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
drawEco();assert.ok(!/NaN|undefined/.test($('ecoPlot').innerHTML));
})();`);
vm.runInNewContext(parts.join('\n')+`
assert.equal(foods.length,78);assert.equal(rows.length,78);assert.equal(foods.filter(f=>f.c!=null).length,45);assert.equal(foods.filter(f=>f.proxy).length,24);
for(let f of foods){assert.ok(f.e>0&&f.p>=0&&f.p<=100&&f.p*4<=f.e+1);assert.ok(src(f).startsWith('https://'));assert.ok(!f.c||f.page);detail(f);assert.ok(!/undefined|NaN/.test($('content').innerHTML));if(f.p){preset([f.id,37935,38618]);assert.ok(!$('compareResult').innerHTML.includes('NaN'));assert.ok(!$('carbon').innerHTML.includes('NaN'))}}
for(let scope of Object.keys(cols)){ $('scope').value=scope;for(let key of cols[scope]){sort=key;refresh();assert.ok(!$('body').innerHTML.includes('undefined'));assert.ok(!/undefined|NaN/.test($('footnote').innerHTML),scope)}}
for(let filter of ['strict','all','none','']){ $('climate').value=filter;for(let t of ['table','bars','plot']){switchTab(t);assert.ok(!$('scatter').innerHTML.includes('NaN'))}}
for(let k of Object.keys(examples)){loadMeal(k);assert.ok(sum('c')>0)}
loadMeal('kaese');let co=sum('c');loadMeal('brot');assert.equal(co-sum('c'),130);add(11,30);assert.equal(sum('c'),null);assert.ok($('sum').innerHTML.includes('Keine Gesamtemission'));console.log('OK');
`,env,{timeout:15000});

