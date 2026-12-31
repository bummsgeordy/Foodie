// Alles zum Lesen steht schon im HTML. Interaktive Extras sind freiwillig.
function groups(){
 return require('./gruppen.cjs').map(({id,title,info,selection,sections})=>{
  const foods=sections.flatMap(s=>s.items);
  return `<article class="steckkarte" data-gruppe="${id}">
  <h3>${title}</h3>
  <ul class="produkte">${selection.map(pic=>`<li><i class="art i${pic}"></i>${foods.find(f=>f.pic===pic).name}</li>`).join('')}</ul>
  <p class="zumProbieren" id="idee-${id}" role="status"></p><p>${info}</p></article>`;
 }).join('\n');
}
function sprites(start,w,h,name){
 const set=Array.from({length:w*h},(_,i)=>i);
 const sel=items=>items.map(i=>'.i'+(start+i)).join(',');
 const group=(n,which,axis)=>Array.from({length:n},(_,i)=>sel(set.filter(v=>which(v)===i))+'{--'+axis+':'+(i*100/(n-1))+'%}').join('\n');
 return `${sel(set)}{--sheet:url("bilder/entdecken-${name}.webp");background-size:${100*w}% ${100*h}%}
${group(w,i=>i%w,'x')}
${group(h,i=>Math.floor(i/w),'y')}\n`;
}
const css=sprites(66,4,4,'vorrat')+sprites(82,4,4,'reise')+sprites(98,3,2,'klimabilder');
const foodSheets=['gleich','selbst','kochen','schule','sport','weg'].map((name,i)=>sprites(104+16*i,4,4,'ideen-'+name)).join('');
const atlasSheets=['garten','obst','acker','kerne','markt','kueche'].map((name,i)=>sprites(200+16*i,4,4,'atlas-'+name)).join('');
module.exports={css:css+foodSheets+atlasSheets,groups};
