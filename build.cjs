// npm ci && npm run build
const fs=require('node:fs'),path=require('node:path'),{JSDOM}=require('jsdom'),qr=require('qrcode'),crypto=require('node:crypto');
const paths=require('./wege.json'),publicURL=process.env.FOODIE_URL||'https://bummsgeordy.github.io/Foodie/';
process.chdir(__dirname);
const read=p=>fs.readFileSync(p,'utf8'),put=(p,s)=>fs.writeFileSync(p,s);
const raw=read('foodie.in');
const css=[...raw.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(x=>x[1]).join('\n')+read('neu.css');
const shell=raw.split('<body>')[1].split('<script>')[0];
let script=[...raw.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n;\n')
 .replace('/* Erweiterungen */',()=>read('erweiterung.js'))
 .replace("location.href.split('#')[0]+(location.hash||'#einstieg')","location.href")
 .replaceAll("location.hash","foodLocation.hash")
 .replace("history.replaceState(null,'','#preise')","history.replaceState(null,'',urlOf('#preise'))")
 .replace("if(link.hash===hash)","if(hashOf(link)===hash)")
 .replace("function route(){","function route(){\n updateAddress();")
 .replace("src='portionen-'","src=homeURL.href+'portionen-'")
 .replace('src="brotzeit.webp"', 'src="${homeURL.href}brotzeit.webp"')
 .replace('src="qr-', 'src="${homeURL.href}qr-')
 .replace('if(a.hash===foodLocation.hash)','if(hashOf(a)===foodLocation.hash)');
const bundle='(()=>{\nconst paths='+JSON.stringify(paths)+',publicURL='+JSON.stringify(publicURL)+';\n'+read('router.js')+'\ndocument.body.innerHTML='+JSON.stringify(shell)+';\n'+script+'\nupgradeLinks(document.body);\n})();';
new Function(bundle);
put('foodie.js',bundle);put('foodie.css',css);put('.nojekyll','Foodie\n');
const rev=crypto.createHash('sha256').update(bundle+css).digest('hex').slice(0,10);
const site='http://localhost:7123/Foodie/';
const head=(lead,title,desc,canonical)=>'<!doctype html>\n<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+title.replaceAll('&','&amp;')+'</title><meta name="description" content="'+desc.replaceAll('&','&amp;').replaceAll('"','&quot;')+'"><link rel="canonical" href="'+canonical+'"><link rel="stylesheet" href="'+lead+'foodie.css?v='+rev+'"><script defer src="'+lead+'foodie.js?v='+rev+'"></script></head><body>';
async function run(){

 for(const [i,p] of ['visualisierungen/salz','ernaehrung','abnehmen','halten','abnehmen','muskeln','klein'].entries()){
 const [id,part]=p.split('/');
 put('qr-'+i+'.svg',await qr.toString(publicURL+paths[id]+(part?'#'+part:''),{type:'svg',margin:4}));
 }
 const dom=new JSDOM(head(site,'Foodie','Foodie',publicURL)+'</body></html>',{runScripts:'outside-only',url:site,pretendToBeVisual:true});
 const {window}=dom,{document,history}=window;
 try{
 const errors=[];
 window.addEventListener('error',e=>{errors.push(e.error);console.error(e.error?.stack)});
 window.HTMLElement.prototype.scrollIntoView=()=>{};
 window.scrollTo=()=>{};
 window.matchMedia=()=>({matches:true,addEventListener(){}});
 window.eval(bundle.replace('document.currentScript.src',JSON.stringify(site+'foodie.js')));
 const page={evaluate:async(fn,props)=>{await Promise.resolve();return fn(props)}};
 for(const [id,p] of Object.entries(paths)){
 if(errors.length)throw Error('Fehler beim Start');
 if(p)await page.evaluate(p=>{history.pushState(null,'',p);window.dispatchEvent(new window.PopStateEvent('popstate'))},site+p);
 const lead='';
 const {body,title,desc}=await page.evaluate(({id,site,lead})=>{
 const el=document.querySelector('main>section:not([hidden])');
 if(el?.id!==id||!el.querySelector('h1'))throw Error('Abschnitt fehlt: '+id+' / '+el?.id);
 const copy=el.cloneNode(true);
 const controls=el.querySelectorAll('select');
 copy.querySelectorAll('select').forEach((e,i)=>e.selectedIndex=controls[i].selectedIndex);
 copy.querySelectorAll('[hidden],.rememberBox,dialog,script').forEach(n=>n.remove());
 for(const e of copy.querySelectorAll('select'))e.replaceWith(e.options[e.selectedIndex]?.textContent||'');
 copy.querySelectorAll('input,button').forEach(n=>n.replaceWith(n.tagName==='BUTTON'?n.textContent:n.value==='on'?'':n.value));
 const helper=document.createElement('div');
 helper.innerHTML='<header id="foodHeader"><div class="siteTop"><a class="brand" href="'+site+'">Foodie</a>'+document.getElementById('topTopics').outerHTML+'</div></header>'+document.getElementById('smallTopics').outerHTML+'<main id="contentStart">'+document.getElementById('pageLinks').outerHTML+'<noscript><p>Beispielansicht · Für die interaktiven Vergleiche bitte JavaScript aktivieren.</p></noscript>'+copy.outerHTML+'</main>'+document.querySelector('footer').outerHTML;
 helper.querySelectorAll('[href],[src]').forEach(a=>{for(const key of ['href','src']){const v=a.getAttribute(key);if(v?.startsWith(site))a.setAttribute(key,lead+v.slice(site.length)||'./')}});
 return {body:helper.innerHTML.replace(/[ \t]+\n/g,"\n"),title:document.title,desc:document.querySelector('meta[name=description]').content};
 },{id,site,lead});
 if(/NaN|\[object Object\]|undefined|localhost:7123/.test(body))throw Error('Ungültiger Inhalt '+id+': '+body.match(/.{0,50}(NaN|\[object Object\]|undefined|localhost:7123).{0,55}/)?.[0]);

 put(p||'index.html',head(lead,title,desc,publicURL+p)+body+'</body></html>\n');
 }
 if(errors.length)throw errors[0];
 }finally{window.close()}
 put('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Object.values(paths).map(p=>'<url><loc>'+publicURL+p+'</loc></url>').join('\n')+'\n</urlset>\n');
 put('404.html','<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Seite nicht gefunden · Foodie</title><link rel="stylesheet" href="'+publicURL+'foodie.css"><main class="wrap"><h1>Diese Seite ist umgezogen.</h1><p>Über „Alle Themen“ kannst du nach deinem Stichwort suchen.</p><a href="'+publicURL+'">Foodie öffnen</a></main></html>');
 console.log(Object.keys(paths).length+' Seiten generiert.');
}
run().catch(e=>{console.error(e);process.exitCode=1});
