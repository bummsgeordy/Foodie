// Leseansicht aus dem bereits berechneten Grundrezept ableiten. Ohne Script
// bleiben sämtliche Schritte, die zugehörigen Mengen und die Quellen lesbar.
module.exports=function recipeReading(copy,paths){
 const doc=copy.ownerDocument;
 const take=id=>copy.querySelector('#kb-'+id);
 const section=copy.querySelector('#kitchen');
 const heading=copy.querySelector('h1');
 const back=doc.createElement('a');
 back.href=paths.kochbuch;
 back.textContent='← Alle Rezepte';
 const facts=doc.createElement('dl');
 facts.className='readingFacts';
 for(const item of take('allFacts').querySelectorAll('button')){
  const dt=doc.createElement('dt'),dd=doc.createElement('dd');
  dt.textContent=item.querySelector('span').textContent;
  dd.textContent=item.querySelector('b').textContent;
  facts.append(dt,dd);
 }
 const caption=doc.createElement('h2');
 caption.textContent='Geschätzte Werte je Portion';
 const hint=doc.createElement('p');
 hint.textContent='Für Erwachsene nennt die DGE mindestens 30 g Ballaststoffe am Tag. Salz und gesättigte Fettsäuren sparsam verwenden. Begrenze vor allem freie Zucker. Der Gesamtzucker enthält auch Zucker aus ganzem Obst und Milch. „Teil“ kennzeichnet unvollständige Angaben. Ein Stern steht für einen Näherungswert.';
 const ingredients=take('ingredients');
 for(const label of ingredients.querySelectorAll('label')){
  label.replaceWith(...label.childNodes);
 }
 ingredients.querySelectorAll('input,svg').forEach(n=>n.remove());
 // Beim Build kann die Einspaltenansicht aktiv sein.
 take('intro').append(take('caption'));
 const origin=take('origin');
 const details=take('proof');
 const info=take('textInfo');
 const options=take('proteins');
 if(!options.querySelector('a'))options.hidden=true;
 section.replaceChildren(back,heading,options,take('intro'),origin,info,take('ingredientsTitle'),
  ingredients,take('pantry'),take('classic'),caption,facts,take('saltNote'),hint,take('allergens'),take('idea'),take('note'),details);
 section.querySelectorAll('button').forEach(n=>n.remove());
 copy.replaceChildren(section);
};
