// Das Kochbuch und die Kontrollrechnungen verwenden genau diese Funktionen.
// Einheiten: Nährwert je 100 g/ml, Preis je kg/l, Klima kg CO₂e je kg/l.
module.exports=function recipeAccounting(foods,price,per100){
 function contribution([id,m],key,priceFor=price){
  const food=foods[id];
  if(!food||!Number.isFinite(m)||m<0)return null;
  if(m===0)return 0;
  if(key==='salt'&&food.sodiumLimit)return null;
  const value=key==='price'?priceFor(id):food[key];
  if(!Number.isFinite(value)||value<0)return null;
  if(key==='price')return value*m/1000;
  if(key==='co2')return value*m;
  return per100(m,value);
 }
 // Ein unbekannter Beitrag kann in mehreren Schritten vorkommen.
 // Nur identische Lebensmittel mit gleicher Gesamtmenge heben sich auf.
 function sameGaps(a,b,key,beforePrice=price,afterPrice=beforePrice){
  function missing(list,rate){
   const gaps=new Map();
   for(const node of list)for(const row of node.add){
    if(contribution(row,key,rate)!==null)continue;
    const [id,m]=row;
    if(!foods[id]||!(m>0)||!Number.isFinite(m))return null;
    gaps.set(id,(gaps.get(id)||0)+m);
   }
   return gaps;
  }
  const first=missing(a,beforePrice),last=missing(b,afterPrice);
  return !!first&&!!last&&first.size===last.size&&[...first].every(([id,m])=>
   last.has(id)&&Math.abs(last.get(id)-m)<=Number.EPSILON*4*Math.max(m,last.get(id)));
 }
 // Kein parseFloat: "4,50 €" oder "3.2.1" dürfen nicht als 4 bzw. 3 durchgehen.
 function decimal(text,min,max){
  const raw=text.trim();
  if(!/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(raw))return null;
  const n=Number(raw.replace(',','.'));
  return Number.isFinite(n)&&n>=min&&n<=max?n:null;
 }
 // Erst für die Anzeige auf Cent runden. Ein halber Cent in der letzten
 // Stelle darf durch binäre Rechenreste nicht nach unten kippen (z. B. 0,045).
 const euro=new Intl.NumberFormat('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:false});
 const priceText=value=>euro.format(Number(value.toPrecision(14)));
 return {contribution,sameGaps,decimal,priceText};
};
