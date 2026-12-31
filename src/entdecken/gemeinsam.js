'use strict';
const $=sel=>document.querySelector(sel);
const all=sel=>Array.from(document.querySelectorAll(sel));
const byId=id=>document.getElementById(id);
const icon=name=>`<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
const art=n=>`<span class="art i${n}" aria-hidden="true"></span>`;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let topSpace=0,bottomSpace=0;
function mix(list){
 const copy=[...list];
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [copy[i],copy[j]]=[copy[j],copy[i]];
 }
 return copy;
}
function joinWords(words){
 if(words.length<2)return words.join('');
 return words.slice(0,-1).join(', ')+' und '+words.at(-1);
}
function press(button,on){button.setAttribute('aria-pressed',String(on))}
function setback(el){
 if(el && document.contains(el) && !el.disabled)el.focus({preventScroll:true});
}
let tipTimer;
function say(text){
 clearTimeout(tipTimer);
 const message=$('#meldung');
 message.textContent=text;
 tipTimer=setTimeout(()=>{message.textContent=''},3700);
}
function bounce(el,cls='huepf'){
 if(!el || reduced.matches)return;
 el.classList.remove(cls);
 void el.offsetWidth;
 el.classList.add(cls);
}
// Nur kurze, lokal erzeugte Geräusche. Ein stiller Start bei jedem Aufruf.
// Kein Audio vor der ersten bewussten Berührung und kein Netzabruf.
const audioButton=$('#ton');
let audio=null,sound=false;
function effect(kind='tick'){
 if(!sound || !audio)return;
 const time=audio.currentTime;
 const [start,end,volume,length]=({
  air:[850,220,.028,.105], tick:[610,380,.035,.057], bud:[380,940,.046,.16],
  pop:[470,240,.053,.085], fold:[350,480,.039,.09]
 })[kind];
 const osc=audio.createOscillator(),gain=audio.createGain();
 osc.frequency.setValueAtTime(start,time);
 osc.frequency.exponentialRampToValueAtTime(end,time+length);
 gain.gain.setValueAtTime(.0001,time);
 gain.gain.exponentialRampToValueAtTime(volume,time+.009);
 gain.gain.exponentialRampToValueAtTime(.0001,time+length);
 osc.connect(gain);gain.connect(audio.destination);
 osc.start(time);osc.stop(time+length+.01);
 osc.onended=()=>{osc.disconnect();gain.disconnect()};
}
function showAudio(){
 press(audioButton,sound);
 audioButton.innerHTML=icon(sound?'klang':'stumm')+'<span>Ton '+(sound?'an':'aus')+'</span>';
 audioButton.title=sound?'Klänge ausschalten':'Klänge einschalten';
}
function audioFailed(){
 sound=false;showAudio();
 say('Die Klänge sind hier nicht verfügbar. Du kannst alles ohne Ton spielen.');
}
audioButton.onclick=()=>{
 if(sound){
  sound=false;showAudio();return;
 }
 try{
  audio ||= new (window.AudioContext||window.webkitAudioContext)();
  sound=true;showAudio();
  audio.resume().then(()=>effect('pop')).catch(audioFailed);
 }catch{audioFailed()}
};
document.addEventListener('click',event=>{
 if(!sound || event.target.closest('#ton'))return;
 if(audio.state==='suspended')audio.resume().catch(audioFailed);
 if(event.target.closest('button:not([data-sound]), a[href^="#"]'))effect('tick');
},true);

const dialog=$('#auswahl'),slotBody=$('#wahlInhalt');
let afterClose=null;
function modal(title,html,style='',returnFocus=null){
 $('#wahlTitel').textContent=title;
 dialog.className=style;
 slotBody.innerHTML=html;
 afterClose=returnFocus;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
function closeModal(){
 if(dialog.open)dialog.close();
}
dialog.addEventListener('close',()=>{
 if(dialog.open)return;
 slotBody.replaceChildren();
 const target=afterClose?.();
 afterClose=null;
 if(target&&document.contains(target)){
  setback(target);
  // Safari kann den Fokus erst nach der Rückgabe an den Dialog freigeben.
  requestAnimationFrame(()=>{
   if(!dialog.open&&document.activeElement===document.body&&target.getClientRects().length)setback(target);
  });
 }
});
$('#schliessen').onclick=closeModal;
dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return;
 const r=dialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal();
});
function confirmAction(title,text,label,action){
 modal(title,`<p>${text}</p><div class="aktionen"><button id="abbruch" class="sekundaer">Abbrechen</button><button id="los" class="primaer">${label}</button></div>`);
 $('#abbruch').onclick=closeModal;
 $('#los').onclick=()=>{closeModal();action()};
}
