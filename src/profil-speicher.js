// Vom Einkaufsprofil unabhängig. Nur der Knopf im Rechner schreibt Eingaben.
// Eine neue App-Version berechnet beim Öffnen alle Ergebnisse erneut.
function initProfileMemory(recalculate){
 const key='foodie.bedarf.v1';
 const fields=['fxAge','fxHeight','fxMass','fxSex','fxActivity','fxTraining','fxGoal'].map(id=>$(id));
 const save=$('daySave'),forget=$('dayForget'),status=$('dayStorageStatus');
 const snapshot=()=>Object.fromEntries(fields.map(f=>[f.id,f.value]));
 let saved=null,hasCopy=false,blocked=false,notice='';
 function parse(raw){
  const values=JSON.parse(raw);
  if(!values||typeof values!=='object'||Array.isArray(values)||Object.keys(values).length!==fields.length)return null;
  for(const field of fields){
   const value=values[field.id];
   if(typeof value!=='string'||value===''||value.length>20)return null;
   // Erst die komplette Kopie prüfen, bevor das Formular etwas übernimmt.
   const copy=field.cloneNode(true);
   copy.value=value;
   if(copy.value!==value||!copy.validity.valid)return null;
  }
  return values;
 }
 function update(){
  const same=saved&&fields.every(f=>f.value===saved[f.id])&&!$('fxRisk').checked;
  const valid=window.foodieDay.get().valid;
  const message=blocked?'Der Browserspeicher ist gesperrt. Änderungen gelten nur bis zum Neuladen.':
   notice||(same?'Beim nächsten Öffnen lädt Foodie diese Angaben.':
   saved?'Beim nächsten Öffnen gelten wieder die gespeicherten Angaben.':
   valid?'Ohne Speichern gelten deine Angaben bis zum Neuladen.':'Für diese Angaben lässt sich kein Profil speichern.');
  if(status.textContent!==message)status.textContent=message;
  save.disabled=blocked||!valid||!!same;
  save.textContent=same?'Gespeichert ✓':saved?'Änderungen speichern':'Auf diesem Gerät speichern';
  forget.hidden=!hasCopy;
  $('daySaved').hidden=!same;
 }
 function read(restore){
  let raw;
  saved=null;
  blocked=false;
  notice='';
  try{raw=window.localStorage.getItem(key)}
  catch{blocked=true;return}
  hasCopy=raw!==null;
  if(!hasCopy)return;
  try{saved=parse(raw)}catch{saved=null}
  if(!saved)damaged();
  else if(restore)for(const f of fields)f.value=saved[f.id];
 }
 function damaged(){
  saved=null;
  notice='Gespeicherte Angaben ungültig. Bitte neu speichern oder löschen.';
 }
 save.onclick=()=>{
  // Erneut prüfen, auch bei vom Browser ausgefüllten Feldern.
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
 forget.onclick=()=>{
  try{
   window.localStorage.removeItem(key);
   saved=null;hasCopy=false;
   notice='Gespeicherte Angaben gelöscht. Deine Eingaben bleiben bis zum Neuladen in diesem Tab.';
  }catch{notice='Löschen fehlgeschlagen. Prüfe die Website-Daten in deinem Browser.'}
  update();
  (save.disabled?$('fxAge'):save).focus({preventScroll:true});
 };
 // Andere Tabs dürfen das laufende Beispiel oder einen Kochvorgang nicht ändern.
 window.addEventListener('storage',e=>{
  if(e.key!==key&&e.key!==null)return;
  read(false);
  if(!notice)notice=hasCopy?'In einem anderen Tab gespeichert. Zum Übernehmen neu laden.':'Die gespeicherten Angaben wurden gelöscht.';
  update();
 });
 function edited(){notice=''}
 for(const f of [...fields,$('fxRisk')]){
  f.autocomplete='off';
  f.addEventListener('input',edited);
 }
 read(true);
 return {update,damaged,hasProfile:()=>!!saved,edited};
}
