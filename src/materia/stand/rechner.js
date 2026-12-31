
const Materia=(()=>{
 const version='0.9.1-local', factors=[1.4,1.6,1.8,2.1],activities=['Überwiegend sitzend','Sitzend mit Gehpausen','Überwiegend stehend oder gehend','Körperlich schwere Arbeit']
 const activityKeys=['seated','mixed','standing','heavy']
 const atlasBounds={age:[19,95],cm:[130,220],kg:[35,220]}
 const foodieBounds=Object.freeze({age:Object.freeze([19,110]),cm:Object.freeze([120,230]),kg:Object.freeze([30,300])})
 Object.freeze(factors)
 const within=(v,[lo,hi])=>Number.isFinite(v)&&v>=lo&&v<=hi
 const inRange=({ageYears,heightCm,weightKg},limits)=>Number.isInteger(ageYears)&&within(ageYears,limits.age)&&within(heightCm,limits.cm)&&within(weightKg,limits.kg)
 function normalized(x,origin='atlas'){
  const group=origin==='atlas'?['female','male']:['male','female']
  const training=origin==='atlas'?'included':({0:'none',1:'unquantified',2:'example'})[x.training]
  return {ageYears:x.age,weightKg:x.kg,heightCm:x.cm,referenceGroup:group[x.sex],activity:activityKeys[x.activity],training,activityIncludesTraining:origin==='atlas'}
 }
 // Grenzwerte nur um Gleitkommafehler stabilisieren, nie den Anzeige-BMI verwenden.
 function bodyMassIndex(kg,cm){
  if(!Number.isFinite(kg)||!Number.isFinite(cm)||kg<=0||cm<=0)return null
  const value=kg*10000/(cm*cm)
  if(!Number.isFinite(value))return null
  return [16,18.5,20,25,30,60].find(b=>Math.abs(value-b)<=4*Number.EPSILON*b)??value
 }
 function weightHold(p){
  const b=bodyMassIndex(p.kg,p.cm)
  if(b===null)return ''
  if(b<16)return 'Bitte lass dein niedriges Gewicht zeitnah ärztlich abklären. Nach längerer Nahrungspause kann ein schneller Kostaufbau gefährlich sein.'
  if(b<18.5)return 'Bei einem BMI unter 18,5 zeige ich keine persönlichen Ziele. Bitte lass deinen Ernährungszustand individuell beurteilen.'
  if(b>60||p.age>=65&&b<20)return 'Diese Angaben liegen außerhalb unseres vorsichtigen Rechenbereichs (BMI über 60 oder ab 65 Jahren unter 20). Bitte lass deinen Bedarf individuell einordnen. Das ist keine Diagnose.'
  return ''
 }
 const restrictedProfile=p=>!!(p.stage||p.gdm||p.absorb||p.kidney||p.sarc||p.lowIntake||weightHold(p))
 // Grundformel für die Rechner und feste Lehrbeispiele. Persönliche Ziele brauchen zusätzlich die Profilprüfung.
 function restingEnergy({ageYears:a,weightKg:w,referenceGroup:g}){
  if(!Number.isInteger(a)||!within(a,foodieBounds.age)||!within(w,foodieBounds.kg)||!['male','female'].includes(g))return null
  return (.047*w+(g==='male'?1.009:0)-.01452*a+3.21)*239
 }
 function energyFor(x,limits){
  const {heightCm:h,weightKg:w,activity,training,activityIncludesTraining:included}=x
  const fail=reason=>({ok:false,version,reason})
  if(!inRange(x,limits))return fail('Eingaben außerhalb der Modellgrenzen')
  const rest=restingEnergy(x)
  if(rest===null||!activityKeys.includes(activity))return fail('Referenzgruppe oder Alltag fehlt')
  if(included===true?training!=='included':included!==false||!['none','example','unquantified'].includes(training))return fail('Sportzuordnung prüfen')
  const bmi=bodyMassIndex(w,h)
  const raw=rest*(factors[activityKeys.indexOf(activity)]+(training==='example'?.3:0))
  return {ok:true,version,bmi,rest,raw,kcal:Math.round(raw/10)*10,unit:'kcal/Tag',scope:training==='unquantified'?'Alltag ohne Training':'Tagesmodell'}
 }
 // Die Anwendung legt den Eingabebereich fest. Profilfelder dürfen ihn nicht erweitern.
 const calculate=x=>energyFor(x,atlasBounds)
 function foodieEnergy(p){
  if(![0,1].includes(p.sex)||![0,1].includes(p.training)||!Number.isInteger(p.activity))return null
  // Foodie verwendet 0 für Männer. Beim aktuellen Formular enthält der PAL bereits den gesamten Sport.
  const x=normalized({...p,sex:1-p.sex})
  const result=energyFor(x,foodieBounds)
  if(!result.ok)return null
  return inRange(x,atlasBounds)?result:{...result,foodie:true}
 }
 const calc=x=>{const r=calculate(normalized(x));return r.ok?r:null}
 const valid=x=>!!calc(x)
 const protein=(kg,years)=>({dge:kg*(years>=65?1:.8),type:years>=65?'est':'point',efsa:kg*.83})
 // Gemeinsames Rechenbeispiel. Robinson + 40 % des Mehrgewichts, kein Therapieziel.
 function adjustedProteinWeight(x){
  if(!valid(x)||restrictedProfile(x)||x.diabetes||x.skipModel||bodyMassIndex(x.kg,x.cm)<30)return null
  const inches=(x.cm-152.4)/2.54
  const base=x.sex===1?52+1.9*inches:49+1.7*inches
  return {base,adjusted:base+.4*(x.kg-base)}
 }
 const contribution=(g,per100)=>Number.isFinite(g)&&g>=0&&Number.isFinite(per100)&&per100>=0&&Number.isFinite(g*per100)?g*per100/100:null
 function form(x,prefix=''){
  if(!/^[a-zA-Z0-9_-]*$/.test(prefix))throw Error("Präfix")
  const n=(id,title,min,max)=>`<label>${title}<input autocomplete="off" type="number" id="${prefix}${id}" min="${min}" max="${max}" step="${id==='age'?1:'any'}" inputmode="${id==='age'?'numeric':'decimal'}" value="${Number.isFinite(x[id])?x[id]:''}" required></label>`
  const sel=(id,title,list)=>`<label>${title}<select autocomplete="off" id="${prefix}${id}">${list.map((s,i)=>`<option value="${i}" ${x[id]===i?'selected':''}>${s}</option>`).join('')}</select></label>`
  return `<div class="materia-inputs">${n('age','Alter in Jahren',...atlasBounds.age)}${sel('sex','Referenzgruppe',['Weiblich','Männlich'])}${n('cm','Größe in cm',...atlasBounds.cm)}${n('kg','Gewicht in kg',...atlasBounds.kg)}${sel('activity','Alltag einschließlich Sport',activities)}</div>`
 }
 const result=(x,restricted=false)=>{
  const v=calc(x)
  if(!v)return 'Bitte prüfe Alter (19–95 Jahre), Größe (130–220 cm) und Gewicht (35–220 kg).'
  if(weightHold(x))return weightHold(x)
  if(restricted||restrictedProfile(x))return 'Für dieses Profil bleibt der Energievergleich offen.'
  return `<div class="materia-output"><div>Geschätzter Verbrauch<b>${v.kcal.toLocaleString('de-DE')} kcal/Tag</b></div><div>BMI<b>${v.bmi.toLocaleString('de-DE',{maximumFractionDigits:1})} kg/m²</b></div></div><div class="materia-note">Sport ist bereits berücksichtigt. Der tatsächliche Verbrauch kann abweichen.</div>`
 }
 // Nur für D₂/D₃. Die Einheit µg VDE kann zusätzlich andere Verbindungen umfassen.
 function vitaminDIU(ug){
  if(!Number.isFinite(ug)||ug<0)return null
  const iu=ug*40
  return Number.isFinite(iu)?iu:null
 }
 return Object.freeze({version,bodyMassIndex,weightHold,adjustedProteinWeight,restrictedProfile,vitaminDIU,normalized,calculate,foodieEnergy,foodieBounds,activityFactors:factors,restingEnergy,valid,calc,form,result,protein,contribution})
})()

