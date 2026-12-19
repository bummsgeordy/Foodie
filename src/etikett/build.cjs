// Das Etikett und die Rezepte lesen dieselben deklarierten Produktwerte.
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const pairs = require('./paare.json');
const html = read('inhalt.html').replace('<!-- Regeln -->', () => read('hintergrund.html'));
const js = read('tool.js').replace('/* Produktpaare */[]', () => JSON.stringify(pairs).replaceAll('<', '\\u003c'));
const css = read('tool.css');
module.exports = {html, js, css};
