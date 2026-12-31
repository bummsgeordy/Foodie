const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');

// Die erzeugte Kinderseite muss für sich funktionieren, ohne Foodie-Profil oder Netz.
module.exports=function testEntdecken(html,url){
 const {window:w}=new JSDOM(html,{url,runScripts:'outside-only'});
 const d=w.document,$=sel=>d.querySelector(sel),all=sel=>Array.from(d.querySelectorAll(sel));
 w.matchMedia=()=>({matches:false});
 w.scrollBy=w.scrollTo=()=>{};
 const dialog=$('#auswahl');
 dialog.showModal=()=>{dialog.open=true};
 dialog.close=()=>{dialog.open=false};
 try{
  const source=$('body script:not([src])').textContent;
  const {window:minimal}=new JSDOM(html,{url,runScripts:'outside-only'});
  try{
   minimal.matchMedia=w.matchMedia;minimal.scrollBy=minimal.scrollTo=()=>{};
   minimal.eval(source);
   const mini=selector=>minimal.document.querySelector(selector);
   assert(!mini('#kleineAuswahl').hidden && mini('.erkunden').hidden);
   assert.equal(minimal.document.querySelectorAll('.produkte li').length,48);
   minimal.history.replaceState(null,'','#paare');minimal.dispatchEvent(new minimal.HashChangeEvent('hashchange'));
   for(const size of [3,4,5]){
    mini('[data-groesse="'+size+'"]').click();
    assert.equal(mini('#karten').children.length,size*size);
    mini('#karten button').click();
    assert(mini('#karten .gedreht .art'));
   }
   for(const button of minimal.document.querySelectorAll('[data-lust]')){
    button.click();mini('[data-karte]').click();
    assert(mini('.schritte').textContent.length>15);
   }
   mini('[data-start=salat]').click();
   assert(mini('.boxSammlung').hidden&&mini('#zeigeBoxen').hidden);
   assert(mini('#weiterReisen').hidden);
   assert.equal(minimal.localStorage.length,0);
  }finally{minimal.close()}
  w.eval(require('node:fs').readFileSync(require('node:path').join(__dirname,'../../entdecken-ideen.js'),'utf8'));
  w.eval(source);
  assert($('#kleineAuswahl').hidden);
  const click=sel=>{assert($(sel),sel);$(sel).click()};
  const values=()=>all('#liste input').map(e=>e.value);
  const ticked=()=>all('#liste :checked').map(e=>e.value);
  const choose=(slot,id)=>{
   click('[data-slot="'+slot+'"]');
   assert(dialog.open);
   click('[data-wahl="'+id+'"]');
   assert(!dialog.open);
  };
  choose(1,'kaese');choose(3,'beeren');click('#packen');
  for(const id of ['brot','kaese','wasser'])click('#liste [value="'+id+'"]');
  choose(0,'wrap');
  assert.deepEqual(values(),['wrap','kaese','gurke','beeren','wasser','kuehl']);
  assert.deepEqual(ticked(),['kaese','wasser']);
  click('[data-start=brot]');
  assert.deepEqual(values(),['brot','kaese','gurke','beeren','wasser','kuehl']);
  assert.deepEqual(ticked(),['kaese','wasser']);
  click('[data-start=hafer]');
  assert.deepEqual(values(),['hafer','joghurt','beeren','apfel','wasser','loeffel','kuehl']);
  for(const item of all('#liste input:not(:checked)')) {
   assert.equal($('.fertig').textContent,'');
   item.click();
  }
  assert.match($('.fertig').textContent,/Alles dabei/);
  choose(1,'soja');
  assert.equal($('.fertig').textContent,'');
  click('[data-start=wrap]');
  assert.deepEqual(values(),['wrap','kaese','gurke','beeren','wasser','kuehl']);
  click('[data-start=hafer]');
  assert.equal(values()[1],'soja');
  const beforeShuffle=values();
  click('#andere');
  assert.notEqual(values()[1],'soja');
  // Die Zufallsbox darf Beeren schon im vierten Fach enthalten.
  // Vor den festen Kombinationen den bekannten Ausgangszustand wiederherstellen.
  click('#rueck');
  assert.deepEqual(values(),beforeShuffle);

  let count=0;
  for(const base of ['brot','wrap','hafer']){
   const sweet=base==='hafer';
   click('[data-start='+base+']');
   for(const a of sweet?['joghurt','soja']:['hummus','kaese','ei','tofu'])
    for(const b of sweet?['beeren','moehre']:['gurke','moehre'])
     for(const c of sweet?['apfel','nuss']:['apfel','beeren']){
      choose(1,a);choose(2,b);choose(3,c);
      assert.deepEqual(values(),[base,a,b,c,'wasser',...(sweet?['loeffel']:[]),'kuehl']);
      assert.doesNotMatch($('#idee').textContent,/undefined|NaN/);
      assert.equal(all('.slot .caption').length,4);
      count++;
     }
  }
  assert.equal(count,40);
  assert.deepEqual(all('#start .weg').map(a=>a.hash),['#wissen','#spiele','#hunger','#box']);
  assert.deepEqual(all('#wissenNav a').map(a=>a.hash),['#koerper','#vielfalt','#klima']);
  for(const card of all('[data-gruppe]')){
   const samples=card.querySelectorAll('[data-wusstest]');
   assert.equal(samples.length,6);
   for(const button of samples){
    button.click();assert.equal(card.querySelector('[aria-pressed=true]'),button);
    const out=d.getElementById(button.getAttribute('aria-controls'));
    assert(out.textContent.includes(button.dataset.wusstest));
    assert(out.textContent.length>=25);
    button.click();assert.equal(out.textContent,'');
   }
   const {sections,selection}=require('./gruppen.cjs').find(g=>g.id===card.dataset.gruppe);
   const foods=sections.flatMap(s=>s.items);
   assert.equal(new Set(selection).size,6);
   assert.equal(new Set(foods.map(f=>f.pic)).size,foods.length);
   for(const [index,sample] of [...samples].entries()){
    const food=foods.find(f=>f.pic===selection[index]);
    assert.equal(food.name,sample.textContent);assert.equal(sample.dataset.wusstest,food.fact);
   }
   card.querySelector('[data-katalog]').click();
   assert(dialog.open);
   assert.equal(all('.familie').length,sections.length);
   assert.equal(all('.familie li').length,foods.length);
   for(const [index,li] of all('.familie li').entries()){
    const food=foods[index];
    assert(li.querySelector('.i'+food.pic));
    assert.equal(li.querySelector('strong').textContent,food.name);
    assert(li.textContent.includes(food.fact)&&food.fact.length>24);
    if(food.tip&&!selection.includes(food.pic))assert(li.textContent.includes(food.tip));
   }
   const input=$('#sortenSuche');
   const type=value=>{input.value=value;input.dispatchEvent(new w.Event('input'))};
   type('xxyyzz');assert.equal(all('.familie:not([hidden])').length,0);
   type(foods[0].name);assert(!$('.familie li').hidden);
   type(sections.at(-1).title);assert(!all('.familie').at(-1).hidden);
   click('#alleSorten');assert.equal(all('.familie li:not([hidden])').length,foods.length);
   click('#sortenEnde');assert(!dialog.open);
  }
  click('[data-luft=mehr]');assert($('#luft').classList.contains('mehrGas'));
  click('[data-luft=normal]');assert(!$('#luft').classList.contains('mehrGas'));
  const stations=all('[data-land]');
  assert.equal(stations.length,16);
  assert.equal(new Set(stations.map(b=>b.dataset.land)).size,stations.length);
  for(const card of stations){
   card.click();
   assert($('#reiseIdee').textContent.includes(card.querySelector('b').textContent));
   assert.equal($('[data-land][aria-pressed=true]'),card);
   assert($('#probe a').href.startsWith('https://'));
   assert.equal(all('#probe .aktionen button').length,4);
   for(const reply of all('#probe .aktionen button')){
    reply.click();assert($('#probe p').textContent.length>8);
   }
   click('#weiterReisen');
   assert.equal($('[data-land][aria-pressed=true]'),stations[(stations.indexOf(card)+1)%stations.length]);
  }
  const paths=require('../kueche/adressen.json');
  for(const [i,id] of ['spaghetti-linsen','spaghetti-soja','spaghetti-rind'].entries()){
   click('[data-sosse="'+i+'"]');
   const shown=all('.gericht:not([hidden])');
   assert.equal(shown.length,1);
   assert.equal(shown[0].querySelector('a').href,new URL(paths[id],url).href);
   assert(shown[0].querySelector('img').src.startsWith(new URL(paths[id],url).href));
  }
  assert.equal(w.localStorage.length,0);
  assert.equal(w.sessionStorage.length,0);
  require('./wege-test.cjs')(w);
  console.log('Foodie entdecken · Laden bei Inhaltsfilter, Packliste, 48 Bildtipps und alle Lebensmittelgruppen, 16 Reiseziele und 3 Rezeptwege geprüft');
 }finally{w.close()}
};
