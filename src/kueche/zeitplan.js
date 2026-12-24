// Eine Zeitachse für den Zutatenweg, den Kochmodus und die Textanleitung.
let windows=[],stepOrder=[];
// Nummern im Kochmodus folgen der Textanleitung. Die IDs für Timer und
// Abhängigkeiten ändern sich bei einer anderen Startreihenfolge nicht.
const stepNumber=i=>stepOrder.indexOf(i)+1;
const startLabel=w=>w.start?'Start nach '+w.start+'\u00a0Min.':'Sofort starten';
const durationLabel=w=>'Dauer '+w.duration+'\u00a0Min.';
const timeRange=w=>startLabel(w)+' · '+durationLabel(w);
const work=$('work');
// Die Schaltfläche nennt die Zutaten bereits im zugänglichen Namen.
// Die zusätzliche, rein visuelle Vorschau folgt der Maus oder dem Tastaturfokus.
const preview=$('preview');
let previewTimer,previewCard;
function hidePreview(){
 clearTimeout(previewTimer);
 previewCard=null;
 preview.hidden=true;
}
function showPreview(card){
 hidePreview();
 const n=recipe[+card.dataset.task];
 const rect=card.getBoundingClientRect();
 if(!rect.width||sheet.open||stove.open)return;
 previewCard=card;
 const rows=n.add.map(row=>`<li><span>${safe(titleOf(row))}</span><b>${displayQty(row)}</b></li>`);
 const prior=n.in.map(key=>dishKey(recipe,key).title);
 preview.innerHTML=`<div>${art(n.icon)}<span><strong>${safe(n.title)}</strong><small>${timeRange(windows[+card.dataset.task])}</small></span></div>
  ${rows.length?`<p>Für ${portions()}</p><ul>${rows.join('')}</ul>`:`<p>${safe(n.short||n.text)}</p>`}
  ${prior.length?`<small>Vorher · ${safe(prior.join(' · '))}</small>`:''}`;
 preview.hidden=false;
 preview.style.borderTopColor=getComputedStyle(card).borderLeftColor;
 preview.scrollTop=0;
 const {width,height}=preview.getBoundingClientRect();
 // Zuerst neben der Karte, sonst in die größte freie Fläche am Schritt.
 const gap=8,maxX=document.documentElement.clientWidth-width-gap;
 const topBar=(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar'))||0)+$('jump').offsetHeight;
 const minY=innerHeight>=height+topBar+80?topBar+gap:gap;
 const maxY=Math.max(minY,innerHeight-height-(minY>gap?68:gap));
 const x=rect.left+(rect.width-width)/2,y=rect.top+(rect.height-height)/2;
 const others=[...work.querySelectorAll('[data-task]')].filter(el=>el!==card).map(el=>el.getBoundingClientRect());
 const area=work.getBoundingClientRect();
 const positions=[[rect.right+gap,y],[rect.left-gap-width,y],[x,rect.top-gap-height],[x,rect.bottom+gap],
  [area.right+gap,y],[area.left-width-gap,y]];
 const overlap=(a,b,c,d)=>Math.max(0,Math.min(b,d)-Math.max(a,c));
 const places=positions.map(([a,b])=>{
  const left=Math.max(gap,Math.min(maxX,a)),top=Math.max(minY,Math.min(maxY,b));
  const covered=r=>overlap(left,left+width,r.left,r.right)*overlap(top,top+height,r.top,r.bottom);
  return {left,top,score:covered(rect)*100+others.reduce((sum,r)=>sum+covered(r),0)};
 });
 const best=places.sort((a,b)=>a.score-b.score)[0];
 preview.style.left=best.left+'px';
 preview.style.top=best.top+'px';
}
function leavePreview(){
 clearTimeout(previewTimer);
 previewTimer=setTimeout(hidePreview,140);
}
preview.onpointerenter=()=>clearTimeout(previewTimer);
preview.onpointerleave=leavePreview;
work.addEventListener('pointerover',e=>{
 if(e.pointerType!=='mouse')return;
 const card=e.target.closest('button[data-task]');
 if(!card||card.contains(e.relatedTarget))return;
 clearTimeout(previewTimer);
 if(card===previewCard)return;
 hidePreview();
 previewTimer=setTimeout(()=>showPreview(card),200);
});
work.addEventListener('pointerout',e=>{
 const card=e.target.closest('button[data-task]');
 if(e.pointerType==='mouse'&&card&&!card.contains(e.relatedTarget))leavePreview();
});
work.addEventListener('focusin',e=>{
 if(e.target.matches('button[data-task]:focus-visible'))requestAnimationFrame(()=>{
  if(document.activeElement===e.target)showPreview(e.target);
 });
});
work.addEventListener('focusout',hidePreview);
document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePreview()});
window.addEventListener('scroll',hidePreview,{passive:true});
window.addEventListener('resize',hidePreview);
work.onclick=e=>{
 hidePreview();
 const b=e.target.closest('button[data-task]');
 if(b)editAmounts(recipe[+b.dataset.task].key);
};
$('toText').onclick=()=>{
 $('classicTitle').focus({preventScroll:true});
 jumpTo('classic');
};
$('toPlan').onclick=()=>{
 $('planTitle').focus({preventScroll:true});
 jumpTo('steps');
};

// Die beiden Zweige des Kochbuchs bleiben bis zum Anrichten nebeneinander.
// Wo die Beilage unabhängig gart, bekommt sie eine eigene Spur. Die Sauce
// darf diese nur davor oder danach nutzen. So bleibt jede Verbindung sichtbar.
function planColumns(){
 // Ein Topf für die Suppe, eine zweite Spur für die knusprige Garnitur.
 if(dish.id==='zucchini')return {count:2,lanes:[0,1,0,1,0,0],spans:[1,1,1,1,1,2]};
 const separate=!recipe[3].in.length;
 const split=windows[1].parallel.includes(2);
 const count=separate||split?3:2;
 const middle=separate&&!windows[3].parallel.includes(2);
 return {
  count,lanes:[0,separate?2:1,middle?1:count-1,separate?1:0,separate?2:1,0],
  spans:[1,1,1,1,separate?1:count-1,count]
 };
}

function drawPlan(){
 hidePreview();
 workflow=cookPlan();
 windows=recipeWindows(dish,recipe,workflow);
 const values=totals(recipe,metric),goal=goals[metric];
 const tasks=windows.map((w,i)=>({...w,i})).sort((a,b)=>a.start-b.start||a.i-b.i);
 stepOrder=tasks.map(t=>t.i);
 const {count,lanes,spans}=planColumns();
 const times=[...new Set(tasks.flatMap(t=>[t.start,t.end]))].sort((a,b)=>a-b);
 const row=t=>times.indexOf(t)+1;
 const breaks=new Set(),scale=Math.min(25,510/workflow.time);
 const tracks=times.slice(1).map((end,i)=>{
  const minutes=end-times[i];
  if(minutes>10)breaks.add(times[i]);
  return 'minmax('+Math.round(Math.max(25,Math.min(minutes,10)*scale))+'px,auto)';
 });
 work.style.setProperty('--tracks',count);
 work.style.gridTemplateRows=tracks.join(' ')+' 1px';
 // Bei langen Abläufen mit mehreren aufeinanderfolgenden Zehn-Minuten-Schritten
 // die Mindesthöhe begrenzen. Die volle Anleitung bleibt immer im Kochmodus.
 const minCard=workflow.time>=60?135:210;
 const ticks=times.map((t,i)=>`<span aria-hidden="true" class="kbTick${breaks.has(t)?' kbCut':''}" style="grid-row:${i+1}"><b>${t}</b></span>`);
 const boxes=tasks.map(t=>{
  const n=recipe[t.i],sum=values[n.key],total=n.in.length?'Σ ':'';
  const pct=goal.limit?100*sum.value/goal.limit:null;
  const share=sugarReference(metric,goal)?'':isNutrient(metric)?safe(ratio(sum.value,goal)):(pct>0&&pct<1?'&lt; 1':pct>999?'&gt; 999':pct>100&&pct<100.5?'&gt; 100':pct<100&&pct>=99.5?'&lt; 100':fmt(pct,0))+' %';
  const req=workflow.needs[t.i].map(i=>recipe[i].title);
  const during=workflow.during[t.i];
  const prerequisites=(req.length?' Zuerst abschließen · '+req.join(' und ')+'.':'')+
    (during!=null?' Zuerst beginnen · '+recipe[during].title+'.':'');
  const label=`${n.title} · ${timeRange(t)}.${prerequisites} ${ingredientsText(n)}. ${rules[metric][0]} je Portion${total?' bis hierhin':''} ${sum.display}. Anleitung und Mengen öffnen.`;
  const final=t.i===5,solo=t.i===0&&!t.parallel.length;
  return `<button type="button" class="kbTask task-${n.key}${final||solo?' kbWide':''}${final?' kbServe':''}${t.duration<=5?' kbBrief':''}" id="kb-node-${n.key}"
   data-task="${t.i}" data-start="${t.start}" data-end="${t.end}" aria-haspopup="dialog" aria-label="${safe(label)}"
   style="grid-area:${row(t.start)}/${lanes[t.i]+1}/${row(t.end)}/span ${solo?count:spans[t.i]};--minTime:${Math.min(320,Math.max(t.duration>=10&&!final?minCard:0,Math.round(t.duration*scale)))}px">
   <span class="kbTaskHead">${art(n.icon)}<span><small><span>${startLabel(t)}</span> <b>${durationLabel(t)}</b></small><strong>${safe(n.title)}</strong></span></span>
   <span class="kbTaskSpace" aria-hidden="true">
    <span class="kbTaskLong">${safe(stepInstruction(n))}</span>
    <span class="kbTaskCopy">${safe(n.short||n.text)}</span>
    <span class="kbTaskFoods">${safe(ingredientsText(n))}</span>
   </span>
   <span class="kbTaskSum"><b>${total}${sum.display}</b>${values.bowl.incomplete||!share?'':`<span class="share${!isNutrient(metric)&&goal.kind==='max'&&pct>100?' excess':''}">${share}</span>`}</span>
   </button>`;
 });
 work.innerHTML=ticks.join('')+boxes.join('')+'<svg id="kb-edges" aria-hidden="true"></svg>';
 const scope=sugarReference(metric,goal)?'freie Zucker in der Bilanz':isNutrient(metric)?(hasRef(goal)?'% ':'')+referenceScope(metric,goal):goal.day?'% vom Tagesziel':'% vom Ziel';
 $('scope').innerHTML=(metric==='sugar'?'Gesamtzucker':rules[metric][0])+' je Portion <span>·</span> '+(values.bowl.incomplete?'Teilsummen':scope);
 $('readout').textContent=$('scope').textContent;
 $('readout').setAttribute('aria-label',$('scope').textContent+' · Wert im Zeitplan wählen');
 $('planTitle').textContent='Zeitplan · ca. '+workflow.time+' Min.';
 $('whenHint').textContent=workflow.tip;
 $('planUnit').textContent='Minuten ab Start';
 $('scaleNote').textContent='Schritte nebeneinander können parallel laufen. Pfeile zeigen, was zusammenkommt.'+
  (dish.id==='sesam'?' Der gestrichelte Pfeil bedeutet, dass der Brokkoli über dem Reis mitgart.':workflow.during.length?' Der gestrichelte Pfeil erinnert ans Vorheizen.':workflow.needs.some((a,i)=>a.length>recipe[i].in.length)?' Der gestrichelte Pfeil zeigt, wann die Pfanne frei ist.':'')+
  (breaks.size?' Punkte auf der Achse markieren verkürzte Zeitspannen.':'')+
  ' Σ zählt vorherige Zutaten mit. Tippe auf eine Karte für Anleitung und Mengen.';
 $('textInfo').textContent=portions()+' · ca. '+workflow.time+' Min. insgesamt';
 $('directions').innerHTML=tasks.map(t=>{
  const n=recipe[t.i],foods=ingredientsText(n);
  return `<li data-step="${t.i}"><div><h3>${safe(n.title)}</h3><span>${timeRange(t)}</span></div>
   ${foods?`<p class="kbAmounts">${safe(foods)}</p>`:''}<p>${safe(stepInstruction(n))}</p></li>`;
 }).join('');
 planObserver?.disconnect();
 planObserver=watchSize(fitPlan,work,...work.querySelectorAll('.kbTaskSpace'));
 fitPlan();
}

// Eine Kurzfassung und die Zutaten erscheinen nur, wenn der jeweilige Text
// vollständig Platz hat. Sie bestimmen selbst nicht die Länge der Zeitfenster.
function fitPlan(){
 if(!session||!work.offsetWidth)return;
 const rect=work.getBoundingClientRect();
 const cards=[];
 for(const node of work.querySelectorAll('[data-task]')){
  const r=node.getBoundingClientRect(),space=node.querySelector('.kbTaskSpace');
  const [full,copy,amounts]=space.children;
  const showCopy=copy.offsetHeight<=space.clientHeight;
  const showAmounts=amounts.offsetHeight+(showCopy?copy.offsetHeight+6:0)<=space.clientHeight;
  const showLong=(space.clientWidth>=145||full.textContent.length<=123)&&full.offsetHeight+(showAmounts?amounts.offsetHeight+6:0)<=space.clientHeight;
  cards[node.dataset.task]={space,showLong,showCopy,showAmounts,x:r.left-rect.left,y:r.top-rect.top,w:r.width,b:r.bottom-rect.top};
 }
 for(const {space,showLong,showCopy,showAmounts} of cards){
  space.classList.toggle('hasLong',showLong);
  space.classList.toggle('hasCopy',!showLong&&showCopy);
  space.classList.toggle('hasFoods',showAmounts);
 }
 drawArrows(cards);
}

// Die Linien verlaufen außerhalb der Karten. Jede Zutat erhält am Ziel eine
// eigene Spitze, auch wenn zwei Pfeile in dieselbe Pfanne führen.
function drawArrows(cards){
 const paths=[];
 function connect(i,j,prep){
  const a=cards[i],b=cards[j];
  const x=a.w>b.w+1?b.x+b.w/2:a.x+a.w/2,y=a.b,end=b.y-3;
  const parallel=prep&&a.b>b.y;
  let d,tip;
  if(parallel){
   const h=b.y+18;
   d=`M${a.x+a.w} ${h} H${b.x-2}`;
   tip=`M${b.x-6} ${h-3} l4 3 -4 3`;
  }else{
   // Gleiche Spalte, keine dazwischenliegende Karte.
   let tx=x;
   const blocked=cards.some(c=>c!==a&&c!==b&&c.y>=y&&c.b<=end&&c.x<x&&c.x+c.w>x);
   if(!blocked&&x>b.x&&x<b.x+b.w){
    d=`M${x} ${y} V${end}`;
   }else{
    // An einer späteren Karte vorbei, z. B. von der Sauce zum Glasieren.
    const left=x>b.x+b.w||(blocked&&x>=b.x);
    const edge=left?a.x:a.x+a.w,sign=left?-1:1;
    const neighbor=cards.find(c=>Math.abs((left?c.x+c.w:c.x)-edge)<24&&c!==a);
    const gutter=neighbor?(edge+(left?neighbor.x+neighbor.w:neighbor.x))/2:edge+sign*6;
    tx=Math.min(b.x+b.w-15,Math.max(b.x+15,blocked?edge-sign*15:gutter));
    const bend=Math.min(6,(end-y)/4);
    d=`M${edge-sign*14} ${y} V${y+bend} H${gutter} V${end-10} H${tx} V${end}`;
   }
   tip=`M${tx-4} ${end-5} l4 5 4 -5`;
  }
  paths.push(`<g data-from="${i}" data-to="${j}"${prep?' class="kbPrep"':''}><path d="${d}"/><path d="${tip}"/></g>`);
 }
 workflow.needs.forEach((prev,j)=>{
  for(const i of prev)connect(i,j,!recipe[j].in.includes(recipe[i].key));
  if(workflow.during[j]!=null)connect(workflow.during[j],j,true);
 });
 $('edges').innerHTML=paths.join('');
}
let planObserver;
window.addEventListener('resize',fitPlan);
window.addEventListener('beforeprint',fitPlan);
window.addEventListener('afterprint',fitPlan);
