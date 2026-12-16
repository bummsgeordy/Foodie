// Die Einführungen teilen Daten, Preise, Diagramme und Verlauf mit den Fachseiten.
(()=>{
document.getElementById('staticStart')?.remove();
const host=document.createElement('div');
host.id='orientation';
document.body.prepend(host);
const shadow=host.attachShadow({mode:'open'});
shadow.innerHTML=/* Vorlage */;
const guideURL=key=>urlOf(key==='start'?'#einstieg':'#einstieg/kapitel/'+key).href;
function toolURL(key,from){
 const url=urlOf('#'+key);
 if(from)url.searchParams.set('von',from);
 else url.searchParams.delete('von');
 return url.href;
}
function linkGuide(root){
 for(const a of root.querySelectorAll('a[href^="#"]:not([data-route])')){
  const key=a.getAttribute('href').slice(1);
  a.dataset.route=key;
  a.href=guideURL(key);
 }
}
const site=toolURL;
/* Kapitel */
const $=id=>shadow.getElementById(id);
const titles={start:'Start',ernaehrung:'Grundlagen der Ernährung',protein:'Eiweißquellen',gesundheit:'Gesundheit',umwelt:'Umwelt & Gesellschaft',alltag:'Umsetzung im Alltag',quellen:'Quellen',themen:'Themen'};
const guideKey=()=>foodLocation.hash.replace('#einstieg/kapitel/','').replace('#einstieg','start');
const foods=Object.fromEntries([0,1,3].flatMap(i=>{
 const [,base,a,b]=little[i];
 const {env}=mixture(i,1);
 return [a,b,...base].map(([id],j)=>{
  const item=find(id);
  return [id,{...item,n:product(id),k:item.kh,c:j<2?env[j]?.c:item.c,water:env[j]?.water}];
 });
}));
function ingredients(i){
 const [,rest,[a,m],[b,n]]=little[i];
 return {a,b,m,n,rest,index:i};
}

// Das große Menü bleibt im Layout, auch wenn nur die Leseleiste zu sehen ist.
const header=$('full'), compact=$('compact');
const phone=window.matchMedia('(max-width:760px),(max-height:520px) and (max-width:1024px)');
const shortNames={
 makro:'Makros',protein:'Eiweiß',mikro:'Mikros',formen:'Kostformen',
 wohlbefinden:'Wohlbefinden',gewicht:'Abnehmen',diabetes:'Diabetes',khk:'Herz',
 klima:'Klima',wasser:'Wasser',arbeit:'Arbeit & Tier',kosten:'Kosten',
 rezepte:'Rezepte',tauschen:'Tauschen',planen:'Planen',einkaufen:'Einkauf'
};
let expanded=0,compactSize=0,visible=0,opened=false,openingY=0;
function menuState(){
 const small=phone.matches&&scrollY>Math.max(1,expanded-compactSize);
 if(opened&&(!small||Math.abs(openingY-scrollY)>50)){
  opened=false;
  if(shadow.activeElement?.closest('header'))shadow.activeElement.blur();
 }
 if(small&&!opened&&shadow.activeElement?.closest('header')){
  opened=true;
  openingY=scrollY;
 }
 host.toggleAttribute('data-small',small&&!opened);
 host.toggleAttribute('data-open',opened);
 $('expand').setAttribute('aria-expanded',String(opened));
 const h=small&&!opened?compactSize:expanded;
 if(visible!==h){
  visible=h;
  document.documentElement.style.setProperty('--bar',h+'px','important');
 }
}
function sizeHeader(){
 if(!opened){
  expanded=header.offsetHeight;
  host.style.setProperty('--expanded',expanded+'px');
 }
 compactSize=compact.offsetHeight;
 menuState();
}
function fold(focus=false){
 opened=false;
 if(shadow.activeElement?.closest('header'))shadow.activeElement.blur();
 host.removeAttribute('data-open');
 sizeHeader();
 if(focus)$('expand').focus({preventScroll:true});
}
$('expand').onclick=()=>{
 openingY=scrollY;
 opened=true;
 menuState();
 $('fold').focus({preventScroll:true});
};
$('fold').onclick=()=>fold(true);
document.addEventListener('keydown',e=>{if(opened&&e.key==='Escape')fold(true)});
document.addEventListener('pointerdown',e=>{if(opened&&!e.composedPath().includes(header))fold()});
document.addEventListener('focusin',e=>{
 if(opened&&!e.composedPath().includes(header))fold();
});
if(window.ResizeObserver){
 const observer=new ResizeObserver(sizeHeader);
 observer.observe(header);observer.observe(compact);
}
window.addEventListener('resize',sizeHeader);
window.addEventListener('scroll',menuState,{passive:true});
function showTabs(chapter,active){
 zeile(shadow,chapter,active);
 const strip=$('shortcuts');
 if(strip.dataset.chapter!==chapter){
  strip.dataset.chapter=chapter;
  const groups=gruppen[chapter];
  $('context').textContent=titles[chapter]||'Foodie';
  $('context').href=guideURL(chapter||'start');
  const links=groups?groups.map(([id,label])=>[id,label,shortNames[id],adresse(chapter,id)]):
   Object.keys(gruppen).map((id,i)=>[id,titles[id],['Ernährung','Gesundheit','Umwelt','Alltag'][i],'#'+id]);
  strip.innerHTML=links.map(([id,label,word,url])=>'<a data-topic="'+id+'" aria-label="'+label+'" href="'+url+'">'+word+'</a>').join('');
  linkGuide(header);
  linkGuide(strip);
 }
 for(const a of strip.children){
  if(a.dataset.topic===active)a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current');
 }
}
function reveal(target,extra=0){
 const y=target.getBoundingClientRect().top+scrollY;
 const inset=phone.matches&&y>expanded+12?compactSize:expanded;
 target.tabIndex=-1;
 target.focus({preventScroll:true});
 window.scrollTo(0,Math.max(0,y-inset-12-extra));
 menuState();
}

const num=(n,d=2)=>n.toLocaleString('de-DE',{maximumFractionDigits:d});
const eur=n=>n.toLocaleString('de-DE',{style:'currency',currency:'EUR'});
const dishes={
 bolognese:{name:'Bolognese',title:'Spaghetti Bolognese',lead:'Was wird aus deiner Sauce, wenn du Rinderhack durch Sojagranulat ersetzt?',...ingredients(0),keys:['b','p','f','c'],effect:'Mit Soja bekommst du mehr Ballaststoffe und weniger gesättigte Fette bei fast gleich viel Eiweiß. Die Emissionen sinken.',tip:'Lass die fein gehackten Champignons erst bräunen, bevor du die Tomaten dazugibst. So wird die Sauce herzhafter.',
 cook:t=>['Zwiebel, Pilze und Möhre klein würfeln. Die Spaghetti nach Packungsangabe kochen.',t?'Sojagranulat nach Packungsangabe einweichen, abgießen und in etwas Öl kräftig anrösten. Beiseitestellen.':'',t<1?'Rinderhack in der Pfanne krümelig braten und vollständig durchgaren.':'','Das Gemüse in Rapsöl anbraten. Tomaten und '+(t===1?'Sojagranulat':t?'beide Einlagen':'Hack')+' dazugeben. Etwa eine Viertelstunde einkochen lassen. Mit Salz abschmecken und mit Basilikum und Nudeln servieren.'],
 links:[['protein','Eiweißquellen'],['gesundheit/diabetes','Kohlenhydrate bei Diabetes'],['umwelt/klima','Fleisch und Klima']]},
 curry:{name:'Curry',title:'Tomaten-Spinat-Curry',lead:'Wie verändert sich das Curry mit knusprigem Tofu statt Hähnchenbrust?',...ingredients(3),keys:['b','p','ca','f','c'],effect:'Der Tofu liefert Ballaststoffe und mehr Calcium, aber weniger Eiweiß. Die Menge an gesättigten Fetten steigt leicht. Im Modell sinken die Emissionen.',tip:'Röste den Ingwer und das Currypulver kurz mit den Zwiebeln an. Das Erdnussmus macht die Tomatensauce cremig.',
 cook:t=>['Reis nach Packungsangabe garen. Zwiebel und Ingwer fein würfeln.',t?'Tofu trocken tupfen, grob zupfen, in einem Teil des Öls knusprig braten und beiseitestellen.':'',t<1?'Hähnchen mit separatem Brett und Messer vorbereiten. In etwas Öl rundum anbraten und vollständig durchgaren. Hände und Geräte gründlich reinigen.':'','Zwiebel, Ingwer und Currypulver in Öl anschwitzen. Tomaten, Erdnussmus und etwas Wasser einrühren. Spinat darin garen. Mit Salz abschmecken.'+(t<1?' Hähnchen unterheben.':'')+(t?' Tofu kurz vor dem Servieren darübergeben.':'')+' Dazu den Reis reichen.'],
 links:[['ernaehrung/mikro','Calcium und Eisen'],['protein','Eiweiß und Soja'],['umwelt/arbeit','Arbeit und Tierwohl']]},
 brot:{name:'Brotzeit',title:'Gurkenbrot',lead:'Wie schmeckt dir Hummus als Alternative zu Gouda?',...ingredients(1),keys:['b','p','ca','f','c','water'],effect:'Mit Hummus enthält dein Brot mehr Ballaststoffe und weniger gesättigte Fette, aber auch weniger Eiweiß und Calcium. Der Belag verursacht im Modell weniger Treibhausgase, belastet knappe Wasservorräte jedoch stärker.',tip:'Gurke in dünne Scheiben hobeln und erst kurz vor dem Essen auflegen. Wenn du magst, gib etwas Pfeffer oder frische Kresse dazu.',
 cook:t=>['Gurke waschen und in Scheiben schneiden.',(t?'Hummus auf das Brot streichen. ':'')+(t<1?'Mit Gouda belegen. ':'')+'Die Gurkenscheiben darauf verteilen.'],
 links:[['ernaehrung/mikro','Calcium'],['gesundheit/wohlbefinden','Sättigung'],['umwelt/wasser','Wasserknappheit']]}
};
const levels={bisher:0,halb:.5,ganz:1},names={bisher:'Bisher',halb:'Hälfte tauschen',ganz:'Ganz tauschen'};
const amounts=(d,t)=>mixture(d.index,t).now;
const total=(rows,key)=>rows.reduce((s,[id,m])=>s+foods[id][key]*m/100,0);
const lab={b:'Ballaststoffe',p:'Eiweiß',f:'Gesättigte Fette',ca:'Calcium',c:'Treibhausgase',water:'Wasserknappheit'};
function bars(d,active,keys=d.keys,short=false){
 const steps=short?[0,1]:[0,.5,1],words=short?['Gouda','Hummus']:['Bisher','Hälfte','Ganz'];
 const attr=j=>steps[j]===active?' class="active"':'';
 return '<table aria-label="Vergleich der ausgetauschten Zutaten"><thead><tr><th scope="col">'+(short?'Brotbelag':'Tausch')+'</th>'+words.map((w,j)=>'<th scope="col"'+attr(j)+'>'+w+'</th>').join('')+'</tr></thead><tbody>'+keys.map(k=>{
  if([foods[d.a][k],foods[d.b][k]].some(n=>!Number.isFinite(n)))return '<tr><th scope="row">'+lab[k]+'</th><td colspan="'+steps.length+'">Keine vollständigen Vergleichsdaten</td></tr>';
  const x=d.m*foods[d.a][k],y=d.n*foods[d.b][k],max=Math.max(x,y);
  return '<tr class="'+(k==='c'?'eco boundary':k==='water'?'eco':'')+'"><th scope="row">'+lab[k]+'</th>'+steps.map((t,j)=>{
   const z=x*(1-t)+y*t;
   return '<td'+attr(j)+'><i role="img" aria-label="'+(!j?'Ausgangswert':z>x?'mehr als bisher':z<x?'weniger als bisher':'gleich viel')+'"><b style="width:'+(max?100*z/max:0)+'%"></b></i></td>'
  }).join('')+'</tr>'
 }).join('')+'</tbody></table>';
}
function basics(){
 const d=dishes.bolognese;
 const parts=[['k','Kohlenhydrate',4,'#14674e'],['p','Eiweiß',4,'#a45232'],['fat','Fett',9,'#516fa3']];
 function energy(t,title){
  const r=amounts(d,t),values=parts.map(([k,label,m])=>total(r,k)*m),sum=values.reduce((a,b)=>a+b),pct=values.map(x=>Math.round(x*100/sum));pct[pct.indexOf(Math.max(...pct))]+=100-pct.reduce((a,b)=>a+b);
  return '<h3>'+title+'</h3><div class="mini" aria-hidden="true">'+parts.map(([k,l,m,color],j)=>'<span style="background:'+color+';flex:'+values[j]+'"></span>').join('')+'</div><div class="legend">'+parts.map(([k,l,m,color],j)=>'<span><i style="background:'+color+'"></i>'+l+' '+pct[j]+' %</span>').join('')+'</div>';
 }
 $('makrobild').innerHTML='<strong>Wie verteilt sich die Energie?</strong>'+energy(0,'Spaghetti mit Rinderhack')+energy(1,'Spaghetti mit Sojagranulat')+'<figcaption>Die Anteile beziehen sich auf die Energie aus Kohlenhydraten, Eiweiß und Fett im ganzen Gericht. In der Variante mit Soja ist der Fettanteil kleiner. Die Werte sind Rezeptbeispiele. <a class="cite" href="#quellen/rezeptdaten">[11]</a></figcaption><div class="jump"><a href="#alltag/bolognese/ganz">Zum Rezept →</a></div>';
 $('belagbild').innerHTML=bars(dishes.brot,null,['c','water'],true)+'<figcaption>Je 30 g Belag. Ein längerer Balken bedeutet innerhalb einer Zeile eine höhere Belastung. Beide Werte stammen aus dem französischen Modell AGRIBALYSE. <a class="cite" href="#quellen/wasserbeleg">[10]</a></figcaption>';
}
let selected,ratio;
function shopping(){
 const count=Number($('portions').value);
 const rows=amounts(dishes[selected],levels[ratio]);
 $('ingredients').innerHTML=rows.map(([id,m])=>'<label><input type="checkbox" autocomplete="off"><span>'+foods[id].n+'</span><b>'+num(m*count)+' g</b></label>').join('');
 updateCost();
}
function updateCost(){
 const count=Number($('portions').value);
 const rows=amounts(dishes[selected],levels[ratio]);
 const cost=totalFx(rows,'cost');
 const own=rows.some(([id])=>personal(id));
 $('basis').textContent=own?'Mit deinen eingegebenen Preisen und sonst mit Schätzpreisen.':'Schätzpreise für die verwendeten Zutaten vom Dezember 2026.';
 $('cost').textContent=eur(cost)+' pro Portion'+(count>1?' · '+eur(cost*count)+' für '+count+' Portionen':'');
}
$('portions').onchange=shopping;
function cook(id,level){
 if(!Object.hasOwn(dishes,id))id='bolognese';
 if(!Object.hasOwn(levels,level))level='halb';
 if(selected===id&&ratio===level){updateCost();return}
 selected=id;ratio=level;
 const d=dishes[id],t=levels[level];
 const opt=(key,label,state)=>'<a href="#alltag/'+key+'"'+(state?' aria-current="true"':'')+'>'+label+'</a>';
 $('dishes').innerHTML=Object.entries(dishes).map(([k,item])=>opt(k+'/'+level,'<img alt="" width="960" height="640" src="bilder/'+k+'.webp"><span>'+item.name+'</span>',k===id)).join('');
 $('ratios').innerHTML=Object.entries(names).map(([k,label])=>opt(id+'/'+k,label,k===level)).join('');
 $('recipeName').textContent=d.title;
 $('recipeLead').textContent=d.lead;
 $('chart').innerHTML=bars(d,t);
 $('caption').innerHTML='Nur die ausgetauschten Zutaten. Vergleiche die Balken innerhalb einer Zeile. Länger heißt mehr. '+(id==='curry'?'Der Klimawert für Hähnchen ist ein Durchschnitt. ':'')+'<a class="cite" href="#quellen/rezeptdaten">[11]</a>';
 $('effect').textContent=(t===0?'Wenn du etwas austauschst, verändert sich Folgendes. ':'')+d.effect;
 $('steps').innerHTML=d.cook(t).filter(Boolean).map(step=>'<li>'+step+'</li>').join('');
 $('flavour').innerHTML='<strong>Für den Geschmack</strong> · '+d.tip;
 $('why').innerHTML=d.links.map(([key,label])=>'<a href="#'+key+'">'+label+'</a>').join('');
 shopping();
}

const {gruppen,adresse,ziel,detail,zeile}=FoodieKapitel;
const grafiken=explorer.thumbs();
const skizzen={
 glas:'<path d="M15 12h32l-4 50H19z" fill="#e1a553"/><path d="M69 12h32l-4 50H73z" fill="#73bac5"/><path d="M15 12h32l-4 50H19zM69 12h32l-4 50H73z" fill="none" stroke="#29584a" stroke-width="3"/><path d="M51 36h13m-5-5 5 5-5 5" stroke="#29584a" fill="none" stroke-width="3"/>',
 bilanz:'<rect x="7" y="6" width="102" height="62" rx="8" fill="#dbe9df"/><path stroke="#17614f" stroke-width="5" d="M18 18h80"/><path stroke="#b17432" stroke-width="8" stroke-dasharray="8 8" d="M17 33h80M17 50h80"/>',
 regler:'<path stroke="#82ae94" stroke-width="6" stroke-linecap="round" d="M14 16h88M14 37h88M14 58h88"/><g fill="#185c48"><circle cx="34" cy="16" r="9"/><circle cx="76" cy="37" r="9"/><circle cx="48" cy="58" r="9"/></g>',
 teller:'<g stroke="#76a18b" stroke-width="2" fill="white"><circle cx="29" cy="37" r="26"/><circle cx="87" cy="37" r="26"/></g><g fill="#eab560"><circle cx="29" cy="37" r="11"/><circle cx="87" cy="37" r="20"/></g><path fill="#278269" d="M29 26a11 11 0 0 1 11 11H29zM87 17a20 20 0 0 1 20 20H87z"/>',
 lesen:'<path d="M58 19Q36 6 13 12v44q20-6 45 7 24-13 45-7V12Q80 6 58 19Z" fill="#d1e8d1" stroke="#277361" stroke-width="3"/><path d="M58 19v44M22 24l23 4M22 35l23 4M69 28l23-4M69 39l23-4" stroke="#277361" stroke-width="3"/>',
 kalender:'<rect x="14" y="9" width="88" height="56" rx="6" fill="#d4e9dc"/><path stroke="#1b644c" stroke-width="8" d="M14 18h88"/><path stroke="#469478" stroke-width="10" stroke-dasharray="10 10" d="M23 35h70M23 52h70"/><path stroke="#ce9238" stroke-width="10" d="M43 35h10"/>'
};
function icon(key){
 if(key.startsWith('@'))return grafiken[key.slice(1)];
 const bild={'abnehmen/brotzeit':'bilder/brot.webp','abnehmen/faser':'eiweissquellen.webp','abnehmen/volumen':'portionen-fruehstueck.webp','gerichte':'bilder/bolognese.webp','kochen':'bilder/curry.webp','klein':'bilder/brot.webp'}[key];
 if(bild)return '<img src="'+bild+'" alt="" width="90" height="60" style="aspect-ratio:1.5;object-fit:cover">';
 const typ={'abnehmen/getraenk':'glas','abnehmen/bilanz':'bilanz','abnehmen/portion':'regler','umwelt/kalender':'kalender',tage:'kalender',budget:'kalender',bedarf:'regler',tausch:'regler',preise:'bilanz',atlas:'bilanz',ersatz:'regler','ersatz/hafer':'glas',teller:'teller',portionen:'teller',vergleich:'teller',start:'regler'}[key]||'lesen';
 return '<svg aria-hidden="true" viewBox="0 0 116 74">'+skizzen[typ]+'</svg>';
}
function tools(k,g,items){
 return '<div class="tools">'+items.map(([key,title,desc])=>'<a href="'+detail(k,g,key)+'">'+icon(key)+'<span><b>'+title+'</b><small>'+desc+'</small></span><span aria-hidden="true">→</span></a>').join('')+'</div>';
}
for(const [chapter,groups] of Object.entries(gruppen)){
 const article=shadow.querySelector('[data-view="'+chapter+'"]');
 const overview=document.createElement('p');
 overview.className='guide';
 overview.innerHTML='<a href="#themen/liste-'+chapter+'">Alle '+new Set(groups.flatMap(g=>g[3].map(item=>item[0]))).size+' Werkzeuge und Erklärungen im Überblick →</a>';
 (article.querySelector('.lead')||article.querySelector('p')).after(overview);
 for(const [id,,,items] of groups){
  const mount=shadow.querySelector('[data-tools="'+id+'"]');
  mount.innerHTML=tools(chapter,id,items);
 }
}
let reading=[];
function trackSection(){
 if(!reading.length||!header.offsetHeight)return;
 const edge=visible+Math.min(135,innerHeight*.16);
 const last=window.scrollY>0&&window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-2;
 // Am Seitenende können mehrere Sprungziele dieselbe Scrollposition haben.
 const direct=last&&reading.find(([key,el])=>guideKey().split('/')[1]===key&&el.getBoundingClientRect().top>=visible-1);
 const current=direct||reading.filter(([,el])=>el.getBoundingClientRect().top<=edge||last).at(-1);
 showTabs(reading[0][2],current?.[0]||(reading[0][2]==='alltag'?'rezepte':null));
}
window.addEventListener('scroll',trackSection,{passive:true});

const directory=[["Ernährung","ernaehrung:Nährstoffe verstehen|Fett Trinken Ballaststoffe Vitamine Mineralstoffe Kohlenhydrate","bedarf:Wie viel Eiweiß brauche ich?|Proteinbedarf Referenzwert DGE","mix:Wie ergänzen sich Eiweißquellen?|Proteinqualität Aminosäuren","fleisch:Fleisch und Fisch richtig portionieren|Roh gegart Gewicht","fragen:Was ist dran an Ernährungsmythen?|Soja Zucker Verarbeitung Testosteron","leben:Ernährung in besonderen Lebenssituationen|Schwangerschaft Alter Diabetes"],["Gesundheit","wirkung:Wie wirkt weniger Salz auf den Blutdruck?|Herz Studien","gesundheit:Gesund essen im Alltag|Herz Kreislauf Diabetes Vollkorn DGE","abnehmen:Sättigung und Abnehmen|Hunger satt","muskeln:Muskeln beim Abnehmen erhalten|GLP-1 Medikamente","halten:Gewicht halten|Hunger Gewohnheiten","beratung:Kurzinfos zum Ausdrucken|Beratung Praxis"],["Umwelt & Gesellschaft","umwelt:Klima, Wasser und Saison|Umweltbilanz Klimabilanz Wasserverbrauch Wasserknappheit CO2 Treibhausgase Anbau","gesellschaft:Tierwohl und Arbeitsbedingungen|Lieferketten","onehealth:Was verbindet Mensch, Tier und Umwelt?|One Health"],["Kochen & einkaufen","alltag:Was esse ich unterwegs?|Bahnhof Büro Kantine keine Zeit","gerichte:Ein Gericht in drei Varianten|Tofu Curry Bolognese Burger","kochen:Zutaten zubereiten|Linsen Hülsenfrüchte","einkauf:Beim Einkauf entscheiden|Siegel Packung Etikett","budget:Ein Wochenbudget planen|Preise günstig","preise:Eigene Preise eintragen|Kosten Lebensmittel"],["Tauschen & vergleichen","klein:Eine Zutat schrittweise tauschen|Hummus Gouda Brotzeit Tofu Bolognese Sojagranulat","ersatz:Welche Nährstoffe ändern sich beim Tausch?|Milch ersetzen Vitamin B12 Jod Calcium Eisen","tausch:Zwei Zutaten direkt vergleichen|Austausch Preis","start:Passende Zutaten finden|Lebensmittel Filter Protein","vergleich:Gleich viel Eiweiß vergleichen|Proteinvergleich","portionen:Gleiche Portionen vergleichen|Umweltwert","teller:Eine Mahlzeit zusammenstellen|Tagesziel","tage:Ganze Tage vergleichen|Tagesplan","visualisierungen:Alle Grafiken entdecken|Diagramme"],["Quellen & Daten","quellen:Quellen und Rechenwege|Belege Studien Methodik","atlas:Lebensmitteldaten nachschlagen|Daten BLS Bohnen","autor:Über Foodie|Autor"]];
const shortcuts=[
 ['ernaehrung','Makro- und Mikronährstoffe, Ernährungsformen','vegetarisch vegan Mischkost omnivor kohlenhydrate fette vitamine'],
 ['protein','Pflanzliches und tierisches Eiweiß','Protein Soja Tofu Hülsenfrüchte'],
 ['gesundheit/diabetes','Essen bei Typ-2-Diabetes','Blutzucker Nudeln Kohlenhydrate'],
 ['gesundheit/khk','Koronare Herzkrankheit (KHK)','Herz Gefäße mediterran'],
 ['gesundheit/gewicht','Abnehmen','Gewicht'],
 ['umwelt','Klima, Wasser und Gesellschaft','Wasserverbrauch Treibhausgase Wasserknappheit Tierwohl faire Löhne'],
 ['alltag/bolognese/halb','Spaghetti Bolognese','Sojagranulat Hackfleisch'],
 ['alltag/curry/halb','Tomaten-Spinat-Curry','Tofu Hähnchen'],
 ['alltag/brot/halb','Brotzeit','Gouda Hummus Gurkenbrot']
];
const normalize=s=>s.toLowerCase().replaceAll('ß','ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('eiweiss','protein').replaceAll('₂','2').replaceAll('₁','1');
function list(){
 const words=normalize($('search').value).split(/[^a-z0-9]+/).filter(w=>w&&!['wie','das','der','und','was','kann','ich','viel','brauche','die','ist','mit'].includes(w));
 const hits=(...parts)=>words.every(w=>normalize(parts.join(' ')).includes(w));
 const catalogue=Object.entries(gruppen).map(([k,groups])=>{
  const content=groups.map(([g,name,example,items])=>{
   const found=items.filter(([key,title,desc])=>hits(titles[k],name,title,desc,key,key.startsWith('@')?'Grafik Diagramm Visualisierung':'',/^abnehmen\/(getraenk|bilanz|brotzeit)$/.test(key)?'Kalorienrechner kcal Energiebilanz':'',key==='abnehmen/getraenk'?'Limonade Cola Getränk':'',key==='abnehmen/volumen'?'Sättigung':'',key==='bedarf'?'Bedarfsrechner Eiweißrechner':''));
   return found.length?'<h3><a href="'+adresse(k,g)+'">'+name+' →</a></h3>'+tools(k,g,found):'';
  }).join('');
  return content?'<h2 id="liste-'+k+'">'+titles[k]+'</h2>'+content:'';
 }).join('');
 const groups=[['Direkt zu den Beispielen',...shortcuts],...directory.map(([name,...rows])=>[name,...rows.map(row=>{const [key,terms]=row.split('|');return [...key.split(':'),terms]})])];
 $('directory').innerHTML=catalogue+groups.map(([group,...rows],i)=>{
  const items=rows.filter(([key,name,terms])=>hits(name,terms)&&(i===0||['quellen','autor'].includes(key)||words.length&&!catalogue));
  return items.length?'<h2>'+group+'</h2>'+items.map(([id,text])=>i?'<a href="'+site(id)+'">'+text+' →</a>':'<a href="#'+id+'">'+text+' →</a>').join(''):'';
 }).join('')||'<p>Kein Eintrag gefunden. Versuche ein kürzeres Stichwort.</p>';
}
$('search').oninput=()=>{
 if(guideKey()!=='themen')history.replaceState(null,'',guideURL('themen'));
 list();linkGuide($('directory'));
};
const articles=[...shadow.querySelectorAll('article[data-view]')];
for(const a of shadow.querySelectorAll('[data-live]'))a.href=site(a.dataset.live);
// Interne HTTPS-Ziele bleiben im selben Tab, damit Verlauf und Eingaben erhalten bleiben.
for(const a of shadow.querySelectorAll('a[href^="https://"]')){
 if(a.origin!==location.origin){a.target='_blank';a.rel='noopener'}
}

function chapterPage(){
 const [raw,part,arg]=guideKey().split('/');
 const id=Object.hasOwn(titles,raw)?raw:'start';
 const prev=shadow.querySelector('article:not([hidden])')?.dataset.view;
 const dish=id==='alltag'&&Object.hasOwn(dishes,part);
 const keep=dish&&prev===id&&!!shadow.activeElement?.closest('.switch');
 const focus=keep&&shadow.activeElement?.closest('.switch')?.id;
 for(const a of articles)a.hidden=a.dataset.view!==id;
 for(const a of shadow.querySelectorAll('.links a')){
  if(a.dataset.route===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 }
 const chapter=id==='protein'?'ernaehrung':id;
 for(const link of shadow.querySelectorAll('.chapters a')){
  if(link.dataset.route===chapter)link.setAttribute('aria-current',chapter===id?'page':'true');
  else link.removeAttribute('aria-current');
 }
 const groups=gruppen[chapter]||[];
 const active=id==='protein'?'protein':dish||id==='alltag'&&!part?'rezepte':part;
 showTabs(chapter,active);
 sizeHeader();
 reading=groups.map(([key])=>[key,$(key),chapter]).filter(([,el])=>el&&el.closest('article').dataset.view===id);
 if(id==='alltag')cook(dish?part:selected,dish?arg:ratio);
 if(id==='themen'){
  if(part==='grafiken')$('search').value='Grafik';
  else if(part||prev!=='themen'||guideKey()==='themen')$('search').value='';
  list();
 }
 const topic=groups.find(g=>g[0]===active);
 document.title='Foodie · '+titles[id]+(topic&&id!=='protein'?' · '+topic[1]:'');
 let target=!dish&&part!=='grafiken'&&part&&shadow.querySelector('article[data-view="'+id+'"]').contains($(part))?$(part):null;
 shadow.querySelectorAll('.focused').forEach(el=>el.classList.remove('focused'));
 shadow.querySelectorAll('.return').forEach(el=>el.remove());
 if(id==='quellen'&&target?.classList.contains('ref')){
  target.classList.add('focused');
  const from=history.state?.from;
  if(from){
   if(Object.hasOwn(titles,from.id)){
    const el=document.createElement('a');el.className='return';el.href=guideURL(from.id);el.textContent='← Zurück zu „'+titles[from.id]+'“';target.append(el);
   }
  }
 }
 if(keep&&part){
  if(focus)$(focus).querySelector('[aria-current]').focus({preventScroll:true});
  if($('recipeName').getBoundingClientRect().top<visible)window.scrollTo(0,0);
 }else if(target){
  reveal(target);
 }else{
  $('main').focus({preventScroll:true});window.scrollTo(0,0);
 }
 linkGuide(shadow);
 menuState();trackSection();
}


// Dieselben Diagramme können aus mehreren Unterthemen geöffnet werden.
const all=Object.entries(gruppen).flatMap(([k,rows])=>rows.flatMap(([g,name,,items])=>
 items.map(([key,title])=>({k,g,name,key:ziel(key),title}))));
const defaults={quellen:'quellen',autor:'start',visualisierungen:'themen',einstieg:'start'};
function detailPage(id,part){
 reading=[];
 const key=foodLocation.hash.slice(1);
 const from=new URL(location.href).searchParams.get('von');
 const matches=all.filter(row=>row.key===key);
 const found=matches.find(row=>row.k+'/'+row.g===from)||matches[0]||
  (id==='visualisierungen'?null:all.find(row=>row.key.split('/')[0]===id));
 const chapter=found?.k||defaults[id]||'themen';
 for(const a of shadow.querySelectorAll('header a[data-route]')){
  if(a.dataset.route===chapter)a.setAttribute('aria-current','true');
  else a.removeAttribute('aria-current');
 }
 showTabs(chapter,found?.g);
 sizeHeader();
 const back=$('back');
 const a=document.createElement('a');
 a.href=found?adresse(found.k,found.g):'#'+chapter;
 a.textContent='← '+(found?.name||titles[chapter]);
 back.replaceChildren(a);
 if(matches.length)back.append('  ›  '+found.title);
 linkGuide(back);
 if(id==='abnehmen'&&part)jumpToExample(part);
}
const dest={getraenk:'.vxdrink',brotzeit:'#wdControls',bilanz:'.wdLayout',volumen:'#dayHeading',faser:'#wdPair',portion:'#wdIndex'};
function jumpToExample(part){
 if(!Object.hasOwn(dest,part))return;
 const item=document.querySelector('#abnehmen '+dest[part]);
 const target=item.closest('.wdBox')||item;
 const focus={getraenk:'Drink',brotzeit:'Bread',faser:'Fiber'}[part];
 const field=id=>document.getElementById(id);
 if(focus||part==='bilanz'){
  field('wdAuto').click();
  for(const key of ['Bread','Drink','Fiber'])field('wdUse'+key).checked=focus?key===focus:key!=='Fiber';
  field('wdFactor').value='0';
  field('wdFactor').dispatchEvent(new Event('change'));
 }
 const button=field('wdFold');
 const mobile=button.offsetHeight>0;
 if(mobile&&button.getAttribute('aria-expanded')!==String(part==='bilanz'))button.click();
 document.body.classList.toggle('noLedger',['portion','volumen'].includes(part));
 const extra=mobile&&part!=='bilanz'&&!document.body.classList.contains('noLedger')?button.offsetHeight+8:0;
 reveal(target,extra);
}
shadow.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(!a||e.defaultPrevented||e.metaKey||e.shiftKey||e.altKey||e.ctrlKey||a.target||a.origin!==location.origin)return;
 e.preventDefault();
 if(a.classList.contains('return')&&history.state?.from){history.back();return}
 const id=shadow.querySelector('article:not([hidden])')?.dataset.view;
 const from=a.dataset.route?.startsWith('quellen/')&&id?{id}:null;
 if(location.href!==a.href){
  history.replaceState({...history.state,guideScroll:scrollY,focus:[...shadow.querySelectorAll('main a')].indexOf(a)},'',location.href);
  history.pushState({from},'',a.href);
 }
 route();
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('popstate',()=>{
 if(history.state?.guideScroll!=null){
  shadow.querySelectorAll('main a')[history.state.focus]?.focus({preventScroll:true});
  window.scrollTo(0,history.state.guideScroll);
  menuState();trackSection();
 }
});
const sharePage=shadow.querySelector('.sharePage');
sharePage.onclick=()=>document.getElementById('share').click();
const shareDetail=sharePage.cloneNode(true);
shareDetail.onclick=sharePage.onclick;
document.querySelector('footer .footLinks').append(shareDetail);
basics();
linkGuide(shadow);
document.body.classList.add('hasGuide');
window.showFoodie=(id,part)=>{
 fold();
 const guide=id==='einstieg'&&(!part||part==='kapitel');
 document.body.classList.toggle('onGuide',guide);
 document.body.classList.remove('noLedger');
 $('main').hidden=!guide;
 shadow.querySelector('footer').hidden=!guide;
 $('back').hidden=guide;
 if(guide){
  chapterPage();
  document.querySelector('meta[name=description]').content='Foodie erklärt die Grundlagen gesunder Ernährung, ihre Folgen für Umwelt und Gesellschaft und zeigt an Rezepten, was sich in der Küche verändern lässt.';
  return true;
 }
 detailPage(id,part);
 return id==='abnehmen'&&Object.hasOwn(dest,part);
};
})();
