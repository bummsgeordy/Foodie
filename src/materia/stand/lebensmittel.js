// Die Rohdatei bleibt unverändert. Das Erratum gilt genau für diese Ausgabe, auch bei Teilauszügen.
// Max Rubner-Institut, BLS 4.0, Karlsruhe 2025, CC BY 4.0. https://blsdb.de/bls → Errata, August 2026.
// Betroffene Rezepte nach Anhang. Codezuordnung mit pruefe-errata.py unabhängig prüfen.
const BLSStand={
 id:'BLS 4.0 · Korrekturen 08/2026',
 url:'https://blsdb.de/bls',
 sha256:'ae021760436f1b6af09fd1df46e93b64d94e415f0a3b665e1d901cdee4ddd8c3',
 groups:{
  '7.1':`M200100 M2A0100 M2A1100 M206100 M2A6100 M2A2100`.split(/\s+/),
  '7.2':`M200200 M206200 M2A7200 M2I3200 M2I5200 M2A2200 M2A0200 M2Q4220 X0A1000 X444613 X636012 X639012
X697212 X924012 X925012 X937510 Y890512 Y8A4100 Y8A4150`.split(/\s+/),
  '7.3':`C512300 C512600 C512700 C522400 C522500 D0A2000 D0A2100 D0A2200 D181300 D188400 D1A2100 D281100
D288200 D288300 D2A1000 D2A2000 D300500 D411200 D420000 D430400 D431100 D431200 D431300 D431900
D432100 D432300 D432400 D433200 D440700 D440800 D461300 D461400 D461700 D462700 D462800 D463100
D463500 D463700 D464300 D465300 D470300 D483400 D4A1000 D4A1100 D4A4000 D4A5100 D4A6300 D4A7100
D4A7200 D4A8600 D540100 D540200 D610500 D610600 D610700 D621100 D621200 D623200 D650200 D650400
D650500 D652300 D652400 D653100 D655100 D655400 D657200 D657400 D660100 D660200 D660800 D661100
D6A1000 D6A4000 D6A7000 D701400 D702000 D730300 D730600 D733800 D734700 D735100 D735200 D740100
D752100 D753500 D753600 D755200 D755300 D7A2100 D7A5000 D7A7800 D7A7810 D9A2400 D9A3200 H210400
H210710 H511900 H810000 H882100 S421000 S581900 S582000 S582300 X0A2000 X0A3000 X366143 X3A7000
X4A4000 X535163 X702142 X880442 X8A1050 X9A1010 Y576113 Y646132 Y687363 Y691913 Y821043 Y832043
Y837543 Y837643 Y842343 Y845453 Y845843 Y845953 Y860643 Y862763 Y880853 Y881943 Y8A2000 Y8A4090`.split(/\s+/),
  '7.6':`F140100 F140132 F140152 F140600 F201100 F201152 F201600 F201902 F203100 F203152 F203700 F208902
F220100 F220152 F220600 F220902 F227902 F22A902 F2B1902 F2C1902 F403100 F403600 F404100 F408000
F411100 F501100 F501152 F501400 F504100 F515902 F516100 F516400 F516600 F516700 F516902 F517100
F517400 F517902 F591902 F597902 F604100 F605100 F605600 F608100 F608600 G103100 G414100 G414132
G470200 G470232 G470242 G470252 G470262 G470282 G486100 G486132 G486142 G486152 G486162 G486182
G568900 G582100 G582132 G582142 G582152 G582162 G582172 G582182 G582802 G940100 N001000 N0A1000
N276000 N390100 N630700 P166000 P172000 P177000 P287000 P288300 P9A7100 P9A7110 P9A8000 P9A9000
Q400000 Q4A1000 Q4C1000 Q620000 Q683000 Q6A7000 Q6A7100 R913000 S161000 S358300 S440000 S475100
X321153 X321163 X336661 X369243 X3A8000 X416513 X422643 X447313 X447413 X4A6020 Y841412 Y841443
Y841743 Y841812 Y841843 Y842412 Y842712 Y845312 Y846312 Y849440 Y849912 Y852312`.split(/\s+/),
  '7.7':`T104162 T104172 T104182 T104400 T104702 T860100 W278400 X295460 X328453 X3A7030 X702233 X740833
X740862 X912363 X915113 X915233`.split(/\s+/),
 }
}
function BLSKorrektur(db,columns){
 if(db.version!=='BLS 4.0 · MRI 2025'||db.sha256!=='524bbefe25b691f5cb3de7a9f3e27fa2967aebfeabf217d99414ba7806e78c60')
  throw Error('BLS-Ausgabe und Korrekturen neu prüfen')
 const changes=new Map()
 const add=(code,fields,chapter,check)=>{
  if(!changes.has(code))changes.set(code,new Map())
  for(const key of fields.split(' ')){
   if(!columns.has(key)||changes.get(code).has(key))throw Error('Korrektur prüfen · '+code+' '+key)
   changes.get(code).set(key,{chapter,check})
  }
 }
 const set=(code,key,chapter,prior,value,source,reference)=>{
  add(code,key,chapter,x=>{
   if(x!==prior)throw Error('Abweichender BLS-Ausgangswert · '+code+' '+key)
   return {value,source,reference}
  })
 }
 set('M111100','RETOL','1.2',414,2.4,'Literatur','Souci, Fachmann, Kraut 2008')
 set('M111100','VITA','1.2',415,3.1,'Formelberechnung','Korrigierter Retinolgehalt')
 set('M111100','VITAA','1.2',414,2.7,'Formelberechnung','Korrigierter Retinolgehalt')
 set('M111200','ID','1.3',2.8,9.5,'Aggregation','Johner und Mitarbeitende · 2004–2010')
 set('M113200','ID','1.3',8.3,11.6,'Aggregation','Johner und Mitarbeitende · 2004–2010')
 set('M1A5200','ID','1.3',8.3,11.6,'Übernommener Wert','H-Milch mit 1,5 % Fett')
 set('H210100','CA','2',84.864,254,'Nährstoffdatenbank','USDA Foundation Foods 2346393')
 set('H210200','CA','2',84.864,236,'Nährstoffdatenbank','USDA SR Legacy 170568')
 // Ersatzwerte für die Zutaten sind keine Ersatzwerte für die Rezepte.
 const pending=()=>({value:null,status:'pending',note:'Rezeptur noch nicht neu berechnet'})
 for(const [chapter,fields] of [['7.1','RETOL VITA VITAA'],['7.2','ID'],['7.3','CA']])
  for(const c of BLSStand.groups[chapter])add(c,fields,chapter,pending)
 const zinc=new Set(['G322132','G470132','G510132','G611132','N540900','M715800'])
 const phe=new Set(BLSStand.groups['7.6'])
 const fish=new Set(['T104100',...BLSStand.groups['7.7']])
 const fatty=[...columns.keys()].filter(k=>['FAT','ENERCC','ENERCJ','FAX'].includes(k)||/^F(?:A(?:SAT|MS|PU)|\d+:)/.test(k)).join(' ')
 // Eigene Plausibilitätsprüfung für BLS 4.0, keine amtliche Berichtigung.
 const inconsistent=new Set('T306100 Y637422 G212182 T306182 T306200 T306152 T306132 Y637812 M2R9300 W161000 T306252 T306282 T121702'.split(' '))
 const detail=fatty.split(' ').filter(k=>!['FAT','ENERCC','ENERCJ'].includes(k)).join(' ')
 const prepared=new Map()
 for(const [code,,,values] of db.rows){
  const read=k=>values[columns.get(k)]
  // Algebraische Korrektur aus der veröffentlichten, bereits gerundeten Energie.
  // Keine Gleichsetzung unbekannter Bestandteile mit null, keine zweite Rundung vor der Portion.
  const ols=read('OLSAC')
  if(Number.isFinite(ols)&&ols>0){
   for(const [key,factor] of [['ENERCC',2],['ENERCJ',8]]){
    const value=(read(key)*1000-Math.round(ols*1000)*factor)/1000
    if(!Number.isFinite(read(key))||value<0||Math.abs(ols*1000-Math.round(ols*1000))>1e-8)throw Error('Energiekorrektur prüfen · '+code)
    add(code,key,'3.5',()=>({value,source:'Formelberechnung',reference:'Doppelzählung entfernt',approx:true,
     note:'Näherung aus gerundeter Energie, abzüglich '+factor+' × '+String(ols).replace('.',',')+' g Oligosaccharide'}))
   }
  }
  if(read('ZN')===null){
   const below=zinc.has(code),limit=code==='M715800'?'<LOD':'<LOQ'
   add(code,'ZN','4.3',()=>({value:null,status:below?'below-limit':'missing',flag:below?limit:'-',
    note:!below?'ohne Mengenangabe':limit==='<LOD'?'unter der Nachweisgrenze':'unter der Bestimmungsgrenze'}))
  }
  const listed=phe.has(code)
  if(listed||read('PHE')===0&&read('PROT625')>0)
   add(code,'PHE',listed?'7.6':'',()=>({value:null,status:'pending',note:listed?'Phenylalanin wird überprüft':'Plausibilitätsprüfung im Atlas · Null trotz Eiweiß ungeklärt'}))
  // Eigene Plausibilitätsprüfung, keine vom MRI veröffentlichten Ersatzwerte.
  const checkAA=code==='H960000'?'VAL':code==='M711100'?'CYSTE':null
  if(checkAA){
   if(read(checkAA)!==0||!(read('PROT625')>0))throw Error('Aminosäure neu prüfen · '+code)
   add(code,checkAA,'',()=>({value:null,status:'pending',note:'Null bei vorhandenem Eiweiß · im Atlas und in Foodie vorsorglich offen'}))
  }
  // MRI, BLS 4.0, Kap. 5.6. AAE9 ist eine berechnete Summe, Cystein gehört nicht dazu.
  if(changes.get(code)?.has('PHE')||checkAA==='VAL')
   add(code,'AAE9','',()=>({value:null,status:'pending',note:'Die Summe der neun unentbehrlichen Aminosäuren enthält einen ungeklärten Einzelwert.'}))
  // Prüfgrenze wie bei den Fettsäuren. Gesamtmenge und isolierte Fraktionen haben unterschiedliche Quellen.
  const [total,soluble,insoluble]=['FIBT','FIBSOL','FIBINS'].map(read)
  if([total,soluble,insoluble].every(Number.isFinite)&&soluble+insoluble>Math.max(total+1,1.1*total))
   add(code,'FIBSOL FIBINS','',()=>({value:null,status:'pending',note:'Die Teilmengen übersteigen den Gesamtwert. Ich verwende die angegebenen Gesamtballaststoffe und lasse die Aufteilung offen.'}))
  if(inconsistent.has(code))add(code,detail,'',()=>({value:null,status:'pending',note:'Die Fettsäuregruppen übersteigen das Gesamtfett um mehr als 1 g und mehr als 10 % je 100 g. Die Aufteilung bleibt vorsorglich offen.'}))
  if(fish.has(code))add(code,fatty,'6.4',()=>({value:null,status:'pending',note:code==='T104100'?
    'Nur die Fettspanne von 2,3 bis 6,3 g je 100 g ist belegt':'Rezeptur mit Sardellen wird überprüft'}))
  const row=changes.get(code)
  if(!row)continue
  const cells=new Map()
  for(const [k,{chapter,check}] of row)cells.set(columns.get(k),{chapter,...check(read(k))})
  prepared.set(code,cells)
 }
 return prepared
}


const BLSIndex=(db,short={})=>{
 const fields='ENERCC PROT625 CHO FAT FIBT VITB12 RIBF CA MG SUGAR FASAT FAMS FAPU F18:3CN3 CYSTE HIS ILE LEU LYS MET PHE THR TRP TYR VAL NACL FOL K VITD STARCH FIBSOL FIBINS - FE ID VITC ZN NA'.split(' ')
 const columns=new Map(db.headers.map((h,i)=>[h.split(' ')[0],i]))
 const units=db.headers.map(h=>h.match(/\[([^\]]+)\/100g\]$/)?.[1])
 if(columns.size!==db.headers.length||units.some(u=>!u))throw Error('BLS-Kürzel oder Einheit unbekannt')
 const revisions=BLSKorrektur(db,columns)
 const mapping=fields.map(k=>columns.get(k))
 if(mapping.some((m,i)=>m===undefined&&fields[i]!=='-'))throw Error('BLS-Struktur unbekannt')
 // BLS 4.0 Abschnitt 5.6. Ein fehlender Einzelwert ist keine gemessene Null.
 const essential='ILE LEU LYS MET PHE THR TRP VAL HIS'.split(' ').map(k=>columns.get(k))
 const sodium=columns.get('NA'),salt=columns.get('NACL')
 // BLS 4.0 berechnet NACL aus NA. Nur quantifizierbare Beiträge summieren.
 function projected(values,j,edit){
  if(edit)return edit.value
  if(j===salt&&!Number.isFinite(values[sodium]))return null
  return Number.isFinite(values[j])?values[j]:null
 }
 const food={},full={},index=[],fast=[],codes={}
 const norm=t=>t.toLowerCase().replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').normalize('NFD').replace(/\p{M}/gu,'')
 const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 db.rows.forEach((row,i)=>{
  let [code,title,en,values]=row
  const hint=short[code],k=hint?hint[0]:100000+i
  if(hint)fast.push(k)
  const f=[safe(hint?.[1]||title),code,'BLS',...mapping.map(j=>projected(values,j,revisions.get(code)?.get(j)))]
  f[35]=f.slice(28,35)
  food[k]=f;full[k]=row;codes[code]=k
  index.push([k,norm([hint?.[1]||'',title,code,en].join(' '))])
 })
 fast.sort((a,b)=>food[a][0].localeCompare(food[b][0],'de'))
 // Stabile Abfrage für beide Anwendungen, unabhängig von Reihenfolge und Kurzliste.
 function component(code,field){
  const row=full[codes[code]],j=columns.get(field)
  if(!row||j===undefined)return null
  const edit=revisions.get(code)?.get(j)
  const values=row[3],raw=values[j],value=projected(values,j,edit)
  const [source,reference]=db.provenance[row[4][j]]
  const limitedSum=field==='AAE9'&&Number.isFinite(value)&&source==='Formelberechnung'&&essential.some(k=>!Number.isFinite(values[k]))
  const dependency=j===salt?{field:'NA',raw:values[sodium]}:null
  const status=value!==null?(value===0?'zero':'value'):
   dependency&&!Number.isFinite(dependency.raw)?'unquantified-sodium':
   raw==='TR'?'trace':String(raw).startsWith('<')?'below-limit':'missing'
  return {version:db.version,code,title:row[1],field,header:db.headers[j],unit:units[j],basisGrams:100,
   raw,value,status:edit?.status||status,dependency,source:edit?.source||source,reference:edit?.reference||reference,
   ...(limitedSum?{limitedSum:true}:{}),
   ...(edit?{revision:{...edit,originalSource:source,originalReference:reference}}:{})}
 }
 function search(query){
  const terms=norm(query).trim().split(/\s+/)
  if(!terms[0])return fast
  return index.filter(([,s])=>terms.every(t=>s.includes(t))).map(([k])=>k).sort((a,b)=>Number(!!short[food[b][1]])-Number(!!short[food[a][1]])||food[a][0].length-food[b][0].length)
 }
 return {food,full,codes,fast,search,safe,fields,component,revision:BLSStand.id,changed:code=>revisions.has(code)}
}

