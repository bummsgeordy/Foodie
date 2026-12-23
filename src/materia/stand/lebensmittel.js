
const BLSIndex=(db,short={})=>{
 const fields='ENERCC PROT625 CHO FAT FIBT VITB12 RIBF CA MG SUGAR FASAT FAMS FAPU F18:3CN3 CYSTE HIS ILE LEU LYS MET PHE THR TRP TYR VAL NACL FOL K VITD STARCH FIBSOL FIBINS - FE ID VITC ZN NA'.split(' ')
 const columns=new Map(db.headers.map((h,i)=>[h.split(' ')[0],i]))
 const units=db.headers.map(h=>h.match(/\[([^\]]+)\/100g\]$/)?.[1])
 if(columns.size!==db.headers.length||units.some(u=>!u))throw Error('BLS-Kürzel oder Einheit unbekannt')
 const mapping=fields.map(k=>columns.get(k))
 if(mapping.some((m,i)=>m===undefined&&fields[i]!=='-'))throw Error('BLS-Struktur unbekannt')
 const sodium=columns.get('NA'),salt=columns.get('NACL')
 // BLS 4.0 berechnet NACL aus NA. Nur quantifizierbare Beiträge summieren.
 function projected(values,j){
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
  const f=[safe(hint?.[1]||title),code,'BLS',...mapping.map(j=>projected(values,j))]
  f[35]=f.slice(28,35)
  food[k]=f;full[k]=row;codes[code]=k
  index.push([k,norm([hint?.[1]||'',title,code,en].join(' '))])
 })
 fast.sort((a,b)=>food[a][0].localeCompare(food[b][0],'de'))
 // Stabile Abfrage für beide Anwendungen, unabhängig von Reihenfolge und Kurzliste.
 function component(code,field){
  const row=full[codes[code]],j=columns.get(field)
  if(!row||j===undefined)return null
  const values=row[3],raw=values[j],value=projected(values,j)
  const [source,reference]=db.provenance[row[4][j]]
  const dependency=j===salt?{field:'NA',raw:values[sodium]}:null
  const status=value!==null?(value===0?'zero':'value'):
   dependency&&!Number.isFinite(dependency.raw)?'unquantified-sodium':
   raw==='TR'?'trace':String(raw).startsWith('<')?'below-limit':'missing'
  return {version:db.version,code,title:row[1],field,header:db.headers[j],unit:units[j],basisGrams:100,
   raw,value,status,dependency,source,reference}
 }
 function search(query){
  const terms=norm(query).trim().split(/\s+/)
  if(!terms[0])return fast
  return index.filter(([,s])=>terms.every(t=>s.includes(t))).map(([k])=>k).sort((a,b)=>Number(!!short[food[b][1]])-Number(!!short[food[a][1]])||food[a][0].length-food[b][0].length)
 }
 return {food,full,codes,fast,search,safe,fields,component}
}

