// Das Paket enthält nur öffentliche, zur Laufzeit benötigte Dateien.
const fs=require('node:fs'),crypto=require('node:crypto');
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
module.exports=function offline(paths,rev){
 const files=[...Object.values(paths).map(path=>path||'index.html'),'404.html','foodie.js','foodie.css',
  'manifest.webmanifest','daten.csv','sitemap.xml','robots.txt'];
 for(const [dir,pattern] of [['',/^(?:[^/]+\.webp|qr-\d+\.svg)$/],['bilder/',/\.webp$/],['icons/',/^foodie-.+\.png$/]]){
  for(const name of fs.readdirSync(dir||'.').sort())if(pattern.test(name))files.push(dir+name);
 }
 const entries=files.map(name=>[name,hash(fs.readFileSync(name))]);
 const source=fs.readFileSync('src/app/worker.js','utf8');
 const version=hash(JSON.stringify(entries)+source).slice(0,20);
 const manifest=JSON.stringify({entries,version,rev});
 fs.writeFileSync('sw.js','// Generiert mit npm run build\nconst release='+manifest+';\n'+source);
};
