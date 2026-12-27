// Das Angebot ist klein und einmalig. Unter „Übersicht“ bleibt die Hilfe erreichbar.
(()=>{
 const dialog=$('appDialog'),offer=$('appOffer'),menu=$('appMenu'),platform=$('appPlatform');
 try{setup()}catch{
  // Installationshilfe und Updateprüfung dürfen die Seite nicht blockieren.
  if(offer)offer.hidden=true;
  if(menu)menu.hidden=true;
 }
 function setup(){
 if(!window.isSecureContext||!('serviceWorker' in navigator)||location.protocol==='file:')return;
 let sw;
 try{sw=navigator.serviceWorker}catch{return}
 if(!sw?.addEventListener||!sw.register)return;
 const guide={
  ios:['Öffne Foodie in Safari. Tippe auf „Teilen“, je nach Ansicht zuerst auf „Mehr“.','Wähle „Zu Home-Bildschirm hinzufügen“. Fehlt der Eintrag, schau unter „Aktionen bearbeiten“ nach.','Aktiviere „Als Web-App öffnen“, falls angeboten, und tippe auf „Hinzufügen“.'],
  android:['Öffne Foodie in Chrome und tippe oben rechts auf ⋮.','Wähle „Installieren und Verknüpfung erstellen“ oder „Zum Startbildschirm hinzufügen“.','Tippe auf „Installieren“ und bestätige.'],
  firefox:['Öffne Foodie in Firefox und tippe auf ⋮.','Tippe auf „Installieren“ und bestätige das Hinzufügen zum Startbildschirm.'],
  mac:['Öffne Foodie in Safari ab macOS Sonoma 14.','Wähle „Ablage“ und dann „Zum Dock hinzufügen“.','Bestätige mit „Hinzufügen“.'],
  chrome:['Öffne Foodie in Chrome und klicke rechts in der Adressleiste auf das Installationssymbol.','Alternativ findest du „Seite als App installieren“ im Menü ⋮ unter „Streamen, speichern und teilen“.','Bestätige die Installation.'],
  edge:['Öffne Foodie in Microsoft Edge. Klicke oben rechts auf … und wähle „Apps“, gegebenenfalls unter „Weitere Tools“.','Wähle „Diese Website als App installieren“ und bestätige.'],
  other:['Suche im Browsermenü nach „Installieren“ oder „Zum Startbildschirm hinzufügen“.','Fehlt diese Option, öffne Foodie in Safari auf dem iPhone, in Chrome oder in Edge. Oben kannst du die passende Anleitung wählen.']
 };
 const ua=navigator.userAgent;
 const ios=/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
 platform.value=ios?'ios':/Android/.test(ua)?(/Firefox/.test(ua)?'firefox':/Chrome/.test(ua)&&!/EdgA|SamsungBrowser|OPR/.test(ua)?'android':'other'):
  /Edg\//.test(ua)?'edge':/Chrome\//.test(ua)&&!/OPR\//.test(ua)?'chrome':
  /Macintosh/.test(ua)&&/Safari\//.test(ua)?'mac':'other';
 platform.onchange=()=>{
  $('appSteps').replaceChildren(...guide[platform.value].map(step=>{
   const li=document.createElement('li');li.textContent=step;return li;
  }));
 };
 platform.onchange();
 const seenKey='foodie-app-intro-v1';
 let standalone=navigator.standalone===true||!!window.matchMedia?.('(display-mode: standalone)').matches;
 let intro=!standalone,installEvent=null,reg=null,lastCheck=0,update=null,paused=false;
 try{intro=intro&&!localStorage.getItem(seenKey);if(intro)localStorage.setItem(seenKey,'1')}catch{}
 const state=text=>$('appState').textContent=text;
 const feedback=text=>$('appFeedback').textContent=text;
 const offline='Offline bereit · Rezepte, Bilder, Grafiken und Rechner sind gespeichert.';
 function show(){
  // Erst die aktuelle Aufgabe. Der einmalige Installationshinweis steht
  // vor der Fußzeile, ein Update bleibt am Seitenanfang sichtbar.
  const next=update?dialog:shadow.querySelector('footer');
  if(next&&offer.nextElementSibling!==next)next.before(offer);
  offer.hidden=paused||!(intro||update);
  $('appOpen').querySelector('span').textContent=update?'Foodie aktualisieren':'Foodie als App speichern';
  $('appHow').hidden=standalone;
  $('appInstall').hidden=!installEvent;
  $('appUpdate').hidden=!update;
  menu.hidden=false;
  menu.textContent=update?'Neue Version verfügbar':standalone?'Offline & Updates':'Foodie als App · Offline & Updates';
  $('appTitle').textContent=standalone?'Foodie auf diesem Gerät':'Foodie als App';
 }
 function open(){
  if(panel.open)panel.close();
  intro=false;
  show();
  dialog.showModal();dialog.scrollTop=0;
  if(reg?.active)checkCache();
  storageStatus();
 }
 $('appOpen').onclick=menu.onclick=open;
 $('appDismiss').onclick=()=>{intro=false;paused=true;show()};
 $('appLater').onclick=()=>{paused=true;show();dialog.close()};
 $('appClose').onclick=()=>dialog.close();
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();installEvent=event;show();
 });
 $('appInstall').onclick=async()=>{
  const prompt=installEvent;if(!prompt)return;
  installEvent=null;
  try{
   await prompt.prompt();
   if((await prompt.userChoice).outcome==='accepted')feedback('Installation bestätigt.');
  }catch{feedback('Verwende die Anleitung für deinen Browser.')}
  show();
 };
 window.addEventListener('appinstalled',()=>{
  standalone=true;installEvent=null;intro=false;show();
 });
 async function storageStatus(protect=false){
  if(!navigator.storage?.persisted||!navigator.storage.persist)return;
  try{
   const protectedData=protect?await navigator.storage.persist():await navigator.storage.persisted();
   $('appPersist').hidden=protectedData;
   $('appStorage').textContent=protectedData?'Der Browser schützt die Offline-Daten vor automatischem Löschen. Du kannst sie in den Website-Daten entfernen.':
    (protect?'Der Browser hat den Schutz nicht gewährt. ':'')+'Bei Platzmangel kann der Browser Offline-Daten löschen.';
  }catch{$('appPersist').hidden=true}
 }
 $('appPersist').onclick=()=>storageStatus(true);
 function checkCache(){
  const worker=reg?.active;
  if(!worker||worker.state!=='activated')return;
  const channel=new MessageChannel();
  channel.port1.onmessage=({data})=>{
   channel.port1.close();
   state(data.ready?offline:'Die Offline-Kopie ist unvollständig. Bitte online erneut prüfen.');
  };
  worker.postMessage('FOODIE_STATUS',[channel.port2]);
 }
 function offerUpdate(worker){
  if(worker===update)return;
  update=worker;paused=false;show();
  feedback('Ein Update ist bereit.');
 }
 function watch(worker){
  if(!worker)return;
  function changed(){
   if(worker.state==='installed'&&reg.active)offerUpdate(worker);
   if(worker.state==='activated')checkCache();
   if(worker.state==='redundant'&&reg.active&&!reg.waiting&&!reg.installing)
    feedback('Update unvollständig. Die bisherige Version bleibt verfügbar. Bitte später erneut prüfen.');
   if(worker.state==='redundant'&&!reg.active)state('Noch nicht offline bereit. Prüfe deine Verbindung und versuche es erneut.');
  }
  worker.addEventListener('statechange',changed);
  changed();
 }
 $('appApply').onclick=()=>{
  const pending=update;
  if(!pending)return;
  // Nur der Tab mit ausdrücklicher Bestätigung darf sich neu laden.
  $('appApply').disabled=true;
  const done=()=>{
   if(pending.state==='activated')location.reload();
   else if(pending.state==='redundant'){
    $('appApply').disabled=false;
    if(reg.waiting)offerUpdate(reg.waiting);
    else location.reload();
   }
  };
  pending.addEventListener('statechange',done);
  pending.postMessage('FOODIE_APPLY');done();
 };
 async function check(manual){
  if(!reg||(!reg.active&&!reg.waiting&&!reg.installing))return start();
  if(reg.installing){if(manual)feedback('Foodie wird noch geladen.');return}
  if(!manual&&Date.now()-lastCheck<15*60*1000)return;
  lastCheck=Date.now();
  if(manual)feedback('Suche nach Updates …');
  try{
   await reg.update();
   if(reg.waiting)offerUpdate(reg.waiting);
   else if(manual)feedback(reg.installing?'Eine neue Version wird geladen.':update?'Ein Update ist bereit.':'Foodie ist aktuell.');
  }catch{if(manual)feedback('Updateprüfung nicht möglich. Bitte mit Internetverbindung erneut versuchen.')}
  checkCache();
 }
 let starting=false;
 async function start(){
  if(starting)return;
  starting=true;
  feedback('');
  state('Foodie wird für den Offline-Betrieb vorbereitet …');
  try{
   reg=await sw.register(new URL('sw.js',homeURL),{scope:homeURL.href,updateViaCache:'none'});
   starting=false;
   lastCheck=Date.now();
   reg.addEventListener('updatefound',()=>watch(reg.installing));
   watch(reg.installing);
   if(reg.waiting&&reg.active)offerUpdate(reg.waiting);
   await sw.ready;checkCache();
  }catch{starting=false;state('Offline-Speichern ist hier gerade nicht möglich. Versuche es online in einem normalen Browserfenster.')}
 }
 $('appCheck').onclick=()=>!reg?start():check(true);
 sw.addEventListener('controllerchange',()=>checkCache());
 window.addEventListener('online',()=>{lastCheck=0;reg?check(false):start()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check(false)});
 try{setInterval(()=>{if(!document.hidden)check(false)},60*60*1000)}catch{}
 show();start();
 }
})();
