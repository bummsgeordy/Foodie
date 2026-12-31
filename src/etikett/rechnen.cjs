// Ausgewählte Etikettwerte sind keine vollständigen Nährstoffprofile für den Tagesplan.
// Die gleiche, endliche Portionsrechnung wie im Rest von Foodie bewahrt fehlende Angaben.
module.exports=function labelMath(materia){
 const amount=value=>{
  const s=String(value).trim();
  if(!/^\d{1,4}(?:[.,]\d{1,2})?$/.test(s))return null;
  const n=Number(s.replace(',','.'));
  return n>0?n:null;
 };
 const scale=(values,portion)=>Object.fromEntries(Object.entries(values)
    .map(([key,v])=>[key,materia.contribution(portion,v)]));
 const compare=(a,b)=>a==null||b==null?null:a-b;
 const daily=packValues=>{
  const sum={};
  // Nur ausgewählte, deklarierte Stoffe addieren. Nie aus der Ölmenge auf die Einzelmengen schließen.
  for(const row of packValues){
   for(const [k,v] of Object.entries(row)){
    if(Number.isFinite(v)&&v>=0)sum[k]=(sum[k]||0)+v;
   }
  }
  if(packValues.some(v=>'oil' in v||'epa' in v||'dha' in v||'omega' in v)){
   const oils=packValues.filter(v=>'oil' in v||'epa' in v||'dha' in v||'omega' in v);
   sum.long=oils.every(v=>Number.isFinite(v.epa)&&v.epa>=0&&Number.isFinite(v.dha)&&v.dha>=0)?sum.epa+sum.dha:null;
  }
  if('d' in sum)sum.iu=materia.vitaminDIU(sum.d);
  return sum;
 };
 return {amount,scale,compare,daily};
};
