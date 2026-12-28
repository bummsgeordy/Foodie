// Dieselben Ziele wie in den Verzeichnissen. Ein neuer Eintrag erscheint
// automatisch in allen passenden Zweigen, auch bei mehreren Zuordnungen.
function drawSiteMap(){
 const entries=Array.from(katalog.entries.values()).filter(r=>!r.nested);
 const recipes=window.cookDirectory.slice().sort((a,b)=>a.title.localeCompare(b.title,'de'));
 for(const counter of shadow.querySelectorAll('[data-book-count]'))counter.textContent=recipes.length;
 const root=$('mapRoot');
 const addLink=(parent,url,name)=>{
  const a=document.createElement('a');
  a.href=url;
  a.textContent=name;
  parent.append(a);
  return a;
 };
 const branch=(parent,name,size,unit="Links")=>{
  const section=document.createElement('details');
  const label=document.createElement('summary');
  label.textContent=name;
  const number=document.createElement('small');
  number.textContent=size;
  const word=document.createElement('span');
  word.textContent=' '+unit;
  number.append(word);
  number.setAttribute('aria-label',size+' '+unit);
  label.append(number);
  section.append(label);
  parent.append(section);
  return section;
 };
 for(const key of ['start','wissen','vergleichen'])addLink(root,guideURL(key),titles[key]);
 for(const key of ['grafiken','rechner'])addLink(root,guideURL(key),katalog.count(key)+' '+titles[key]);
 addLink(root,site('kochbuch'),recipes.length+' Rezepte');
 for(const key of ['themen','quellen'])addLink(root,guideURL(key),titles[key]);
 addLink(root,entdecken.href,'Kinder & Jugendliche').target='_self';
 for(const [chapter,groups] of Object.entries(gruppen)){
  const col=document.createElement('section');
  const head=document.createElement('h2');
  const portal=addLink(head,guideURL(chapter),titles[chapter]);
  const symbol=shadow.querySelector('.door[href="#'+chapter+'"] .symbol').cloneNode(true);
  symbol.setAttribute('aria-hidden','true');
  portal.prepend(symbol);
  col.append(head);
  for(const [id,title] of groups){
   const links=entries.filter(r=>r.topics.includes(id));
   const direct=FoodieKapitel.direkt[chapter+'/'+id];
   if(direct){
    const jump=addLink(col,site(direct),title+' →');
    jump.className='mapDirect';
    jump.dataset.page=direct;
    jump.dataset.from=chapter+'/'+id;
    continue;
   }
   const node=branch(col,title,links.length);
   node.dataset.branch=id;
   addLink(node,guideURL(chapter+'/'+id),(chapter==='alltag'?'Zur Seite „':'Zum Abschnitt „')+title+'“');
   for(const r of links){
    const a=addLink(node,site(r.dest,chapter+'/'+id),r.purpose?r.title+' · '+r.purpose:r.title);
    a.dataset.page=r.dest;
    a.dataset.from=chapter+'/'+id;
   }
  }
  $('mapTree').append(col);
 }
 const more=$('mapMore');
 const recipeLinks=branch(more,'Alle Rezepte',recipes.length,'Rezepte');
 addLink(recipeLinks,site('kochbuch'),'Zur Rezeptübersicht');
 for(const r of recipes)addLink(recipeLinks,site('kochbuch/'+r.id),r.title);
 const sources=branch(more,'Quellen und Projekt',Object.keys(gruppen).length+entries.filter(r=>r.project).length);
 addLink(sources,guideURL('quellen'),'Alle Quellen');
 for(const key of Object.keys(gruppen))addLink(sources,guideURL('quellen/belege-'+key),titles[key]);
 for(const r of entries.filter(r=>r.project)){
  const a=addLink(sources,site(r.dest),r.title);
  a.dataset.page=r.dest;
 }
}
