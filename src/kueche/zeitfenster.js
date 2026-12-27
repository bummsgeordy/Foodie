// Geschätzte Zeit je Arbeitsgang einschließlich Vorbereiten und Warten.
// Eine Eieruhr kann nur einen Teil davon abdecken, z. B. bis zum Wenden.
// Die ersten fünf Einträge folgen der festen Knotenreihenfolge des Kochbuchs.
// Eine Zahl steht für die Dauer ab n.minute, ein Paar für [Beginn, Dauer].
const recipeDurations={
 zucchini:[10,10,25,10,20],
 sesam:[20,13,4,5,2],
 ramen:[5,17,4,7,6],
 rotkohl:[30,26,10,22,12],
 rauchtofu:[35,5,3,10,3],
 miso:[25,8,4,25,14],
 hoisin:[20,14,4,4,3],
 ingwer:[20,13,4,[20,2],8], // Reis erst nach dem Garen auflockern.
 hafer:[3,2,1,5,2],
 tempeh:[16,15,5,2,5],
 blech:[25,4,4,16,2],
 snack:[9,1,1,10,1],
 suppe:[14,13,2,2,5],
 gurkenbrot:[1,1,1,1,1],
 brotzeit:[1,1,1,1,[3,1]],
 gemuesepfanne:[1,6,4,1,7],
 linsenreis:[25,20,14,3,3],
 burger:[22,10,6,16,11],
 'burger-rind':[22,4,6,16,14],
 'spaghetti-linsen':[1,19,10,18,16],
 'spaghetti-soja':[2,8,10,18,16],
 'spaghetti-rind':[3,14,10,18,16],
 'curry-ei':[20,17,11,2,7],
 'curry-tofu':[20,8,11,2,7],
 'curry-haehnchen':[20,[1,12],11,2,7],
 grill:[42,3,8,10,[34,8]], // Halloumi und Seitan warm vom Grill servieren.
 'grill-steak':[42,3,8,10,13],
 bowl:[20,10,4,7,6],
 'bowl-lachs':[20,18,4,7,[23,4]],
 knuspertofu:[13,4,2,10,7],
 backkartoffel:[24,6,5,21,6],
 linsenpaprika:[5,13,5,2,7]
};
function recipeWindows(dish,recipe,workflow){
 const durations=dish.blend?.durations||recipeDurations[dish.id]||recipeDurations[dish.family];
 const finishAt=recipe[5].minute;
 const windows=recipe.map((step,i)=>{
  const plan=durations[i];
  // instructions() verschiebt beim Wechsel der Beilage die übrigen Starts.
  const shift=step.minute-dish.nodes[i].minute;
  const [start,duration]=Array.isArray(plan)?[plan[0]+shift,plan[1]]:[step.minute,i===5?workflow.time-finishAt:plan];
  return {start,duration};
 });
 const rice=dish.nodes.findIndex(step=>step.add.some(([id])=>id==='37919'));
 const has=(step,key)=>step.add.some(row=>row[0]===key&&!row[4]);
 if(rice>=0){
  // Der Reis-Quinoa-Mix ruht fünf Minuten nach Ablauf des Gar-Timers.
  if(has(recipe[rice],'brownrice'))windows[rice].duration=40;
  if(has(recipe[rice],'quinoa')){
   windows[rice].duration=25;
   if(dish.id==='sesam'){
    windows[3].start=15; // Brokkoli über Dampf garen, vor dem Ruhen.
    windows[2].start=20;windows[2].duration=3;
   }
  }
 }
 // Beim Tausch Tofu → Hähnchen fünf Minuten zusätzlich vor dem
 // Zusammenführen in der Pfanne. Die übrigen Zutaten dürfen parallel garen.
 if(!dish.blend&&has(dish.nodes[1],'37935')&&has(recipe[1],'38867')){
  const grainDelay=rice<0?0:windows[rice].duration-durations[rice];
  const extra=workflow.time-dish.time-grainDelay;
  windows[1].duration+=extra;
  windows[4].start=windows[1].start+windows[1].duration;
 }
 for(const w of windows)w.end=w.start+w.duration;
 return windows.map((w,i)=>({
  ...w,finish:i===5||w.end===finishAt,
  parallel:windows.flatMap((other,j)=>i!==j&&other.start<w.end&&w.start<other.end?[j]:[])
 }));
}
