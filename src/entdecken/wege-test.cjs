// Normale Nutzungswege und Grenzfälle direkt im erzeugten Dokument.
const assert=require('node:assert/strict');

module.exports=function pruefeWege(w){
 const d=w.document,$=sel=>d.querySelector(sel),all=sel=>[...d.querySelectorAll(sel)];
 const click=sel=>{
  const e=$(sel);assert(e&&!e.disabled,'Bedienbar: '+sel);e.click();
 };
 const change=(sel,value)=>{const e=$(sel);e.value=value;e.dispatchEvent(new w.Event('input',{bubbles:true}))};

 const errors=[];
 w.addEventListener('error',e=>errors.push(String(e.message)));
 const open=id=>{
  w.history.replaceState(null,'','#'+id);w.dispatchEvent(new w.HashChangeEvent('hashchange'));
  assert.equal(d.body.dataset.activ,['koerper','vielfalt','klima'].includes(id)?'wissen':id);
  assert.equal(all('[data-view]:not([hidden])').length,1);
  assert(!$('#'+id).hidden);
 };
 const list=()=>all('#liste input').map(e=>e.value);
 const taste=(id,value)=>click('[data-food="'+id+'"][data-stimme="'+value+'"]');
 assert.equal(new Set(all('[id]').map(e=>e.id)).size,all('[id]').length);
 assert.equal($('#ton').getAttribute('aria-pressed'),'false');
 for(const id of ['start','hunger','box','spiele','garten','paare','zusammen','geschmack','wissen','koerper','vielfalt','klima','reise']){
  open(id);
  assert.equal($('header [aria-current]')?.hash,'#'+(['garten','paare','zusammen','reise'].includes(id)?'spiele':['koerper','vielfalt','klima'].includes(id)?'wissen':id));
 }
 const foods=new Set(all('[data-food]').map(b=>b.dataset.food));
 assert.equal(foods.size,54);
 const visited=new Set(),pictures=new Set();
 open('hunger');
 for(const b of all('[data-lust]')){
  const name=b.dataset.lust;
  b.click();assert($('#mahlzeit').hidden);
  const items=all('[data-karte]');
  assert(items.length>=15 && $('#situation').textContent.includes(items.length+' Ideen'));
  assert.equal(new Set(items.map(item=>item.querySelector('b').textContent)).size,items.length);
  for(const item of items){
   const title=item.querySelector('b').textContent;
   item.click();
   assert(!$('#mahlzeit').hidden);assert.equal($('[data-karte][aria-expanded=true]'),item);
   const idea={title,ingredients:all('[data-kost]').map(e=>e.dataset.kost),steps:$('.schritte').textContent};
   visited.add(idea.title);
   pictures.add(item.querySelector('.art').className);
   assert.equal($('#mahlzeit h3').textContent,idea.title);
   assert(idea.ingredients.every(id=>foods.has(id))&&idea.ingredients.length>=2);
   assert.equal(new Set(idea.ingredients).size,idea.ingredients.length);
   if(name==='kochen')assert.equal($('#mitnehmen'),null);
   else{
    click('#mitnehmen');open('box');
    assert.equal($('#idee h3').textContent,idea.title);
    assert.equal($('.anleitung').textContent,idea.steps);
    assert.deepEqual(list().slice(0,idea.ingredients.length),Array.from(idea.ingredients));
    assert($('#liste').hidden);
    click('#rueck');open('hunger');
   }
  }
  const last=$('#mahlzeit h3').textContent;
  click('#naechste');assert.notEqual($('#mahlzeit h3').textContent,last);
  click('.ausblenden');assert($('#mahlzeit').hidden);
 }
 assert.equal(visited.size,96);assert.equal(pictures.size,96);
 open('box');
 const combinations=new Set();
 for(const button of all('[data-start]')){
  button.click();click('#zeigeBoxen');
  const mode=button.dataset.start,plans=w.FoodieIdeen.boxPlans[mode];
  assert.equal(plans.length,15);
  assert.equal(all('[data-plan]').length,plans.length);
  for(const [i,[sequence,title,steps]] of plans.entries()){
   const before=list(),items=sequence.split(' ');
   assert.equal(items.length,4);assert.equal(new Set(items).size,4);
   assert(items.every(id=>foods.has(id)),title);
   combinations.add([...items].sort().join());
   click('[data-plan="'+i+'"]');
   assert.equal($('[data-plan][aria-pressed=true] b').textContent,title);
   assert.deepEqual(list().slice(0,4),items);
   assert.equal($('#idee h3').textContent,title);
   assert.equal($('.anleitung').textContent,steps);
   assert(steps.length>=48);
   assert.doesNotMatch($('#idee').textContent,/undefined|NaN/);
   if(before.slice(0,4).join(' ')!==sequence){
    click('#rueck');assert.deepEqual(list(),before);
   }
  }
 }
 assert.equal(combinations.size,90);
 const packed=new Set(combinations);
 for(const recipe of w.FoodieIdeen.ideas){
  assert(recipe.where.length>0&&recipe.steps.length>25&&recipe.tip.length>12);
  assert(!recipe.where.includes('kochen')||recipe.where.length===1);
  assert(recipe.minutes>0 && (!recipe.where.includes('gleich')||recipe.minutes<=3));
  packed.add([...recipe.ingredients].sort().join());
 }
 assert.equal(packed.size,visited.size+combinations.size);
 const dataSets=w.FoodieIdeen;
 for(const set of [dataSets.matches,Object.values(dataSets.gardenCrops).flat()]){
  const keys=new Set(set.map(([id])=>id));
  assert(keys.size>=15&&[...keys].every(id=>foods.has(id)));
 }
 open('hunger');
 // Der Blick in den Vorrat soll auch von „Jetzt gleich“ aus warme Ideen finden.
 click('[data-lust="gleich"]');click('#ausVorrat');click('[data-vorrat="kartoffel"]');
 const hot=all('[data-idee]').find(b=>b.textContent.includes('Pellkartoffeln mit Dip'));
 assert(hot&&hot.textContent.includes('Mit Erwachsenen'));
 hot.click();
 assert.equal($('[data-lust="kochen"]').getAttribute('aria-pressed'),'true');
 assert.equal($('#mahlzeit h3').textContent,'Pellkartoffeln mit Dip');
 assert.equal($('#mitnehmen'),null);
 click('#ausVorrat');click('[data-vorrat="apfel"]');click('[data-idee]');
 assert($('#mitnehmen'));assert($('[data-kost="apfel"]'));
 click('#ausVorrat');click('#zurListe');assert.equal(all('[data-idee]').length,visited.size);
 click('#schliessen');
 open('box');click('#leer');
 for(const [index,id] of ['knaecke','ei','paprika','apfel','kicher','kiwi'].entries()){
  click('#weitereZutat');click('[data-wahl="'+id+'"]');
  assert.equal(list()[index],id);
 }
 assert($('#weitereZutat').hidden);
 assert(list().includes('loeffel')&&list().includes('kuehl'));
 click('[data-slot="3"]');change('#zutatenSuche','kaese');
 assert.deepEqual(all('[data-wahl]:not([hidden])').map(e=>e.dataset.wahl),['kaese','mozzarella']);
 click('[data-wahl=kaese]');
 click('[data-slot="drink"]');click('#entnehmen');click('#merken');
 assert(!list().includes('wasser'));
 open('geschmack');assert.equal(all('[data-laden]').length,1);
 click('[data-laden="0"]');open('box');assert(!list().includes('wasser'));
 click('#leer');click('[data-slot="0"]');click('[data-wahl=toast]');
 assert(['brot','rolle','knaecke'].includes($('#anregen').dataset.dazu));
 click('#anregen');assert(!list().includes('toast'));
 click('#rueck');assert(list().includes('toast'));
 click('#leer');click('[data-slot="0"]');click('[data-wahl=linse]');
 click('#anregen');assert.match($('.entdeckung').textContent,/Vitamin C.*Eisen/);
 open('geschmack');change('#vorratSuche','Banane');assert.equal(all('.wahlFeld').length,1);
 taste('banane',1);change('#vorratSuche','');taste('gurke',-1);
 assert(!$('#deineWahl').hidden);
 assert.match($('#deineWahl').textContent,/Ohne Gurke.*Ändern/);
 open('hunger');click('#ausVorrat');assert(!$('[data-vorrat="gurke"]'));click('#schliessen');
 open('geschmack');
 open('hunger');click('[data-lust=sport]');click('[data-karte="0"]');assert($('[data-kost=banane]'));
 click('[data-kost=banane]');click('[data-note="-1"]');
 for(const b of all('[data-lust]')){
  b.click();
  for(const tile of all('[data-karte]')){
   tile.click();
   assert(!$('[data-kost=banane]')&&!$('[data-kost=gurke]'));
  }
 }
 open('box');
 for(const b of all('[data-start]')){
  b.click();assert(all('[data-plan]').every(tile=>!/(Gurke|Banane)/i.test(tile.textContent)));
 }
 click('[data-start=brot]');click('[data-slot="2"]');
 assert(!$('#auswahl [data-wahl=gurke]'));click('#schliessen');
 assert.equal(w.localStorage.length,0);assert.equal(w.sessionStorage.length,0);
 open('geschmack');
 click('#einrichten');assert.equal(all('[data-platz]').length,6);
 click('[data-platz=fuchs]');assert.equal(w.localStorage.length,0);
 click('#abbruch');assert.equal(w.localStorage.length,0);
 click('#einrichten');click('[data-platz=fuchs]');click('#los');
 const key='foodie-entdecken-1-fuchs',other='foodie-entdecken-1-wal';
 const data=JSON.parse(w.localStorage[key]);
 assert.deepEqual(Object.keys(data).sort(),['stars','tastes']);
 assert.deepEqual(data.tastes,{banane:-1,gurke:-1});
 assert.equal(data.stars.length,1);
 click('#wechsel');click('[data-platz=wal]');click('#los');
 assert(!$('#schaetze [data-laden]'));assert.equal(all('[data-stimme][aria-pressed=true]').length,0);
 taste('apfel',1);click('#verlassen');
 assert.equal(all('[data-stimme][aria-pressed=true]').length,0);
 click('#wechsel');click('[data-platz=fuchs]');
 assert.equal(all('[data-stimme][aria-pressed=true]').length,2);
 assert.equal(all('[data-laden]').length,1);
 taste('ei',-1);click('[data-laden="0"]');open('box');
 assert(!list().includes('ei'));
 open('geschmack');click('#platzLoeschen');click('#abbruch');assert(w.localStorage[key]);
 click('#platzLoeschen');click('#los');assert(!w.localStorage[key]);assert(w.localStorage[other]);
 click('#wechsel');click('[data-platz=wal]');
 w.localStorage[other]=JSON.stringify({tastes:{kiwi:1},stars:[]});
 taste('apfel',1);
 assert.equal(JSON.parse(w.localStorage[other]).tastes.kiwi,1);
 assert.match($('#woBinIch').textContent,/anderen Fenster/);
 click('#wechsel');click('[data-platz=wal]');
 if($('#auswahl').open)click('#los');
 click('#platzLoeschen');click('#los');
 assert.equal(w.localStorage.length,0);
 // Alle Spiele sind ohne Timer oder Ton lösbar.
 assert(!$('#raetsel')&&!$('a[href="#raetsel"]')&&!$('#spiele').textContent.includes('Wer bin ich'));
 w.history.replaceState(null,'','#raetsel');w.dispatchEvent(new w.HashChangeEvent('hashchange'));
 assert.equal(d.body.dataset.activ,'spiele');
 open('garten');
 for(let i=0;i<6;i++){
  assert.equal($('#runde').textContent,'Runde '+(i+1)+' von 6');
  assert.equal(all('#ernteLeiste span').length,6);
  assert.equal(all('#ernteLeiste .voll').length,i);
  assert.equal($('#ernteStand').textContent,i===1?'1 Stern':i+' Sterne');

  const name=$('#beetFrage b').textContent;
  const place=['Apfel','Birne','Mandarine','Orange','Pfirsich'].includes(name)?'baum':['Möhre','Kartoffeln','Radieschen','Rote Bete'].includes(name)?'boden':'beet';
  const buttons=all('[data-ort]');
  buttons.find(b=>b.dataset.ort!==place).click();assert.match($('#gartenAntwort').textContent,/Tipp/);
  assert.equal(all('#ernteLeiste .voll').length,i);
  const correct=buttons.find(b=>b.dataset.ort===place);
  correct.click();correct.click();
  assert.equal($('#runde').textContent,'Runde '+(i+1)+' von 6');
  assert.equal($('#ernteStand').textContent,i===0?'1 Stern':(i+1)+' Sterne');
  assert.equal(all('#ernteLeiste .voll').length,i+1);
  if(i===5)assert.match($('#gartenAntwort').textContent,/Alle 6 Sterne gesammelt/);

  assert.equal(all('#korb [role=img]').length,i+1);
  const firstCrop=$('#korb [role=img]');
  click('#gartenAntwort [data-weiter]');
  if(i<5)assert.equal($('#korb [role=img]'),firstCrop);
 }
 assert.equal(all('#korb [role=img]').length,0);
 assert.equal($('#runde').textContent,'Runde 1 von 6');
 assert.equal($('#ernteStand').textContent,'0 Sterne');
 for(const b of all('[data-ort]'))b.click();
 assert.equal($('#ernteStand').textContent,'1 Stern');
 click('[data-neu=garten]');assert.equal($('#ernteStand').textContent,'0 Sterne');
 open('paare');
 for(const persons of [1,2])for(const size of [3,4,5]){
  click('[data-personen="'+persons+'"]');
  click('[data-groesse="'+size+'"]');
  const total=Math.floor(size*size/2);
  assert.equal($('#karten').children.length,size*size);
  assert.equal(all('#karten .freiStern').length,size%2);
  if(size%2)assert($('#karten').children[total].classList.contains('freiStern'));
  assert.equal($('#paarStand').textContent,'0 von '+total+' Sternen');
  assert.equal($('#zuege').textContent,'0 Züge');
  if(persons===2)assert.match($('#zug').textContent,/Person 1/);
  const cards=all('#karten button');
  assert.equal(cards.length,2*total);
  const deck={};
  cards[0].click();cards[0].click();click('[data-groesse="'+size+'"]');
  assert.equal(all('#karten .gedreht').length,1);
  assert.equal($('#zuege').textContent,'0 Züge');
  for(const c of cards){
   c.click();
   const id=c.querySelector('.art').className;
   (deck[id]??=[]).push(c);
   $('#paarAntwort button:not([data-weiter])')?.click();
  }
  assert.equal(Object.keys(deck).length,total);
  assert.equal($('#zuege').textContent,total+' Züge');
  let moves=total;
  for(const pair of Object.values(deck)){
   assert.equal(pair.length,2);
   if(!pair[0].classList.contains('paar')){pair.forEach(b=>b.click());moves++}
   pair.forEach(b=>b.click());
   assert.equal($('#zuege').textContent,moves+' Züge');
   assert.equal($('#paarStand').textContent,all('#karten .paar').length/2+' von '+total+' Sternen');
  }
  assert.equal(all('#karten .paar').length,cards.length);
  assert.match($('#zug').textContent,persons===2?/geschafft/:/Alle Paare/);
  assert.equal($('#paarStand').textContent,total+' von '+total+' Sternen');
  click('#paarAntwort [data-weiter]');
  assert.equal(all('#karten .paar').length,0);
  assert.equal($('#paarStand').textContent,'0 von '+total+' Sternen');
  assert.equal($('#zuege').textContent,'0 Züge');
 }
 assert.equal(all('#spielbilder').length,1);
 let pairs=0;
 open('zusammen');
 const themes=all('[data-runde]').map(e=>e.dataset.runde);
 assert.equal(themes.length,3);
 for(const i of themes){
  click('[data-runde="'+i+'"]');
  const side=n=>all('[data-zwei="'+n+'"]').map(b=>b.dataset.teil);
  for(const a of side(0))for(const b of side(1)){
   click('[data-teil="'+a+'"]');click('[data-teil="'+b+'"]');
   assert(!$('#duoErgebnis').textContent.includes('undefined'));
   click('#duoBox');open('box');assert.deepEqual(list().slice(0,2),[a,b]);open('zusammen');
   pairs++;
  }
 }
 open('geschmack');
 assert(pairs>=40);
 for(const id of foods)taste(id,-1);
 open('hunger');assert(!$('#mitnehmen'));assert($('#mahlzeit a[href="#geschmack"]'));
 open('box');assert($('#andere').disabled);assert(!$('#anregen'));
 open('zusammen');assert(!$('#duoBox'));assert($('#duoErgebnis [href="#geschmack"]'));
 assert.equal(w.localStorage.length,0);assert.equal(w.sessionStorage.length,0);
 assert.deepEqual(errors,[]);
 console.log('Foodie entdecken · '+visited.size+' Ideen, '+foods.size+' Lebensmittel, 90 Boxen, sechs Tierplätze, '+pairs+' Kombinationen und alle Spiele geprüft');
};
