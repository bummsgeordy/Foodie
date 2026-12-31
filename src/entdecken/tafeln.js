// Das Detail folgt der gewählten Reihe, auch wenn sich die Spalten beim Drehen ändern.
const sheets={hunger:['#ideenTafel','[data-karte]','#mahlzeit'],reise:['#reiseTafel','[data-land]','#station']};
function alignDetail(id){
 const [gridSelector,tiles,selector]=sheets[id];
 const grid=$(gridSelector),panel=$(selector);
 if(!panel||panel.hidden||!grid)return;
 const cards=[...grid.querySelectorAll(tiles)];
 const index=cards.findIndex(b=>b.matches('[aria-expanded="true"],[aria-pressed="true"]'));
 if(index===-1)return;
 const columns=Math.max(1,parseInt(getComputedStyle(grid).getPropertyValue('--spalten'),10)||1);
 const end=Math.min(cards.length,Math.ceil((index+1)/columns)*columns)-1;
 if(cards[end].nextElementSibling!==panel)cards[end].after(panel);
}
function revealDetail(id,btn,before,focus=false){
 const panel=$(sheets[id][2]);
 panel.hidden=false;
 alignDetail(id);
 if(!document.documentElement.classList.contains('aktiv')||!btn.offsetWidth)return;
 const delta=btn.getBoundingClientRect().top-before;
 if(Math.abs(delta)>1)window.scrollBy(0,delta);
 const y=btn.getBoundingClientRect().top-topSpace-10;
 const out=panel.getBoundingClientRect();
 const more=out.bottom-(innerHeight-bottomSpace-12);
 if(y<0||more>0)window.scrollBy(0,y<0?y:Math.min(more,Math.max(y,out.top-topSpace-12-(innerHeight<600?0:56))));
 if(focus)setback(panel.querySelector('h3'));
 bounce(panel,'auftakt');
}
if('ResizeObserver' in window){
 const resizeSheets=new ResizeObserver(()=>{for(const key of Object.keys(sheets))alignDetail(key)});
 for(const [grid] of Object.values(sheets))resizeSheets.observe($(grid));
}else window.addEventListener('resize',()=>{for(const key of Object.keys(sheets))alignDetail(key)});
function coldTip(parts){
 if(parts.some(id=>['reis','nudel','couscous','kartoffel','brokkoli'].includes(id)))
  return 'Fertig gekocht? Lasst die Zutaten rasch abkühlen, stellt sie gleich in den Kühlschrank und nehmt sie mit Kühlakkus mit. Die Zeit gilt für schon gekühlte Zutaten.';
 if(parts.some(id=>cold.includes(id)))return 'Zum Mitnehmen kühl halten. Pack eine Kühltasche mit Kühlakkus ein.';
 return 'Packe geschnittenes Obst und Gemüse zum Mitnehmen kühl ein.';
}
