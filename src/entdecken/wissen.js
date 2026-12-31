function showAnswer(control,output){
 const bottom=innerHeight-bottomSpace-12;
 const top=topSpace+12;
 const source=control.getBoundingClientRect(),target=output.getBoundingClientRect();
 const delta=Math.min(source.top-top,target.bottom-bottom);
 if(delta>0)window.scrollBy(0,delta);
 else if(source.top<top)window.scrollBy(0,source.top-top);
}

const rows=all('[data-sosse]');
rows.forEach(btn=>btn.onclick=()=>{
 rows.forEach(b=>{
  b.setAttribute('aria-pressed',String(b===btn));
  document.getElementById(b.getAttribute('aria-controls')).hidden=b!==btn;
 });
 showAnswer(btn,$('#varianten'));
});


// In der Übersicht lässt sich jedes Beispiel antippen. Die lange Liste ist
// zugleich die Leseansicht, dort steht die Erklärung direkt neben jedem Bild.
function sortenZeigen(title,{sections,selection},opener){
 modal(title,`<label class="suche">${icon('suche')}<input id="sortenSuche" type="search" aria-label="In dieser Gruppe suchen" placeholder="Suchen, z. B. süß" autocomplete="off" spellcheck="false"></label>
  <div class="sortenStand"><p id="treffer" role="status"></p><button class="textKnopf" id="alleSorten" hidden>Alle zeigen</button></div>
  ${sections.map(({title,notice,items})=>`<section class="familie"><h3>${title}</h3><p>${notice}</p><ul>
   ${items.map(({name,pic,fact,tip})=>`<li>${art(pic)}<div><strong>${name}</strong> ${fact}${tip&&!selection.includes(pic)?` <em>${tip}</em>`:''}</div></li>`).join('')}
   </ul></section>`).join('')}
  <button class="sekundaer" id="sortenEnde">Zurück zur Übersicht</button>`,'gross sorten',()=>opener);
 const input=$('#sortenSuche');
 const groups=all('#wahlInhalt .familie');
 const reset=$('#alleSorten');
 const search=()=>{
  const text=ascii(input.value);
  let count=0;
  groups.forEach((section,i)=>{
   const {title,items}=sections[i];
   const start=count;
   section.querySelectorAll('li').forEach((li,k)=>{
    const {name,fact,alias}=items[k];
    li.hidden=!ascii([name,alias,title,fact].join(' ')).includes(text);
    if(!li.hidden)count++;
   });
   section.hidden=count===start;
  });
  reset.hidden=!text;
  $('#treffer').textContent=count?count+(count===1?' Beispiel':' Beispiele')+(text?'':' in '+groups.length+' Untergruppen'):'Kein Treffer. Versuch ein anderes Wort.';
 };
 input.oninput=search;
 reset.onclick=()=>{input.value='';search();input.focus()};
 $('#sortenEnde').onclick=closeModal;
 search();
}
all('[data-gruppe]').forEach(card=>{
 const id=card.dataset.gruppe;
 const data=window.FoodieIdeen?.atlas?.[id];
 if(!data){$('.erkunden').hidden=true;return}
 const {selection,sections}=data;
 const foods=sections.flatMap(s=>s.items);
 const title=card.querySelector('h3').textContent;
 const out=card.querySelector('.zumProbieren');
 const items=[...card.querySelectorAll('.produkte li')].map((li,index)=>{
  const item=document.createElement('button');
  const food=foods.find(f=>f.pic===selection[index]);
  item.type='button';
  item.setAttribute('aria-controls',out.id);
  item.dataset.wusstest=food.fact;
  press(item,false);
  item.append(...li.childNodes);
  li.append(item);
  item.onclick=()=>{
   const selected=item.getAttribute('aria-pressed')!=='true';
   items.forEach(other=>press(other,selected&&other===item));
   out.innerHTML=selected?food.fact+(food.tip?` <span>${food.tip}</span>`:''):'';
   if(selected){bounce(item.querySelector('.art'));showAnswer(item,out)}
  };
  return item;
 });
 const open=document.createElement('button');
 open.className='alleSorten';
 open.dataset.katalog=id;
 open.setAttribute('aria-haspopup','dialog');
 open.innerHTML=`<span>Alle zeigen<span class="nurLesen"> · ${title}</span></span><small>${foods.length} Beispiele</small>${icon('pfeil')}`;
 card.append(open);
 open.onclick=()=>sortenZeigen(title,data,open);
});
const climateButtons=all('[data-luft]');
climateButtons.forEach(btn=>btn.onclick=()=>{
 const more=btn.dataset.luft==='mehr';
 climateButtons.forEach(b=>press(b,btn===b));
 $('#luft').classList.toggle('mehrGas',more);
 $('#luftText').textContent=more
  ?'Mit mehr Treibhausgasen geht zunächst weniger Wärme ins All. Mehr Wärme kommt zur Erde zurück. Dadurch wird es wärmer.'
  :'Folge den orangefarbenen Pfeilen. Ein Teil der Wärme strahlt zur Erde zurück und hält uns warm.';
 bounce($('.himmel'),'auftakt');
 showAnswer(btn,$('#luftText'));
});
