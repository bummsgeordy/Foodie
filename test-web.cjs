const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom'),paths=require('./wege.json');
const root='https://bummsgeordy.github.io/Foodie/';
const read=p=>fs.readFileSync(p,'utf8');
const errors=[], seen=new Set();
for(const [id,p] of Object.entries(paths)){
 const raw=read(p||'index.html');
 const {window:w}=new JSDOM(raw,{url:root+p}),d=w.document;
 assert.equal(d.querySelectorAll('h1').length,1,id);
 assert.equal(d.querySelector('link[rel=canonical]').href,root+p);
 assert(d.querySelector('meta[name=description]').content.length>15,id);
 assert(!seen.has(d.title),id);seen.add(d.title);
 assert(d.querySelector('.fxSources'),id);
 assert(!/undefined|NaN|localhost|\[object Object\]/.test(raw),id);
 for(const a of d.querySelectorAll('a, img, script, link')){
 const url=a.href||a.src;
 if(!url?.startsWith(root))continue;
 const local=url.slice(root.length).split(/[?#]/)[0];
 assert(fs.existsSync(local||'index.html'),id+' → '+url);
 }
 w.close()
}
const dom=new JSDOM(read('index.html'),{url:root+'#einstieg/gerichte',runScripts:'outside-only',pretendToBeVisual:true});
const {window:w}=dom,d=w.document,$=id=>d.getElementById(id);
w.addEventListener('error',e=>errors.push(e.error));
w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
w.matchMedia=()=>({matches:true,addEventListener(){}});
w.eval(read('foodie.js').replace('document.currentScript.src',JSON.stringify(root+'foodie.js')));
const current=()=>d.querySelector('main>section:not([hidden])').id;
const go=(path,id)=>{w.history.pushState(null,'',root+path);w.dispatchEvent(new w.PopStateEvent('popstate'));assert.equal(current(),id,path)};
const input=(id,v)=>{if(v!==undefined)$(id).value=v;$(id).dispatchEvent(new w.Event('input',{bubbles:true}));};
const check=id=>assert(!/NaN|undefined|Infinity|\[object Object\]/.test($(id).innerHTML),id);
assert.equal(current(),'einstieg');assert.equal(w.location.hash,'#abschnitt-gerichte');
for(const [id,p] of Object.entries(paths)){go(p,id);check(id)}
for(const [hash,id] of Object.entries({'#einstieg/gerichte':'einstieg','#start':'start','#umwelt/kalender':'umwelt','#gerichte/spaghetti':'gerichte','#teller/tagesziel':'teller','#visualisierungen/proteinmix':'visualisierungen','#atlas/preise':'atlas'})){
 go(hash,id);assert.equal(w.location.pathname,'/Foodie/'+paths[id])
}
go('','einstieg');d.querySelector('#fxEntry a').click();assert.equal(current(),'alltag');
for(let i=0;i<9;i++)for(let j=0;j<3;j++){input('fxScene',i);input('fxDiet',j);assert($('fxPlates').querySelector('.fxCard'),i+' / '+j);check('fxPlates')}
go(paths.klein,'klein');assert($('fxMix').textContent.includes('0,39 €'));
for(let i=0;i<4;i++)for(let j=0;j<=100;j+=5){input('fxRecipe',i);input('fxBlend',j);check('fxMix')}
go(paths.ersatz,'ersatz');assert.match($('fxNutrients').textContent,/836,4/);
for(let i=0;i<9;i++){input('fxReplace',i);check('fxNutrients')}
go(paths.tage,'tage');for(let i=0;i<8;i++)for(let j=0;j<8;j++){input('fxDay0',i);input('fxDay1',j);check('fxDays')}
go(paths.budget,'budget');for(let i=0;i<3;i++){input('fxBasket',i);check('fxBill');assert($('fxBill').querySelectorAll('tbody tr').length>5)}
go(paths.beratung,'beratung');for(let i=0;i<7;i++){input('fxTalk',i);assert.equal($('fxHandout').querySelector('img').src,root+'qr-'+i+'.svg')}
go(paths.bedarf,'bedarf');assert.match($('fxProtein').textContent,/56 g/);
const proteinValues=()=>Array.from($('fxProtein').querySelectorAll('.prLine b:last-child'),el=>el.textContent);
assert.deepEqual(proteinValues(),['56 g','58 g','84–112 g']);
assert.equal($('bedarf').querySelectorAll('.fxSources h3').length,5);
assert.match($('prExample').textContent,/75 g/);input('prCalories',2400);assert.match($('prExample').textContent,/90 g/);
assert.match($('bedarf').querySelector('.prSwap').textContent,/6,4 g/);
go(paths.ersatz+'#drinks','ersatz');assert.equal($('fxReplace').value,'8');assert.match($('fxNutrients').textContent,/Hafer/);
go(paths.bedarf,'bedarf');
input('fxHeight',180);input('fxMass',80);assert.deepEqual(proteinValues(),['64 g','66 g','96–128 g']);
input('fxGoal',2);assert.match($('fxProtein').textContent,/Krafttraining/);
input('fxTraining',1);assert.match($('fxProtein').textContent,/96–160 g/);
input('fxTraining',0);input('fxGoal',0);input('fxMass',90);assert.equal(proteinValues().length,0);
input('fxMass',70);input('fxHeight',175);
$('fxRisk').checked=true;input('fxRisk');assert.equal(proteinValues().length,0);
$('fxRisk').checked=false;input('fxRisk');
input('fxAge',65);assert.match($('fxProtein').textContent,/70 g/);
input('fxAge',40);input('fxHeight',170);input('fxMass',110);input('fxGoal',3);assert.match($('fxProtein').textContent,/82–123 g/);
$('fxRisk').checked=true;input('fxRisk');assert.doesNotMatch($('fxProtein').textContent,/123 g/);
go(paths.abnehmen,'abnehmen');$('wdManual').click();input('wdOwn',200);assert.match($('fxDynamic').textContent,/4,2 kg/);assert.match($('fxCurve').textContent,/7,9 kg/);assert.match($('wdTotals').textContent,/9,5/);
$('wdAuto').click();$('fxWeek').value='1';$('fxWeek').onchange();assert.match($('wdDaily').textContent,/34 kcal/);
$('wdFactor').value='0';$('wdFactor').onchange();assert($('fxDynamic').hidden&&$('fxCurve').hidden);
input('fxQuery','Tankstelle');assert.match($('fxMatches').textContent,/Alltag/);
if(errors.length)throw errors[0];
w.close();
console.log('OK · 34 Seiten, interne Links, alte Adressen, 27 Alltagssituationen mit Ernährungsfilter, 84 Tauschstufen, 64 Tagespaare, 7 Druckkarten und Rechner.');
