// Eine Auswahl, drei bestehende Rechenwege. Eigene Mengen bleiben im Tab.
(()=>{
 const labels={portionen:'Gleiche Portion',vergleich:'Gleich viel Eiweiß',tausch:'Eigene Mengen'};
 const views={};
 const sameIds=(a,b)=>a.length===b.length&&a.every((id,i)=>id===b[i]);
 const selected=key=>{
  if(key==='tausch')return pair('swap').map(f=>f.id);
  if(key==='portionen')return [+$('portionFirst').value,+$('pfTo').value];
  return [...new Set(curveOn.flatMap((on,i)=>on?[+$('pick'+i).value]:[]))].slice(0,2);
 };
 const groupOf=ids=>Object.entries(portionGroups).find(([,g])=>ids.every(id=>g.ids.includes(id)));
 const active=()=>foodLocation.hash.slice(1).split('/')[0];
 let own=null;
 function update(key){
  const view=views[key];
  if(!view||active()!==key)return;
  const ids=selected(key),valid=new Set(ids).size===2;
  const group=valid&&groupOf(ids);
  const canProtein=valid&&ids.every(id=>find(id).p>0);
  const message=!valid?'Wähle zwei verschiedene Lebensmittel.':
   !group?'Für den Portionsvergleich brauchst du zwei Nahrungsmittel derselben Gruppe. Mit eigenen Mengen kannst du beide frei wählen.':
   key==='vergleich'&&curveOn.filter(Boolean).length>2?'Die ersten beiden sichtbaren Nahrungsmittel wechseln mit.':'';
  view.hint.textContent=message+(valid&&!canProtein?' Für gleich viel Eiweiß brauchen beide Nahrungsmittel einen Eiweißwert über null.':'');
  view.hint.hidden=!view.hint.textContent;
  for(const button of view.bar.children){
   const dest=button.dataset.basis;
   const disabled=dest!==key&&(!valid||dest==='vergleich'&&!canProtein||dest==='portionen'&&!group);
   button.setAttribute('aria-disabled',String(disabled));
   if(disabled)button.removeAttribute('href');
   else if(dest!==key){
    const [a,b]=ids;
    if(dest==='portionen'){
     const [name,g]=group;
     const m=$('pfGroup').value===name&&pfWeight()||g.m;
     button.href=transferURL('portionen/'+name,'vergleich',[a,b,m,pfEco?'umwelt':'werte']);
    }else if(dest==='vergleich'&&group)button.href=transferURL('vergleich','paar',ids);
    else if(dest==='tausch'&&key==='portionen')button.href=transferURL('tausch','paar',[...ids,pfWeight()]);
    else button.href=urlOf('#'+dest);
   }
  }
 }
 function change(key,dest){
  const ids=selected(key);
  if(key==='tausch'){
   const amounts=pair('swap').map(f=>f.m);
   if(amounts.every(Boolean))own={ids,amounts};
  }
  if(dest==='tausch'){
   const fallback=key==='portionen'?pfWeight():groupOf(ids)?.[1].m;
   const remembered=own&&sameIds(ids,own.ids);
   const amounts=remembered?own.amounts:ids.map(id=>fallback||find(id).m);
   if(key==='portionen'&&!remembered)visitURL(new URL(transferURL('tausch','paar',[...ids,fallback]),location.href));
   else{
    visit('#tausch');
    loadPair('swap',ids[0],amounts[0],ids[1],amounts[1],false);
   }
  }else if(dest==='vergleich'){
   if(groupOf(ids)){
    visitURL(new URL(transferURL('vergleich','paar',ids),location.href));
    return;
   }
   visit('#vergleich');
   const third=[+$('pick2').value,...prot.map(f=>f.id)].find(id=>!ids.includes(id));
   $('pickPreset').value='custom';
   [...ids,third].forEach((id,i)=>{$('pick'+i).value=id;curveOn[i]=i<2});
   compare();
  }else{
   const [name,g]=groupOf(ids),m=$('pfGroup').value===name&&pfWeight()||g.m;
   visitURL(new URL(transferURL('portionen/'+name,'vergleich',[...ids,m,pfEco?'umwelt':'werte']),location.href));
  }
  update(dest);
 }
 for(const key of Object.keys(labels)){
  const section=$(key),bar=document.createElement('nav'),hint=document.createElement('p');
  bar.className='basisSwitch';bar.setAttribute('aria-label','Lebensmittel vergleichen nach Bezugsgröße');
  hint.className='basisHint';hint.hidden=true;hint.setAttribute('role','status');
  views[key]={bar,hint};
  for(const [dest,title] of Object.entries(labels)){
   const a=document.createElement(dest===key?'strong':'a');
   a.textContent=title;a.dataset.basis=dest;
   if(dest===key)a.setAttribute('aria-current','page');
   else{
    a.href=urlOf('#'+dest);
    a.onclick=e=>{
     if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
     e.preventDefault();
     if(a.getAttribute('aria-disabled')!=='true')change(key,dest);
    };
   }
   bar.append(a);
  }
  section.querySelector('h1').after(bar,hint);
 }
 window.updateBasis=update;
 update(active());
})();
