// Die Einführungen teilen Daten, Preise, Diagramme und Verlauf mit den Fachseiten.
(()=>{
document.getElementById('staticStart')?.remove();
const host=document.createElement('div');
host.id='orientation';
document.body.prepend(host);
const shadow=host.attachShadow({mode:'open'});
shadow.innerHTML=/* Vorlage */;
// Ein gemeinsamer Rahmen um die Kapitel und die älteren, interaktiven Fachseiten.
const frame=document.getElementById('pageFrame');
frame.slot='fachseiten';
host.append(frame);
shadow.querySelector('.footerNav').innerHTML=shadow.querySelector('#full .links').innerHTML;
const guideURL=key=>toolURL(key==='start'?'einstieg':'einstieg/kapitel/'+key);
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
const titles={start:'Startseite',grafiken:'Grafiken',rechner:'Rechner',ernaehrung:'Grundlagen der Ernährung',protein:'Eiweißquellen',gesundheit:'Gesundheit',umwelt:'Umwelt & Gesellschaft',alltag:'Umsetzung im Alltag',quellen:'Quellen',themen:'Themen'};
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
 grundlagen:'Basis',wohlbefinden:'Sättigung',gewicht:'Gewicht',diabetes:'Diabetes',khk:'Herz',
 klima:'Klima',wasser:'Wasser',arbeit:'Arbeit & Tier',kosten:'Kosten',
 rezepte:'Rezepte',tauschen:'Tauschen',planen:'Planen',einkaufen:'Einkauf'
};
let expanded=0,compactSize=0,visible=0,opened=false,openingY=0;
function menuState(){
 const small=!header.classList.contains('flat')&&phone.matches&&scrollY>Math.max(1,expanded-compactSize);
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
 const inset=!header.classList.contains("flat")&&phone.matches&&y>expanded+12?compactSize:expanded;
 if(!target.matches('input,select,button,a'))target.tabIndex=-1;
 target.focus({preventScroll:true});
 window.scrollTo(0,Math.max(0,y-inset-12-extra));
 menuState();
}

const num=(n,d=2)=>n.toLocaleString('de-DE',{maximumFractionDigits:d});
const eur=n=>n.toLocaleString('de-DE',{style:'currency',currency:'EUR'});
const dishes={
 bolognese:{name:'Bolognese',title:'Spaghetti Bolognese',lead:'Was wird aus deiner Sauce, wenn du Rinderhack durch Sojagranulat ersetzt?',...ingredients(0),keys:['b','p','f','c'],effect:'Mit Soja bekommst du mehr Ballaststoffe und weniger gesättigte Fette bei fast gleich viel Eiweiß. Im Modell sinken die Emissionen.',tip:'Lass die fein gehackten Champignons erst bräunen, bevor du die Tomaten dazugibst. So wird die Sauce herzhafter.',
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
 const unit={ca:'mg',water:'l-Äq.',c:'g CO₂e'};
 const attr=j=>steps[j]===active?' class="active"':'';
 return '<table aria-label="Vergleich der ausgetauschten Zutaten"><thead><tr><th scope="col">'+(short?'Brotbelag':'Tausch')+'</th>'+words.map((w,j)=>'<th scope="col"'+attr(j)+'>'+w+'</th>').join('')+'</tr></thead><tbody>'+keys.map(k=>{
  if([foods[d.a][k],foods[d.b][k]].some(n=>!Number.isFinite(n)))return '<tr><th scope="row">'+lab[k]+'</th><td colspan="'+steps.length+'">Keine vollständigen Vergleichsdaten</td></tr>';
  const x=d.m*foods[d.a][k],y=d.n*foods[d.b][k],max=Math.max(x,y);
  return '<tr class="'+(k==='c'?'eco boundary':k==='water'?'eco':'')+'"><th scope="row">'+lab[k]+'<span class="reading" aria-hidden="true">'+(unit[k]||'g')+'</span></th>'+steps.map((t,j)=>{
   const z=x*(1-t)+y*t;
   // kg CO₂e/kg und m³-Äq./kg ergeben bei Gramm direkt g CO₂e und Liter-Äq.
   const value=num(k==='water'||k==='c'?z:z/100, k==='ca'?0:1);
   const detail=value+' '+(unit[k]||'g');
   const direction=!j?'Ausgangswert':z>x?'mehr als bisher':z<x?'weniger als bisher':'gleich viel';
   return '<td'+attr(j)+'><i role="img" aria-label="'+detail+' · '+direction+'"><b style="width:'+(max?100*z/max:0)+'%"></b></i><span class="reading" aria-hidden="true">'+value+'</span></td>'
  }).join('')+'</tr>'
 }).join('')+'</tbody></table>';
}
const energyParts=[['k','Kohlenhydrate',4,'#14674e'],['p','Eiweiß',4,'#a45232'],['fat','Fett',9,'#516fa3']];
const energyMasses=()=>[0,1].map(t=>energyParts.map(([k])=>total(amounts(dishes.bolognese,t),k)));
function basics(){
 const parts=energyParts;
 function renderEnergy(basis){
  const grams=basis==='mass';
  const recipes=energyMasses();
  const max=Math.max(...recipes.map(values=>values.reduce((sum,n)=>sum+n,0)));
  const rows=recipes.map((mass,i)=>{
   const values=mass.map((n,j)=>n*parts[j][2]),sum=values.reduce((a,b)=>a+b);
   const pct=values.map(n=>Math.round(100*n/sum));
   pct[pct.indexOf(Math.max(...pct))]+=100-pct.reduce((a,b)=>a+b);
   const bar=parts.map(([k,l,m,color],j)=>'<span style="background:'+color+';width:'+100*(grams?mass[j]/max:values[j]/sum)+'%"></span>').join('');
   const labels=parts.map(([k,l,m,color],j)=>'<span><i style="background:'+color+'"></i>'+l+' <b>'+(grams?num(mass[j],1)+' g':pct[j]+' %')+'</b></span>').join('');
   return '<h3>Mit '+(i?'Sojagranulat':'Rinderhack')+'</h3><div class="mini" aria-hidden="true">'+bar+'</div><div class="legend">'+labels+'</div>';
  }).join('');
  $('energyRows').innerHTML=rows+'<p class="small">'+(grams?'Die Balken zeigen die Gramm dieser drei Nährstoffe pro Portion. Wasser und Ballaststoffe sind nicht eingerechnet.':'Jeder Balken entspricht 100 % der Energie aus diesen drei Nährstoffen. In der Sojavariante entfällt ein kleinerer Anteil auf Fett.')+'</p>';
  for(const button of $('makrobild').querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.basis===basis));
 }
 for(const button of $('makrobild').querySelectorAll('button'))button.onclick=()=>renderEnergy(button.dataset.basis);
 renderEnergy('energy');
 $('belagbild').innerHTML=bars(dishes.brot,null,['c','water'],true)+'<figcaption>Je 30 g Belag. Ein längerer Balken bedeutet innerhalb einer Zeile eine höhere Belastung. Beide Werte stammen aus dem französischen Modell AGRIBALYSE. <a class="cite" href="#quellen/wasserbeleg">[10]</a></figcaption>';
}
let selected,ratio;
$('showAmounts').onclick=()=>{
 const enabled=$('swapFigure').classList.toggle('withNumbers');
 $('showAmounts').setAttribute('aria-pressed',String(enabled));
 $('showAmounts').textContent=enabled?'Werte ausblenden':'Werte anzeigen';
};
function shopping(){
 const count=Number($('portions').value);
 const rows=amounts(dishes[selected],levels[ratio]);
 const t=levels[ratio],links=$('moreMeals').children;
 links[0].href=kitchenURL('klein/'+selected+(t===1?'-ganz':!t?'-bisher':''),count);
 links[1].href=selected==='brot'?site('visualisierungen/belag','alltag/rezepte'):
  kitchenURL('gerichte/'+(selected==='curry'?'curry':'spaghetti'),count,t);
 $('ingredients').innerHTML=rows.map(([id,m])=>'<label><input type="checkbox" autocomplete="off" data-food="'+id+'" '+(pantry.has(id)?'checked':'')+'><span>'+foods[id].n+'</span><b>'+num(m*count)+' g</b></label>').join('');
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
connectBasket($('ingredients'));
$('portions').onchange=shopping;
function cook(id,level){
 if(!Object.hasOwn(dishes,id))id='bolognese';
 if(!Object.hasOwn(levels,level))level='halb';
 if(selected===id&&ratio===level){shopping();return}
 selected=id;ratio=level;
 const d=dishes[id],t=levels[level];
 const opt=(key,label,state)=>'<a href="#alltag/'+key+'"'+(state?' aria-current="true"':'')+'>'+label+'</a>';
 $('dishes').innerHTML=Object.entries(dishes).map(([k,item])=>opt(k+'/'+level,'<img alt="" width="960" height="640" src="bilder/'+k+'.webp"><span>'+item.name+'</span>',k===id)).join('');
 $('ratios').innerHTML=Object.entries(names).map(([k,label])=>opt(id+'/'+k,label,k===level)).join('');
 $('recipeName').textContent=d.title;
 $('recipeLead').textContent=d.lead;
 $('chart').innerHTML=bars(d,t);
 $('caption').innerHTML=(id==='curry'?'Je 120 g Hähnchen oder Tofu. Im Rezeptvergleich sind es 150 g Hähnchen oder 160 g Tofu. Der Klimawert für Hähnchen ist ein Durchschnitt. ':id==='brot'?'Je 30 g Belag. ':'110 g Hack oder 45 g trockenes Sojagranulat. ')+'Nur die getauschten Zutaten. Länger bedeutet innerhalb einer Zeile mehr. <a class="cite" href="#quellen/rezeptdaten">[11]</a> '+(id==='brot'?'AGRIBALYSE · Frankreich. Liter-Äquivalente berücksichtigen die Wasserknappheit am Anbauort. <a class="cite" href="#quellen/wasserbeleg">[10]</a>':'Klima bis zur Kasse · ifeu, Deutschland. <a class="cite" href="#quellen/klimabeleg">[9]</a>');
 $('effect').textContent=t?d.effect:'Du siehst die Ausgangsportion. Wähle „Hälfte tauschen“ oder „Ganz tauschen“, um die Zutaten und Kosten zu ändern.';
 $('care').textContent=(id!=='brot'&&t<1?'Fleisch getrennt vorbereiten und überall mindestens zwei Minuten auf mindestens 70 °C erhitzen. ':'')+(id==='curry'?'Reisreste möglichst innerhalb einer Stunde abkühlen und gekühlt innerhalb von 24 Stunden verbrauchen.':'');
 $('moreMeals').innerHTML='<a>Anteil selbst einstellen</a><a>'+(id==='brot'?'Gouda und Hummus vergleichen':'Mit meinen Mengen weiterkochen')+'</a>';
 $('steps').innerHTML=d.cook(t).filter(Boolean).map(step=>'<li>'+step+'</li>').join('');
 $('flavour').innerHTML='<strong>Für den Geschmack</strong> · '+d.tip;
 $('why').innerHTML=d.links.map(([key,label])=>'<a href="#'+key+'">'+label+'</a>').join('');
 shopping();
}

const {gruppen,adresse,ziel,detail,zeile}=FoodieKapitel;
const grafiken=explorer.thumbs();
const skizzen={
 herz:'<path d="M8 22H108 M8 52H108" stroke="#dce4ea" stroke-width="14"/><path d="M8 22h17.3" stroke="#126659" stroke-width="14"/><path d="M8 52h22.2" stroke="#456389" stroke-width="14"/>',
 druck:'<path d="M8 37h100" stroke="#dce4ea" stroke-width="5"/><path d="M21 37H55" stroke="#126659" stroke-width="5"/><circle cx="38" cy="37" r="7" fill="#126659"/>',
 verlauf:'<path d="M8 22H108 M8 52H108" stroke="#dce4ea" stroke-width="14"/><path d="M8 22h50M8 52h95" stroke="#126659" stroke-width="14"/>',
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
 const typ={'wirkung':'herz','wirkung/blutdruck':'druck','abnehmen/fxCurve':'verlauf','abnehmen/getraenk':'glas','abnehmen/bilanz':'bilanz','abnehmen/portion':'regler','umwelt/kalender':'kalender',tage:'kalender',budget:'kalender',bedarf:'regler',tausch:'regler',preise:'bilanz',atlas:'bilanz',ersatz:'regler','ersatz/hafer':'glas',teller:'teller',portionen:'teller',vergleich:'teller',start:'regler'}[key]||'lesen';
 return '<svg aria-hidden="true" viewBox="0 0 116 74">'+skizzen[typ]+'</svg>';
}
/* Verzeichnis */
function tools(k,g,items){
 return '<div class="tools">'+items.map(([key,title,desc])=>'<a href="'+detail(k,g,key)+'">'+katalog.entries.get(ziel(key)).img+'<span><b>'+katalog.entries.get(ziel(key)).title+'</b><small>'+desc+'</small></span><span aria-hidden="true">→</span></a>').join('')+'</div>';
}
for(const [chapter,groups] of Object.entries(gruppen)){
 const article=shadow.querySelector('[data-view="'+chapter+'"]');
 const overview=document.createElement('nav');
 overview.setAttribute('aria-label','In diesem Kapitel');
 overview.className='guide';
 overview.innerHTML=['themen','grafiken','rechner'].map(view=>'<a href="#'+view+'/'+chapter+'">'+katalog.count(view,chapter)+' '+titles[view]+'</a>').join('')+'<a href="#quellen/belege-'+chapter+'">Belege</a>';
 (article.querySelector('.lead')||article.querySelector('p')).after(overview);
 for(const [id,,,items] of groups){
  const mount=shadow.querySelector('[data-tools="'+id+'"]');
  mount.innerHTML=tools(chapter,id,katalog.toolsFor(id,items));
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
 const chapter=reading[0][2];
 const active=current?.[0]||(chapter==='alltag'?'rezepte':null);
 showTabs(chapter,active);
 // Den markierten Abschnitt und den Pfad beim Weiterlesen gemeinsam aktualisieren.
 if($('trail').dataset.section!==(active||'')){
  const parents=[['themen',titles.themen]];
  if(active)parents.push([chapter,katalog.badge(chapter)]);
  const label=gruppen[chapter].find(([key])=>key===active)?.[1];
  paintPath(parents,label||titles[chapter],active);
 }
}
window.addEventListener('scroll',trackSection,{passive:true});

const normalize=s=>s.toLowerCase().replaceAll('ß','ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('eiweiss','protein').replaceAll('₂','2').replaceAll('₁','1');
const articles=[...shadow.querySelectorAll('article[data-view]')];
for(const a of shadow.querySelectorAll('[data-live]'))a.href=site(a.dataset.live,a.dataset.from||(a.closest('#wasserbeleg')&&a.dataset.live==='visualisierungen/belag'?'umwelt/wasser':null));
// Die Überschriften der Belege dienen zugleich als Inhaltsverzeichnis pro Kapitel.
for(const section of shadow.querySelectorAll('h2[id^="belege-"]')){
 const index=document.createElement('nav');
 index.className='refIndex';
 index.setAttribute('aria-label','Belege zu '+section.textContent);
 let cursor=section.nextElementSibling;
 while(cursor&&cursor.tagName!=='H2'){
  if(cursor.matches('.ref[id]')){
   const a=document.createElement('a');
   a.href='#quellen/'+cursor.id;
   a.textContent=cursor.querySelector('h3').textContent;
   index.append(a);
  }
  cursor=cursor.nextElementSibling;
 }
 section.after(index);
}
// Die Quellenliste verweist auch beim direkten Einstieg auf die zugehörigen Kapitel.
for(const ref of shadow.querySelectorAll('.ref[id]')){
 const heading=ref.querySelector('h3').textContent;
 for(const a of shadow.querySelectorAll('a[href="#quellen/'+ref.id+'"]')){
  if(a.classList.contains('cite')){a.title=heading;a.setAttribute('aria-label','Beleg '+heading)}
 }
 const links=new Set([...shadow.querySelectorAll('.cite[href="#quellen/'+ref.id+'"]')].map(a=>a.closest('article').dataset.view));
 if(!links.size)continue;
 const usage=document.createElement('p');
 usage.className='small';
 usage.innerHTML='Verwendet in '+[...links].map(id=>'<a href="#'+id+'">'+titles[id]+'</a>').join(' · ');
 ref.append(usage);
}
// Interne HTTPS-Ziele bleiben im selben Tab, damit Verlauf und Eingaben erhalten bleiben.
for(const a of shadow.querySelectorAll('a[href^="https://"]')){
 if(a.origin!==location.origin){a.target='_blank';a.rel='noopener'}
}

function markPrimary(view){
 for(const a of shadow.querySelectorAll('.links a,.footerNav a')){
  if(a.dataset.route===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
}
// Der Seitenpfad bleibt auch bei Direkteinstieg vollständig. Zurück folgt dem Verlauf.
// Kurztitel für die schmale Leseleiste. Die vollständige Frage bleibt als Seitentitel erhalten.
const toolNames={
 ernaehrung:'Nährstoffe',bedarf:'Eiweißbedarf',mix:'Eiweißmix',vergleich:'Eiweißvergleich',fleisch:'Roh und gegart',
 leben:'Lebensphasen',fragen:'Ernährungsmythen',ersatz:'Alternativen','ersatz/hafer':'Haferdrink','ersatz/drinks':'Pflanzendrinks',
 'ernaehrung/heat':'Nährstofftabelle','bedarf/prCalories':'Energieanteile',
 gesundheit:'Ernährung im Alltag',wirkung:'KHK','wirkung/blutdruck':'Blutdruck',beratung:'Gesprächshilfen','beratung/kraft':'Krafttraining',
 abnehmen:'Sättigung',halten:'Gewicht halten',muskeln:'Muskelerhalt','abnehmen/fxCurve':'Gewichtsmodell',
 'abnehmen/volumen':'Portionsvolumen','abnehmen/faser':'Ballaststoffe','abnehmen/portion':'Glykämische Last',
 'abnehmen/beispiele':'Vier Beispiele','abnehmen/brotzeit':'Brotzeit','abnehmen/getraenk':'Getränkerechner',
 umwelt:'Umweltbilanz','umwelt/ecoInputs':'Umweltvergleich','umwelt/envAxis':'Klima und Wasser','umwelt/kalender':'Saisonkalender',
 'umwelt/chain':'Lieferkette','umwelt/tabelle':'Umwelttabelle',gesellschaft:'Herstellung','gesellschaft/budgetInputs':'Portionspreis',onehealth:'One Health',
 'gerichte/curry':'Curry','gerichte/spaghetti':'Bolognese','gerichte/grill':'Grillteller','gerichte/burger':'Burger','gerichte/bowl':'Reis-Bowl',
 gerichte:'Rezeptvergleich',alltag:'Unterwegs',kochen:'Kochtipps',klein:'Tauschregler',budget:'Wochenbudget',einkauf:'Einkaufstipps',
 preise:'Zutatenpreise',portionen:'Portionen','portionen/pfFrom':'Zutatentausch',start:'Zutatenauswahl','start/plotAxis':'Zutatenvergleich',
 tage:'Tagesvergleich','teller/tagesziel':'Tagesziel',tausch:'Zutatentausch',atlas:'Lebensmitteldaten','atlas/preise':'Preisliste',
 'einstieg/ausprobieren':'Schnellvergleich','einstieg/wissen':'Alltagsfragen','einstieg/warum':'Pflanzenbetont',
 'einstieg/grundlagen':'DGE-Tipps','einstieg/zutaten':'Fleischalternativen','einstieg/gerichte':'Rezeptvarianten',
 'einstieg/ideen':'Alltagsideen','einstieg/folgen':'Folgen der Auswahl',
 ...Object.fromEntries(Object.entries({
  belag:'Brotvergleich',brot:'Beläge',handvoll:'Nüsse und Kerne',ballaststoffe:'Nährstoffe',calcium:'Milch und Drinks',
  proteinmix:'Eiweißmix',aminosaeuren:'Aminosäuren',proteinrang:'Eiweißgehalt',mahlzeiten:'15 Rezepte',
  salz:'Salz je Zutat',rezeptwechsel:'Rezeptvergleich',tausch:'Zutatentausch',prioritaeten:'Fünf Ziele',
  'preis-protein':'Eiweiß je Euro',proteinpreis:'Eiweißkosten',umweltwert:'Umweltwerte',phasen:'Produktionsphasen',
  flaechen:'Umweltwirkungen',datenqualitaet:'Datenqualität'
 }).map(([key,title])=>['visualisierungen/'+key,title]))
};
function paintPath(links,title,section){
 const trail=$('trail');
 trail.dataset.section=section||'';
 trail.replaceChildren();
 for(const [key,text] of links){
  const a=document.createElement('a');
  a.href=guideURL(key);
  a.textContent=text;
  const short=shortNames[key.split('/').pop()]||({ernaehrung:'Ernährung',umwelt:'Umwelt',alltag:'Alltag'})[key];
  if(short){a.dataset.short=short;a.setAttribute('aria-label',text)}
  trail.append(a);
 }
 if(title){
  const leaf=document.createElement('span');
  leaf.setAttribute('aria-current','page');
  leaf.textContent=title;
  if(header.classList.contains('toolPage')){
   const key=foodLocation.hash.slice(1);
   const short=toolNames[key]||(key.startsWith('klein/')?'Tauschregler':null);
   if(short){leaf.dataset.short=short;leaf.setAttribute('aria-label',title)}
  }
  trail.append(leaf);
 }
 const {previousTitle}=history.state||{};
 const source=history.state?.previous;
 const previous=source&&new URL(source,location.href).origin===location.origin?source:null;

 for(const a of shadow.querySelectorAll('.previous')){
  a.hidden=!previous;
  if(previous){
   a.href=previous;
   a.textContent='← Zurück';
   a.setAttribute('aria-label','Zurück zu '+previousTitle);
   a.title='Zurück zu '+previousTitle;
  }else a.removeAttribute('href');
 }
 $('back').hidden=!previous&&!links.length;
}
// Der Sprung zu den Belegen bewahrt die Eingaben und die Lesestelle.
const evidence=$('evidenceJump');
let returnTo=null,proof;
function resetProof(){
 returnTo=null;
 evidence.textContent='Belege ↓';
 evidence.setAttribute('aria-label','Zu den Belegen dieser Seite');
}
evidence.onclick=()=>{
 if(!proof)return;
 if(returnTo){
  const pos=returnTo;resetProof();
  evidence.focus({preventScroll:true});
  window.scrollTo(0,pos.y);
 }else{
  returnTo={y:scrollY};
  evidence.textContent='Zum Text ↑';
  evidence.setAttribute('aria-label','Zur vorherigen Lesestelle');
  reveal(proof);
 }
};
const summaries={
 start:'Wie kann ich mich gesund ernähren und die Umwelt schonen? Foodie erklärt Zusammenhänge und hilft dir, Lebensmittel zu vergleichen und Rezepte anzupassen.',
 ernaehrung:'Wofür braucht dein Körper Energie, Eiweiß, Fette, Kohlenhydrate, Vitamine und Mineralstoffe? Entdecke die Grundlagen am Beispiel einer Bolognese.',
 protein:'Wie unterscheiden sich Eiweißquellen und wie kann man sie kombinieren? Vergleiche Lebensmittel und Mengen.',
 gesundheit:'Was macht eine gesunde Ernährung aus? Von der Energiebilanz und der Nährstoffqualität zu Sättigung, Gewicht, Typ-2-Diabetes und Herzgesundheit.',
 umwelt:'Wie entstehen unsere Lebensmittel? Erfahre, was Anbau und Tierhaltung für Menschen, Klima, Wasser und Tiere bedeuten.',
 alltag:'Vergleiche Zutaten und Rezepte, passe die Portionen an und plane deinen Einkauf.',
 grafiken:'Entdecke alle Grafiken zu Ernährung, Gesundheit, Umwelt und Alltag. Wähle eine Vorschau für die ausführliche Darstellung.',
 rechner:'Vergleiche Nährstoffe, Kosten und Umweltwirkungen oder berechne Portionen und Einkaufsmengen.',
 themen:'Alle Kapitel, Unterthemen, Grafiken und Rechner von Foodie im Überblick.',
 quellen:'Die Empfehlungen, Studien und Daten hinter Foodie mit Erklärungen zu den Rechenwegen.'
};
function chapterPage(key){
 let [raw,part,arg]=key.split('/');
 if(raw==='themen'&&part==='grafiken'){raw='grafiken';part=''}
 if(raw==='themen'&&part?.startsWith('liste-'))part=part.slice(6);
 const id=Object.hasOwn(titles,raw)?raw:'start';
 const prev=shadow.querySelector('article:not([hidden])')?.dataset.view;
 const dish=id==='alltag'&&Object.hasOwn(dishes,part);
 const keep=dish&&prev===id&&!!shadow.activeElement?.closest('.switch');
 const focus=keep&&shadow.activeElement?.closest('.switch')?.id;
 const browse=katalog.views.includes(id);
 for(const a of articles)a.hidden=a.dataset.view!==(browse?'themen':id);
 const list=history.state?.list;
 markPrimary(list||(browse||id==='start'||id==='quellen'?id:'themen'));
 header.classList.remove('toolPage');
 header.classList.toggle('flat',browse||id==='quellen');
 const chapter=id==='protein'?'ernaehrung':id;
 for(const link of shadow.querySelectorAll('.chapters a')){
  if(link.dataset.route===chapter)link.setAttribute('aria-current',chapter===id?'page':'true');
  else link.removeAttribute('aria-current');
 }
 const groups=gruppen[chapter]||[];
 const active=id==='protein'?'protein':dish||id==='alltag'&&!part?'rezepte':part;
 showTabs(chapter,active);
 const parents=[];
 if(groups.length){
  parents.push(['themen',titles.themen]);
  if(id==='protein'||part||active)parents.push([chapter,katalog.badge(chapter)]);
 }else if(id==='quellen'&&part)parents.push(['quellen',titles.quellen]);
 else if(browse&&part)parents.push([id,titles[id]]);
 const label=groups.find(g=>g[0]===active)?.[1];
 const ref=id==='quellen'&&part&&($(part)?.matches('h2')?$(part).textContent:$(part)?.querySelector('h3')?.textContent);
 paintPath(parents,ref||(browse&&part?katalog.badge(part):label||titles[id]),active);
 sizeHeader();
 reading=groups.map(([key])=>[key,$(key),chapter]).filter(([,el])=>el&&el.closest('article').dataset.view===id);
 if(id==='alltag'){
  if(history.state?.people)$('portions').value=history.state.people;
  cook(dish?part:selected,dish?arg:ratio);
 }
 if(browse)katalog.collection(id,Object.hasOwn(gruppen,part)?part:'');
 const topic=groups.find(g=>g[0]===active);
 document.querySelector('meta[name=description]').content=summaries[id];
 document.title='Foodie · '+titles[id]+(topic&&id!=='protein'?' · '+topic[1]:'');
 let target=!browse&&!dish&&part!=='grafiken'&&part&&shadow.querySelector('article[data-view="'+id+'"]').contains($(part))?$(part):null;
 shadow.querySelectorAll('.focused').forEach(el=>el.classList.remove('focused'));
 shadow.querySelectorAll('.return').forEach(el=>el.remove());
 if(id==='quellen'&&target?.classList.contains('ref')){
  target.classList.add('focused');
  const from=history.state?.from;
  if(from){
   if(from.id!=='quellen'&&Object.hasOwn(titles,from.id)){
    const el=document.createElement('a');el.className='return';el.href=history.state.previous||guideURL(from.id);el.textContent='← Zurück zu „'+titles[from.id]+'“';target.prepend(el);
   }
  }
 }
 if(keep&&part){
  if(focus)$(focus).querySelector('[aria-current]').focus({preventScroll:true});
  if($('recipeName').getBoundingClientRect().top<visible)window.scrollTo(0,0);
 }else if(target){
  // Beim Direkteinstieg über „Grafiken“ gehört die kurze Erklärung zur Ansicht.
  const context=target.id==='makrobild'?$('makro'):target.id==='belagbild'?$('wasser'):target;
  reveal(context);
 }else{
  $('main').focus({preventScroll:true});window.scrollTo(0,0);
 }
 linkGuide(shadow);
 menuState();trackSection();
}


// Dieselben Diagramme können aus mehreren Unterthemen geöffnet werden.
function detailPage(id,part){
 reading=[];
 const key=foodLocation.hash.slice(1);
 const from=new URL(location.href).searchParams.get('von')?.split('/')[1];
 const r=katalog.entries.get(key)||katalog.entries.get(id);
 const impact=id==='umwelt'||id==='gesellschaft';
 if(impact)katalog.impactView(id,part);
 if(id==='einstieg'){
  const topic=sectionsByPage.einstieg.find(([key])=>key===part);
  for(const el of document.querySelector('.homeGuide').children)el.hidden=el.id!==(topic?.[2]||'homePaths');
  const title=r?.title||topic?.[1]||titles.start;
  document.getElementById('everydayTitle').textContent=title;
  document.title=title+' · Foodie';
 }
 const g=r?.topics.includes(from)?from:key==='einstieg/wissen'?'planen':id==='budget'?'einkaufen':r?.g;
 const chapter=katalog.groups[g]?.k;
 if(r?.card)document.title=document.getElementById('dIntro').firstChild.textContent+' · Foodie';
 const list=history.state?.list;
 const view=r?.project?'quellen':list||(id==='visualisierungen'?'grafiken':id==='gerichte'||r?.calc?'rechner':r?.graph?'grafiken':'themen');
 header.classList.add('flat','toolPage');
 markPrimary(view);
 for(const a of shadow.querySelectorAll('.chapters a')){
  if(a.dataset.route===chapter)a.setAttribute('aria-current','true');
  else a.removeAttribute('aria-current');
 }
 showTabs(chapter||view,g);
 const parents=[[view,titles[view]]];
 if(chapter)parents.push([chapter,katalog.badge(chapter)],[adresse(chapter,g).slice(1),katalog.groups[g].label]);
 const pageTitle=document.getElementById(id).querySelector('h1')?.textContent;
 const label=r?.card?document.getElementById('dIntro').firstChild.textContent:part||id==='abnehmen'?r?.title:pageTitle;
 paintPath(parents,label||pageTitle);
 if(label)document.title=label+' · Foodie';
 sizeHeader();
 if(impact||id==='einstieg'){
  const title=document.getElementById(id).querySelector('h1');
  title.tabIndex=-1;
  title.focus({preventScroll:true});
  window.scrollTo(0,0);
  return true;
 }
 if(id==='abnehmen'){
  katalog.weightView(part);
  const heading=document.querySelector('#abnehmen h1');
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  window.scrollTo(0,0);
  return true;
 }
 if(id==='wirkung'){
  const study=document.getElementById('wirkung');
  const salt=part==='blutdruck';
  study.classList.toggle('saltStudy',salt);
  study.querySelector('h1').textContent=salt?'Was bringt weniger Salz für den Blutdruck?':'Was bringt eine mediterrane Ernährung bei KHK?';
  document.title=study.querySelector('h1').textContent+' · Foodie';
  study.querySelector('h1').tabIndex=-1;
  study.querySelector('h1').focus({preventScroll:true});
  window.scrollTo(0,0);
  return true;
 }
 return key===r?.dest&&!!part&&katalog.jump(r);
}
shadow.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(!a||a.getRootNode()!==shadow||e.defaultPrevented||e.metaKey||e.shiftKey||e.altKey||e.ctrlKey||a.target||a.origin!==location.origin)return;
 e.preventDefault();
 if(a.classList.contains('previous')&&history.state?.previous){history.back();return}
 if(a.classList.contains('return')&&history.state?.from){history.back();return}
 const id=shadow.querySelector('article:not([hidden])')?.dataset.view;
 const from=a.dataset.route?.startsWith('quellen/')&&id&&id!=='quellen'?{id}:null;
 const list=a.closest('#directory')?$('explore').dataset.list:
  id==='alltag'&&a.pathname===new URL(site('gerichte')).pathname?(history.state?.list||'themen'):null;
 const query=a.closest('#explore .tabs')?$('search')?.value:undefined;
 visitURL(new URL(a.href),{from,list,query});
});
// Nur die aktuelle Küchenwahl weiterreichen. Ein erneuter Einstieg über den Katalog bleibt unabhängig.
const field=id=>document.getElementById(id).value;
const swapState=()=>({i:+field('fxRecipe'),t:+field('fxBlend')/100,people:+field('swapCount'),often:field('fxOften')});
window.foodReading=()=>{
 const state={focus:[...shadow.querySelectorAll('main a')].indexOf(shadow.activeElement)};
 const [id,part]=foodLocation.hash.slice(1).split('/');
 if(id==='gerichte')state.recipe={...history.state?.recipe,slug:menus[dishIndex].slug,variant:+field('dishPick'),people:+field('dishPeople'),basis:field('dishBasis')};
 if(id==='klein')state.swap=swapState();
 if(id==='ernaehrung')state.heat=['hGroup','hSet','hBase'].map(field);
 if(id==='visualisierungen'&&part==='belag')state.bread={...explorer.cfg[33]};
 if(guideKey().split('/')[0]==='alltag')state.people=+$('portions').value;
 return state;
};
window.restoreReading=state=>{
 shadow.querySelectorAll('main a')[state.focus]?.focus({preventScroll:true});
 window.scrollTo(0,state.readingY);
 menuState();trackSection();
};
const sharePage=shadow.querySelector('.sharePage');
sharePage.onclick=()=>document.getElementById('share').click();

basics();
linkGuide(shadow);
document.body.classList.add('hasGuide');
window.showFoodie=(id,part)=>{
 fold();
 resetProof();
 evidence.hidden=true;
 const gallery=id==='visualisierungen'&&document.getElementById('vxDetail').hidden;
 const guide=gallery||id==='einstieg'&&(!part||part==='kapitel');
 document.body.classList.toggle('drinkExample',id==='abnehmen'&&part==='getraenk');
 document.body.classList.toggle('onGuide',guide);
 document.body.classList.remove('noLedger');
 $('main').hidden=!guide;

 $('back').hidden=guide;
 if(guide){
  chapterPage(gallery?'grafiken':guideKey());
  return true;
 }
 proof=id==='visualisierungen'?document.getElementById('vxMore'):document.getElementById(id)?.querySelector('.fxSources');
 evidence.hidden=!proof||['quellen','autor','fragen','leben'].includes(id);
 return detailPage(id,part);
};
})();
