// Eine Portion, zwei Ausgaben, derselbe Modellcode. Rechenwege liegen in Materia.
function mountAgri(root){
 const meanings={
  carbon:['Klima','Die Treibhausgase wirken unterschiedlich stark. Gramm CO₂-Äquivalente drücken ihre Wirkung als vergleichbare Menge Kohlendioxid aus.'],
  water:['Wasserknappheit','Liter Wasser-Äquivalente berücksichtigen die Knappheit am Entnahmeort. Du kannst sie deshalb nicht als verbrauchte Liter ablesen.'],
  mj:['Energie','Megajoule (MJ) aus nicht erneuerbaren Ressourcen wie Erdgas, Öl und Uran. Das ist der Aufwand für das Lebensmittel, nicht sein Nährwert.'],
  eut:['Süßwasser','Überdüngung von Seen und Flüssen durch Nährstoffeinträge, in Milligramm Phosphor-Äquivalenten (P).'],
  land:['Boden','Modellpunkte für die Veränderung der Bodenqualität gegenüber dem natürlichen Zustand. Die belegte Fläche in Quadratmetern lässt sich daraus nicht ableiten.'],
  acid:['Versauerung','Welche Wirkung können Einträge auf den Säurehaushalt von Böden und Gewässern haben? Die Einheit sind Millimol Wasserstoffionen-Äquivalente (H⁺).'],
  marine:['Meere','Überdüngung von Meeren durch Nährstoffeinträge, in Gramm Stickstoff-Äquivalenten (N).'],
  soil:['Landökosysteme','Überdüngung an Land, in Millimol Stickstoff-Äquivalenten (N).'],
  mineral:['Mineralien','Verbrauch begrenzter Rohstoffe wie Metalle, in Milligramm Antimon-Äquivalenten (Sb). Es geht um Rohstoffe entlang der Kette, nicht um Mineralstoffe im Essen.'],
  dust:['Feinstaub','Modellierte Krankheitslast durch Feinstaubemissionen in der Produktionskette. Falläquivalente sind statistische Größen über sehr viele Menschen.'],
  smog:['Sommersmog','Beitrag zu bodennahem Ozon, in Gramm flüchtiger organischer Verbindungen ohne Methan (NMVOC-Äquivalente).'],
  ozone:['Ozonschicht','Beitrag zum Abbau der schützenden Ozonschicht, in Mikrogramm des Vergleichsstoffs FCKW-11 (ein Fluorchlorkohlenwasserstoff).'],
  radiation:['Ionisierende Strahlung','Modellierte Strahlenwirkung, zum Beispiel aus der Energiebereitstellung. Bezugsgröße sind Kilobecquerel Uran-235-Äquivalente (kBq U-235).'],
  eco:['Schadstoffe im Wasser','Mögliche Schadstoffwirkungen auf Lebewesen im Süßwasser, in vergleichenden Toxizitätseinheiten für Ökosysteme (CTUe).'],
  cancer:['Schadstoffe · Krebs','Mögliche Folgen krebserregender Emissionen aus der gesamten Kette, in vergleichenden Toxizitätseinheiten für Menschen (CTUh).'],
  other:['Schadstoffe · weitere Folgen','Andere mögliche Gesundheitsfolgen von Emissionen aus der gesamten Kette, in vergleichenden Toxizitätseinheiten für Menschen (CTUh).']
 };
 const preparation={'Four':'im Ofen','Poêle':'in der Pfanne','Micro-onde':'in der Mikrowelle','Pas de préparation':'ohne weitere Zubereitung','Réfrigéré chez le consommateur':'zu Hause gekühlt'};
 const delivery={'Ambiant (court)':'ungekühlt, kurz haltbar','Ambiant (long)':'ungekühlt, lange haltbar','Ambiant (moyen)':'ungekühlt, mittlere Haltbarkeit','Glacé':'gekühlt','Congelé':'tiefgekühlt'};
 const items=agFR.list.slice().sort((a,b)=>a.name.localeCompare(b.name,'de'));
 const unavailable=foods.filter(f=>agFR.reason(f.id)||agFR.get(f.id)?.status==='detail');
 const byId=new Map(items.map(item=>[String(item.id),item]));
 const get=s=>root.querySelector(s);
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const fold=s=>s.toLowerCase().replaceAll('ß','ss').normalize('NFD').replace(/\p{M}/gu,'');
 const label=item=>item.status==='example'&&item.short!==item.name?item.short+' · '+item.name:item.name;
 const match=(row,s)=>fold([row.name,row.short,row.agb,find(row.id)?.n].join(' ')).includes(fold(s));
 const foodButton=(item,title)=>`<button type="button" data-fr-food="${item.id}" aria-pressed="false">${esc(title||label(item))}</button>`;
 const impact=key=>`<button type="button" data-fr-key="${key}" aria-pressed="false">${meanings[key][0]}</button>`;
 const quick=[['38205','Tomaten'],['agb-20587','Grüne Linsen'],['37935','Tofu'],['38596','Milch · laktosefrei']];
 let food=byId.get('38205'),key='carbon',both=false;
 root.innerHTML=`<div class="frLayout">
 <div class="frControls">
 <div class="frFind">
 <label><span class="frHidden">Lebensmittel oder Modellcode suchen</span><input id="frFind" type="search" placeholder="Suche …" autocomplete="off" aria-controls="frHits"></label>
 <button type="button" id="frAll" aria-label="Alle Lebensmittel" aria-controls="frHits" aria-expanded="false">Alle (${items.length})</button>
 <label class="frEdit"><span class="frHidden">Menge in Gramm</span><input type="text" value="150" inputmode="decimal" autocomplete="off" id="frGrams" aria-describedby="frError"><span aria-hidden="true">g</span></label>
 </div>
 <div id="frError" role="alert"></div>
 <button type="button" class="frServing" hidden></button>
 <div id="frHits" class="frQuick" aria-label="Treffer" role="group" hidden></div>
 <div class="frQuick frEffects" role="group" aria-label="Umweltwirkung">${agFR.keys.slice(0,8).map(impact).join('')}<button type="button" id="frOther" aria-expanded="false" aria-controls="frSpecial">Mehr</button></div>
 <div class="frQuick" id="frSpecial" role="group" aria-label="Weitere Umweltwirkungen" hidden>${agFR.keys.slice(8).map(impact).join('')}</div>
 </div>
 <div class="frResults">
 <div class="frMode"><b>AGRIBALYSE 4.0</b><button type="button" id="frCompare" aria-controls="frChart">Mit 3.2 vergleichen</button></div>
 <div id="frUpdate" class="frHidden" role="status" aria-atomic="true"></div>
 <div id="frChart"></div>
 <details class="frSource"><summary>Modell, Datenqualität und Rechenweg</summary><div id="frMethod"></div></details>
 </div>
 <div class="frExamples">
 <h3>Weitere Beispiele ausprobieren</h3>
 <div class="frQuick" role="group" aria-label="Lebensmittelbeispiele">${quick.map(([id,n])=>foodButton(byId.get(id),n)).join('')}</div>
 <div role="group" class="frQuick" aria-label="Beispielmengen">${[30,100,150,250].map(g=>`<button type="button" data-fr-g="${g}">${g} g</button>`).join('')}</div>
 </div></div>`;
 const suggested=get('.frServing');
 const gramLabel=g=>g.toLocaleString('de-DE',{maximumFractionDigits:2})+' g';
 const extra=get('#frOther');
 function expand(open){
  get('.frEffects').classList.toggle('frOpen',open);
  get('#frSpecial').hidden=!open;
  extra.setAttribute('aria-expanded',String(open));
  extra.textContent=open?'Weniger':'Mehr';
  extra.setAttribute('aria-label',open?'Weniger Umweltwirkungen':'Mehr Umweltwirkungen');
 }
 expand(false);
 const query=get('#frFind'),hits=get('#frHits'),all=get('#frAll'),grams=get('#frGrams'),chart=get('#frChart');
 function buttons(){
  const standard=find(food.id)?.m;
  suggested.hidden=!standard||standard===frMass(grams.value);
  if(standard){
   suggested.dataset.frG=String(standard);
   suggested.textContent='Beispielportion · '+gramLabel(standard);
  }else delete suggested.dataset.frG;
  root.querySelectorAll('button[data-fr-food]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.frFood===String(food.id))));
  root.querySelectorAll('button[data-fr-key]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.frKey===key)));
  root.querySelectorAll('button[data-fr-g]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.frG===frMass(grams.value))));
  get('#frCompare').textContent=both?'Nur 4.0 anzeigen':'Mit 3.2 vergleichen';
 }
 function results(open){
  all.setAttribute('aria-expanded',String(open));
  all.setAttribute('aria-label',open?'Treffer schließen':'Alle Lebensmittel');
  all.textContent=open?'Schließen':'Alle ('+items.length+')';
  hits.hidden=!open;
  const rows=items.filter(i=>match(i,query.value.trim()));
  const term=fold(query.value.trim());
  const notes=open&&term?unavailable.filter(f=>fold(f.n).includes(term)).map(f=>{
   const note=agFR.reason(f.id)||agFR.get(f.id).note;
   const de=f.c!=null?' Einen deutschen Klimawert findest du beim Lebensmittel.':'';
   return `<p class="fine"><strong>${esc(f.n)} · kein französischer Vergleich.</strong> ${esc(note+de)}</p>`;
  }):[];
  const tip=notes.length?' Das bisherige Ergebnis bleibt stehen.':'';
  hits.innerHTML=open?(rows.map(item=>foodButton(item)).join('')+notes.join('')||
   'Kein passendes Modell. Versuche ein anderes Lebensmittel.'):'';
  if(open&&!rows.length)hits.innerHTML+='<p class="fine">Ausgewählt bleibt <strong>'+esc(food.name)+'</strong>.</p>';
  get('#frUpdate').textContent=open?rows.length+' Modelle'+(notes.length?' und '+notes.length+' Hinweise.'+tip:''):'';
  buttons();
 }
 // Drei signifikante Stellen. Auch sehr kleine Beiträge bleiben als Zahlen zugänglich.
 function num(v){
  if(v===0)return '0';
  if(Math.abs(v)<.001||Math.abs(v)>=1e6){
   const [m,e]=v.toExponential(2).split('e');
   return Number(m).toLocaleString('de-DE',{maximumSignificantDigits:3})+' × 10'+[...String(+e)].map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
  }
  return Number(v.toPrecision(10)).toLocaleString('de-DE',{maximumSignificantDigits:3});
 }
 const pct=v=>!v?'0 %':v<.001?'<0,1 %':v>.999&&v<1?'>99,9 %':F(v*100,1)+' %';
 const pctText=v=>esc(pct(v));
 const problem=v=>v>=3?' · mit besonderer Vorsicht lesen':'';
 const methodRow=(row,val)=>`<li><b>${val.edition}</b> · ${esc(delivery[row.delivery]||row.delivery)} · ${esc(preparation[row.prep]||row.prep)} · Datenqualität ${F(val.dqr,2)}${problem(val.dqr)}<br>${link(agFR.source[val.edition].totals,'Ergebnistabelle '+val.edition)} · ${link(agFR.source[val.edition].details,'Sechs Schritte '+val.edition)} · Summe der Schritte für deine Portion ≈ ${num(val.sum)} ${val.unit}</li>`;

 function draw(){
  buttons();
  const g=frMass(grams.value);
  const ok=g!==null;
  grams.setAttribute('aria-invalid',String(!ok));
  get('#frError').textContent=ok?'':'Gib 0,1 bis 5.000 g mit höchstens zwei Nachkommastellen ein, zum Beispiel 0,5.';
  get('.frSource').hidden=!ok;
  if(!ok){chart.innerHTML='';get('#frUpdate').textContent='';return}
  const {newer:n,older:o,change}=agFR.compare(food.id,g,key);
  const years=both?[n,o]:[n],signed=years.some(v=>!v.shares);
  const extent=years.flatMap(v=>v.phases);
  const lo=Math.min(0,...extent),hi=Math.max(0,...extent);
  const span=hi-lo||1,zero=-lo/span*100;
  const [title,why]=meanings[key],model=agFR.model(food.id),previous=agFR.model(food.id,'3.2');
  const specialty=food.status==='example', isLesson=food.status==='lesson';
  const descriptor=specialty?'Beispiel für '+esc(food.short)+'. '+esc(food.note):isLesson?'Zusätzliches Lehrbeispiel. Die grünen Linsen sind bereits gekocht.':'';
  const temp=model.delivery!==previous.delivery?'Das Liefermodell wechselt von ungekühlt in 3.2 zu gekühlt in 4.0. Der Einfluss allein dieser Änderung lässt sich daraus nicht berechnen.':'';
  const warning=years.some(v=>v.dqr>=3)?'Die Datengrundlage ist hier weniger belastbar. Kleine Abstände bitte vorsichtig lesen.':'';
  const peers=items.filter(i=>i.agb===food.agb&&i.id!==food.id);
  const shared=peers.length?'Auch „'+esc(peers[0].short)+'“ nutzt dieses Modell. Unterschiede zwischen den Produkten bleiben offen.':'';
  const cooked=food.cooked?'Die Grammangabe gilt für den gegarten, essbaren Anteil.':'';
  const note=[descriptor,cooked,shared,temp,warning].filter(Boolean).join(' ');
  const name=esc(food.name),scope=`${name} · ${gramLabel(g)}`;
  const delta=change===0?'Gleicher Modellwert':(change>0?'+':'−')+num(Math.abs(change))+' '+n.unit;
  const lead=years.map(v=>`<div><span>${v.edition} · ${agFR.source[v.edition].date}</span><strong>≈ ${num(v.total)} ${v.unit}</strong></div>`).join('');
  const phaseCell=(v,i)=>{
   const val=v.phases[i],width=Math.abs(val)/span*100;
   return `<div class="frLine"><div class="frBar" aria-hidden="true">${signed?`<i style="left:${zero}%"></i>`:''}<span style="left:${Math.min(zero,zero+100*val/span)}%;width:${width}%"></span></div>
    <div class="frVal">${both?`<small>${v.edition}</small> `:''}${num(val)}</div>${signed?'':`<div class="frPct">${pctText(v.shares[i])}</div>`}</div>`;
  };
  const phases=agFR.steps.map((name,i)=>`<li><b>${name}</b><div>${years.map(v=>phaseCell(v,i)).join('')}</div></li>`).join('');
  const gaps=years.filter(v=>Math.abs(v.sum-v.total)>Math.abs(v.total)*.01);
  const gapNote=gaps.map(v=>'In '+v.edition+' ergeben die sechs Schritte zusammen ≈ '+num(v.sum)+' '+v.unit+'. Die separat veröffentlichte Gesamtmenge ist ≈ '+num(v.total)+' '+v.unit+'. Die Ursache der Abweichung ist offen.').join(' ');
  const max=n.phases.indexOf(Math.max(...n.phases));
  const take=signed?'Links von der Nulllinie siehst du negative Modellbeiträge. Sie belegen für sich keinen Umweltvorteil.':
   `Den größten Anteil in 4.0 hat der Schritt <b>${agFR.steps[max]}</b> (${pctText(n.shares[max])}).${max===3?'':' Auf den Transport entfallen '+pctText(n.shares[3])+'.'}`;
  const noteComparison=both?`<p class="frCaution"><b>4.0 abzüglich 3.2 ≈ ${delta}.</b> Daten und Annahmen ändern sich. Das ist keine gemessene Veränderung im Zeitverlauf.</p>`:'';
  const tips=['dust','cancer','other','radiation'].includes(key)?' Es geht um Emissionen entlang der Kette. Daraus lässt sich kein persönliches Risiko beim Verzehr ableiten.':'';
  get('#frUpdate').textContent=`${food.name}, ${gramLabel(g)}, ${title}, Version 4.0 etwa ${num(n.total)} ${n.unit}${both?', Version 3.2 etwa '+num(o.total)+' '+o.unit:''}.`;
  chart.innerHTML=`<h2>${scope} · ${title}</h2>
   ${note?`<p class="frNotice">${note}</p>`:''}
   <div class="frTotals">${lead}</div>
   ${noteComparison}
   <p>${take}</p>
   <div class="frAxis"><b>Sechs Schritte bis zum Verzehr</b><span>in ${n.unit}${signed?'':' · Anteil'}</span></div>
   <ol class="frPlot${signed?' frSigned':''}${both?' frDouble':''}" aria-label="Beiträge in ${n.unit}">${phases}</ol>
   <p class="fine">${why}${tips}</p>
   <p class="fine">Beim Verzehr zählen auch Lagerung und Zubereitung. Die Balken haben dieselbe Skala. ${both?'Die Differenz berechne ich vor dem Runden.':''}${signed?' Bei negativen Beiträgen zeige ich keine Prozentanteile.':' Anteile beziehen sich auf die Summe der sechs Schritte.'} ${gapNote||'Die Summe der Schritte kann von der veröffentlichten Gesamtmenge leicht abweichen.'}</p>`;
  get('#frMethod').innerHTML=`<p>Französische Umweltagentur ADEME · AGRIBALYSE® · ${link(frenchURL(food.agb),'Modell '+food.agb)} · <span lang="fr">${esc(model.label)}</span>. Lebensmittelcode (CIQUAL) ${esc(model.ciqual)}. Modell für den französischen Markt. Herkunft und Herstellung deines Produkts können abweichen.</p>
   <ul>${methodRow(model,n)}${both?methodRow(previous,o):''}</ul>
   <p>Ich multipliziere den veröffentlichten Wert je Kilogramm mit ${gramLabel(g)} und teile durch 1.000 g. Für die sechs Schritte rechne ich genauso und passe die Anzeigeeinheit an. Äq. steht für Äquivalent, also eine gemeinsame Vergleichseinheit. Die einzelnen Wirkungen lassen sich nicht addieren.</p>
   <p>Die Datenqualität (DQR, Data Quality Ratio) reicht von 1 (am besten) bis 5 (am schwächsten). Ab 3 weise ich vorsorglich besonders auf die Unsicherheit hin. Die Zahl bewertet weder die Passung zum deutschen Lebensmittel noch die Genauigkeit einzelner Phasen.</p>
   <p>${link('https://doc.agribalyse.fr/documentation/les-donnees/methodologie-acv','Methodik')} · ${link('https://doc.agribalyse.fr/documentation/utiliser-agribalyse/precautions-et-conditions-dusage','Licence Ouverte')} · Auswahl, Übersetzung und Umrechnung in Materia (Umwelt ${foodDomains.environment}). Stand 31.12.2026.</p>`;
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||!root.contains(b))return;
  if(b===all){
   const opening=hits.hidden;
   query.value='';results(opening);return;
  }
  if(b===extra){expand(get('#frSpecial').hidden);return}
  if(b===get('#frCompare'))both=!both;
  else if(b.dataset.frFood){
   food=byId.get(b.dataset.frFood);
   if(!hits.hidden){
    const fromResults=hits.contains(b);
    query.value='';results(false);
    if(fromResults)query.focus({preventScroll:true});
   }
  }else if(b.dataset.frG)grams.value=b.dataset.frG;
  else if(b.dataset.frKey)key=b.dataset.frKey;
  else return;
  draw();
 });
 grams.addEventListener('input',draw);
 query.addEventListener('input',()=>results(!!query.value.trim()));
 query.addEventListener('keydown',e=>{
  if(e.key==='Escape'){query.value='';results(false)}
  if(e.key==='Enter'&&hits.childElementCount===1&&hits.firstElementChild.matches('button[data-fr-food]')){e.preventDefault();hits.firstElementChild.click()}
 });
 // Beim Teilen werden nur Modell, Wirkung, Menge und Anzeige mitgegeben.
 window.agriSnapshot=()=>({modell:String(food.id),wirkung:key,gramm:grams.value,vergleich:both?'1':'0'});
 window.frSelection=()=>foodLocation.hash==='#umwelt/chain'&&grams.getAttribute('aria-invalid')==='false'?
  {...window.agriSnapshot(),gramm:String(frMass(grams.value))}:null;
 function follow(saved){
  if(foodLocation.hash!=='#umwelt/chain')return;
  const p=saved?new URLSearchParams(saved):viewParams(),id=p.get('modell');
  if(!byId.has(id)){
   if(!p.has('modell'))return;
   food=byId.get('38205');key='carbon';both=false;grams.value='150';
   query.value='';results(false);draw();
   get('#frError').textContent='Kein passendes Modell für diesen Link. Ich zeige dir das Beispiel mit Tomaten.';
   return;
  }
  food=byId.get(id);
  key=agFR.keys.includes(p.get('wirkung'))?p.get('wirkung'):'carbon';
  const quantity=p.get('gramm');
  const mass=frMass(quantity);
  grams.value=saved?quantity:String(mass??150);
  both=p.get('vergleich')==='1';
  expand(agFR.keys.indexOf(key)>=3);
  query.value='';results(false);draw();
  if(!saved&&quantity!==null&&mass===null)get('#frError').textContent='Die Menge im Link ist ungültig. Ich zeige 150 g als Beispiel.';
 }
 draw();
 return follow;
}
const followAgri=mountAgri($('frExplorer'));
