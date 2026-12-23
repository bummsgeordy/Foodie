// Der Rechner liefert die Vergleichswerte. Eigene Ziele gelten nur in diesem Tab.
const day=window.foodieDay;
const nutrients=Object.keys(rules).filter(k=>k!=='price'&&k!=='co2');
const isNutrient=k=>nutrients.includes(k);
const hasRef=g=>g.lo>0&&g.hi>=g.lo;
const preset=()=>{
 const refs=day.references();
 return Object.fromEntries(Object.entries(rules).map(([k,[,,limit,kind]])=>{
  const r=refs[k];
  return [k,r?{...r,day:true,limit:r.lo===r.hi?r.lo:null,other:0,example:true}
   :{limit,kind,day:false,other:0,example:true}];
 }));
};
let allNutrients=true,listDay=false;
function dayTarget(k){
 const g=goals[k];
 return g.day?g:day.references()[k];
}
function ratio(v,g){
 return hasRef(g)&&Number.isFinite(v)?day.percent(v,g):'';
}
// Gesamtzucker lässt keinen Rückschluss auf die Menge freier Zucker zu.
// Die EU-Referenz bleibt als Zahl verfügbar, ohne Füllstand oder Obergrenze.
const sugarReference=(k,g)=>k==='sugar'&&g.example;
function referenceScope(k,g){
 if(!hasRef(g))return 'Tageswert offen';
 if(sugarReference(k,g))return 'der EU-Referenz';
 if(g.kind==='max')return g.day?'der Tagesgrenze':'der Portionsgrenze';
 if(g.kind==='min')return g.day?'der Mindestmenge pro Tag':'der Mindestmenge pro Portion';
 return g.day?(g.example?'vom Tageswert':'vom eigenen Tagesziel'):'vom Portionsziel';
}
function guidance(k,g){
 if(k==='sugar')return 'Begrenze freie Zucker, etwa aus Honig, Sirup und Saft. Ihre Menge lässt sich hier nicht berechnen. Der Gesamtwert enthält auch Zucker aus ganzem Obst und Milch.';
 if(!g.example)return '';
 if(k==='salt')return 'Salz sparsam verwenden. Die Tagesgrenze musst du nicht ausschöpfen. Auch Salz aus Brot, Käse und Soßen zählt mit.';
 if(k==='sat')return 'Gesättigte Fettsäuren möglichst durch ungesättigte ersetzen, etwa mit Rapsöl statt Butter. Die Grenze musst du nicht ausschöpfen.';
 return '';
}
function referenceText(k,g){
 if(!hasRef(g))return 'Tageswert offen';
 const unit=rules[k][1];
 const prefix=g.kind==='min'?'mind. ':g.kind==='max'?'max. ':'';
 return prefix+(g.lo===g.hi?label(g.lo,k,false):fmt(g.lo)+'–'+fmt(g.hi)+' '+unit);
}
function dayBar(value,g,basis){
 const tone=basis==='author'?' kbAuthorBar':g.kind==='max'?' kbLimitBar':basis==='dge'||g.kind==='min'?'':' kbReferenceBar';
 // Das hellere Ende zeigt die Spanne bei einem Referenzbereich.
 const width=n=>Math.min(100,Math.max(0,100*value/n));
 if(!hasRef(g)||!Number.isFinite(value))return '';
 return `<span class="kbDayBar${tone}" aria-hidden="true"><i style="width:${width(g.lo)}%"></i><b style="width:${width(g.hi)}%"></b></span>`;
}
function targetBar(k,value,g){
 if(sugarReference(k,g))return '';
 const basis=k==='protein'&&g.example!==false?day.get().choice:null;
 return dayBar(value,g,basis);
}
function calculatorLink(){
 const state=day.get();
 const source=!state.valid?'Eingaben prüfen':state.example?'Beispiel ändern':'Eingaben ändern';
 return `<a href="${safe(urlOf('#bedarf').href)}">Bedarfsrechner · ${source}</a>`;
}
// Der zweite Balken zeigt nur die jeweils andere Bezugsgröße.
function proteinComparison(value,goal){
 const ref=day.proteinPlan();
 if(!ref||!goal.example||!goal.day||!Number.isFinite(value))return '';
 const basis=day.get().choice==='author'?'dge':'author';
 return `<span class="kbProteinCompare ${basis==='dge'?'kbDGE':'kbAuthor'}">
  ${dayBar(value,ref,basis)}
  <span class="kbDayAmounts"><span>${safe(ref.source)} · ${safe(referenceText('protein',ref))}</span><b>${safe(ratio(value,ref))}</b></span>
 </span>`;
}
function dayBasis(proteinVisible=false){
 const state=day.get();
 const base=state.example?'das Beispielprofil':'deine Angaben';
 const own=['kcal','protein','sat'].some(k=>!goals[k].example);
 const source=own?'Eigene Ziele haben Vorrang. Neue Eingaben im Rechner aktualisieren Energie, Eiweiß und gesättigte Fette. ':
  state.valid?'Energie und Eiweiß beziehen sich auf '+base+'. ':'Energie und Eiweiß bleiben offen. ';
 const scope=state.scope==='Alltag ohne Training'?'Die Energieschätzung gilt für den Alltag ohne Training. ':'';
 const showComparison=proteinVisible&&day.proteinPlan()&&goals.protein.example;
 const primary=state.choice==='author'?'der Richtwert des Autors (1,2 g/kg)':'die DGE-Empfehlung';
 const note=showComparison?'Für Eiweiß gilt '+primary+'. Der zweite Balken dient zum Vergleich. '+day.atlasLink:'';
 return source+scope+calculatorLink()+(note?'<span class="kbAuthorNote">'+note+'</span>':'');
}
function catalogPortion(items){
 return ['kcal','protein'].map(k=>{
  const s=summarize(items,k),g=dayTarget(k);
  const pct=s.incomplete?'':ratio(s.value,g);
  const source=g.example===false?' · eigenes Ziel':k==='protein'&&pct?' · '+g.source:'';
  return `<span class="kbListShare">${rules[k][0]}${safe(source)} <b>${safe(pct||'offen')}</b>${pct?targetBar(k,s.value,g):''}${k==='protein'&&pct?proteinComparison(s.value,g):''}</span>`;
 }).join('');
}
function allDayRows(){
 const rows=nutrients.map(k=>{
  const sum=current(k),g=dayTarget(k);
  const pct=sum.incomplete?'':ratio(sum.value,g);
  const source=g.example===false?'Eigenes Ziel':g.source;
  const sugar=sugarReference(k,g);
  const detail=['protein','carbs','fat','salt','fiber'].includes(k)||!g.example?' · '+source:'';
  const note=sum.incomplete?'Angaben fehlen':!hasRef(g)?'Tageswert offen':
   sugar?'EU-Etikett · '+referenceText(k,g)+' zum Vergleich':referenceText(k,g)+detail;
  const badge=g.kind==='max'&&k!=='sugar'?'<span class="kbLess"><span aria-hidden="true">↓ </span>Begrenzen</span>':'';
  const sugarHint=k==='sugar'?'<span class="kbSugarHint"><b><span aria-hidden="true">↓ </span>Freie Zucker begrenzen.</b> Hier zählt auch Zucker aus ganzem Obst und Milch mit.</span>':'';
  return `<button type="button" data-day-key="${k}">
   <span class="kbDayAmounts"><strong>${rules[k][0]}</strong>${badge}<b>${safe(sum.display)}</b></span>
   ${pct?targetBar(k,sum.value,g):''}
   <span class="kbDayAmounts"><span>${safe(note)}</span><b>${safe(pct)}</b></span>
   ${sugarHint}
   ${k==='protein'&&pct?proteinComparison(sum.value,g):''}
  </button>`;
 }).join('');
 const personal=nutrients.some(k=>!goals[k].day||goals[k].other>0);
 return `<p><b>Eine Portion</b> · Anteil am Tageswert</p>
  ${rows}<p class="hint">Eiweiß, Kohlenhydrate und Fett dienen zum Vergleich. Die markierten Grenzen musst du nicht ausschöpfen. Tippe auf eine Zeile für Details.${personal?' Eigene Portionsziele und weitere Mahlzeiten zählen nur im Einzelwert.':''}</p>`;
}
function refreshDay(){
 const next=preset();
 for(const k of nutrients){
  if(goals[k].example||['kcal','protein','sat'].includes(k))goals[k]=next[k];
 }
 if(session)draw();
 else if(foodLocation.hash.split('/')[0]==='#kochbuch')list();
}
window.addEventListener('foodie-day',refreshDay);
