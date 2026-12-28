const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');

// Die erzeugte Kinderseite muss für sich funktionieren, ohne Foodie-Profil oder Netz.
module.exports=function testEntdecken(html,url){
 const {window:w}=new JSDOM(html,{url,runScripts:'outside-only'});
 const d=w.document,$=sel=>d.querySelector(sel),all=sel=>Array.from(d.querySelectorAll(sel));
 w.matchMedia=()=>({matches:false});
 w.scrollBy=()=>{};
 const dialog=$('#auswahl');
 dialog.showModal=()=>{dialog.open=true};
 dialog.close=()=>{dialog.open=false};
 try{
  w.eval($('body script').textContent);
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
  assert.deepEqual(values(),['wrap','kaese','gurke','beeren','wasser']);
  assert.deepEqual(ticked(),['kaese','wasser']);
  click('[data-start=brot]');
  assert.deepEqual(values(),['brot','kaese','gurke','beeren','wasser']);
  assert.deepEqual(ticked(),['kaese','wasser']);
  click('[data-start=hafer]');
  assert.deepEqual(values(),['hafer','joghurt','beeren','apfel','wasser','loeffel']);
  for(const item of all('#liste input:not(:checked)')) {
   assert.equal($('.fertig').textContent,'');
   item.click();
  }
  assert.match($('.fertig').textContent,/Alles dabei/);
  choose(1,'soja');
  assert.equal($('.fertig').textContent,'');
  click('[data-start=wrap]');
  assert.deepEqual(values(),['wrap','kaese','gurke','beeren','wasser']);
  click('[data-start=hafer]');
  assert.equal(values()[1],'soja');
  click('#andere');
  assert.notEqual(values()[1],'soja');

  let count=0;
  for(const base of ['brot','wrap','hafer']){
   const sweet=base==='hafer';
   click('[data-start='+base+']');
   for(const a of sweet?['joghurt','soja']:['hummus','kaese','ei','tofu'])
    for(const b of sweet?['beeren','moehre']:['gurke','moehre'])
     for(const c of sweet?['apfel','nuss']:['apfel','beeren']){
      choose(1,a);choose(2,b);choose(3,c);
      assert.deepEqual(values(),[base,a,b,c,'wasser',...(sweet?['loeffel']:[])]);
      assert.doesNotMatch($('#idee').textContent,/undefined|NaN/);
      assert.equal(all('.slot .caption').length,4);
      count++;
     }
  }
  assert.equal(count,40);
  for(const card of all('[data-gruppe]')){
   card.click();
   assert.equal(all('#steckbrief .produkte li').length,3);
   assert.equal($('[data-gruppe][aria-pressed=true]'),card);
  }
  for(const card of all('[data-land]')){
   card.click();
   assert($('#reiseIdee').textContent.includes(card.querySelector('b').textContent));
   assert.equal($('[data-land][aria-pressed=true]'),card);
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
  console.log('Foodie entdecken · 40 Pausenboxen, Packliste, 8 Gruppen, 4 Reiseideen und 3 Rezeptwege geprüft');
 }finally{w.close()}
};
