// Die Einführungen teilen Daten, Preise, Diagramme und Verlauf mit den Fachseiten.
((catalog)=>{
document.getElementById('staticStart')?.remove();
// Safari kann beim Einlesen selbst den Rahmen anlegen. Ältere Browser
// und die statische Seitengenerierung verwenden die JavaScript-Variante.
const host=document.querySelector('[data-foodie-shell]')||document.createElement('div');
host.id='orientation';
if(!host.isConnected)document.body.prepend(host);
const shadow=host.shadowRoot||host.attachShadow({mode:'open'});
const markup=document.createElement('template');
markup.innerHTML=/* Vorlage */;
for(const img of markup.content.querySelectorAll('img[src]'))img.src=new URL(img.getAttribute('src'),homeURL);
// Eigenständiges Dokument, auch bei einem Einstieg über eine Rezeptadresse.
const entdecken=markup.content.querySelector('.familyDoor');
entdecken.href=new URL(entdecken.getAttribute('href'),homeURL);
shadow.replaceChildren(markup.content);
// Ein gemeinsamer Rahmen um die Kapitel und die älteren, interaktiven Fachseiten.
const frame=document.getElementById('pageFrame');
frame.slot='fachseiten';
host.append(frame);
const guideURL=key=>toolURL(FoodieKapitel.direkt[key]||(key==='start'?'einstieg':'einstieg/kapitel/'+key));
function toolURL(key,from){
 const url=urlOf('#'+key);
 if(presetOrigin('#'+key,from))setViewParam(url,'von',from);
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
const titles={wissen:'Wissen',vergleichen:'Vergleichen',start:'Startseite',grafiken:'Grafiken',rechner:'Rechner',ernaehrung:'Grundlagen der Ernährung',gesundheit:'Gesundheit',umwelt:'Umwelt & Gesellschaft',alltag:'Umsetzung im Alltag',quellen:'Quellen',themen:'Alle Themen und Suche',sitemap:'Sitemap'};
const guideKey=()=>foodLocation.hash.replace('#einstieg/kapitel/','').replace('#einstieg','start').replace(/^protein$/,'ernaehrung/protein');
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
let phone;
try{phone=window.matchMedia('(max-width:760px),(max-height:520px) and (max-width:1024px)')}catch{}
let expanded=0,compactSize=0,visible=0,opened=false,openingY=0;
const canFold=()=>!['start','wissen','vergleichen'].includes(header.dataset.section)&&(phone?.matches??(innerWidth<=760||innerHeight<=520&&innerWidth<=1024));
$('bookCook').onclick=()=>document.getElementById('kb-cook').click();
window.cookTimerStatus=label=>{
 const b=$('bookCook');
 const text=label==='Zeit um'?label:label==='Pausiert'?'Timer pausiert':label?'Timer '+label:'Kochmodus';
 if(b.textContent===text)return;
 b.textContent=text;
 b.setAttribute('aria-label',label?'Kochmodus öffnen · '+text:'Kochmodus öffnen');
};
function menuState(){
 const small=canFold()&&scrollY>Math.max(1,expanded-compactSize);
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
watchSize(sizeHeader,header,compact);
window.addEventListener('resize',sizeHeader);
window.addEventListener('scroll',menuState,{passive:true});
function showTabs(chapter,active){
 zeile(shadow,chapter,active);
 const strip=$('shortcuts');
 if(strip.dataset.chapter!==chapter||(!header.classList.contains('flat')&&compact.hasAttribute('data-path'))){
  strip.dataset.chapter=chapter;
  const groups=gruppen[chapter];
  $('context').textContent=titles[chapter]||'Foodie';
  $('context').href=guideURL(chapter||'start');
  const links=groups?groups.map(([id,label])=>[id,label,label,adresse(chapter,id)]):
   chapter==='start'?['ernaehrung','gesundheit','umwelt','grafiken'].map((id,i)=>[id,titles[id],['Ernährung','Gesundheit','Umwelt','Grafiken'][i],'#'+id]):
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
 const inset=canFold()&&y>expanded+12?compactSize:expanded;
 if(!target.matches('input,select,button,a'))target.tabIndex=-1;
 target.focus({preventScroll:true});
 window.scrollTo(0,Math.max(0,y-inset-12-extra));
 menuState();
}

// Auch Ziele außerhalb des Shadow DOM berücksichtigen die eingeklappte Kopfzeile.
window.foodReveal=reveal;
const num=(n,d=2)=>n.toLocaleString('de-DE',{maximumFractionDigits:d});
const eur=n=>n.toLocaleString('de-DE',{style:'currency',currency:'EUR'});
const dishes={
 bolognese:{name:'Bolognese',title:'Spaghetti Bolognese',lead:'Was wird aus deiner Sauce, wenn du Rinderhack durch Sojagranulat ersetzt?',...ingredients(0),keys:['b','p','f','c'],effect:'Mit Soja bekommst du mehr Ballaststoffe und weniger gesättigte Fette bei fast gleich viel Eiweiß. Im Modell sinken die Emissionen.',tip:'Lass die fein gehackten Champignons erst bräunen, bevor du die Tomaten dazugibst. So wird die Sauce herzhafter.',
 cook:t=>['Zwiebel, Pilze und Möhre klein würfeln. Die Spaghetti nach Packungsangabe kochen.',t?'Sojagranulat nach Packungsangabe einweichen, abgießen und in etwas Öl kräftig anrösten. Beiseitestellen.':'',t<1?'Rinderhack in der Pfanne krümelig braten und vollständig durchgaren.':'','Das Gemüse in Rapsöl anbraten. Tomaten und '+(t===1?'Sojagranulat':t?'beide Einlagen':'Hack')+' dazugeben. Etwa eine Viertelstunde einkochen lassen. Mit Salz abschmecken und mit Basilikum und Nudeln servieren.'],
 links:[['ernaehrung/protein','Eiweißquellen'],['gesundheit/diabetes','Kohlenhydrate bei Diabetes'],['umwelt/klima','Fleisch und Klima']]},
 curry:{name:'Curry',title:'Tomaten-Spinat-Curry',lead:'Was ändert sich, wenn du von 120 g Hähnchenbrust einen Teil durch Tofu ersetzt?',...ingredients(3),keys:['b','p','ca','f','c'],effect:'Der Tofu liefert Ballaststoffe und mehr Calcium, aber weniger Eiweiß. Die Menge an gesättigten Fetten steigt leicht. Im Modell sinken die Emissionen.',tip:'Röste den Ingwer und das Currypulver kurz mit den Zwiebeln an. Das Erdnussmus macht die Tomatensauce cremig.',
 cook:t=>['Reis nach Packungsangabe garen. Zwiebel und Ingwer fein würfeln.',t?'Tofu trocken tupfen, grob zupfen, in einem Teil des Öls knusprig braten und beiseitestellen.':'',t<1?'Hähnchen mit separatem Brett und Messer vorbereiten. In etwas Öl rundum anbraten und vollständig durchgaren. Hände und Geräte gründlich reinigen.':'','Zwiebel, Ingwer und Currypulver in Öl anschwitzen. Tomaten, Erdnussmus und etwas Wasser einrühren. Spinat darin garen. Mit Salz abschmecken.'+(t<1?' Hähnchen unterheben.':'')+(t?' Tofu kurz vor dem Servieren darübergeben.':'')+' Dazu den Reis reichen.'],
 links:[['ernaehrung/mikro','Calcium und Eisen'],['ernaehrung/protein','Eiweiß und Soja'],['umwelt/arbeit','Arbeit und Tierwohl']]},
 brot:{name:'Brotzeit',title:'Brotzeit mit Gurkenbrot',lead:'Wie schmeckt dir Hummus als Alternative zu Gouda?',...ingredients(1),keys:['b','p','ca','f','c','water'],effect:'Mit Hummus enthält dein Brot mehr Ballaststoffe und weniger gesättigte Fette, aber auch weniger Eiweiß und Calcium. Der Belag verursacht im Modell weniger Treibhausgase, belastet knappe Wasservorräte jedoch stärker.',tip:'Gurke in dünne Scheiben hobeln und erst kurz vor dem Essen auflegen. Wenn du magst, gib etwas Pfeffer oder frische Kresse dazu.',
 cook:t=>['Gurke waschen und in Scheiben schneiden.',(t?'Hummus auf das Brot streichen. ':'')+(t<1?'Mit Gouda belegen. ':'')+'Die Gurkenscheiben darauf verteilen.'],
 links:[['ernaehrung/mikro','Calcium'],['gesundheit/wohlbefinden','Sättigung'],['umwelt/wasser','Wasserknappheit']]}
};
const levels={bisher:0,halb:.5,ganz:1},names={bisher:'Bisher',halb:'Hälfte tauschen',ganz:'Ganz tauschen'};
const amounts=(d,t)=>mixture(d.index,t).now;
const total=(rows,key)=>rows.reduce((s,[id,m])=>s+foods[id][key]*m/100,0);
const lab={b:'Ballaststoffe',p:'Eiweiß',f:'Gesättigte Fette',ca:'Calcium',c:'Treibhausgase',water:'Wasserknappheit'};
function bars(d,active,keys=d.keys,short=false){
 const pasta=d===dishes.bolognese;
 const steps=short?[0,1]:[0,.5,1],words=short?(pasta?['Rinderhack','Sojagranulat']:['Gouda','Hummus']):['Bisher','Hälfte','Ganz'];
 const unit={ca:'mg',water:'l-Äq.',c:'g CO₂e'};
 const attr=j=>steps[j]===active?' class="active"':'';
 return '<table aria-label="Vergleich der ausgetauschten Zutaten"><thead><tr><th scope="col">'+(short?(pasta?'Bolognese':'Brotbelag'):'Tausch')+'</th>'+words.map((w,j)=>'<th scope="col"'+attr(j)+'>'+w+'</th>').join('')+'</tr></thead><tbody>'+keys.map(k=>{
  if([foods[d.a][k],foods[d.b][k]].some(n=>!Number.isFinite(n)))return '<tr><th scope="row">'+lab[k]+'</th><td colspan="'+steps.length+'">Keine vollständigen Vergleichsdaten</td></tr>';
  const factor=pasta&&k==='water'?1/1000:1; // ifeu pro kg, AGRIBALYSE in m³-Äq. pro kg
  const x=d.m*foods[d.a][k]*factor,y=d.n*foods[d.b][k]*factor,max=Math.max(x,y);
  return '<tr class="'+(k==='c'?'eco boundary':k==='water'?'eco':'')+'"><th scope="row">'+lab[k]+'<span class="reading" aria-hidden="true">'+(unit[k]||'g')+'</span></th>'+steps.map((t,j)=>{
   const z=x*(1-t)+y*t;
   // kg CO₂e/kg und m³-Äq./kg ergeben bei Gramm direkt g CO₂e und Liter-Äq.
   const value=k==='c'&&d!==dishes.brot?climateText(z):num(k==='water'||k==='c'?z:z/100, k==='ca'?0:1);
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
 $('pastaWasser').innerHTML='<h3>Welche Einlage kommt in die Spaghetti Bolognese?</h3>'+bars(dishes.bolognese,null,['c','water'],true)+'<figcaption>Pro Portion werden 110 g rohes Rinderhack mit 45 g trockenem Sojagranulat verglichen. Nur die beiden Einlagen zählen. Modell für Deutschland, ifeu.</figcaption>';
 $('belagbild').innerHTML='<h3>Wie unterscheiden sich zwei Brotbeläge?</h3>'+bars(dishes.brot,null,['c','water'],true)+'<figcaption>Je 30 g Belag. Ein längerer Balken bedeutet innerhalb einer Zeile eine höhere Belastung. Beide Werte stammen aus dem französischen Modell AGRIBALYSE 4.0. <a class="cite" href="#quellen/wasserbeleg">[10]</a></figcaption>';
}
let selected,ratio;
$('showAmounts').onclick=()=>{
 const enabled=$('swapFigure').classList.toggle('withNumbers');
 $('showAmounts').setAttribute('aria-pressed',String(enabled));
 $('showAmounts').textContent=enabled?'Werte ausblenden':'Werte anzeigen';
};
// Die Mengen sind im Alltag direkt vergleichbar. Rezepte und Verlauf
// verwenden weiterhin dieselben Werte wie die übrigen Einkaufslisten.
const peopleButtons=$('servingChoice');
for(const option of $('portions').options){
 const button=document.createElement('button');
 button.type='button';
 button.textContent=button.value=option.value;
 button.onclick=()=>{$('portions').value=option.value;shopping()};
 peopleButtons.append(button);
}
function shopping(){
 for(const b of peopleButtons.children)b.setAttribute('aria-pressed',String(b.value===$('portions').value));
 const count=Number($('portions').value);
 const rows=amounts(dishes[selected],levels[ratio]);
 const t=levels[ratio],links=$('moreMeals').children;
 const choice=window.cookSwap(dishes[selected].index,t,count);
 $('swapCook').href=choice.href;
 $('swapCook').onclick=choice.open;
 $('swapPlan').onclick=()=>{if(window.addPlanRecipe(choice.id,choice))window.openDayPlan()};
 links[0].href=kitchenURL('klein/'+selected+(t===1?'-ganz':!t?'-bisher':''),count);
 $('freeShare').href=links[0].href;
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
 $('shopTotal').textContent=(ratio==='halb'?'Hälfte getauscht':ratio==='ganz'?'Ganz getauscht':'Wie bisher')+' · ca. '+eur(cost*count)+' für '+count+(count===1?' Portion':' Portionen');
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
 $('dishes').innerHTML=Object.entries(dishes).map(([k,item])=>opt(k+'/'+level,previewImage(homeURL.href+'bilder/'+k+'.webp',' width="960" height="640"')+'<span>'+item.name+'</span>',k===id)).join('');
 $('ratios').innerHTML=Object.entries(names).map(([k,label])=>opt(id+'/'+k,label,k===level)).join('');
 $('recipeName').textContent=d.title;
 $('recipeLead').textContent=d.lead;
 $('chart').innerHTML=bars(d,t);
 $('caption').innerHTML=(id==='curry'?'Je 120 g Hähnchen oder Tofu. Im Rezeptvergleich sind es 150 g Hähnchen oder 160 g Tofu. Für die Brust gilt der Durchschnitt für Hähnchen als Näherung. ':id==='brot'?'Je 30 g Belag. ':'110 g Hack oder 45 g trockenes Sojagranulat. ')+'Nur die getauschten Zutaten. Länger bedeutet innerhalb einer Zeile mehr. <a class="cite" href="#quellen/rezeptdaten">[11]</a> '+(id==='brot'?'AGRIBALYSE 4.0 · Frankreich. Liter-Äquivalente berücksichtigen die Wasserknappheit am Anbauort. <a class="cite" href="#quellen/wasserbeleg">[10]</a>':'Klima bis zur Kasse geschätzt · ifeu, Deutschland. <a class="cite" href="#quellen/klimabeleg">[9]</a>');
 $('effect').textContent=t?d.effect:'Du siehst die Ausgangsportion. Wähle „Hälfte tauschen“ oder „Ganz tauschen“, um die Zutaten und Kosten zu ändern.';
 $('care').textContent=(id!=='brot'&&t<1?'Fleisch getrennt vorbereiten und überall mindestens zwei Minuten auf mindestens 70 °C erhitzen. ':'')+(id==='curry'?'Reisreste möglichst innerhalb einer Stunde abkühlen und gekühlt innerhalb von 24 Stunden verbrauchen.':'');
 $('moreMeals').innerHTML='<a>Anteil selbst einstellen</a><a>'+(id==='brot'?'Gouda und Hummus vergleichen':'Varianten und Einkaufsliste vergleichen')+'</a>';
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
 if(bild)return previewImage(homeURL.href+bild,' width="90" height="60" style="aspect-ratio:1.5;object-fit:cover"');
 const typ={'wirkung':'herz','wirkung/blutdruck':'druck','abnehmen/fxCurve':'verlauf','abnehmen/getraenk':'glas','abnehmen/bilanz':'bilanz','abnehmen/portion':'regler','umwelt/kalender':'kalender',tage:'kalender',budget:'kalender',bedarf:'regler',tausch:'regler',preise:'bilanz',atlas:'bilanz',ersatz:'regler','ersatz/hafer':'glas',teller:'teller',portionen:'teller',vergleich:'teller',start:'regler'}[key]||'lesen';
 return '<svg aria-hidden="true" viewBox="0 0 116 74">'+skizzen[typ]+'</svg>';
}
/* Verzeichnis */
/* Karte */
/* Planung */
// Vorschauen, Namen und Adressen stammen aus demselben Katalog wie die Themenliste.
const furtherReading=[
 ['abnehmen/portion','Welche GL hat meine Portion?'],
 ['mix','Welche Aminosäuren ergänzen sich?'],
 ['ernaehrung','Mehrere Zutaten in einer Tabelle vergleichen.'],
 ['atlas','Alle Lebensmittel und ihre Datenquellen.'],
 ['etikett','Packungsangaben verstehen und umrechnen.'],
 ['einstieg/kapitel/gesundheit/grundlagen','Was braucht mein Körper für eine ausgewogene Ernährung?']
];
document.getElementById('foodRoutes').innerHTML=furtherReading.map(([key,desc])=>{
 const entry=katalog.entries.get(key);
 const label=key==='etikett'?'Etikett prüfen':entry?.title||'Grundlagen der Gesundheit';
 return '<a href="'+site(key)+'">'+(entry?.img||icon('wirkung'))+'<span><b>'+label+'</b><small>'+desc+'</small></span><i aria-hidden="true">→</i></a>';
}).join('');
document.getElementById('foodListBtn').onclick=()=>reveal(document.getElementById('foodMetrics'));
document.getElementById('foodRoutesBtn').onclick=()=>reveal(document.getElementById('foodRoutesTitle'));
function tools(k,g,items){
 return '<div class="tools">'+items.map(([key,title,desc])=>'<a data-from="'+k+'/'+g+'" href="'+detail(k,g,key)+'">'+katalog.entries.get(ziel(key)).img+'<span><b>'+katalog.entries.get(ziel(key)).title+'</b><small>'+desc+'</small></span><span aria-hidden="true">→</span></a>').join('')+'</div>';
}
// Kapitel, Menü und Direktlinks verwenden dieselben Bezeichnungen und Ziele.
$('graphCount').textContent=katalog.count('grafiken');
for(const [chapter,groups] of Object.entries(gruppen)){
 const article=shadow.querySelector('[data-view="'+chapter+'"]');
 const card=shadow.querySelector('.chapterCard[data-chapter="'+chapter+'"]');
 if(card){
  card.querySelector('.chapterCount').textContent=groups.length+' Unterthemen';
  const links=card.querySelector('.chapterLinks');
  for(const [key,name] of groups){
   const link=document.createElement('a');
   link.setAttribute('href',adresse(chapter,key));
   link.textContent=name;
   links.append(link);
  }
 }
 const overview=document.createElement('nav');
 overview.setAttribute('aria-label','In diesem Kapitel');
 overview.className='guide';
 overview.innerHTML=['themen','grafiken','rechner'].map(view=>'<a href="#'+view+'/'+chapter+'">'+katalog.count(view,chapter)+' '+(view==='themen'?'Themen':titles[view])+'</a>').join('')+'<a href="#quellen/belege-'+chapter+'">Belege</a>';
 if(chapter==='alltag')article.querySelector('.next').before(overview);
 else article.querySelector('.chapterIntro').after(overview);
 for(const [id,label,,items] of groups){
  // Menü, Leseposition und Abschnitt teilen sich einen Namen. Die Leitfrage bleibt darunter.
  if(chapter==='alltag'){
   article.querySelector('[href="#alltag/'+id+'"] strong').textContent=label;
  }
  if(FoodieKapitel.direkt[chapter+'/'+id])continue;
  const heading=$(id);
  if(heading.textContent.trim()){
   const question=document.createElement('p');
   question.className='topicQuestion';
   question.textContent=heading.textContent;
   heading.after(question);
  }
  heading.textContent=label;
  const mount=shadow.querySelector('[data-tools="'+id+'"]');
  const all=katalog.toolsFor(id,items);
  mount.innerHTML=tools(chapter,id,all);
 }
}
shadow.querySelector('.dishRoutes').innerHTML=Object.entries(dishes).map(([id,d])=>
 '<a href="#'+['alltag',id,'halb'].join('/')+'">'+previewImage(homeURL.href+'bilder/'+id+'.webp')+'<span>'+d.title+'</span></a>').join('');
let reading=[];
function trackSection(){
 if(!reading.length||!header.offsetHeight)return;
 const edge=visible+Math.min(135,innerHeight*.16);
 const last=window.scrollY>0&&window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-2;
 // Am Seitenende können mehrere Sprungziele dieselbe Scrollposition haben.
 const direct=last&&reading.find(([key,el])=>guideKey().split('/')[1]===key&&el.getBoundingClientRect().top>=visible-1);
 const current=direct||reading.filter(([,el])=>el.getBoundingClientRect().top<=edge||last).at(-1);
 const chapter=reading[0][2];
 const active=current?.[0];
 showTabs(chapter,active);
 // Den markierten Abschnitt und den Pfad beim Weiterlesen gemeinsam aktualisieren.
 if($('trail').dataset.section!==(active||'')){
  const parents=chapter==='alltag'?[]:[['wissen',titles.wissen]];
  if(active)parents.push([chapter,titles[chapter]]);
  const label=gruppen[chapter].find(([key])=>key===active)?.[1];
  paintPath(parents,label||titles[chapter],active);
 }
}
window.addEventListener('scroll',trackSection,{passive:true});

const normalize=s=>s.toLowerCase().replaceAll('ß','ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('eiweiss','protein').replaceAll('₂','2').replaceAll('₁','1');
const articles=[...shadow.querySelectorAll('article[data-view]')];
// Beim Wechsel von der Klimarechnung zum Einkauf die gleiche Portion beibehalten.
const basketURL=new URL(kitchenURL('gerichte/spaghetti',1,levels.halb));
setViewParam(basketURL,'ziel','einkauf');
$('climateBasket').href=basketURL.href;
for(const a of shadow.querySelectorAll('[data-live]')){
 const key=a.dataset.live;
 const from=a.dataset.from||(a.closest('#wasserbeleg')&&key==='visualisierungen/belag'?'umwelt/wasser':null);
 a.href=site(key,from);
 // Freie Formulierungen im Fließtext bewahren, eigenständige Links wie im Verzeichnis benennen.
 if(a.matches('[data-view="quellen"] .related a, [data-view="quellen"] h2 + .small a')){
  a.textContent=katalog.entries.get(key).title;
 }
}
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
// Von einem Beleg direkt zum zitierten Abschnitt, auch wenn ihn mehrere Kapitel nutzen.
for(const ref of shadow.querySelectorAll('.ref[id]')){
 const heading=ref.querySelector('h3').textContent;
 const links=new Map();
 for(const a of shadow.querySelectorAll('.cite[href="#quellen/'+ref.id+'"]')){
  a.title=heading;
  a.setAttribute('aria-label','Beleg '+heading);
  const article=a.closest('article');
  const chapter=article.dataset.view;
  const section=[...article.querySelectorAll('h2[id]')].filter(el=>el.compareDocumentPosition(a)&Node.DOCUMENT_POSITION_FOLLOWING).at(-1);
  if(section)links.set(adresse(chapter,section.id),section.textContent);
  else links.set('#'+chapter,titles[chapter]);
 }
 if(!links.size)continue;
 const usage=document.createElement('p');
 usage.className='small';
 // Manche Safari-Erweiterungen erwarten bei append() ausschließlich DOM-Knoten.
 usage.textContent='Verwendet in ';
 for(const [href,title] of links){
  const a=document.createElement('a');
  a.href=href;
  a.textContent=title;
  if(usage.childElementCount)usage.appendChild(document.createTextNode(' · '));
  usage.appendChild(a);
 }
 ref.appendChild(usage);
}
// Interne HTTPS-Ziele bleiben im selben Tab, damit Verlauf und Eingaben erhalten bleiben.
for(const a of shadow.querySelectorAll('a[href^="https://"]')){
 if(a.origin!==location.origin){a.target='_blank';a.rel='noopener'}
}

window.cookHeading=name=>{
 if(!foodLocation.hash.startsWith('#kochbuch/'))return;
 document.querySelector('#kochbuch h1').textContent=name;
 const leaf=$('trail').querySelector('span');
 if(leaf)leaf.textContent=name;
 document.title=name+' · Foodie';
 sizeHeader();
};
/* Plattform */
for(const item of shadow.querySelectorAll('.learn [data-icon]'))item.innerHTML=mealView.icon(item.dataset.icon);
/* Direktzugriff */
// Der Seitenpfad bleibt auch bei Direkteinstieg vollständig. Zurück folgt dem Verlauf.
function paintPath(links,title,section){
 const trail=$('trail');
 trail.dataset.section=section||'';
 trail.replaceChildren();
 for(const [key,text,tool] of links){
  const a=document.createElement('a');
  a.href=tool?site(key):guideURL(key);
  a.textContent=text;
  const short=({ernaehrung:'Ernährung',umwelt:'Umwelt',alltag:'Alltag'})[key];
  if(short){a.dataset.short=short;a.setAttribute('aria-label',text)}
  trail.append(a);
 }
 if(title){
  const leaf=document.createElement('span');
  leaf.setAttribute('aria-current','page');
  leaf.textContent=title;
  trail.append(leaf);
 }
 const flat=header.classList.contains('flat');
 compact.toggleAttribute('data-path',flat);
 const first=links[0];
 const recent=links.at(-1);
 const context=$('context');
 const current=flat?recent:null;
 const target=current?(current[2]?site(current[0]):guideURL(current[0])):null;
 if(flat){
  const k=header.dataset.section;
  const name=titles[k]||first?.[1]||title;
  context.href=target||guideURL(k||'start');
  context.textContent=current?.[1]||name;
  context.title=title||name;
  context.setAttribute('aria-label',current?.[1]||name);
 }else{context.removeAttribute('aria-label');context.removeAttribute('title')}
 const {previousTitle}=pageState()||{};
 const source=pageState()?.previous;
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
 $('back').hidden=!previous&&!links.length&&!header.classList.contains('toolPage');
}
// Der Sprung zu den Belegen bewahrt die Eingaben und die Lesestelle.
const evidence=$('evidenceJump');
$('miniProof').onclick=()=>evidence.click();
let returnTo=null,proof;
function resetProof(){
 returnTo=null;
 evidence.textContent=$('miniProof').textContent='Belege ↓';
 evidence.setAttribute('aria-label','Zu den Belegen dieser Seite');
}
function markReturn(y){
 returnTo={y};
 evidence.textContent=$('miniProof').textContent='Zum Text ↑';
 evidence.setAttribute('aria-label','Zur vorherigen Lesestelle');
}
evidence.onclick=()=>{
 if(!proof)return;
 if(returnTo){
  const pos=returnTo;resetProof();
  (host.hasAttribute('data-small')?$('miniProof'):evidence).focus({preventScroll:true});
  window.scrollTo(0,pos.y);
 }else{
  markReturn(scrollY);
  reveal(proof);
 }
};
const summaries={
 wissen:'Ernährung, Gesundheit und Umwelt verstehen. Antworten auf Alltagsfragen mit Quellen und Beispielen.',
 vergleichen:'Vergleiche die Nährwerte, Kosten und Klimawirkung zweier Gerichte und sieh, welche Zutaten den Unterschied machen.',
 start:'Wie kann ich mich gesund ernähren und die Umwelt schonen? Foodie erklärt Zusammenhänge und hilft dir, Lebensmittel zu vergleichen und Rezepte anzupassen.',
 ernaehrung:'Wofür braucht dein Körper Energie, Eiweiß, Fette, Kohlenhydrate, Vitamine und Mineralstoffe? Entdecke die Grundlagen am Beispiel einer Bolognese.',
 protein:'Wie unterscheiden sich Eiweißquellen und wie kann man sie kombinieren? Vergleiche Lebensmittel und Mengen.',
 gesundheit:'Was macht eine gesunde Ernährung aus? Von der Energiebilanz und der Nährstoffqualität zu Sättigung, Gewicht, Typ-2-Diabetes und Herzgesundheit.',
 umwelt:'Wie entstehen unsere Lebensmittel? Erfahre, was Anbau und Tierhaltung für Menschen, Klima, Wasser und Tiere bedeuten.',
 alltag:'Plane Mahlzeiten, vergleiche Gerichte und Nahrungsmittel und schätze die Kosten für deinen Einkauf.',
 planen:'Stelle mit dem Mahlzeitenplaner deinen Tag zusammen und prüfe die Tagesbilanz.',
 rezepte:'Vergleiche fünf Gerichte in je drei Varianten und passe die Einkaufsliste an.',
 tauschen:'Vergleiche Nahrungsmittel nach Nährwerten, Preis und Klimabilanz.',
 einkaufen:'Schätze die Kosten je Portion und für ganze Packungen.',
 sitemap:'Die Foodie-Karte bietet direkte Wege zu allen Kapiteln, Rezepten, Rechnern, Grafiken und Quellen.',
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
 const prev=shadow.querySelector('article:not([hidden])');
 const dish=id==='alltag'&&Object.hasOwn(dishes,part);
 const keep=dish&&prev?.dataset.task==='gericht'&&!!shadow.activeElement?.closest('.switch');
 const focus=keep&&shadow.activeElement?.closest('.switch')?.id;
 const browse=katalog.views.includes(id);
 // Die Alltagswege sind eigenständige Ansichten. Alte Lesezeichen
 // behalten ihre Adressen, auch für den Tausch in einem bestimmten Gericht.
 const direct=FoodieKapitel.direkt[id+'/'+part];
 if(direct){visit('#'+direct,true);return}
 const task=id==='alltag'?(dish?'gericht':gruppen.alltag.find(([g])=>g===part)?.[0]):undefined;
 for(const a of articles)a.hidden=a.dataset.view!==(browse?'themen':id)||a.dataset.task!==task;
 // Der Standort gehört zur Seite. Den Einstiegsweg kennt „Zurück“.
 const compareTask=id==='alltag'&&(dish||['rezepte','tauschen'].includes(task));
 markPrimary(dish?'vergleichen':browse||!gruppen[id]||id==='alltag'?id:'themen',id,false,compareTask);
 header.classList.toggle('practical',id==='alltag'&&!dish);
 header.classList.remove('toolPage');
 header.classList.toggle('flat',dish||browse||id==='quellen'||id==='sitemap');
 const chapter=id;
 const groups=gruppen[chapter]||[];
 const active=id==='alltag'?(dish?'rezepte':task):part;
 showTabs(chapter,active);
 const parents=[];
 if(groups.length){
  if(chapter!=='alltag')parents.push(['wissen',titles.wissen]);
  if(active)parents.push([chapter,titles[chapter]]);
 }else if(id==='quellen'&&part)parents.push(['quellen',titles.quellen]);
 else if(browse&&part)parents.push([id,titles[id]]);
 const label=groups.find(g=>g[0]===active)?.[1];
 const ref=id==='quellen'&&part&&($(part)?.matches('h2')?$(part).textContent:$(part)?.querySelector('h3')?.textContent);
 if(dish)parents.splice(0,parents.length,['vergleichen',titles.vergleichen],['alltag/rezepte',label]);
 paintPath(parents,dish?dishes[part].title:ref||(browse&&part?titles[part]:label||titles[id]),active);
 sizeHeader();
 reading=id==='alltag'?[]:groups.map(([key])=>[key,$(key),chapter]).filter(([,el])=>el&&el.closest('article').dataset.view===id);
 if(dish){
  const saved=window.foodReturn?.kitchen;
  if(saved)$('portions').value=saved.people;
  cook(saved?.selected||(dish?part:selected),saved?.ratio||(dish?arg:ratio));
  if(saved&&saved.numbers!==$('swapFigure').classList.contains('withNumbers'))$('showAmounts').click();
 }
 if(browse)katalog.collection(id,Object.hasOwn(gruppen,part)?part:'');
 const topic=groups.find(g=>g[0]===active);
 describePage(summaries[active]||summaries[id]);
 document.title='Foodie · '+titles[id]+(dish?' · '+dishes[part].title:topic?' · '+topic[1]:'');
 let target=id==='alltag'?null:!browse&&part!=='grafiken'&&part&&shadow.querySelector('article[data-view="'+id+'"]').contains($(part))?$(part):null;
 shadow.querySelectorAll('.focused').forEach(el=>el.classList.remove('focused'));
 shadow.querySelectorAll('.return').forEach(el=>el.remove());
 if(id==='quellen'&&target?.classList.contains('ref')){
  target.classList.add('focused');
  const from=pageState()?.from;
  if(from){
   if(from.id!=='quellen'&&Object.hasOwn(titles,from.id)){
    const el=document.createElement('a');el.className='return';el.href=pageState().previous||guideURL(from.id);el.textContent='← Zurück zu „'+titles[from.id]+'“';target.prepend(el);
   }
  }
 }
 if(keep&&part){
  if(focus)$(focus).querySelector('[aria-current]').focus({preventScroll:true});
  if($(focus).getBoundingClientRect().top<visible)reveal($(focus));
 }else if(target){
  // Beim Direkteinstieg über „Grafiken“ gehört die kurze Erklärung zur Ansicht.
  const context=target.id==='makrobild'?$('makro'):target.id==='belagbild'?$('wasser'):target;
  reveal(context);
 }else{
  $('main').focus({preventScroll:true});window.scrollTo(0,0);
 }
 linkGuide(shadow);
 if(pageState()?.focusSearch&&id==='themen'&&$('search'))$('search').focus({preventScroll:true});
 menuState();trackSection();
}


// Bei einem Werkzeug bleibt der Name aus der Übersicht die Überschrift.
// Die Leitfrage erklärt direkt darunter, was sich ausprobieren lässt.
const originalTitles=new WeakMap();
function toolTitle(heading,title,question){
 if(!originalTitles.has(heading))originalTitles.set(heading,heading.textContent);
 const lead=question||originalTitles.get(heading);
 if(heading.nextElementSibling?.matches('.toolQuestion'))heading.nextElementSibling.remove();
 // Bei gleichem Titel bleibt eine Illustration in der Überschrift erhalten.
 if(heading.textContent!==title)heading.textContent=title;
 if(lead!==title&&lead.endsWith('?')&&!title.endsWith('?')){
  const text=document.createElement('p');
  text.className='toolQuestion';
  text.textContent=lead;
  heading.after(text);
 }
}
// Ein Wechsel der Auswahl darf nicht die alte Voreinstellung als Titel stehen lassen.
document.getElementById('fxReplace').addEventListener('change',()=>{
  const id='ersatz';
  if(!foodLocation.hash.startsWith('#'+id+'/'))return;
  const title=katalog.entries.get(id).title;
  toolTitle(document.querySelector('#'+id+' h1'),title);
  const leaf=$('trail').querySelector('span');
  leaf.textContent=title;
  document.title=title+' · Foodie';
});

// Dieselben Diagramme können aus mehreren Unterthemen geöffnet werden.
const resultLinks=new Map();
for(const [id,target] of Object.entries({portionen:'pfDelta',mix:'aaResult',tausch:'swapBrief',vergleich:'targetSummary'})){
 const button=document.createElement('button');
 button.type='button';
 button.className='selectedResult';
 button.hidden=true;
 button.innerHTML='<span></span><strong>Zum Ergebnis ↓</strong>';
 button.onclick=()=>reveal(document.getElementById(target));
 document.querySelector('#'+id+' > .oneLine').after(button);
 resultLinks.set(id,button);
}
window.foodResultLink=(id,label)=>{
 resultLinks.get(id).firstElementChild.textContent=label;
};
function detailPage(id,part){
 if(resultLinks.has(id))resultLinks.get(id).hidden=!window.foodTransfer();
 reading=[];
 const key=foodLocation.hash.slice(1);
 const from=presetOrigin(foodLocation.hash,topicOrigin())?topicOrigin().split('/')[1]:null;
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
 const g=r?.topics.includes(from)?from:r?.g;
 const everydayQuestions=key==='einstieg/wissen'||id==='beratung'||id==='produktfragen';
 const chapter=everydayQuestions?null:katalog.groups[g]?.k;
 const view=everydayQuestions?'wissen':id==='kochbuch'?'kochbuch':r?.project?'quellen':id==='visualisierungen'?'grafiken':
  chapter==='alltag'?'alltag':id==='gerichte'||r?.calc?'rechner':r?.graph?'grafiken':'themen';
 header.classList.remove('practical');
 header.classList.add('flat','toolPage');
 markPrimary(view,id,true,key==='einstieg/ausprobieren');
 showTabs(chapter||view,g);
 const parents=id==='kochbuch'?(window.cookTitle?[]:[['start',titles.start]]):[[view,titles[view]]];
 if(id!=='kochbuch'&&chapter&&chapter!==view)parents.push([chapter,titles[chapter]]);
 if(chapter&&id!=='kochbuch'&&FoodieKapitel.direkt[chapter+'/'+g]!==id)parents.push([adresse(chapter,g).slice(1),katalog.groups[g].label]);
 if(everydayQuestions)parents.push(['wissen/alltagsfragen','Fragen aus dem Alltag']);
 if(id==='tagesplanung')parents.splice(0,parents.length,['kochbuch','Ausprobieren',true]);
 if(id==='abnehmen'&&['brotzeit','getraenk','volumen'].includes(part))parents.push(['abnehmen/bilanz','Wochenbilanz',true]);
 const heading=document.getElementById(r?.card?'dIntro':id).querySelector('h1');
 if(id==='abnehmen')katalog.weightView(part);
 if(id==='wirkung'){
  const salt=part==='blutdruck';
  document.getElementById(id).classList.toggle('saltStudy',salt);
  heading.textContent=salt?'Was bringt weniger Salz für den Blutdruck?':'Was bringt eine mediterrane Ernährung bei KHK?';
 }
 // Bei Sprüngen innerhalb einer Seite steht der Linktext über dem erreichten
 // Abschnitt. Der übergeordnete Seitentitel bleibt auch beim Zurückgehen stabil.
 const nested=['start/plotAxis','bedarf/prCalories','teller/tagesziel'].includes(key)||id==='gerichte'&&part;
 if(!impact&&id!=='einstieg'&&!r?.card&&r){
  const edited=window.foodReturn?.genericTitle;
  const title=nested||edited?katalog.entries.get(id).title:r.title;
  const question=['abnehmen','wirkung'].includes(id)?heading.textContent:null;
  toolTitle(heading,title,question);
 }
 if(id==='kochbuch'&&window.cookTitle){
  parents.push(['kochbuch',r.title,true]);
  heading.textContent=window.cookTitle;
 }
 if(nested&&id!=='gerichte'&&katalog.entries.has(id))parents.push([id,katalog.entries.get(id).title,true]);
 const label=nested&&r?r.title:heading?.textContent;
 paintPath(parents,label);
 if(id==='kochbuch'&&!window.cookTitle){
  const current=$('context');
  current.href=site('kochbuch');
  current.textContent=current.title='Rezepte';
  current.setAttribute('aria-label','Rezepte · zum Anfang der Liste');
 }
 if(label)document.title=label+' · Foodie';
 sizeHeader();
 if(id==='gerichte'&&viewParams().get('ziel')==='einkauf'&&!window.foodReturn){
  const cash=document.getElementById('dishCash');
  document.getElementById('dishPacks').closest('details').open=true;
  cash.tabIndex=-1;
  cash.focus({preventScroll:true});
  // Erst nach dem Layout der Varianten springen, sonst verdeckt die WebKit-Leiste den Preis.
  requestAnimationFrame(()=>{
   if(document.activeElement===cash)reveal(cash,document.getElementById('dishJumps').offsetHeight);
  });
  return true;
 }
 if(everydayQuestions&&part&&!window.foodReturn){
  const target=document.getElementById(part);
  if(target&&document.getElementById(id).contains(target)&&target.matches('.questionIndex h2,.kitchenQuestion h3')){
   reveal(target);
   return true;
  }
 }
 if(id==='beratung'&&!window.foodReturn){
  // Bestehende Verweise öffnen die passende Frage. Alle anderen bleiben lesbar.
  const nr=part==='kraft'?10:topicOrigin()==='gesundheit/diabetes'?12:topicOrigin()==='gesundheit/khk'?2:null;
  if(nr){
   const q=document.querySelector('#foodQuestions [data-question="'+nr+'"]');
   reveal(q.querySelector(part==='kraft'?'.kitchenTip h4':'h3'));
   return true;
  }
 }
 if(id==='etikett'&&part){
  const area=document.getElementById(part==='eigene'?'etikettVergleich':part);
  if(area&&document.getElementById('etikettenTool').contains(area)){
   // Das Etikett bleibt beim Lesen daneben stehen. Auf schmalen Geräten
   // springt die Nummer direkt zur passenden Erläuterung unter der Tabelle.
   if(area.matches('.et-note')&&innerWidth>900){
    const bounds=area.getBoundingClientRect();
    if(bounds.top>=visible&&bounds.bottom<=innerHeight){
     area.tabIndex=-1;
     area.focus({preventScroll:true});
     return true;
    }
   }
   reveal(area);return true;
  }
 }
 if(impact||['einstieg','abnehmen','wirkung'].includes(id)){
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  window.scrollTo(0,0);
  return true;
 }
 return key===r?.dest&&!!part&&katalog.jump(r);
}
shadow.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(!a||a.getRootNode()!==shadow||e.defaultPrevented||e.metaKey||e.shiftKey||e.altKey||e.ctrlKey||a.target||a.origin!==location.origin)return;
 e.preventDefault();
 if(a.classList.contains('previous')&&pageState()?.previous){history.back();return}
 if(a.classList.contains('return')&&pageState()?.from){history.back();return}
 const id=shadow.querySelector('article:not([hidden])')?.dataset.view;
 const from=a.dataset.route?.startsWith('quellen/')&&id&&id!=='quellen'?{id}:null;
 const list=a.closest('#directory')?$('explore').dataset.list:null;
 const query=a.closest('#explore .tabs')?$('search')?.value:undefined;
 const extraGraphs=!!a.closest('#explore .tabs')&&!!$('extraGraphs')?.checked;
 visitURL(new URL(a.href),{from,list,query,extraGraphs,originTopic:a.dataset.from,focusSearch:a.classList.contains('searchWay')});
});
// Werte pro Besuch. Preise, Vorrat und die eigene Mahlzeit gehören dagegen
// zur gesamten Sitzung und sollen auch nach einem Seitenwechsel aktuell bleiben.
const field=id=>document.getElementById(id).value;
const controls='select[id],input[id]:not([type="file"],[data-remember],[data-rate],[data-quote])';
const scrollBoxes='.flow,.scroll,#pfMatrix,#nutrientTable';
function readingRoot(id){
 return document.body.classList.contains('onGuide')?shadow.querySelector('article:not([hidden])'):document.getElementById(id);
}
window.foodReading=hash=>{
 const [id,part,chapter]=hash.slice(1).split('/');
 const root=readingRoot(id);
 const state={id,part,focus:[...shadow.querySelectorAll('main a')].indexOf(shadow.activeElement)};
 if(!root)return state;
 if(id==='kochbuch')state.book=window.cookReading();
 state.details=[...root.querySelectorAll('details')].map(e=>e.open);
 state.tables=[...root.querySelectorAll('[data-values]')].map(e=>[e.dataset.values,e.getAttribute('aria-expanded')==='true']);
 state.offsets=[...root.querySelectorAll(scrollBoxes)].map(e=>e.scrollLeft);
 if(returnTo)state.returnY=returnTo.y;
 if(id==='einstieg'&&chapter==='alltag'&&root.dataset.task==='gericht')state.kitchen={selected,ratio,people:$('portions').value,numbers:$('swapFigure').classList.contains('withNumbers')};
 if(id==='einstieg'&&chapter==='ernaehrung')state.basis=$('makrobild').querySelector('[aria-pressed=true]')?.dataset.basis;
 if(id==='visualisierungen'&&part)state.chart=explorer.snapshot();
 if(id==='gerichte')state.recipe={variant:+field('dishPick'),people:+field('dishPeople'),basis:field('dishBasis')};
 if(id==='portionen')state.profile={pfEco,pfFull,pfSort,pfDirection};
 if(id==='vergleich'){
  state.lines=curveOn.slice();
  state.dayRevision=window.foodieDay.revision();
 }
 if(id==='atlas')state.atlas={tab,sort,desc,page,spot};
 if(id==='ernaehrung')state.heatExpanded=heatExpanded;
 if(id==='preiswert'||id==='naehrstoffquellen')state.guideSelection=window.guideSelection(id);
 if(id==='preise')state.limit=priceLimit;
 if(id==='abnehmen')state.weight=weightPage.snapshot();
 if(id==='umwelt')state.point=selectedE;
 if(id==='umwelt'&&part==='chain')state.agri=window.agriSnapshot?.();
 if(id==='einstieg'&&part==='ausprobieren')state.quick={quickIndex,quickRatio};
 if(id==='ersatz')state.genericTitle=root.querySelector('h1').textContent===katalog.entries.get(id).title;
 if(root.id===id&&!['visualisierungen','kochbuch','etikett'].includes(id)){
  state.form=Object.fromEntries([...root.querySelectorAll(controls)].filter(e=>!['eur0','eur1','dailyK','dailyP'].includes(e.id)&&!e.closest('.proteinCalc'))
   .map(e=>[e.id,e.type==='checkbox'?e.checked:e.value]));
 }
 return state;
};
// Felder direkt setzen. Synthetische Eingabe-Ereignisse würden Standardmengen
// laden, Benutzervorgaben speichern oder einen neuen Verlaufseintrag anlegen.
window.prepareReading=state=>{
 for(const [id,value] of Object.entries(state.form||{})){
  // Zurück darf keine Angaben oder Tageswerte einer älteren Rechnung herstellen.
  if(state.id==='vergleich'&&state.dayRevision!==window.foodieDay.revision()&&['target','qaGrams','domain'].includes(id))continue;
  const input=document.getElementById(id);
  if(!input)continue;
  if(input.type==='checkbox')input.checked=value;
  else input.value=value;
 }
 for(const [key,expanded] of state.tables||[]){
  if(key)expanded?expandedComparisons.add(key):expandedComparisons.delete(key);
 }
 if(state.lines)curveOn.splice(0,curveOn.length,...state.lines);
 if(state.quick){quickIndex=state.quick.quickIndex;quickRatio=state.quick.quickRatio;quickDraw()}
 if(state.point!=null)selectedE=state.point;
};
window.restoreReading=state=>{
 const root=readingRoot(state.id);
 if(state.basis)$('makrobild').querySelector('[data-basis="'+state.basis+'"]')?.click();
 root.querySelectorAll('details').forEach((el,i)=>{
  if(state.details?.[i]!=null)el.open=state.details[i];
 });
 root.querySelectorAll('[data-values]').forEach((el,i)=>{
  const pair=state.tables?.[i];
  if(!pair||pair[0]!==el.dataset.values)return;
  el.setAttribute('aria-expanded',String(pair[1]));
  el.textContent=pair[1]?'Kurzvergleich':'Alle Werte';
 });
 root.querySelectorAll(scrollBoxes).forEach((el,i)=>el.scrollLeft=state.offsets?.[i]||0);
 if(state.returnY!=null&&proof)markReturn(state.returnY);
 sizeHeader();
 shadow.querySelectorAll('main a')[state.focus]?.focus({preventScroll:true});
 const listY=state.book?.fields?window.cookListOffset(state.book):null;
 window.scrollTo(0,listY??state.readingY);
 menuState();trackSection();
};
window.isFoodSection=key=>{
 if(katalog.entries.has(key))return true;
 const [id,part,group,section,...extra]=key.split('/');
 if(id==='einstieg'&&part==='kapitel'&&group==='wissen'&&!extra.length)
  return !section||['wissensgrafiken','alltagsfragen','selbst-rechnen'].includes(section);
 if(id==='einstieg'&&part==='kapitel'&&!extra.length)return Object.hasOwn(gruppen,group)&&(!section||gruppen[group].some(([name])=>name===section));
 return !group&&/^[a-zA-Z][\w-]*$/.test(part)&&!!document.getElementById(id)?.contains(document.getElementById(part));
};
const sharePage=shadow.querySelector('.sharePage');
if(sharePage){
 const share=document.getElementById('share');
 if(share)sharePage.onclick=()=>share.click();
 else sharePage.remove();
}

function showDailyPreview(){
 const d=window.foodieDay.get(),one=d.valid&&d.lo===d.hi;
 $('dayCaption').textContent=!d.valid?'Tageswerte offen':(d.example?'Beispiel pro Tag':'Dein Tag')+
  (d.scope==='Alltag ohne Training'?' · ohne Training':'');
 $('dayNumbers').textContent=d.valid?num(d.kcal,0)+' kcal · '+num(d.lo,0)+(one?'':'–'+num(d.hi,0))+' g Eiweiß ('+d.basis+')':'Angaben prüfen';
 $('dayGo').textContent=!d.valid?'Zum Rechner':d.example?'Bedarf berechnen':'Angaben ändern';
 $('dayExample').textContent=one?'Wie viel Tofu oder Hack liefert '+Math.round(d.lo/3)+' g Eiweiß?':'Wie viel Tofu oder Hack liefert die gleiche Menge Eiweiß?';
}
window.addEventListener('foodie-day',showDailyPreview);
showDailyPreview();
basics();
initPlanung(catalog,examples);
drawSiteMap();
linkGuide(shadow);
initNavigation();
document.body.classList.add('hasGuide');
window.showFoodie=(id,part)=>{
 if(id==='tagesplanung')window.prepareDayPlan?.();
 if(panel.open)panel.close();
 fold();
 resetProof();
 evidence.hidden=true;
 $('miniProof').hidden=true;
 compact.toggleAttribute('data-book',id==='kochbuch'&&!!window.cookTitle);
 compact.toggleAttribute('data-recipes',id==='kochbuch'&&!window.cookTitle);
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
 $('miniProof').hidden=evidence.hidden||compact.hasAttribute('data-book');
 return detailPage(id,part);
};
})(foods);
