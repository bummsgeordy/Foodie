// Ein Gericht ist ein Beispiel, keine Aussage über alle Menschen in einem Land.
function initTravel(){
 const grid=$('#reiseTafel'),station=$('#station');
 if(!journeys.length)return;
 grid.insertAdjacentHTML('afterbegin',journeys.map((j,i)=>`<button type="button" class="speise" aria-pressed="${i===0}" aria-controls="station" data-land="${j.key}">
 ${art(j.pic)}<b>${j.land}</b><span>${j.short}</span></button>`).join(''));
 const countries=all('[data-land]');
 function show(i,move=false,focus=false){
  const btn=countries[i],y=btn.getBoundingClientRect().top;
  countries.forEach(b=>press(b,btn===b));
  const {land,meal,story,action,question,left,right,extra,source,url,pic}=journeys[i];
  $('#reiseIdee').innerHTML=`<div>${art(pic)}<h3 tabindex="-1">${land} · ${meal}</h3>
   <p>${story}</p></div><div class="experiment"><b>Probiert es aus</b><p>${action}</p></div>`;
  $('#probe').innerHTML=`<h4>${question}</h4>
   <div class="aktionen">${[left,right,'Beides','Wir sind uns uneinig'].map(t=>`<button class="sekundaer" aria-pressed="false">${t}</button>`).join('')}</div>
   <p role="status"></p><div class="reiseFuss"><details><summary>Zur Herkunft</summary><a href="${url}">${source}</a></details>
   <button id="weiterReisen" class="primaer">${i===journeys.length-1?'Zur ersten Station':'Weiter nach '+journeys[i+1].land} ${icon('pfeil')}</button></div>`;
  $('#weiterReisen').hidden=journeys.length===1;
  const answers=all('#probe .aktionen button');
  answers.forEach((button,n)=>button.onclick=()=>{
   answers.forEach(b=>press(b,b===button));
   feedback($('#probe p'),n===3?'Das darf so sein. Erzählt euch gegenseitig, was ihr anders wahrgenommen habt.':extra);
   showAnswer(button,$('#probe p'));
  });
  $('#weiterReisen').onclick=()=>show((i+1)%journeys.length,true,true);
  if(move)revealDetail('reise',btn,y,focus);
  else alignDetail('reise');
 }
 countries.forEach((b,i)=>b.onclick=e=>show(i,true,e.detail===0));
 show(0);
}
