// Freie Zucker sind ein Teil des Gesamtzuckers. Für unverarbeitete
// Lebensmittel und Naturprodukte gilt die Zubereitung ohne Zuckerzusatz.
// Zuordnung und Produktbelege in METHODIK.md und QUELLEN.md. Neue,
// nicht zugeordnete Produkte bleiben im Zweifel als Spanne sichtbar.
const noFreeSugar=new Set(`
 1 6 7 14 19 21 22
 38221 38263 38529 38596 40096 42627 45117
 37914 37919 37922 37929 37935 37936 38002 38141 38147 38178 38192
 38201 38203 38205 38211 38230 38232 38236 38240 38256 38277 38285
 38324 38433 38435 38437 38440 38557 38559 38563 38565 38570 38571
 38575 38576 38579 38581 38587 38605 38606 38618 38648 38681 38683
 38746 38763 38825 38867 38917 38957 38959 38960 39114 39116
 39213 39343 39702 39798 41008 41255 41307 41398 41493
 41675 41766 41981 42020 42372 42409 42620 42636 42640 42704 43896 44480 46093
 blv water soy plain skyr cream sesame oil starch garlic miso ramen smoked
 brownrice quinoa redcabbage courgette floury shallot pine sweetbutter olive chives whipping
`.trim().split(/\s+/));
const addedUnspecified=new Set(['light','sweet','berries','hoisin']);
function freeSugarRange(rows){
 let min=0,extra=0,missing=false;
 const direct=new Set(),unclear=new Set(),added=new Set();
 for(const row of rows){
  const id=String(row[0]);
  if(!row[1]||noFreeSugar.has(id))continue;
  const sugar=contribution(row,'sugar');
  if(sugar===0)continue;
  if((id==='maple'||id==='lemonjuice')&&sugar!=null){
   min+=sugar;
   direct.add(titleOf(row));
  }else{
   if(sugar==null)missing=true;
   else extra+=sugar;
   (addedUnspecified.has(id)?added:unclear).add(titleOf(row));
  }
 }
 return {min,max:missing?null:min+extra,direct:[...direct],added:[...added],unclear:[...unclear]};
}
