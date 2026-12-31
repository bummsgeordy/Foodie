// Gemeinsame Entdeckung. Sterne zählen Funde. Für Tipps gibt es keinen Abzug.
const startGames={};
function advance(control,callback){
 control.onclick=()=>{callback();setback($('.spiel:not([hidden]) [data-erste]'));showAnswer($('.gartenStand'),$('#gartenAntwort'))};
}
function feedback(output,html){
 output.innerHTML=html;
 bounce(output,'auftakt');
}
function nextButton(label){return `<button class="primaer" data-weiter>${label} ${icon('pfeil')}</button>`}
function cheer(element){
 effect('bud');
 if(reduced.matches||!element.animate)return;
 const rect=element.getBoundingClientRect();
 const colors=['#ffba29','#00a78d','#db6475','#6f77d4'];
 for(let i=0;i<10;i++){
  const fleck=document.createElement('span');
  const angle=Math.PI*2*i/10;
  fleck.setAttribute('aria-hidden','true');
  fleck.className='konfetti';
  fleck.style.cssText='left:'+(rect.left+rect.width/2)+'px;top:'+(rect.top+rect.height/2)+'px;background:'+colors[i%4];
  document.body.append(fleck);
  const x=Math.cos(angle)*62,y=Math.sin(angle)*52;
  const anim=fleck.animate([{transform:'scale(.1)'},{transform:`translate(${x}px,${y}px) rotate(70deg)`,opacity:1,offset:.55},{transform:`translate(${x*1.35}px,${y+35}px) rotate(170deg)`,opacity:0}],{duration:570+i*18,easing:'ease-out'});
  anim.onfinish=anim.oncancel=()=>fleck.remove();
 }
}
function points(el,count,total){
 el.innerHTML=icon('punkt')+(total?`${count} von ${total} Sternen`:count===1?'1 Stern':count+' Sterne');
 if(count)bounce(el.querySelector('svg'));
}
let gardenRound=[],basket=[];
function harvest(round,total){
 $('#runde').textContent=`Runde ${round} von ${total}`;
 $('#ernteLeiste').innerHTML=Array.from({length:total},(_,i)=>`<span class="${i<basket.length?'voll':i===round-1?'dran':''}">${icon('punkt')}</span>`).join('');
 points($('#ernteStand'),basket.length);
}
function beginGarden(){
 basket=[];
 $('#korb').innerHTML='<b>Dein Erntekorb</b>';
 gardenRound=mix(Object.entries(gardenCrops).flatMap(([spot,list])=>mix(list).slice(0,2).map(([id,fact,help])=>({id,spot,fact,help}))));
 nextCrop();
}
function nextCrop(){
 const question=gardenRound.shift();
 const {id,fact,spot,help}=question;
 const round=basket.length+1,total=round+gardenRound.length;
 harvest(round,total);
 const answer=$('#gartenAntwort');
 $('#beetFrage').innerHTML=`${picture(id)}<div><b>${keyName(id)}</b><p>Wo erntest du den Teil, den wir essen?</p></div>`;
 answer.textContent=round===1?'Tippe auf den richtigen Ort. Auch mit Tipp gibt’s einen Stern.':'Wo kannst du diesmal ernten?';
 const buttons=all('[data-ort]');
 let solved=false;
 buttons.forEach((b,index)=>{
  b.querySelector('.art')?.remove();
  b.removeAttribute('aria-disabled');b.classList.remove('gefunden');
  if(!index)b.dataset.erste='';
  b.dataset.sound='local';
  b.onclick=()=>{
   if(solved)return;
   if(b.dataset.ort!==spot){
    effect('fold');feedback(answer,`<p><b>Kleiner Tipp</b> · ${help} Versuch es noch einmal.</p>`);showAnswer($('.gartenStand'),answer);
    return;
   }
   solved=true;
   buttons.forEach(el=>el.setAttribute('aria-disabled','true'));
   b.classList.add('gefunden');
   b.insertAdjacentHTML('beforeend',picture(id));
   basket.push(id);harvest(round,total);
   $('#korb').insertAdjacentHTML('beforeend',`<span role="img" aria-label="${keyName(id)}">${picture(id)}</span>`);
   const more=gardenRound.length>0;
   feedback(answer,`<p><b>${more?'Ein Stern für dich!':'Alle '+total+' Sterne gesammelt!'}</b> ${fact}</p>${nextButton(more?'Weiter ernten':'Neue Ernte')}`);
   const next=answer.querySelector('button');advance(next,more?nextCrop:beginGarden);
   setback(next);cheer(b);showAnswer($('.gartenStand'),answer);
  };
 });
}
startGames.garten=beginGarden;

// Bei ungerader Feldgröße bleibt die Mitte sichtbar und gehört zu keinem Paar.
let team=1,turn=0,size=3;
function revealBoard(){
 // Auch bei kleiner Höhe zuerst die ganze Spielfläche und die Stufen zeigen.
 showAnswer($('.paarOptionen'),$('#karten'));
}
function announceTurn(done=false){
 $('#zug').textContent=done?(team===2?'Zusammen geschafft!':'Alle Paare gefunden!'):
  team===1?'Jedes Paar bringt einen Stern.':'Ihr sammelt zusammen. Person '+(turn+1)+' ist dran.';
}
function dealCards(){
 const deck=mix(matches).slice(0,Math.floor(size*size/2));
 const cards=mix([...deck,...deck]);
 const free=size%2===1;
 if(free)cards.splice(deck.length,0,null);
 const board=$('#karten'),out=$('#paarAntwort');
 let open=[],solved=0,moves=0;
 function update(){
  points($('#paarStand'),solved,deck.length);
  $('#zuege').textContent=moves===1?'1 Zug':moves+' Züge';
  announceTurn(solved===deck.length);
 }
 turn=0;update();
 board.replaceChildren();
 board.style.setProperty('--breite',size);
 board.setAttribute('aria-label',`${size} mal ${size} Felder, ${deck.length} Paare`);
 out.textContent='Tippe auf zwei Karten und finde gleiche Bilder.'+(free?' Die Mitte bleibt frei.':'');
 function flip(idx,up){
  const button=board.children[idx],id=cards[idx][0];
  button.classList.toggle('umgedreht',!up&&button.classList.contains('gedreht'));
  button.classList.toggle('gedreht',up);
  button.setAttribute('aria-label','Feld '+(idx+1)+' · '+(up?keyName(id):'verdeckt'));
  button.setAttribute('aria-pressed',String(up));
  button.innerHTML=`<span class="kartenInhalt" aria-hidden="true"><span class="rueckseite">${icon('apfel')}</span><span class="motiv">${up?picture(id):''}</span></span>`;
 }
 function onward(){
  open.forEach(i=>flip(i,false));open=[];
  turn=1-turn;announceTurn();
  out.textContent='Weiter geht’s. Finde zwei gleiche Bilder.';
 }
 cards.forEach((card,i)=>{
  if(!card){
   board.insertAdjacentHTML('beforeend',`<span role="img" aria-label="Freies Feld in der Mitte" class="freiStern">${icon('punkt')}</span>`);
   return;
  }
  const [id,story]=card;
  const button=document.createElement('button');
  button.type='button';button.dataset.sound='local';
  board.append(button);flip(i,false);
  button.onclick=()=>{
   if(button.hasAttribute('aria-disabled'))return;
   if(open.length===2)onward();
   if(open.includes(i))return;
   flip(i,true);open.push(i);
   if(open.length===1){
    effect('pop');out.textContent=keyName(id)+'! Wo ist das zweite Bild?';return;
   }
   moves++;
   if(id!==cards[open[0]][0]){
    effect('fold');
    feedback(out,`<p>${keyName(cards[open[0]][0])} und ${keyName(id)}. Merk dir die Plätze!</p><button class="sekundaer">Wieder umdrehen</button>`);
    out.querySelector('button').onclick=()=>{onward();setback(board.children[i]);showAnswer(board,out)};
   }else{
    open.forEach(idx=>{
     const done=board.children[idx];done.classList.add('paar');
     done.setAttribute('aria-disabled','true');done.tabIndex=-1;
     done.setAttribute('aria-label',keyName(id)+' · Paar gefunden');
    });
    open=[];solved++;turn=1-turn;cheer(button);
    const complete=solved===deck.length;
    feedback(out,`<p><b>${complete?'Alle '+solved+' Sterne gesammelt!':keyName(id)+'!'}</b> ${story||''}</p>${complete?nextButton('Noch eine Runde'):''}`);
    if(complete){
     const next=out.querySelector('button');
     next.onclick=()=>{dealCards();setback(board.querySelector('button'));revealBoard()};
     setback(next);
    }
   }
   update();
   showAnswer(board,out);
  };
 });
}
all('[data-groesse]').forEach(btn=>btn.onclick=()=>{
 const next=Number(btn.dataset.groesse);
 if(next===size)return;
 size=next;
 all('[data-groesse]').forEach(b=>press(b,b===btn));
 dealCards();revealBoard();
});
all('[data-personen]').forEach(btn=>btn.onclick=()=>{
 team=Number(btn.dataset.personen);
 all('[data-personen]').forEach(b=>press(b,btn===b));
 announceTurn(!$('#karten button:not([aria-disabled])'));
});
startGames.paare=dealCards;

const initialized=new Set();
function prepareGame(id,always=false){
 if(!Object.hasOwn(startGames,id)||(!always&&initialized.has(id)))return;
 // Die vier Bildbögen erst beim Spielen bereithalten. Andernfalls lädt
 // WebKit sie nach dem Wechsel zur Wissensseite beim Umdrehen erneut.
 if((id==='garten'||id==='paare')&&!$('#spielbilder')){
  document.body.insertAdjacentHTML('beforeend',`<span class="nurLesen" id="spielbilder" aria-hidden="true">${[0,16,41,66].map(art).join('')}</span>`);
 }
 startGames[id]();initialized.add(id);
}
all('[data-neu]').forEach(b=>b.onclick=()=>{
 prepareGame(b.dataset.neu,true);
 if(b.dataset.neu==='paare')revealBoard();
});
