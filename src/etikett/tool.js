;(()=>{
 'use strict';
 const root=document.getElementById('etikettenTool');
 if(!root)return;
 const $=id=>root.querySelector('#'+id);
 window.foodieEtikett=part=>{
  if(part==='eigene'&&active!==pairs.length){
   active=pairs.length;
   choose();
  }
  root.dispatchEvent(new CustomEvent('etikettZiel',{detail:part}));
  const detail=document.getElementById(part);
  root.querySelectorAll('.et-pin').forEach(pin=>{
   const selected=pin.hash.slice(1).split('/').pop()===part;
   if(selected)pin.setAttribute('aria-current','location');
   else pin.removeAttribute('aria-current');
  });
  root.querySelectorAll('.et-note').forEach(note=>note.classList.toggle('is-reading',note===detail));
  if(detail?.tagName==='DETAILS'&&root.contains(detail))detail.open=true;
 };

 const pairs=/* Produktpaare */[];
 // Die Referenzmengen beziehen sich ausschließlich auf die EU-Kennzeichnung.
 const keys={
  salt:['Salz','g',6,'Darin steckt auch natürlich vorkommendes Natrium. Nur einmal zählen.'],
  sodium:['Natrium','mg',null,'Salz und Natrium bezeichnen hier denselben Beitrag in zwei Einheiten.'],
  sugar:['Zucker','g',90,'Das ist Gesamtzucker. Wie viel davon zugesetzt wurde, bleibt meist offen.'],
  protein:['Eiweiß','g',50,'Die Menge allein sagt wenig über die einzelnen Aminosäuren aus.'],
  kcal:['Energie','kcal',2000,'Beachte die Menge, die du tatsächlich verwendest.'],
  fat:['Fett','g',70,'Vergleiche zusätzlich die gesättigten Fettsäuren und die Fettquellen in der Liste.'],
  sat:['Gesättigte Fettsäuren','g',20,'Dieser Anteil steckt schon im Gesamtfett.'],
  carbs:['Kohlenhydrate','g',260,'Zucker ist bereits enthalten. Ballaststoffe sind in der EU getrennt ausgewiesen, falls angegeben.'],
  fiber:['Ballaststoffe','g',null,'Die Angabe ist meist freiwillig. Ohne Wert bleibt die Menge offen.'],
  calcium:['Calcium','mg',800,'Bei Pflanzendrinks lohnt der Blick auf zugesetztes Calcium und den Gehalt im ganzen Glas.'],
  kj:['Energie','kJ',8400,'Kilojoule und Kilokalorien stehen für dieselbe Energie. Du musst sie nicht addieren.']
 };
 const specs=[
  {titles:['Original','Salzreduziert'], ids:['soy','light'], recipe:'sesam', dish:'Sesam-Ingwer-Tofu',
   why:'Bei beiden Kikkoman-Saucen steht Salz an vierter Stelle. Für 30 ml Sauce in einer Pfanne für zwei rechnest du mit 15 ml pro Person.'},
  {titles:['Original','Ohne Zucker'], ids:['sweet','plain'], recipe:'hafer', dish:'Apfelhafer',
   why:'Beide Alpro-Drinks liefern gleich viel Calcium. Beim Zucker lohnt sich der zweite Blick.'},
  {titles:['Cremig','Extra cremig'], ids:['skyr','cream'], recipe:'snack', dish:'Kichererbsen mit Currydip',
   why:'Beide Arla-Sorten heißen „Natur“. Mit Sahne enthält der Skyr mehr gesättigte Fettsäuren.'},
  {titles:['Produkt A','Produkt B'],why:'Trage einen Nährwert ein, bei Bedarf auch für ein zweites Produkt. Für weitere Zeilen wähle den nächsten Nährwert.'}
 ];
 const states=pairs.map(p=>({amount:String(p.portion),unit:p.unit,key:p.focus,per100:false,variant:1}));
 states.push({amount:'100',unit:'g',key:'salt',per100:false});
 let active=Number(root.querySelector('[data-et]').dataset.et);
 const custom=()=>active===pairs.length;
 const state=()=>states[active];
 // Einheiten getrennt führen. Werte in g und ml sind ohne bekannte Dichte nicht austauschbar.
 const own={g:{},ml:{}};
 const fmt=(v,d=2)=>Number(v.toFixed(9)).toLocaleString('de-DE',{maximumFractionDigits:d});
 const desc=k=>keys[k][0]+(k==='kcal'||k==='kj'?' ('+keys[k][1]+')':'');
 const unit=k=>keys[k][1];
 const factor=k=>k==='sodium'?400:1;
 const slot=k=>k==='sodium'?'salt':k;
 const blank=()=>({value:'',less:false,source:state().key});
 function num(raw){
  const v=raw.trim().replace(',','.');
  return /^(?:\d{1,6}(?:\.\d{0,6})?|\.\d{1,6})$/.test(v)?Number(v):null;
 }
 function quantity(){
  const raw=state().amount.trim();
  const v=num(raw);
  return v!=null&&v>=0.1&&v<=1000&&/^(?:\d+([.,]\d{0,2})?|[.,]\d{1,2})$/.test(raw)?v:null;
 }
 function scale(entry,n){
  return entry&&{...entry,n:entry.n*n};
 }
 function show(entry,k){
  if(!entry)return 'offen';
  const v=entry.n,d=k==='kj'||k==='kcal'||k==='sodium'||k==='calcium'?1:2;
  const small=10**-d;
  // Grenzwerte nur nach oben runden. Aus „unter“ wird kein Punktwert.
  if(v>0&&v<small)return '&lt; '+fmt(small,d)+' '+unit(k);
  return (entry.less?'&lt; '+fmt(Math.ceil(Number((v/small).toFixed(9)))*small,d):fmt(v,d))+' '+unit(k);
 }
 function dataRow(k){
  if(!custom())return pairs[active].products.map(product=>{
   const n=product[slot(k)];
   return n==null?null:{n:n*factor(k)};
  });
  const row=own[state().unit][slot(k)]||[];
  return [0,1].map(i=>{
   const e=row[i];
   if(!e||!e.value.trim())return null;
   const v=num(e.value);
   const max=unit(e.source)==='g'?(state().unit==='g'?100:200):e.source==='sodium'?40000:100000;
   return v==null||v>max||(e.less&&v===0)?null:{n:v*factor(k)/factor(e.source),less:e.less};
  });
 }
 function result(k,q){
  const row=dataRow(k);
  return row.map(e=>scale(e,q/100));
 }
 function setBasis(){
  const s=state(), amount=quantity();
  $('etBasis').setAttribute('aria-pressed',String(s.per100));
  $('etBasis').textContent=s.per100?'Zur eigenen Portion':'Je 100 '+s.unit+' vergleichen';
  $('etAmount').setAttribute('aria-invalid',String(amount==null));
 }
 function warning(k){
  if(!custom())return '';
  const row=own[state().unit][slot(k)]||[];
  const valid=dataRow(k);
  const invalid=row.map((v,i)=>v.value.trim()&&!valid[i]);
  root.querySelectorAll('[data-et-input]').forEach((el,i)=>el.setAttribute('aria-invalid',String(!!invalid[i])));
  if(invalid.some(Boolean))return 'Bitte prüfe die Eingabe. Trage eine plausible Zahl ohne Einheit ein.';
  for(const [total,part] of [['fat','sat'],['carbs','sugar']]){
   const whole=dataRow(total),inside=dataRow(part);
   if(inside.some((v,i)=>v&&!v.less&&whole[i]&&(v.n>whole[i].n||(whole[i].less&&v.n===whole[i].n))))
    return 'Prüfe deine Tabelle. '+keys[part][0]+' können als Teilmenge höchstens so viel wie '+keys[total][0]+' ausmachen.';
  }
  return '';
 }
 // Zwei konkrete Packungen sind keine Preisänderung für die ganze Datenbank.
 const packs=new Map();
 function packRow(){
  const key=active+'-'+state().unit;
  if(!packs.has(key))packs.set(key,[{},{}]);
  return packs.get(key);
 }
 function drawPacks(){
  const box=$('etPackages'),u=state().unit;
  box.innerHTML=specs[active].titles.map((title,i)=>`<fieldset>
   <legend>${title}</legend>
   <label>Preis in €<input inputmode="decimal" autocomplete="off" maxlength="10" data-pack="price"></label>
   <label>Inhalt in ${u}<input inputmode="decimal" autocomplete="off" maxlength="10" data-pack="size"></label>
   <output></output>
  </fieldset>`).join('');
  [...box.children].forEach((el,i)=>{
   const row=packRow()[i];
   for(const input of el.querySelectorAll('input')){
    const k=input.dataset.pack;
    input.value=row[k]||'';
    input.oninput=()=>{row[k]=input.value;packResults()};
   }
  });
  packResults();
 }
 function packResults(){
  const u=state().unit,portion=quantity();
  $('etPackBasis').textContent=portion==null?'Portion eingeben ↑':'Portion ändern · '+fmt(portion)+' '+u+' ↑';
  const money=n=>n>0&&n<.005?'< 0,01 €':n.toLocaleString('de-DE',{style:'currency',currency:'EUR'});
  packRow().forEach(({price='',size=''},i)=>{
   const p=num(price),m=num(size);
   const out=$('etPackages').children[i].querySelector('output');
   out.textContent=!price&&!size?'':p==null||!(m>0)?'Preis und Inhalt prüfen.':
    money(p*1000/m)+' je '+(u==='ml'?'Liter':'kg')+(portion==null?'':' · '+money(p*portion/m)+' für '+fmt(portion)+' '+u);
  });
 }
 function drawResult(){
  packResults();
  const s=state(),k=s.key,labels=specs[active].titles;
  const q=s.per100?100:quantity();
  setBasis();
  const invalid=warning(k);
  $('etFull').hidden=q==null||!!invalid;
  $('etTransfer').hidden=custom()||s.per100||q==null;
  if(invalid||q==null){
   $('etResult').textContent=invalid||'Wähle eine Portion zwischen 0,1 und 1.000 '+s.unit+' mit bis zu zwei Nachkommastellen.';
   $('etTable').textContent=$('etFollow').textContent='';
   return;
  }
  drawSummary(s,k,q,labels);
  const basis=fmt(q)+' '+s.unit;
  const rows=['kj','kcal','fat','sat','carbs','sugar','fiber','protein','salt','sodium','calcium'];
  const names={sat:'davon gesättigt',sugar:'davon Zucker',sodium:'Natrium'};
  const cells=rows.map(key=>{
   const entries=result(key,q);
   if(custom()&&k!==key&&!entries.some(Boolean))return '';
   const name=names[key]||desc(key);
   const title=custom()?name:`<button type="button" data-et-key="${key}" aria-pressed="${key===k}" aria-controls="etResult etFollow">${name}</button>`;
   return `<tr${key===k?' class="et-chosen"':''}><th scope="row">${title}</th>${entries.map(v=>'<td>'+show(v,key)+'</td>').join('')}</tr>`;
  }).join('');
  $('etTable').innerHTML=`<table><thead><tr><th scope="col">Je ${basis}</th>${labels.map(t=>'<th scope="col">'+t+'</th>').join('')}</tr></thead><tbody>${cells}</tbody></table>
  <p>Wert je 100&nbsp;${s.unit} × ${fmt(q)} ÷ 100. Erst am Ende gerundet. „Offen“ bedeutet, dass hier keine Angabe vorliegt.</p>
  <p>1&nbsp;g Salz entspricht 400&nbsp;mg Natrium. Natrium in mg geteilt durch 400 ergibt Salz in g. <a href="#etikett/etikettTabelle">Was die Tabelle zeigt</a></p>`;
  if(!custom()&&!s.per100){
   const spec=specs[active];
   $('etCook').textContent=fmt(q)+' '+s.unit+' je Portion im Rezept verwenden →';
   const product=spec.ids[s.variant],basic='#kochbuch/'+spec.recipe;
   const preset=window.publicIngredient?.(spec.recipe,product,String(q));
   $('etCook').setAttribute('href',preset?basic+'/'+product+'/'+q:basic);
   $('etCook').onclick=preset?null:e=>window.cookFromLabel?.(e,spec.recipe,product,q);
  }
 }
 function drawSummary(s,k,q,labels){
  const both=result(k,q);
  const cap=keys[k][2];
  const comparable=both.every(v=>v&&!v.less);
  const delta=comparable?both[1].n-both[0].n:0;
  let context='';
  if(k==='salt'||k==='sodium'){
   const other=k==='salt'?'sodium':'salt';
   context=`<p>${keys[other][0]} je ${fmt(q)} ${s.unit} · ${result(other,q).map(v=>show(v,other)).join(' bzw. ')}</p>`;
  }
  const values=both.map((entry,i)=>`<div><span>${labels[i]}</span><strong>${show(entry,k)}</strong></div>`).join('');
  let message='';
  if(comparable){
   message=delta===0?'Bei gleicher Menge sind beide Angaben gleich.':labels[1]+' liefert '+show({n:Math.abs(delta)},k)+' '+(delta<0?'weniger':'mehr')+' '+keys[k][0]+'.';
  } else if(both.some(e=>e?.less)){
   message='„Unter“ ist eine Grenze. Der genaue Unterschied bleibt offen.';
  } else if(!both.some(Boolean))message=custom()?'Fülle mindestens ein Feld aus.':'Für diesen Wert fehlen beide Angaben.';
  else message='Für den Vergleich fehlt eine Angabe.';
  if(cap&&both.some(Boolean)){
   const shares=both.map(e=>{
    if(!e)return 'offen';
    const share=e.n*100/cap;
    if(share>0&&share<0.1)return '&lt; 0,1 %';
    return (e.less?'&lt; '+fmt(Math.ceil(share*10)/10,1):fmt(share,1))+' %';
   });
   const shareText=both.every(Boolean)?shares.join(' und '):shares[both[0]?0:1];
   context+=`<p>${shareText} der <a href="#etikett/etikettReferenz">EU-Referenz</a> von ${fmt(cap,0)} ${unit(k)}. <a href="#etikett/etikettTag">Was gilt im Alltag?</a></p>`;
  }
  const basis=fmt(q)+' '+s.unit;
  $('etResult').innerHTML=`<b>${keys[k][0]} je ${basis}</b><div class="et-values">${values}</div><b>${message}</b>`;
  $('etFollow').innerHTML=(both.some(Boolean)?context:'')+'<p>'+keys[k][3]+'</p>';
  return message;
 }
 function manual(){
  const {key:k,unit:u}=state();
  const info=own[u][slot(k)]??=[blank(),blank()];
  $('etPrompt').textContent=keys[k][0]+' in '+unit(k)+' je 100 '+u;
  $('etEntries').innerHTML=info.map((entry,i)=>{
   const name=specs[active].titles[i];
   return `<div><label for="etRaw${i}">${name}</label><div class="et-entry">
   <button type="button" aria-label="Weniger als, ${name}" data-et-less="${i}" aria-pressed="${entry.less}">${entry.less?'&lt;':'='}</button>
   <input type="text" inputmode="decimal" autocomplete="off" maxlength="13" id="etRaw${i}" aria-describedby="etPrompt" data-et-input="${i}"></div></div>`;
  }).join('');
  info.forEach((entry,i)=>{
   const el=$('etRaw'+i), n=num(entry.value);
   el.value=n==null||entry.source===k?entry.value:String(+(n*factor(k)/factor(entry.source)).toFixed(9)).replace('.',',');
   el.oninput=()=>{
    entry.value=el.value;
    entry.source=k;
    drawResult();
   };
   const button=root.querySelector('[data-et-less="'+i+'"]');
   button.onclick=()=>{
    entry.less=!entry.less;
    button.setAttribute('aria-pressed',String(entry.less));
    button.textContent=entry.less?'<':'=';
    drawResult();
   };
  });
 }
 function choose(){
  const s=state(),spec=specs[active];
  root.querySelectorAll('[data-et]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.et)===active)));
  $('etHint').textContent=spec.why;
  drawPacks();
  $('etUnit').textContent='Portion in '+s.unit;
  $('etAmount').value=s.amount;
  $('etKey').value=s.key;
  $('etCustom').hidden=!custom();
  $('etTableHint').hidden=custom();
  $('etProof').hidden=custom();
  if(custom())manual();
  else{
   const p=pairs[active];
   $('etLabels').innerHTML=p.products.map(x=>`<p><a href="${x.url}">${x.name} ↗</a><br>${x.ingredients} ${x.notes}</p>`).join('')+
    `<p class="et-quiet">Herstellerangaben vom ${p.checked.split('-').reverse().join('.')}. Vergleiche die Packung vor Ort. ${active===1?'Bei „Ohne Zucker“ weicht der Prozentwert online ab. Die absolute Angabe von 120 mg je 100 ml entspricht 15 % des EU-Bezugswerts.':''}</p>`;
   $('etDish').textContent='Im Rezept ausprobieren · '+spec.dish;
   $('etVariant').innerHTML=p.products.map((x,i)=>`<option value="${i}">${spec.titles[i]}</option>`).join('');
   $('etVariant').value=String(s.variant);
  }
  drawResult();
 }
 // Die Tabelle zeigt gleichzeitig die Auswahl und die beiden Werte.
 $('etTable').onclick=e=>{
  const button=e.target.closest('[data-et-key]');
  if(!button)return;
  // Dabei ändern sich weder Produkte noch Portion. Die Zeilen und den
  // Fokus beibehalten, damit WebKit nicht zum Seitenende springt.
  const s=state(),q=s.per100?100:quantity();
  s.key=button.dataset.etKey;
  $('etKey').value=s.key;
  const message=drawSummary(s,s.key,q,specs[active].titles);
  for(const entry of $('etTable').querySelectorAll('[data-et-key]')){
   entry.setAttribute('aria-pressed',String(entry===button));
   entry.closest('tr').classList.toggle('et-chosen',entry===button);
  }
  $('etTable').querySelector('.et-inline')?.remove();
  const extra=document.createElement('tr');
  extra.className='et-inline';
  extra.innerHTML=`<td colspan="3"><strong>${message}</strong> ${keys[s.key][3]} <a href="#etikett/etResult">Zur Berechnung ↑</a></td>`;
  button.closest('tr').after(extra);
  // Bei der letzten sichtbaren Zeile darf die Fußnavigation den Hinweis
  // nicht abdecken. Nur so weit scrollen, wie dafür nötig ist.
  if(extra.offsetHeight)extra.scrollIntoView({block:'nearest',inline:'nearest'});
 };
 $('etKey').innerHTML=Object.keys(keys).map(k=>`<option value="${k}">${desc(k)}</option>`).join('');
 root.querySelectorAll('[data-et]').forEach(button=>button.onclick=()=>{
  active=Number(button.dataset.et);
  choose();
 });
 $('etKey').onchange=()=>{
  state().key=$('etKey').value;
  if(custom())manual();
  drawResult();
 };
 $('etAmount').oninput=()=>{
  state().amount=$('etAmount').value;
  state().per100=false;
  drawResult();
 };
 $('etBasis').onclick=()=>{
  state().per100=!state().per100;
  drawResult();
 };
 $('etCustomUnit').onchange=()=>{
  state().unit=$('etCustomUnit').value;
  choose();
 };
 $('etClear').onclick=()=>{
  own.g={};own.ml={};
  for(const u of ['g','ml'])packs.delete(pairs.length+'-'+u);
  choose();
  $('etRaw0').focus();
 };
 $('etVariant').onchange=()=>{
  state().variant=Number($('etVariant').value);
  drawResult();
 };
 choose();
})();
