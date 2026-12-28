// Angepasste Hauptzutaten. Pro Gruppe bleibt die aktuelle Menge erhalten.
// Die Anleitung wird aus dem Grundrezept rekonstruiert, auch beim Zurückwechseln.
const grain={title:'Beilage',choices:[['37919','Reis'],['brownrice','Vollkornreis'],['mix','½ Reis, ½ Quinoa']]};
const chicken={title:'Eiweißquelle',choices:[['37935','Tofu'],['38867','Hähnchenbrust']]};
const smoke={title:'Eiweißquelle',choices:[['37935','Naturtofu'],['1','Räuchertofu']]};
const pasta={title:'Nudeln',choices:[['37922','Vollkornnudeln'],['8','Linsenpasta']]};
const bread={title:'Brot',choices:[['38110','Roggenvollkorn'],['19','Dinkelvollkorn']]};
const protein={title:'Eiweißquelle',choices:[['blv','Tempeh'],['37935','Naturtofu']]};
const variations={
 zucchini:[{title:'Garnitur',choices:[['pine','Pinienkerne'],['38232','Sonnenblumenkerne']]}],
 sesam:[grain,chicken],hoisin:[grain,chicken],ingwer:[grain,{...chicken,choices:[...chicken.choices,['1','Räuchertofu']]}],
 ramen:[smoke],rotkohl:[smoke],rauchtofu:[bread],miso:[pasta,protein],tempeh:[protein],
 hafer:[{title:'Topping',choices:[['38435','Walnüsse'],['38232','Sonnenblumenkerne']]}],
 blech:[{title:'Dip',choices:[['43318','Hummus'],['38285','Magerquark']]}],
 snack:[{title:'Dip',choices:[['skyr','Skyr Natur'],['cream','Skyr cremig'],['38240','Sojajoghurt']]}],
 suppe:[pasta,smoke],gurkenbrot:[bread,{title:'Belag',choices:[['43318','Hummus'],['38277','Gouda']]}],
 brotzeit:[bread],gemuesepfanne:[bread,chicken],linsenreis:[grain],
 knuspertofu:[smoke],backkartoffel:[{title:'Dip',choices:[['38285','Magerquark'],['38240','Sojajoghurt']]}],
 linsenpaprika:[{title:'Füllung',choices:[['38002','Feta'],['37935','Naturtofu']]}]
};
const groupsFor=r=>r.blend&&r.id==='gurkenbrot'?[bread]:variations[r.id]||(r.family==='spaghetti'?[pasta]:['curry','bowl'].includes(r.family)?[grain]:[]);
const proteinGroup=r=>groupsFor(r).find(g=>g.choices.some(([id])=>r.photos[id]));
const variantRows=(nodes,g)=>nodes.flatMap(n=>n.add).filter(r=>!r[4]&&(g.choices.some(([id])=>id===r[0])||g===grain&&r[0]==='quinoa'));
const pick=(nodes,g)=>{const a=variantRows(nodes,g);return a.some(r=>r[0]==='quinoa')?'mix':a[0]?.[0]};
const groupMass=(nodes,g)=>variantRows(nodes,g).reduce((sum,r)=>sum+r[1],0);
const bfrChicken='https://www.bfr.bund.de/fragen-und-antworten/thema/ausgewaehlte-fragen-und-antworten-zu-gefluegelfleisch/';
const safeChicken='Hähnchenbrust nicht abwaschen. Auf einem eigenen Brett in kleine Würfel schneiden. Hände und Arbeitsgeräte gründlich reinigen. ';
const heatCheck='In der heißen Pfanne in Rapsöl durchbraten. Mit einem Thermometer prüfen, dass alle Stücke im Kern mindestens 2 Minuten lang 70 °C erreichen. Die Zeit allein reicht als Kontrolle nicht aus.';
const grainHelp='Reis und Quinoa trocken nach Zutatenliste abwiegen. Weiße Quinoa heiß abspülen und weißen Reis mit ähnlicher Garzeit wählen. Die Wassermengen beider Packungen anteilig addieren. Zusammen ohne Salz etwa 20 Minuten garen, dann 5 Minuten zugedeckt ruhen lassen.';
function withChoice(nodes,g,id,baseDish=dish){
 const list=clone(nodes),before=variantRows(list,g);
 const n=list.find(n=>n.add.includes(before[0]));
 const mass=groupMass(list,g),index=n.add.indexOf(before[0]);
 const original=variantRows(baseDish.nodes,g).find(r=>r[0]===id);
 const make=(key,m)=>[key,m,foods[key].name];
 const add=id==='mix'?[make('37919',mass/2),make('quinoa',mass/2)]:[original?[...original]:make(id,mass)];
 if(original)add[0][1]=mass;
 n.add.splice(index,before.length,...add);
 return instructions(list,'',baseDish).nodes;
}
function instructions(list,tip='',baseDish=dish){
 return prepareVariant(list,tip,baseDish);
}
function prepareVariant(list,tip,dish){
 const base=dish.nodes, nodes=base.map((n,i)=>({...n,add:list[i].add}));
 let time=dish.time, name=dish.name,allergens=dish.allergens,note=dish.note||dish.idea,notes=[];
 function rename(a,b){
  const change=s=>s?.replaceAll(a,b);
  name=change(name);tip=change(tip);note=change(note);
  for(const n of nodes)for(const key of ['title','text','short'])if(n[key])n[key]=change(n[key]);
 }
 const changed=groupsFor(dish).filter(g=>pick(list,g)!==pick(base,g));
 const has=id=>changed.some(g=>pick(list,g)===id);
 if(changed.includes(grain)){
  const whole=has('brownrice'), extra=whole?20:5;
  const idx=base.findIndex(n=>n.add.some(([key])=>key==='37919'));
  const r=nodes[idx];
  const title=whole?'Vollkornreis':'Reis und Quinoa';
  time+=extra;
  // Die Beilage zuerst beginnen. So bleiben die späteren Arbeiten synchron.
  for(const n of nodes)if(n!==r)n.minute+=extra;
  r.title=title+' garen';
  r.timer=whole?40:20;
  r.short=whole?'Ohne Salz nach Packungsangabe garen.':'Quinoa abspülen, mit Reis garen und 5 Min. ruhen lassen.';
  if(dish.id==='bowl-lachs')r.short='Ofen auf 180 °C vorheizen. '+(whole?'Reis ohne Salz garen.':'Mix garen und 5 Min. ruhen lassen.');
  tip=tip.replace('der Reis',whole?'der Vollkornreis':'der Reis-Quinoa-Mix');
  r.text=(dish.id==='bowl-lachs'?'Backofen auf 180 °C Ober- und Unterhitze vorheizen. ':'')+
   (whole?'Vollkornreis ohne Salz nach Packungsangabe garen. Für den Langkornreis im Beispiel etwa die doppelte Menge Wasser und 40 Minuten einplanen. Den Timer bei Bedarf anpassen.':grainHelp)+
   (dish.id==='sesam'?' Brokkoli waschen und in kleine Röschen teilen.':'');
  if(dish.id==='linsenreis'){r.minute=0;nodes[0].minute=extra;tip='Zuerst die Beilage aufsetzen. Linsen in einem zweiten Topf garen und die Paprika braten.'}
  if(!whole){
   if(dish.id==='linsenreis')note='Linsen, Reis und Quinoa trocken abwiegen. Die Linsen garen getrennt vom Reis-Quinoa-Mix.';
   for(const n of nodes)if(n!==r){
    for(const key of ['text','short'])if(n[key])n[key]=n[key].replace(/\bReis\b/g,'Reis-Quinoa-Mix');
    if(n.title.startsWith('Reis '))n.title=n.title.replace('Reis ','Mix ');
   }
  }
  if(dish.family==='bowl')name=name.replace(/^Reis-Bowl/,whole?'Vollkornreis-Bowl':'Reis-Quinoa-Bowl');
  if(name.endsWith(' und Reis'))name=name.slice(0,-4)+(whole?'Vollkornreis':'Reis-Quinoa-Mix');
  notes.push(whole?'Vollkornreis braucht hier etwa 20 Minuten länger. Packungsangaben gehen vor.':'Weißer Reis und Quinoa teilen sich einen Topf. Nach dem Garen 5 Minuten ruhen lassen.');
 }
 if(has('38867')){
  rename('Tofu','Hähnchen');
  rename('der Hähnchen brät','das Hähnchen brät');rename('den Hähnchen mit','das Hähnchen mit');
  if(dish.id==='gemuesepfanne')note='Eine Scheibe Brot und Erbsen aus dem Tiefkühlfach ergänzen das Hähnchen. Die Erbsen tragen auch zum Eiweiß bei.';
  if(dish.id==='gemuesepfanne')allergens='Roggen';
  if(dish.id==='ingwer')note='Das Erdnussmus bindet die Sauce. Die Sojasauce bringt bereits Salz mit.';
  if(dish.id==='sesam')note='Die Stärke umhüllt die Hähnchenwürfel und bindet später die Sauce. Beide Mengen sind getrennt aufgeführt.';
  const n=nodes[1];
  n.icon='pan';n.title='Hähnchen braten';
  n.text=safeChicken+(dish.id==='sesam'?'Die Stücke in der ersten Menge Maisstärke wenden. ':'')+heatCheck;
  n.short=dish.id==='sesam'?'Separat würfeln, in Maisstärke wenden und durchbraten.':'Getrennt vorbereiten und vollständig durchgaren.';
  n.timer=10;
  tip='Hähnchen getrennt vorbereiten. Während es gart, mit sauberen Geräten die übrigen Zutaten vorbereiten.';
  notes.push('Hähnchen getrennt verarbeiten. Alle Stücke im Kern mindestens 2 Minuten auf 70 °C erhitzen.');
  time+=5;
  nodes[4].minute=Math.max(nodes[4].minute,n.minute+10);
  nodes[5].minute+=5;
 }
 if(has('1')){
  rename('Naturtofu','Tofu');rename('Tofu','Räuchertofu');
  if(!allergens.includes('Weizen'))allergens+=', ggf. Weizen im Räuchertofu';
  notes.push('Räuchertofu ist bereits gewürzt. Erst zum Schluss abschmecken.');
  if(dish.id==='knuspertofu'){
   nodes[0].text=nodes[0].text.replace('zwischen Küchentüchern sanft ausdrücken und in 2 cm','abtupfen und in knapp 3 cm');
   nodes[0].short='Räuchertofu abtupfen, in Stifte schneiden und panieren.';
  }
 }
 if(has('37935')){
  if(dish.id==='rotkohl'){rename('Räuchertofu','Naturtofu');nodes[3].text='Den Naturtofu gut abtupfen. '+nodes[3].text;allergens='Soja und Senf'}
  if(dish.id==='linsenpaprika'){
   rename('Feta','Tofu');allergens=allergens.replace('Milch','Soja');
   nodes[2].text=nodes[2].text.replace('Tofu hineinbröseln','Tofu trocken tupfen, grob in die Schüssel reiben');
   nodes[2].short='Tofu grob reiben und mit Linsen und Tomaten mischen.';
  }
  if(['miso','tempeh'].includes(dish.id)){
   rename('Tempeh','Tofu');
   const step=nodes[dish.id==='miso'?0:1];
   step.text=step.text.replace('Direkt bratfertigen Tofu in ','Festen Naturtofu trocken tupfen. In ');
   step.short=dish.id==='miso'?'Tofu abtupfen, würfeln und 20 Min. kalt marinieren.':'Tofu abtupfen, in Streifen braten und Paprika zugeben.';
  }
  if(dish.id==='tempeh')note='Geriebener Apfel süßt die Glasur. Paprika und Bulgur ergänzen den Tofu.';
  notes.push('Für diese Variante festen Naturtofu verwenden und trocken tupfen.');
 }
 if(has('8')){
  rename('Vollkornnudeln','Linsenpasta');
  const n=nodes.find(n=>n.add.some(row=>row[0]==='8'&&!row[4]));
  if(dish.family==='spaghetti'){
   rename('Spaghetti','Linsenpasta');rename('Linsenpasta sollen','Linsenpasta soll');nodes[3].timer=0;
   allergens=allergens.replace(/^Weizen,? ?/,'')||'Bei Linsenpasta die Packung auf Getreidezusätze prüfen';
  }else{
   n.title='Linsenpasta garen';if(dish.id==='suppe')n.timer=0;
  }
  n.text+=' Für die Linsenpasta die Packungszeit beachten und früh probieren.';
  notes.push('Linsenpasta kann schneller weich werden. Die Garzeit auf der Packung prüfen.');
 }
 if(has('19')){
  rename('Roggenvollkornbrot','Dinkelvollkornbrot');
  allergens=allergens.replace('Roggen','Dinkel (Weizen), ggf. Roggen');
  notes.push('Dinkel enthält Gluten. Das Brot in gleich schwere Scheiben schneiden.');
 }
 if(has('38232')){
  rename('Pinienkerne','Sonnenblumenkerne');
  rename('Walnüssen','Sonnenblumenkernen');rename('Walnüsse','Sonnenblumenkerne');
  rename('Nüssen','Kernen');rename('Nüsse','Kerne');
  allergens=allergens.replace(', Walnüsse','');
  notes.push('Sonnenblumenkerne ganz lassen oder grob hacken.');
 }
 if(has('38285')){
  rename('Hummus','Magerquark');allergens='Milch';
  note='Bei diesem Dip liefert der Magerquark Eiweiß. Kartoffeln und Paprika tragen Ballaststoffe bei.';
  notes.push('Den Magerquark mit etwas Wasser cremig rühren und den Gurkendip kühl stellen.');
 }
 if(has('38240')){
  rename('Magerquark','Sojajoghurt');rename('Quark','Sojajoghurt');rename('Skyr','Sojajoghurt');
  allergens=allergens.replace('Milch','Soja');
  if(dish.id==='snack')note='Probiere den Curry-Dip mit ungesüßtem Sojajoghurt und vergleiche ihn mit den beiden Skyrsorten.';
  if(dish.id==='backkartoffel'){
   nodes[2].text=nodes[2].text.replace('Beides samt Gurkensaft','Die Gurke gut ausdrücken und den Saft für die Salsa aufheben. Gurke und Zwiebel');
   nodes[2].short='Gurke ausdrücken. Mit Zwiebel und Sojajoghurt verrühren.';
   nodes[4].text+=' Nach Bedarf etwas Gurkensaft unterrühren.';
  }
  notes.push('Ungesüßten Sojajoghurt verwenden. Der Dip wird etwas flüssiger.');
 }
 if(has('cream'))notes.push('Auch beim cremigeren Skyr bleibt die Menge im Dip gleich.');
 if(has('38277')){
  allergens=has('19')?'Dinkel (Weizen), ggf. Roggen, Milch':'Roggen, Milch';
  name='Gurkenbrot mit Gouda';nodes[2].text='Gouda in dünne Scheiben schneiden. Bei vegetarischem Käse auf mikrobielles Lab achten.';
  nodes[2].short='Gouda in dünne Scheiben schneiden.';
  nodes[5].text='Gouda auf das Brot legen und mit den Gurkenscheiben belegen.';
  nodes[5].short='Brot mit Gouda und Gurke belegen.';
  notes.push('Der Belag enthält Milch.');
 }
 return {nodes,name,time,allergens,tip,note,notes};
}

// Nur identische Datenlücken dürfen sich bei einer Differenz herauskürzen.
function compareChoice(option,k){
 const before=current(k);
 const old=overrides;
 let after,comparable;
 try{
  overrides=option.prices;
  after=totals(option.nodes,k).bowl;
  comparable=before.value!=null&&after.value!=null&&sameGaps(recipe,option.nodes,k);
 }finally{overrides=old}
 const diff=comparable?after.value-before.value:null;
 const amount=comparable?label(Math.abs(diff),k):'';
 const change=!comparable?'Vergleich offen':Math.abs(diff)<1e-8?'gleich':amount.startsWith('<')?'fast gleich':(diff>0?'+ ':'− ')+amount;
 return {before,after,change:change+(comparable&&(before.proxy||after.proxy)?'*':'')};
}
function optionsForDish(){
 const rows=groupsFor(dish).map(g=>{
  const selected=pick(recipe,g);
  const items=g.choices.map(([id,text])=>{
   const active=selected===id;
   if(active&&id==='mix'){
    const [rice,quinoa]=variantRows(recipe,g);
    if(rice[1]!==quinoa[1])text='Eigener Mix';
   }
   return {id,text,active,nodes:active?recipe:withChoice(recipe,g,id),prices:overrides};
  });
  return {title:g.title,items,g};
 });
 if(dish.family){
  const items=recipes.filter(r=>r.family===dish.family).map(r=>{
   const active=!dish.blend&&r.id===dish.id;
   const addr='#kochbuch/'+r.id+(serves===2?'':recipePart('portionen',serves));
   let other=active?session:sessions.get(addr);
   if(!other){
    other={...initial(r),serves};
    // Eine gemeinsame Beilage beim ersten Öffnen mitnehmen. Bereits bearbeitete
    // Varianten und laufende Kochvorgänge behalten ihren eigenen Stand.
    for(const g of groupsFor(r)){
     const chosen=pick(recipe,g);
     if(chosen&&chosen!==pick(r.nodes,g))other.recipe=withChoice(other.recipe,g,chosen,r);
    }
   }
   return {id:r.id,text:proteinTitle(r),nodes:other.recipe,prices:other.overrides,active,addr,other,r};
  });
  if(dish.blend)items.unshift({id:'mischung',text:dish.blend.label,nodes:recipe,prices:overrides,active:true,r:dish,addr:foodLocation.hash});
  rows.push({title:'Eiweißquelle',items});
 }
 return rows;
}
function variantRefs(nodes){
 const ids=nodes.flatMap(n=>n.add.map(r=>r[0]));
 const links=[];
 if(ids.includes('38867'))links.push(`<a href="${bfrChicken}">BfR · Geflügel sicher zubereiten ↗</a>`);
 if(ids.includes('quinoa'))links.push(`<a href="${foods.quinoa.priceUrl}">Quinoa · Garzeit ↗</a>`,'<a href="https://www.chwctorr.org/uploads/1/4/4/8/144811580/quinoa_and_white_rice.pdf">Reis und Quinoa zusammen garen (PDF) ↗</a>');
 if(ids.includes('brownrice'))links.push(`<a href="${foods.brownrice.priceUrl}">Vollkornreis · Garzeit ↗</a>`);
 return links.join(' · ');
}
// Oben direkt wählen, unten vor der Entscheidung Unterschiede vergleichen.
// Die Auswahl verwendet dieselben Rezeptdaten wie der Vergleich und der Kochmodus.
function drawProteinChooser(rows){
 const box=$('proteins');
 const row=rows.find(row=>row.g===proteinGroup(dish));
 box.hidden=!row;
 if(!row){box.replaceChildren();box.onclick=null;return}
 box.innerHTML=`<span>${row.title}</span><div role="group" aria-label="${row.title} wählen">${row.items.map(o=>{
  const label=safe(o.text);
  if(o.r)return `<a data-protein="${o.id}" href="${safe(urlOf(o.addr).href)}"${o.active?' aria-current="page"':''}>${label}</a>`;
  return `<button type="button" data-protein="${o.id}" aria-pressed="${o.active}">${label}</button>`;
 }).join('')}</div>`;
 box.onclick=e=>{
  const target=e.target.closest('[data-protein]');
  if(!target||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.button>0)return;
  e.preventDefault();
  const option=row.items.find(o=>o.id===target.dataset.protein);
  if(option.active)return;
  if(option.r)openFamily(option);
  else if(session.since!=null){previewChoice(row,option);return}
  else{applyChoice(option);draw()}
  box.querySelector('[data-protein="'+option.id+'"]')?.focus({preventScroll:true});
 };
}
function openFamily(option){
 option.other.serves=serves;
 sessions.set(option.addr,option.other);
 visit(option.addr);
}
function applyChoice(option){
 recipe=option.nodes;session.transfer='';
 if(session.since!=null)Object.assign(session,{done:[],timers:{},started:{},since:null});
 chosenStep=recipe.findIndex(n=>n.minute===0);
}
function drawDishImage(original){
 const intro=$('intro');
 const changed=groupsFor(dish).filter(g=>pick(recipe,g)!==pick(dish.nodes,g));
 const photo=changed.map(g=>dish.photos[pick(recipe,g)]).find(Boolean);
 const illustration=photo||dish.photo;
 // Keine Standardaufnahme mit falscher Hauptzutat zeigen. Bei anderer Beilage das Bild einordnen.
 const caption=original?dish.summary:changed.length>(photo?1:0)?
  'Serviervorschlag. Die gewählte Beilage oder Garnitur kann vom Bild abweichen.':
  photo?instructions(recipe).notes[0]||photo.alt+'.':'Serviervorschlag. Deine Mengen stehen in der Zutatenliste.';
 $('origin').querySelector('strong').textContent=original&&!dish.blend?'Rezeptquelle':'Quelle des Grundrezepts';
 intro.hidden=false;
 intro.classList.add('kbPhoto');
 intro.innerHTML=dishPicture(dish,false,illustration)+'<span>'+safe(caption)+'</span>';
}
function drawChoices(){
 const info=instructions(recipe);
 if(window.cookTitle!==info.name)window.cookHeading?.(info.name);
 window.cookTitle=info.name;
 $('meta').innerHTML=info.time+' Min. · '+dish.active+' Min. aktiv'+deviceTags(dish);
 $('note').textContent=[info.note,...info.notes].join(' ');
 $('allergens').textContent='Allergenhinweis · '+info.allergens+'. Bei Änderungen und Allergien bitte alle Packungen prüfen.';
 $('variantSources').innerHTML=variantRefs(recipe);
 $('variantSources').hidden=!$('variantSources').textContent;
 const rows=optionsForDish();
 drawProteinChooser(rows);
 const title=rules[metric][0]+' je Portion';
 $('choices').innerHTML=`<h2>Varianten vergleichen <span>· ${title}</span></h2>`+
 rows.map(({title,items},i)=>`<div class="kbSwap" role="group" aria-label="${title}"><strong>${title}</strong><div>${items.map(item=>{
  const summary=item.active?'gewählt':compareChoice(item,metric).change;
  return `<button type="button" data-kbgroup="${i}" data-choice="${item.id}" aria-pressed="${item.active}" ${item.active?'disabled':'aria-haspopup="dialog"'}>${safe(item.text)}<small>${safe(summary)}</small></button>`;
 }).join('')}</div></div>`).join('');
 $('choices').onclick=e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const row=rows[b.dataset.kbgroup];
  previewChoice(row,row.items.find(x=>x.id===b.dataset.choice));
 };
}
function previewChoice(row,option){
 const {r}=option,{g}=row;
 const old=row.items.find(x=>x.active);
 const info=r?null:instructions(option.nodes);
 const changedPlan=!r&&session.since!=null;
 const explanation=r?'Du wechselst das ganze Rezept. Beilagen, Mengen und Zubereitung können sich ändern. Dein bisheriger Stand bleibt in diesem Tab erhalten.':
  'Gleiche Menge ('+fmt(groupMass(recipe,g),3)+' g'+(g===grain||g===pasta?' trocken':'')+' je Portion). Alle übrigen Zutaten bleiben gleich.';
 const values=Object.keys(rules).map(k=>[k,compareChoice(option,k)]);
 const [,selected]=values.find(([k])=>k===metric);
 const missing=[...new Set([...selected.before.gaps,...selected.after.gaps])];
 const lines=values.map(([k,{before,after,change}])=>`<tr class="${k===metric?'chosen':''}"><th scope="row">${rules[k][0]}</th>${change==='Vergleich offen'?'<td colspan="2">Vergleich offen</td>':`<td>${safe(before.display)}</td><td>${safe(after.display)}</td>`}</tr>`).join('');
 const text=r?(JSON.stringify(r.nodes)!==JSON.stringify(option.nodes)?'Deine bereits angepasste Variante wird geöffnet.':r.name):info.notes.join(' ');
 const duration=info&&info.time!==instructions(recipe).time?'Neue Gesamtzeit ca. '+info.time+' Min. ':'';
 const refs=variantRefs(option.nodes);
 const action=r?'Rezept öffnen':changedPlan?'Wechseln und zurücksetzen':'Variante übernehmen';
 openSheet(safe(old.text)+' → '+safe(option.text),row.title+' · '+portions(),`<p>${explanation}</p>
 <div class="calculation"><p>${rules[metric][0]} je Portion <b>${safe(selected.change)}</b></p>
 ${missing.length?`<small>Angaben fehlen für ${safe(missing.join(', '))}.${selected.change==='Vergleich offen'?'':' Die fehlenden Zutaten bleiben in gleicher Menge enthalten.'}</small>`:''}</div>
 <p>${duration}${safe(text)}</p>${refs?`<small>${refs}</small>`:''}
 ${changedPlan?'<p><strong>Der neue Ablauf setzt die laufenden Timer und erledigten Schritte zurück.</strong> Mit „Abbrechen“ kochst du unverändert weiter.</p>':''}
 <h3>Je Portion</h3><table><thead><tr><th></th><th>Bisher</th><th>Neu</th></tr></thead><tbody>${lines}</tbody></table>
 <small>„Teil“ steht für eine unvollständige Summe. Bei unterschiedlichen Datenlücken bleibt der Vergleich offen. * Näherung im Klimamodell. Prüfe bei Änderungen Garzeiten und Allergene.</small>`,action,()=>{
  if(r){
   sheet.close();
   openFamily(option);
   return false;
  }
  applyChoice(option);
  requestAnimationFrame(()=>$('choices').querySelector('[data-choice="'+old.id+'"]')?.focus({preventScroll:true}));
 });
}
