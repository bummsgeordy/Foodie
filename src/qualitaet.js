// Die Lebensmittel und Mengen stammen aus dem GL-Rechner. Die Auswahl der
// Beispiele und die Grenzen dieser Vergleiche sind in qualitaet.md erläutert.
const foodQuality=(()=>{
 const sydney='https://glycemicindex.com/2022/01/legumes/';
 const atkinson='https://pmc.ncbi.nlm.nih.gov/articles/PMC2584181/';
 const sources={38147:atkinson,45895:sydney,38263:atkinson,45370:sydney,
  37922:atkinson,37914:atkinson,37919:atkinson};
 // Die Gruppen gelten für die GL einer üblichen Beispielportion, auch wenn
 // der Nährstoffgehalt daneben pro 100 g oder 100 ml angezeigt wird.
 const glBand=gl=>gl<=10?0:gl<20?1:2;
 const carbs=weightPage.items.flatMap(([id,gi,name,portion,kind],index)=>{
  const f=find(id),source=sources[id];
  if(!source||!f||!Number.isFinite(gi)||!Number.isFinite(f.kh)||!Number.isFinite(f.b))return [];
  const gl=calc(f,'kh',portion)*gi/100,fiber=calc(f,'b',portion);
  return [{id,portion,gi,gl,fiber,name,kind,source,index}];
 }).sort((a,b)=>glBand(a.gl)-glBand(b.gl)||b.fiber-a.fiber||a.gi-b.gi);
 const carb=f=>carbs.find(x=>x.id===f?.id)??null;

 // Redaktionell gewählte Partner in den eigenen Beispielportionen.
 // Die Kombination ist nur dann ein Vorschlag, wenn sich das niedrigste
 // Verhältnis zum FAO-Muster in dieser konkreten Mischung verbessert.
 const partners=new Map([
  [37914,[38581,38969,38960]], // Haferflocken zu Sojadrink oder Erbsenmehl
  [38581,[37914,38563,38230,38221,38565]],
  [38575,[38917,37922,37919,40199]], // Linsen zu Bulgur, Nudeln, Reis oder Seitan
  [38917,[38575,46106,38570]],
  [38110,[38557,38576,41008,6]],
  [42409,[38110,39608,38113,38435,38232,38205,37929,38587]],
  [37935,[38136,38437,38559,38256,38211,38318,38957,46102,38178]],
  [40096,[38207]],
  [38232,[38147]],
  [37919,[38959]]
 ].flatMap(([partner,ids])=>ids.map(id=>[id,partner])));
 const profiles=new Map(foods.map(f=>{
  const a=amino([f]);
  // Die BLS-Profile für Hummus und Eisbergsalat enthalten auffällige
  // Nullwerte für ganze Aminosäuregruppen. Daraus keinen Mangel ableiten.
  if(!a||!(a.score>0))return [f.id,null];
  const other=a.score<100?find(partners.get(f.id)):null;
  const blend=other?amino([f,other]):null;
  const better=blend&&blend.score>a.score;
  return [f.id,{...a,partner:better?other:null,mixed:better?blend.score:null}];
 }));
 const protein=f=>profiles.get(f?.id)??null;
 const byProtein=(a,b)=>(protein(b)?.score??0)-(protein(a)?.score??0);
 return {carbs,carb,glBand,protein,byProtein};
})();
