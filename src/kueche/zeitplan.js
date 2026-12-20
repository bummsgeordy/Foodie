// Alle Spuren benutzen dieselben Zeitmarken. Die Reihenfolge der Zutatenpfeile
// bleibt unabhängig von der zeitlichen Überlappung (z. B. Reis und Brokkoli).
let windows=[],flowView=true;
const startLabel=w=>w.start?'Start nach '+w.start+'\u00a0Min.':'Sofort starten';
const durationLabel=w=>'Dauer '+w.duration+'\u00a0Min.';
const timeRange=w=>startLabel(w)+' · '+durationLabel(w);
function timeSlot(w){
 const begin=100*w.start/workflow.time,span=100*w.duration/workflow.time;
 return `<span aria-hidden="true" class="kbSlot" style="--begin:${begin}%;--span:${span}%"></span>`;
}
function showFlow(){
 $('graph').hidden=$('flowNote').hidden=!flowView;
 $('clock').hidden=flowView;
 for(const btn of $('views').children)btn.setAttribute('aria-pressed',String((btn.dataset.clockView==='flow')===flowView));
 $('scope').innerHTML=rules[metric][0]+' je Portion'+(flowView?' <span>·</span> '+(current(metric).incomplete?'Teilsummen':'% vom '+(goals[metric].day?'Tagesziel':'Ziel')):'');
 if(flowView)drawEdges();
}
$('views').onclick=e=>{
 const b=e.target.closest('button');
 if(!b)return;
 flowView=b.dataset.clockView==='flow';
 showFlow();
};
$('work').onclick=e=>{
 const b=e.target.closest('button[data-task]');
 if(b)editAmounts(recipe[+b.dataset.task].key);
};
function drawClock(values){
 // In Startreihenfolge immer die erste freie Bahn belegen. Wo während der
 // gesamten Dauer Platz bleibt, darf sich die Karte seitlich ausdehnen.
 const tasks=windows.map((w,i)=>({...w,i})).sort((a,b)=>a.start-b.start||a.i-b.i);
 const lanes=[];
 for(const t of tasks){
  let k=lanes.findIndex(end=>end<=t.start);
  if(k<0)k=lanes.length;
  t.lane=k;lanes[k]=t.end;
 }
 const times=[...new Set(tasks.flatMap(t=>[t.start,t.end]))].sort((a,b)=>a-b);
 const row=t=>times.indexOf(t)+1;
 const breaks=new Set();
 const scale=Math.min(24,465/workflow.time);
 const tracks=times.slice(1).map((end,i)=>{
  const minutes=end-times[i];
  if(minutes>10)breaks.add(times[i]);
  // Die Grid-Inhalte bilden die zweite Untergrenze bei großen Schriften.
  return 'minmax('+Math.round(Math.max(24,Math.min(minutes,10)*scale))+'px,auto)';
 });
 const work=$('work');
 work.style.setProperty('--tracks',lanes.length);
 work.style.gridTemplateRows=tracks.join(' ')+' 1px';
 const ticks=times.map((t,i)=>`<span aria-hidden="true" class="kbTick${breaks.has(t)?' kbCut':''}" style="grid-row:${i+1}"><b>${t}</b></span>`);
 const boxes=tasks.map(t=>{
  const n=recipe[t.i],sum=values[n.key];
  const next=tasks.filter(x=>x.lane>t.lane&&t.parallel.includes(x.i)).map(x=>x.lane);
  const span=Math.min(lanes.length,...next)-t.lane;
  const total=n.in.length?'Σ ':'';
  const range=timeRange(t);
  const info=sum.incomplete?' · unvollständig':'';
  const final=t.i===5;
  const detail=ingredientsText(n)||n.short;
  return `<button type="button" class="kbTask task-${n.key}${final?' kbServe':''}${t.duration<4?' kbBrief':''}" data-task="${t.i}" data-start="${t.start}" data-end="${t.end}" aria-haspopup="dialog"
   aria-label="${safe(n.title)} · ${range}. ${rules[metric][0]} je Portion${total?' bis hierhin':''} ${sum.display}${info}. Anleitung und Mengen öffnen."
   style="grid-area:${row(t.start)}/${t.lane+1}/${row(t.end)}/span ${span};--minTime:${Math.min(290,Math.round(t.duration*scale))}px">
   <span class="kbTaskHead">${art(n.icon)}<span><small>${durationLabel(t)}</small><strong>${safe(n.title)}</strong></span></span>
   ${!final&&detail?`<span class="kbTaskSpace"><small>${safe(detail.length<=96?detail:n.short||'')}</small></span>`:''}
   <span class="kbTaskSum">${total}${sum.display}</span>
   </button>`;
 });
 work.innerHTML=ticks.join('')+boxes.join('');
 $('whenHint').textContent=workflow.tip;
 $('scaleNote').textContent='Die Zeitachse links zeigt die Minuten seit Beginn der Zubereitung. Die Oberkante jeder Karte markiert den empfohlenen Start. Die Höhe zeigt die geschätzte Dauer einschließlich Wartezeit. Kurze Schritte bleiben lesbar.'+
  (breaks.size?' Punkte auf der Zeitachse markieren eine verkürzte Zeitspanne.':'')+
  ' Tippe auf einen Schritt für Anleitung und Mengen. Σ zählt vorherige Zutaten mit.';
 showFlow();
}
