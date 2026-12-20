// Nur die Startphase, Fehlerklasse und ggf. Position im eigenen Programm
// anzeigen. Weder Fehlertext noch Adressen aus dem Stack übernehmen.
let startupPhase=1;
const embedded=!!document.getElementById('foodieApp');
function reportStartError(root,error){
 const kinds=new Map([['TypeError','T'],['SecurityError','S'],['RangeError','R'],['ReferenceError','V'],['NotSupportedError','N'],['InvalidStateError','I'],['SyntaxError','Y']]);
 let kind='X',position='';
 try{
  kind=kinds.get(error?.name)||kind;
  const source=embedded?location.href.split('#')[0]:document.querySelector('script[src*="foodie.js"]')?.src.split('?')[0];
  const own=String(error?.stack||'').split('\n').find(row=>row.includes(source+':')||(!embedded&&row.includes(source+'?')));
  const line=own?.match(/:(\d{1,6}):\d{1,7}\)?$/);
  if(line)position='-'+line[1];
 }catch{}
 const output=document.createElement('small');
 output.className='startCode';
 output.textContent='Fehlercode '+(embedded?'H':'D')+startupPhase+'-'+kind+position;
 root.querySelector('.readStatus')?.append(output);
}

// Größenbeobachtung verbessert das Layout, ist aber für die Bedienung optional.
function watchSize(callback,...nodes){
 try{
  const observer=new ResizeObserver(callback);
  for(const node of nodes)observer.observe(node);
  return observer;
 }catch{return null}
}
