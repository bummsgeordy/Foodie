// Zwei Personen können abwechselnd wählen. Jede gezeigte Kombination ist möglich.
// Die Varianten nutzen dieselben Lebensmittel und denselben Geschmack wie die Box.
const rounds=[
 {name:'Knacken & dippen',labels:['Was knackt?','Welcher Dip?'],
  sets:[['gurke','moehre','paprika','radieschen','salat'],['hummus','quark','avocado']],
  lead:'Gemüse zum Dippen',
  play:'Wie klingt der erste Biss? Probiert das Gemüse einmal mit und einmal ohne Dip.',
  action:(a,b)=>'Wasch das Gemüse. Lass dir beim Schneiden helfen. '+(b==='avocado'?'Zerdrück das reife Fruchtfleisch mit einer Gabel.':'Fülle den Dip in ein kleines Döschen.')+' Beim Eintunken kannst du die Menge selbst bestimmen.'},
 {name:'Fruchtig & knusprig',labels:['Welche Frucht?','Was knuspert?'],
  sets:[['apfel','birne','banane','beeren','himbeere'],['kerne','nuss','knaecke']],
  lead:'Fruchtiger Knabberspaß',
  play:'Schmeckt zuerst die Frucht alleine, dann mit etwas Knusprigem. Was hat sich verändert?',
  action:(a,b)=>(a==='banane'?'Schäle die Banane erst in der Pause.':'Wasch das Obst und tupf es trocken.')+' '+(b==='knaecke'?'Brich das Knäcke in Stücke.':'Pack '+(b==='kerne'?'die Kürbiskerne':'die Nüsse')+' getrennt ein.')+' Probier beides zusammen.'},
 {name:'Eisen & Vitamin C',labels:['Was liefert Eisen?','Wo steckt Vitamin C drin?'],
  sets:[['hummus','kicher','kerne','linse'],['paprika','mandarine','kiwi','beeren']],
  lead:'Zwei, die sich helfen',
  play:'Vitamin C hilft deinem Körper, Eisen aus Pflanzen aufzunehmen. Die beiden dürfen auch in getrennten Fächern liegen.',
  action:(a,b)=>(a==='hummus'?'Fülle Hummus in eine kleine Dose.':a==='kerne'?'Fülle die Kürbiskerne in ein Fach.':'Nimm nur fertig gekochte '+humanName(a)+' und lass sie abtropfen.')+' '+({paprika:'Dazu passen gewaschene Paprikastreifen.',mandarine:'Schäle die Mandarine erst beim Essen.',kiwi:'Lass dir die Kiwi halbieren und löffle sie als Nachtisch aus.',beeren:'Wasch die Erdbeeren und nimm sie als Nachtisch mit.'})[b]}
];
let round=0,favorites=[null,null];
const usableSets=i=>rounds[i].sets.map(s=>prefer(s));
const playable=i=>usableSets(i).every(s=>s.length>0);
function gameIdea(items){
 if(items.length!==2)return null;
 const match=rounds.find(r=>r.sets[0].includes(items[0])&&r.sets[1].includes(items[1]));
 if(!match)return null;
 return {title:humanName(items[0])+' und '+humanName(items[1]),steps:match.action(...items)};
}
function clearPair(){
 round=rounds.findIndex((_,i)=>playable(i));
 favorites=[null,null];
 initialized.delete('zusammen');
}
function duoResult(){
 const [a,b]=favorites,area=$('#duoErgebnis');
 if(!a||!b){
  area.innerHTML=(!a&&!b?'Tippe auf zwei Bilder.':`<span><b>${humanName(a||b)}</b> ist dabei. Wähle noch eine Zutat im anderen Feld.</span>`);
  return;
 }
 const current=rounds[round];
 const info=round===0&&b==='hummus'&&a==='paprika'?'Die Paprika liefert Vitamin C. Das hilft dem Körper, Eisen aus den Kichererbsen aufzunehmen.':current.play;
 feedback(area,`<div><h3>${humanName(a)} und ${humanName(b)}</h3><p>${current.action(a,b)}</p><p class="spielFrage">${info}</p></div>
 <button id="duoBox" class="primaer">${icon('dose')} In die Pausenbox</button>`);
 $('#duoBox').onclick=()=>{
  restoreBox(makeBox([a,b,null,null],'frei',prefer(drinks)[0]||null),'Deine beiden Zutaten aus dem Spiel sind da.');
  openView('box');
 };
}
function duoDraw(){
 const head=$('#duoThemen'),panel=$('#duoFelder'),out=$('#duoErgebnis');
 head.innerHTML=rounds.map((type,i)=>playable(i)?`<button data-runde="${i}" aria-pressed="${i===round}">${type.name}</button>`:'').join('');
 head.hidden=head.children.length<2;
 panel.hidden=round<0;
 if(round<0){
  panel.replaceChildren();
  out.innerHTML='<p>Zu deiner Auswahl passt gerade kein Zutatenpaar. Schau bei <a href="#geschmack">Mein Platz</a> nach oder wähle ein <a href="#spiele">anderes Spiel</a>.</p>';
  return;
 }
 all('[data-runde]').forEach(btn=>btn.onclick=()=>{
  const number=Number(btn.dataset.runde);
  if(round===number)return;
  round=number;favorites=[null,null];
  duoDraw();setback($('[data-runde="'+round+'"]'));
 });
 panel.innerHTML=usableSets(round).map((items,i)=>`<div class="duoGruppe ${i?'gelb':'gruen'}">
 <h3 id="satz${i}">${rounds[round].labels[i]}</h3>
 <div role="group" aria-labelledby="satz${i}" class="kacheln">${items.map(id=>`<button data-zwei="${i}" data-teil="${id}" aria-pressed="false">${picture(id)}<span>${keyName(id)}</span></button>`).join('')}</div>
 </div>`).join('');
 all('[data-zwei]').forEach(btn=>btn.onclick=()=>{
  const idx=Number(btn.dataset.zwei);
  if(favorites[idx]===btn.dataset.teil)return;
  favorites[idx]=btn.dataset.teil;
  all('[data-zwei="'+idx+'"]').forEach(b=>press(b,btn===b));
  duoResult();
  if(favorites.every(Boolean)){cheer(btn);showAnswer(panel.lastElementChild,out)}
  else showAnswer(btn,panel);
 });
 duoResult();
}
startGames.zusammen=()=>{
 if(round>=0&&!playable(round))round=-1;
 if(round<0)round=rounds.findIndex((_,i)=>playable(i));
 favorites=[null,null];duoDraw();
};
