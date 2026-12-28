// Statische Seite mit eigener Bedienung. Keine Bedarfsdaten und keine gespeicherten Profile.
const assert=require('node:assert/strict');
module.exports=function entdecken({read,env,withBooks}){
 // Nur zwei zugeordnete Einkaufswerte in die lokale Datei einbetten.
 const sauce=[[38575,100,'Linsen, trocken'],[41981,200,'Rinderhack, roh']].map(([id,g,name])=>{
  assert.equal(env.lookup(id)?.status,'matched');
  const value=env.portion(id,g);
  assert.ok(value>0);
  return {label:g+' g '+name,value};
 });
 const max=Math.max(...sauce.map(x=>x.value));
 const chart=`<figure class="sosse">
 <figcaption><b>Eine Nudelsoße für zwei</b>Wie viele Treibhausgase entstehen für diese eine Zutat?</figcaption>
 ${sauce.map(({label,value})=>`<div class="balken"><span>${label}</span><b>≈ ${Number((value*1000).toPrecision(2)).toLocaleString('de-DE')} g CO₂e</b><i aria-hidden="true" style="--anteil:${(value/max*100).toFixed(2)}%"></i></div>`).join('')}
 <p>Je kürzer der Balken, desto weniger Treibhausgase. CO₂e ist ein gemeinsames Maß für ihre Wirkung aufs Klima.</p>
 <small>Schätzung bis zur Ladenkasse, ohne Kochen. <a href="./quellen.html">Foodie mit Materia</a> · ifeu, Deutschland ${env.lookup(38575).year}</small></figure>`;
 const text=read('src/entdecken/seite.in');
 assert.equal(text.split('<!-- Klima aus Materia -->').length,2);
 const body=withBooks(text.replace('<!-- Klima aus Materia -->',()=>chart));
 const code=read('src/entdecken/box.js');
 new Function(code);
 return {body,code,css:read('src/entdecken/design.css')};
};
