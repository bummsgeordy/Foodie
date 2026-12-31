// Gemeinsame, offline verwendbare Berechnung für französische Ergebnisdaten.
// Erstes Feld je Wirkung = veröffentlichter Wert je kg. Danach sechs Phasen.
// Für die deutsche Bilanz bis zur Kasse gilt unabhängig davon umwelt.cjs.
function materiaAgribalyse(data, mapping, foods) {
  'use strict';
  const releases=['3.2','4.0'], current='4.0';
  const steps=['Landwirtschaft','Verarbeitung','Verpackung','Transport','Handel','Verzehr'];
  const keys=['carbon','water','mj','eut','land','acid','marine','soil','mineral','dust','smog','ozone','radiation','eco','cancer','other'];
  // Faktoren beziehen sich nur auf die angezeigte Einheit. Keine Gewichtung.
  const factors={carbon:1000,water:1000,mj:1,eut:1000000,land:1,acid:1000,marine:1000,soil:1000,
    mineral:1000000,dust:1,smog:1000,ozone:1000000000,radiation:1,eco:1,cancer:1,other:1};
  const units={carbon:'g CO₂e',water:'l Wasser-Äq.',mj:'MJ',eut:'mg P-Äq.',land:'Bodenpunkte',acid:'mmol H⁺-Äq.',
    marine:'g N-Äq.',soil:'mmol N-Äq.',mineral:'mg Sb-Äq.',dust:'Falläquivalente',smog:'g NMVOC-Äq.',
    ozone:'µg FCKW-11-Äq.',radiation:'kBq U-235-Äq.',eco:'CTUe',cancer:'CTUh',other:'CTUh'};
  const ensure=(ok,why)=>{if(!ok)throw new Error('AGRIBALYSE · '+why)};
  const entries=new Map(), gaps=new Map(), codes=new Set(), profiles=new Map(foods.map(f=>[f.id,f]));
  ensure(data.basisGrams===1000&&profiles.size===foods.length,'Bezug oder Doppelschlüssel');
  ensure(data.phases.join('|')==='Agriculture|Transformation|Emballage|Transport|Supermarché et distribution|Consommation','Phasenreihenfolge');
  ensure(Object.keys(data.fields).join()===keys.join()&&Object.keys(data.releases).join()===releases.join(),'Ausgaben oder Indikatoren');
  function add(item,id){
    ensure(!entries.has(id)&&/^[0-9]+(?:_[0-9]+)?$/.test(item.agb),'Zuordnung '+id);
    let label;
    for(const edition of releases){
      const row=data.releases[edition].models[item.agb];
      ensure(row&&row.ciqual===item.ciqual&&row.label&&(!label||row.label===label),'Modell oder CIQUAL-Code '+id);
      if(item.preparation)ensure(item.preparation===row.prep,'Zubereitung '+id+' · '+edition);
      label=row.label;
      ensure(Number.isFinite(row.dqr)&&row.dqr>=1&&row.dqr<=5&&row.prep&&row.delivery,'Metadaten '+id);
      ensure(Object.keys(row.impacts).join()===keys.join(),'Wirkungsarten '+id);
      for(const key of keys){
        const values=row.impacts[key];
        ensure(Array.isArray(values)&&values.length===7&&values.every(Number.isFinite),'Unvollständig '+id+' '+key);
      }
    }
    entries.set(id,Object.freeze({...item,id}));
    codes.add(item.agb);
  }
  for(const item of mapping.links){
    const food=profiles.get(item.food);
    ensure(Number.isSafeInteger(item.food)&&food&&food.unit==='g'&&(food.code??null)===item.bls,'Lebensmittel '+item.food);
    ensure(item.bls?/^[A-Z][A-Z0-9]{6}$/.test(item.bls):item.identity&&food.n===item.identity,'Produktschlüssel '+item.food);
    ensure(['model','example','detail'].includes(item.status)&&item.name&&item.short&&
      (item.status==='model'||item.note),'Zuordnungsstatus '+item.food);
    add(item,item.food);
  }
  // Begründete Lücken geben weder einen Modellcode noch einen Portionswert zurück.
  for(const item of mapping.withoutModel){
    const food=profiles.get(item.food);
    ensure(Number.isSafeInteger(item.food)&&food&&!entries.has(item.food)&&!gaps.has(item.food),'Offener Eintrag '+item.food);
    ensure(food.unit===item.unit&&(food.code??null)===item.bls&&(item.bls||food.n===item.identity),'Identität '+item.food);
    ensure(item.note?.trim()&&!item.agb,'Begründung '+item.food);
    gaps.set(item.food,item.note);
  }
  const reason=id=>gaps.get(id)??null;
  for(const item of mapping.examples)add({...item,status:'lesson'},'agb-'+item.agb);
  for(const edition of releases)ensure(Object.keys(data.releases[edition].models).length===codes.size,'Modell ohne Zuordnung');
  const get=id=>entries.get(id)??null;
  const list=[...entries.values()].filter(x=>x.status!=='detail');
  // Auch das Detailmodell ist niemals ein Ersatzwert für einen Vergleich.
  function detail(id,edition=current){
    const item=get(id);
    return item&&releases.includes(edition)?data.releases[edition].models[item.agb]:null;
  }
  function model(id,edition=current){
    return get(id)?.status==='detail'?null:detail(id,edition);
  }
  function portion(id,grams,key,edition=current){
    const row=model(id,edition);
    if(!row||!Number.isFinite(grams)||grams<=0||grams>100000||!keys.includes(key))return null;
    const values=row.impacts[key].map(x=>x*(grams/data.basisGrams)*factors[key]);
    const [total,...phases]=values, sum=phases.reduce((a,b)=>a+b,0);
    // Negative Beiträge sind möglich. Eine Aufteilung auf 100 % wäre dann missverständlich.
    const signed=total<0||phases.some(x=>x<0);
    const shares=!signed&&sum>0?phases.map(v=>v/sum):null;
    return {edition,total,phases,sum,shares,signed,unit:units[key],dqr:row.dqr};
  }
  function compare(id,grams,key){
    const older=portion(id,grams,key,releases[0]), newer=portion(id,grams,key,current);
    if(!older||!newer)return null;
    return {older,newer,change:newer.total-older.total};
  }
  // Schlanke Schnittstelle der bisherigen Portionsrechner, ausschließlich aktuelle Ausgabe.
  function overview(id){
    const item=get(id),row=model(id);
    if(!item||item.status==='lesson')return null;
    const base={name:item.short,code:row?item.agb:null,status:item.status,note:item.note||'',example:item.name};
    if(!row)return base;
    const v=row.impacts;
    return {...base,label:row.label,prep:row.prep,dqr:row.dqr,c:v.carbon[0],water:v.water[0],mj:v.mj[0],
      eut:v.eut[0],marine:v.marine[0]};
  }
  return Object.freeze({releases,current,steps,keys,units,get,list,reason,model,detail,portion,compare,overview,source:data.releases});
}
if(typeof module!=='undefined'&&module.exports)module.exports=materiaAgribalyse;
