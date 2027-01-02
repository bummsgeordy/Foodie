// Nur für die beim Build erzeugte HTML-Ansicht. Beim Start ersetzt Foodie sie
// durch die vollständige Oberfläche mit ihren eigenen Routen und Bedienelementen.
module.exports = function reading({root,view,site,paths,id}){
 const doc=root.ownerDocument;
 const home=id==='einstieg';
 const refs=[...view.querySelectorAll('[data-view="quellen"] .ref[id]')];
 const chapters={
  ernaehrung:['ernaehrung','bedarf','mix'],
  gesundheit:['naehrstoffquellen','gesundheit','abnehmen'],
  umwelt:['gesellschaft','onehealth','preiswert'],
  alltag:['etikett','tagesplanung','gerichte','portionen','budget','kochbuch','klein','teller']
 };
 const direct={
  ausprobieren:'portionen','kapitel/grafiken':'visualisierungen',
  'kapitel/alltag/bolognese/halb':'klein','kapitel/alltag/planen':'tagesplanung','kapitel/alltag/rezepte':'gerichte','kapitel/alltag/tauschen':'portionen','kapitel/alltag/einkaufen':'budget','kapitel/alltag/rezeptbilanz':'tagesplanung',
  'kapitel/umwelt/kosten':'preiswert'
 };
 const element=(tag,text)=>{
  const el=doc.createElement(tag);
  if(text)el.textContent=text;
  return el;
 };
 const link=(href,text)=>{
  const a=element('a',text);
  a.setAttribute('href',href);
  return a;
 };
 if(home){
  const main=root.querySelector('main');
  const knowledge=element('section');
  knowledge.className='learn';
  knowledge.append(view.querySelector('.learnGrid').cloneNode(true));
  knowledge.id='kapitel/wissen';
  knowledge.querySelector('.doors').id='kapitel/themen';
  // Auch ohne Skript führen „Wissen“ und die Kurzantworten zu lesbaren Inhalten.
  const daily=knowledge.querySelector('.learnPractice');
  daily.id='wissen';
  daily.tabIndex=-1;
  const short=daily.querySelector('[data-live="einstieg/wissen"]');
  short.remove();
  daily.append(element('h2','6 kurze Antworten'));
  for(const answer of doc.querySelectorAll('#learn > details')){
   const copy=answer.cloneNode(true);
   copy.querySelectorAll('button').forEach(button=>button.remove());
   daily.append(copy);
  }
  main.querySelector('#exampleStart').append(knowledge);
  const section=(key,title)=>{
   const el=element('section');
   el.className='readChapter';
   el.id='kapitel/'+key;
   el.tabIndex=-1;
   el.append(element('h2',title));
   main.append(el);
   return el;
  };
  const names={start:'Nahrungsmittel finden',klein:'Schrittweise tauschen',teller:'Eigene Mahlzeit zusammenstellen',mix:'Eiweißqualität verstehen'};
  const links=(el,keys)=>{
   const ul=element('ul');
   ul.className='readLinks';
   for(const key of keys){
    const li=element('li');
    li.append(link(paths[key],names[key]||doc.getElementById(key).querySelector('h1').textContent));
    ul.append(li);
   }
   el.append(ul);
  };
  for(const [key,tools] of Object.entries(chapters)){
   const article=view.querySelector('[data-view="'+key+'"]');
   const el=section(key,article.querySelector('h1').textContent);
   for(const p of article.querySelectorAll('.lead > div > p, .dailyIntro > p'))el.append(p.cloneNode(true));
   links(el,tools);
   // Zu jedem Unterthema die Leitfrage, den ersten Erklärungstext und
   // die passenden Werkzeuge übernehmen. Sprungziele bleiben eindeutig.
   for(const a of knowledge.querySelectorAll('[data-chapter="'+key+'"] .chapterLinks a')){
    const topic=a.dataset.route.split('/')[1];
    const part=section(a.dataset.route,a.textContent);
    const question=view.getElementById(topic).nextElementSibling;
    const start=question.nextElementSibling;
    const intro=(start.matches('.lead')?start.querySelector('p'):start).cloneNode(true);
    intro.removeAttribute('id');
    part.append(question.cloneNode(true),intro);
    const related=article.querySelector('[data-tools="'+topic+'"] .tools');
    if(related){
     const ul=element('ul');
     ul.className='readLinks';
     for(const tool of related.querySelectorAll('a')){
      const li=element('li');
      li.append(link(tool.href,tool.querySelector('b').textContent));
      ul.append(li);
     }
     part.append(ul);
    }
   }
  }
  links(section('vergleichen','Vergleichen'),['gerichte','portionen','vergleich','tausch']);
  links(section('rechner','Rechner'),['bedarf','tagesplanung','start','vergleich','tausch','teller','budget']);
  const map=section('sitemap','Sitemap');
  links(map,Object.keys(paths).filter(k=>paths[k]));
  map.append(link('entdecken.html','Foodie mit Kindern und Jugendlichen entdecken'));
  const sources=section('quellen','Quellen');
  const list=element('ul');
  list.className='readLinks';
  sources.append(list);
  for(const ref of refs){
   const title=ref.querySelector('h3').textContent;
   const source=section('quellen/'+ref.id,title);
   const li=element('li');
   li.append(link('#'+source.id,title));
   list.append(li);
   // Zitate mitsamt dem Kontext der Originalbelege, ohne dynamische Rücksprünge.
   for(const p of ref.querySelectorAll(':scope > p:not(.small)'))source.append(p.cloneNode(true));
  }
  for(const el of main.querySelectorAll('.readChapter')){
   const back=element('p');
   back.className='related';
   back.append(link('#kapitel/themen','↑ Alle Themen'));
   if(el!==sources)back.append(link('#kapitel/quellen','Quellen'));
   el.append(back);
  }
 }

 // Die Leseansicht übernimmt Reihenfolge, Beschriftungen und Symbole direkt aus
 // der Navigation. Ein Linkziel statt des Dialogs funktioniert auch ohne Skript.
 const dock=view.getElementById('altDock').cloneNode(true);
 dock.id='readDock';
 dock.tabIndex=-1;
 const more=root.querySelector('#allPages');
 const open=link('#readMore');
 open.setAttribute('aria-controls','readMore');
 open.textContent='Übersicht';
 more.replaceWith(open);
 const menu=view.querySelector('#panel .tiles').cloneNode(true);
 menu.id='readMore';
 menu.removeAttribute('class');
 menu.tabIndex=-1;
 const close=link('#readDock','Schließen ×');
 close.setAttribute('aria-label','Übersicht schließen');
 menu.append(close);
 root.append(menu,dock);

 // Ein nacktes #kapitel/… auf einer Werkzeugseite würde dort ins Leere zeigen.
 const existing=new Set([...root.querySelectorAll('[id]')].map(el=>el.id));
 for(const a of root.querySelectorAll('a[href]')){
  const url=new URL(a.getAttribute('href'),site);
  if(!url.href.startsWith(site))continue;
  // Die statische Leseansicht verlinkt auf das Dokument ohne Rechnerzustand.
  const key=url.hash.slice(1).split(';')[0];
  if(!key||key.includes('=')){
   if(url.search||url.hash)a.setAttribute('href',url.pathname.slice(new URL(site).pathname.length)||'./');
   continue;
  }
  const [,chapter,part]=key.split('/');
  if(key==='wissen'){
   a.setAttribute('href',(home?'':'./')+'#wissen');
  }else if(!existing.has(key)&&Object.hasOwn(direct,key)){
   a.setAttribute('href',paths[direct[key]]);
  }else if(key.startsWith('kapitel/')){
   const sub=part&&(existing.has('kapitel/'+chapter+'/'+part)||chapter==='quellen'&&refs.some(ref=>ref.id===part))?'/'+part:'';
   a.setAttribute('href',(home?'':'./')+'#kapitel/'+chapter+sub);
  }else{
   const path=url.pathname.slice(new URL(site).pathname.length);
   if(path&&path!==paths[id])a.setAttribute('href',path);
   else if(existing.has(key))a.setAttribute('href','#'+key);
   else{
    a.dataset.open=id+'/'+key.replace(/^abschnitt-/,'');
    a.removeAttribute('href');
   }
  }
 }
};
