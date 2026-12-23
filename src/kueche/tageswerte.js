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
function referenceText(k,g){
 if(!hasRef(g))return 'Tageswert offen';
 const unit=rules[k][1];
 const prefix=g.kind==='min'?'mind. ':g.kind==='max'?'max. ':'';
 return prefix+(g.lo===g.hi?label(g.lo,k,false):fmt(g.lo)+'–'+fmt(g.hi)+' '+unit);
}
function dayBar(value,g){
 // Das hellere Ende zeigt die Spanne bei einem Referenzbereich.
 const width=n=>Math.min(100,Math.max(0,100*value/n));
 if(!hasRef(g)||!Number.isFinite(value))return '';
 return `<span class="kbDayBar" aria-hidden="true"><i style="width:${width(g.lo)}%"></i><b style="width:${width(g.hi)}%"></b></span>`;
}
function calculatorLink(){
 const state=day.get();
 const source=!state.valid?'Eingaben prüfen':state.example?'Beispiel ändern':'Eingaben ändern';
 return `<a href="${safe(urlOf('#bedarf').href)}">Bedarfsrechner · ${source}</a>`;
}
// Derselbe Eiweißgehalt, einmal nach DGE und einmal nach Einordnung des Autors.
// Diese Alternative verändert weder die Rezeptziele noch deren Status.
function authorShare(value,goal){
 const ref=day.proteinPlan();
 if(!ref||!goal.example||!goal.day||!Number.isFinite(value))return '';
 return `<span class="kbAuthor">${dayBar(value,ref)}<span class="kbDayAmounts"><span>Autor · ${ref.lo} g bei 1,2 g/kg</span><b>${safe(ratio(value,ref))}</b></span></span>`;
}
function dayBasis(proteinVisible=false){
 const state=day.get();
 const base=state.example?'das Beispielprofil':'deine Angaben';
 const own=['kcal','protein','sat'].some(k=>!goals[k].example);
 const source=own?'Eigene Ziele haben Vorrang. Neue Eingaben im Rechner aktualisieren Energie, Eiweiß und gesättigte Fette. ':
  state.valid?'Energie und Eiweiß beziehen sich auf '+base+'. ':'Energie und Eiweiß bleiben offen. ';
 const scope=state.scope==='Alltag ohne Training'?'Die Energieschätzung gilt für den Alltag ohne Training. ':'';
 const showAuthor=proteinVisible&&day.proteinPlan()&&goals.protein.example;
 const note=showAuthor?'Der zweite Eiweißbalken zeigt meinen persönlichen Richtwert als Autor. Er entspricht dem unteren Wert der US-Leitlinien. '+day.atlasLink:'';
 return source+scope+calculatorLink()+(note?'<span class="kbAuthorNote">'+note+'</span>':'');
}
function catalogPortion(items){
 return ['kcal','protein'].map(k=>{
  const s=summarize(items,k),g=dayTarget(k);
  const pct=s.incomplete?'':ratio(s.value,g);
  const source=g.example===false?' · eigenes Ziel':k==='protein'&&pct?' · '+g.source:'';
  return `<span class="kbListShare">${rules[k][0]}${safe(source)} <b>${safe(pct||'offen')}</b>${pct?dayBar(s.value,g):''}${k==='protein'&&pct?authorShare(s.value,g):''}</span>`;
 }).join('');
}
function allDayRows(){
 const rows=nutrients.map(k=>{
  const sum=current(k),g=dayTarget(k);
  const pct=sum.incomplete?'':ratio(sum.value,g);
  const source=g.example===false?'Eigenes Ziel':g.source;
  const detail=['protein','carbs','fat','sugar','salt','fiber'].includes(k)||g.example===false?' · '+source:'';
  const note=sum.incomplete?'Angaben fehlen':hasRef(g)?referenceText(k,g)+detail:'Tageswert offen';
  return `<button type="button" data-day-key="${k}">
   <span class="kbDayAmounts"><strong>${rules[k][0]}</strong><b>${safe(sum.display)}</b></span>
   ${pct?dayBar(sum.value,g):''}
   <span class="kbDayAmounts"><span>${safe(note)}</span><b>${safe(pct)}</b></span>
   ${k==='protein'&&pct?authorShare(sum.value,g):''}
  </button>`;
 }).join('');
 const personal=nutrients.some(k=>!goals[k].day||goals[k].other>0);
 return `<p><b>Eine Portion</b> · Anteil am Tageswert</p>
  ${rows}<p class="hint">Wähle eine Zeile für den Einzelwert. Die Balken enden bei 100 %.${personal?' Eigene Portionsziele und weitere Mahlzeiten zählen nur im Einzelwert.':''}</p>`;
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
