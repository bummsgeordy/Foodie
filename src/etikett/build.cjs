// Das Etikett und die Rezepte lesen dieselben deklarierten Produktwerte.
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const pairs = require('./paare.json');
// Das Beispiel bleibt auch ohne JavaScript lesbar. Die Zahlen stammen aus
// demselben Datensatz wie die erste Spalte im interaktiven Vergleich.
const drink = pairs.find(p => p.title === 'Sojadrink').products[0];
const calciumNRV = 800; // LMIV, Anhang XIII, Teil A
const percent = drink.calcium * 100 / calciumNRV;
const sample = {...drink, percent, glassKcal: drink.kcal * 2, glassProtein: drink.protein * 2,
  glassCalcium: drink.calcium * 2, glassPercent: percent * 2};
const label = read('muster.html').replace(/\{\{(\w+)\}\}/g, (_, field) => {
  if (field === 'url') return sample.url.replaceAll('&','&amp;').replaceAll('"','&quot;');
  if (!Number.isFinite(sample[field])) throw new Error('Wert auf dem Musteretikett fehlt: ' + field);
  return sample[field].toLocaleString('de-DE', {minimumFractionDigits: field === 'protein' ? 1 : 0});
});
const topics=require('./alltag.json');
const math=require('./rechnen.cjs');
const embed=value=>JSON.stringify(value).replaceAll('<','\\u003c');
const day=new Date(topics.checked+'T12:00:00Z').toLocaleDateString('de-DE',{timeZone:'UTC'});
const html = read('inhalt.html').replace('<!-- Muster -->', () => label)
  .replace('<!-- Alltag auf der Packung -->',()=>read('alltag.html').replaceAll('{{datum}}',day))
  .replace('<!-- Regeln -->', () => read('hintergrund.html'));
const lab=read('alltag.js').replace('/* Etiketten */{}',()=>embed(topics)).replace('/* Portionsrechnung */',()=>math.toString());
const js = read('tool.js').replace('/* Produktpaare */[]', () => JSON.stringify(pairs).replaceAll('<', '\\u003c'));
const css = read('tool.css')+'\n'+read('alltag.css');
// Der vorhandene Getränkerechner und das Etikett verwenden dieselben Cola-Rezepturen.
function withDrinks(input){
 const rows=topics.drinks.filter(row=>row.short).map(row=>
    '  '+row.id+':'+embed([row.name,row.kcal,330,row.short,row.url])+',');
 return input.replace('  /* Etiketten-Getränke */',()=>rows.join('\n'));
}
module.exports = {html, js:js+'\n'+lab, css, withDrinks};
