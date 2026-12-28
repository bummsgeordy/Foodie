// Vom Einkaufsprofil unabhängig. Nur der Speicherknopf schreibt in den Browser.
// Browser und Datei enthalten sieben Eingaben und die Eiweißwahl, keine Ergebnisse und
// keine medizinische Kontrollfrage. Die Berechnung verwendet die aktuellen Regeln.
function initProfileMemory(recalculate){
 const key='foodie.bedarf.v1',maxSize=4096;
 const fields=['fxAge','fxHeight','fxMass','fxSex','fxActivity','fxTraining','fxGoal','fxProteinBasis'].map(id=>$(id));
 const save=$('daySave'),restore=$('dayRestore'),forget=$('dayForget'),status=$('dayStorageStatus');
 const download=$('dayExport'),choose=$('dayImport'),picker=$('dayFile'),feedback=$('dayFileStatus');
 const risk=$('fxRisk'),diabetes=$('fxDiabetes');
 const protectedProfile=()=>risk.checked||diabetes.checked;
 const valueOf=f=>f.type==='checkbox'?String(Number(f.checked)):f.value;
 const migrated=new WeakSet();
 const snapshot=()=>Object.fromEntries(fields.map(f=>[f.id,valueOf(f)]));
 const apply=values=>{
  for(const f of fields){
   if(f.type==='checkbox')f.checked=values[f.id]==='1';
   else f.value=values[f.id];
  }
 };
 let saved=null,hasCopy=false,blocked=false,notice='',request=0;
 function parse(raw){
  if(!raw||raw.length>maxSize)return null;
  let values;
  try{values=JSON.parse(raw)}catch{return null}
  if(!values||typeof values!=='object'||Array.isArray(values))return null;
  // Bei alten Profilen ohne Eiweißwahl ist die DGE voreingestellt. Das gilt
  // zunächst nur im Speicher. Versteckte Felder haben keine HTML-Validierung.
  if(!Object.hasOwn(values,'fxProteinBasis'))values.fxProteinBasis='dge';
  if(Object.keys(values).length!==fields.length||!['dge','author'].includes(values.fxProteinBasis))return null;
  // Alte Profile nutzten Option 2 für den separaten PAL-Zuschlag.
  if(values.fxTraining==='2'){
   values.fxTraining='0';
   migrated.add(values);
  }
  if(values.fxGoal==='2')values.fxGoal='0'; // Früher „Kraft und Leistung“, ohne eigenen Faktor.
  if(!['0','1'].includes(values.fxTraining))return null;
  for(const field of fields){
   if(!Object.hasOwn(values,field.id))return null;
   const value=values[field.id];
   if(typeof value!=='string'||value===''||value.length>20)return null;
   // Erst die komplette Kopie prüfen, bevor das Formular etwas übernimmt.
   if(field.type==='checkbox')continue;
   const copy=field.cloneNode(true);
   copy.value=value;
   if(copy.value!==value||!copy.validity.valid)return null;
  }
  return values;
 }
 const calculationNotice=()=>window.foodieDay.get().valid?'Dein Tagesbedarf wurde neu berechnet.':'Die Eingaben bleiben erhalten. Die persönlichen Tagesanteile sind nach den aktuellen Regeln offen.';
 function update(){
  const same=saved&&!migrated.has(saved)&&fields.every(f=>valueOf(f)===saved[f.id])&&!protectedProfile();
  const valid=window.foodieDay.get().valid;
  const message=protectedProfile()?'Mit aktivem Sicherheitshinweis sind Speichern und Laden gesperrt.':
   blocked?'Der Browserspeicher ist gesperrt. Dateien kannst du weiterhin lokal speichern und laden.':
   notice||(migrated.has(saved)?'Dein früherer Sportzuschlag entfällt. Prüfe bitte die Aktivität inklusive Sport und speichere bei Bedarf neu.':
   same&&!valid?calculationNotice():same?'Beim nächsten Öffnen lädt Foodie diese Angaben.':
   saved?'Beim nächsten Öffnen gelten wieder die gespeicherten Angaben.':
   valid?'Ohne Speichern gelten deine Angaben bis zum Neuladen.':'Für diese Angaben lässt sich kein Profil speichern.');
  if(status.textContent!==message)status.textContent=message;
  save.disabled=blocked||!valid||!!same;
  save.textContent=same?'Gespeichert ✓':saved?'Änderungen speichern':'Auf diesem Gerät speichern';
  restore.hidden=!saved;
  restore.disabled=protectedProfile()||!!same;
  download.disabled=!valid;
  choose.disabled=protectedProfile();
  forget.hidden=!hasCopy;
  $('daySaved').hidden=!same;
 }
 function read(restoreOnStart){
  let raw;
  saved=null;
  hasCopy=false;
  blocked=false;
  notice='';
  try{raw=window.localStorage.getItem(key)}
  catch{blocked=true;return}
  hasCopy=raw!==null;
  if(!hasCopy)return;
  saved=parse(raw);
  if(!saved)damaged();
  else if(restoreOnStart)apply(saved);
 }
 function damaged(){
  saved=null;
  notice='Gespeicherte Angaben ungültig. Bitte neu speichern oder löschen.';
 }
 // Erst die Kombination mit den Schutzregeln des Rechners prüfen. Bei einem
 // Fehler bleiben auch individuell geänderte Ziele in anderen Rechnern erhalten.
 function load(values){
  if(!values||protectedProfile())return false;
  const previous=snapshot();
  apply(values);
  let valid=false;
  try{valid=recalculate(true)}
  finally{if(!valid)apply(previous)}
  if(!valid)return false;
  recalculate();
  return true;
 }
 function edited(){
  // Eine noch nicht fertig gelesene Datei darf keine neuere Eingabe ersetzen.
  request++;
  notice='';
  feedback.textContent='';
 }
 save.onclick=()=>{
  // Erneut prüfen, auch bei vom Browser ausgefüllten Feldern.
  edited();
  recalculate();
  if(save.disabled)return;
  const values=snapshot();
  try{
   window.localStorage.setItem(key,JSON.stringify(values));
   saved=values;hasCopy=true;
   notice='';
  }catch{notice='Speichern fehlgeschlagen. Prüfe den freien Speicher und die Browsereinstellungen.'}
  update();
 };
 restore.onclick=()=>{
  edited();
  read(false);
  if(saved){
   if(load(saved))notice=migrated.has(saved)?'':'Gespeicherte Angaben übernommen. '+calculationNotice();
   else if(!protectedProfile())damaged();
  }else if(!notice)notice='Keine gespeicherten Angaben gefunden.';
  update();
  status.tabIndex=-1;
  status.focus({preventScroll:true});
 };
 forget.onclick=()=>{
  edited();
  try{
   window.localStorage.removeItem(key);
   saved=null;hasCopy=false;
   notice='Im Browser gelöscht. Deine Eingaben bleiben bis zum Neuladen in diesem Tab. Gespeicherte Dateien löschst du selbst.';
  }catch{notice='Löschen fehlgeschlagen. Prüfe die Website-Daten in deinem Browser.'}
  update();
  (save.disabled?$('fxAge'):save).focus({preventScroll:true});
 };
 // Die Datei entsteht direkt aus dem aktuellen Formular, auch bei gesperrtem
 // Browserspeicher. Fester Name ohne Angaben zur Person.
 download.onclick=()=>{
  edited();
  recalculate();
  if(download.disabled)return;
  try{
   const blob=new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'});
   const url=URL.createObjectURL(blob);
   const link=document.createElement('a');
   link.download='foodie-bedarf.json';
   link.href=url;
   document.body.append(link);
   try{link.click()}finally{
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
   }
   feedback.textContent='Mit „Datei laden“ kannst du die gespeicherten Angaben wieder übernehmen.';
  }catch{feedback.textContent='Datei konnte nicht erstellt werden. Prüfe die Download-Einstellungen deines Browsers.'}
 };
 choose.onclick=()=>picker.click();
 picker.oninput=event=>event.stopPropagation();
 picker.onchange=async event=>{
  event.stopPropagation();
  const file=picker.files[0];
  picker.value='';
  if(!file||protectedProfile())return;
  const id=++request;
  feedback.textContent='';
  let values;
  // Ein Profil umfasst weniger als 300 Bytes. Große und fremde Dateien
  // werden verworfen. Dateinamen und Inhalte nie in der Meldung ausgeben.
  if(file.size>0&&file.size<=maxSize){
   try{values=parse(await file.text())}
   catch{
    if(id===request)feedback.textContent='Die Datei ließ sich nicht lesen. Bitte wähle sie erneut aus.';
    return;
   }
  }
  if(id!==request||protectedProfile())return;
  if(!load(values)){
   feedback.textContent='Die Angaben passen nicht zum Bedarfsrechner. Wähle eine gültige Foodie-Profildatei (.json). Deine Eingaben bleiben erhalten.';
   return;
  }
  notice='';
  update();
  feedback.textContent='Datei übernommen. '+(migrated.has(values)?'Bitte prüfe die Aktivität einschließlich Sport. Der separate Zuschlag entfällt.':calculationNotice());
 };
 // Andere Tabs dürfen das laufende Beispiel oder einen Kochvorgang nicht ändern.
 window.addEventListener('storage',e=>{
  if(e.key!==key&&e.key!==null)return;
  read(false);
  if(!notice)notice=hasCopy?'In einem anderen Tab gespeichert. Mit „Gespeicherte Angaben laden“ übernehmen.':'Die gespeicherten Angaben wurden gelöscht.';
  update();
 });
 for(const f of [...fields,risk,diabetes]){
  f.autocomplete='off';
  f.addEventListener('input',edited);
 }
 read(true);
 return {update,damaged,hasProfile:()=>!!saved,edited};
}
