// Ein gemeinsamer Katalog für die Bildauswahl, die Box, die praktischen Ideen und die Spiele.
// Die kurzen Texte beschreiben Lebensmittel. Mengen, Tagesziele und Noten spielen keine Rolle.
const groups={
 basis:'Brot, Getreide & Flocken', dazu:'Belag & Dip', bunt:'Gemüse', obst:'Obst',
 extra:'Kerne & mehr', getraenk:'Getränke'
};
const foods={};
for(const [id,img,name,group,pack] of foodList){
 foods[id]={id,img,name,group,pack,info:facts[id]||('Du kannst '+name+' auch gegen etwas tauschen, das dir besser gefällt.')};
}
const ids=Object.keys(foods);
const groupIds=group=>ids.filter(id=>foods[id].group===group);
const drinks=groupIds('getraenk');
const ingredients=ids.filter(id=>!drinks.includes(id));
const cold=['reis','nudel','couscous','mais','erbse','brokkoli','bete','lakto','mozzarella','traube','hummus','kaese','ei','tofu','quark','joghurt','soja','falafel','kicher','kartoffel','bohne','linse'];
const proteins=['lakto','mozzarella','erbse','hummus','kaese','ei','tofu','quark','joghurt','soja','falafel','kicher','bohne','linse'];
const keyName=id=>foods[id]?.name||'';
const picture=id=>art(foods[id].img);
const humanName=id=>({
 ei:'Ei',kaese:'Käse',tofu:'Tofu',joghurt:'Joghurt',quark:'Kräuterquark',
 rolle:'Brötchen',brot:'Brot',wrap:'Wrap',knaecke:'Knäcke',toast:'Toast',
 lakto:'Joghurt ohne Laktose',sonne:'Kerne',moehre:'Möhre',beeren:'Erdbeeren',kicher:'Kichererbsen'
})[id]||keyName(id);
const styleNames={brot:'Brot',wrap:'Wrap',hafer:'Müsli',salat:'Salat',dip:'Dip',frei:'Mix'};
const makeBox=(items,mode='frei',drink='wasser')=>({items:[...items],mode,drink});
const boxKey=box=>JSON.stringify([box.items,box.drink,box.mode]);
const portionArt=list=>list.filter(Boolean).map(id=>`<span class="probeBild">${picture(id)}<span>${keyName(id)}</span></span>`).join('');

// Eingaben bleiben im Suchfeld. Für den Vergleich zählen auch Schreibweisen wie „Kaese“.
const ascii=s=>s.toLocaleLowerCase('de-DE').replace(/ß/g,'ss').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').trim();
function found(id,value){
 const synonyms={nudel:'Pasta Penne',waffel:'Knusper',lakto:'Milchzuckerfrei Naturjoghurt',bete:'Bete Beete Rübe',mozzarella:'Käse',lauch:'Kräuter',brot:'Stulle',rolle:'Semmel Brötchen Weck',moehre:'Karotte',blau:'Blaubeeren',kaese:'Gouda',hummus:'Aufstrich Kichererbsen',nuss:'Nüsse Walnuss',tee:'Tee',wrap:'Fladen',knaecke:'Knäckebrot',soja:'Soja Joghurt',kicher:'Kichererbsen',beeren:'Erdbeere',paprika:'Paprikaschote',tofu:'Soja',quark:'Kräuterquark Dip'};
 return ascii(keyName(id)+' '+(synonyms[id]||'')).includes(ascii(value));
}
function boxSearch(){
 const input=$('#zutatenSuche');
 if(!input)return;
 input.oninput=()=>{
  let total=0;
  for(const row of all('#alternativen .kacheln')){
   let count=0;
   for(const tile of row.querySelectorAll('button')){
    tile.hidden=!found(tile.dataset.wahl,input.value);
    if(!tile.hidden)count++;
   }
   row.hidden=row.previousElementSibling.hidden=!count;
   total+=count;
  }
  $('#keinFund').hidden=total>0;
 };
}
