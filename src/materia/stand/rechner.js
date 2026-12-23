
const Materia=(()=>{
 const version='0.8.0-local', factors=[1.4,1.6,1.8,2.1],activities=['Überwiegend sitzend','Sitzend mit Gehpausen','Überwiegend stehend oder gehend','Körperlich schwere Arbeit']
 const activityKeys=['seated','mixed','standing','heavy']
 function normalized(x,origin='atlas'){
  const group=origin==='atlas'?['female','male']:['male','female']
  const training=origin==='atlas'?'included':({0:'none',1:'unquantified',2:'example'})[x.training]
  return {ageYears:x.age,weightKg:x.kg,heightCm:x.cm,referenceGroup:group[x.sex],activity:activityKeys[x.activity],training,activityIncludesTraining:origin==='atlas'}
 }
 function calculate(x){
  const {ageYears:a,heightCm:h,weightKg:w,referenceGroup:g,activity,training,activityIncludesTraining:included}=x
  const fail=reason=>({ok:false,version,reason})
  if(!Number.isInteger(a)||a<19||a>95||!Number.isFinite(w)||w<35||w>220||!Number.isFinite(h)||h<130||h>220)return fail('Eingaben außerhalb der Modellgrenzen')
  if(!['male','female'].includes(g)||!activityKeys.includes(activity))return fail('Referenzgruppe oder Alltag fehlt')
  if(included===true?training!=='included':included!==false||!['none','example','unquantified'].includes(training))return fail('Sportzuordnung prüfen')
  const bmi=w/((h/100)**2),rest=(.047*w+(g==='male'?1.009:0)-.01452*a+3.21)*239
  const raw=rest*(factors[activityKeys.indexOf(activity)]+(training==='example'?.3:0))
  return {ok:true,version,bmi,rest,raw,kcal:Math.round(raw/10)*10,unit:'kcal/Tag',scope:training==='unquantified'?'Alltag ohne Training':'Tagesmodell'}
 }
 const calc=x=>{const r=calculate(normalized(x));return r.ok?r:null}
 const valid=x=>!!calc(x)
 const protein=(kg,years)=>({dge:kg*(years>=65?1:.8),type:years>=65?'est':'point',efsa:kg*.83})
 const contribution=(g,per100)=>Number.isFinite(g)&&g>=0&&Number.isFinite(per100)?g*per100/100:null
 function form(x,prefix=''){
  if(!/^[a-zA-Z0-9_-]*$/.test(prefix))throw Error("Präfix")
  const n=(id,title,min,max)=>`<label>${title}<input autocomplete="off" type="number" id="${prefix}${id}" min="${min}" max="${max}" step="${id==='age'?1:'any'}" inputmode="${id==='age'?'numeric':'decimal'}" value="${Number.isFinite(x[id])?x[id]:''}" required></label>`
  const sel=(id,title,list)=>`<label>${title}<select autocomplete="off" id="${prefix}${id}">${list.map((s,i)=>`<option value="${i}" ${x[id]===i?'selected':''}>${s}</option>`).join('')}</select></label>`
  return `<div class="materia-inputs">${n('age','Alter in Jahren',19,95)}${sel('sex','Referenzgruppe',['Weiblich','Männlich'])}${n('cm','Größe in cm',130,220)}${n('kg','Gewicht in kg',35,220)}${sel('activity','Alltag einschließlich Sport',activities)}</div>`
 }
 const result=(x,restricted=false)=>{
  const v=calc(x)
  if(!v)return 'Bitte prüfe Alter (19–95 Jahre), Größe (130–220 cm) und Gewicht (35–220 kg).'
  if(restricted)return 'Für dieses Profil bleibt der Energievergleich offen.'
  return `<div class="materia-output"><div>Geschätzter Verbrauch<b>${v.kcal.toLocaleString('de-DE')} kcal/Tag</b></div><div>BMI<b>${v.bmi.toLocaleString('de-DE',{maximumFractionDigits:1})} kg/m²</b></div></div><div class="materia-note">Sport ist bereits berücksichtigt. Der tatsächliche Verbrauch kann abweichen.</div>`
 }
 // Nur für D₂/D₃. Die Einheit µg VDE kann zusätzlich andere Verbindungen umfassen.
 function vitaminDIU(ug){
  if(!Number.isFinite(ug)||ug<0)return null
  const iu=ug*40
  return Number.isFinite(iu)?iu:null
 }
 return Object.freeze({version,vitaminDIU,normalized,calculate,valid,calc,form,result,protein,contribution})
})()

