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
const html = read('inhalt.html').replace('<!-- Muster -->', () => label)
  .replace('<!-- Regeln -->', () => read('hintergrund.html'));
const js = read('tool.js').replace('/* Produktpaare */[]', () => JSON.stringify(pairs).replaceAll('<', '\\u003c'));
const css = read('tool.css');
module.exports = {html, js, css};
