// Das Paket enthält nur öffentliche, zur Laufzeit benötigte Dateien.
const fs=require('node:fs'),crypto=require('node:crypto');
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
module.exports=function offline(paths,rev,recipePaths,recipeAssets){
 const files=new Set([...Object.values(paths).map(path=>path||'index.html'),'404.html','foodie.js','foodie.css',
  'manifest.webmanifest','daten.csv','sitemap.xml','robots.txt',
  ...Object.values(recipePaths).map(dir=>dir+'index.html'),...recipeAssets]);
 for(const [dir,pattern] of [['',/^(?:[^/]+\.webp|qr-\d+\.svg)$/],['bilder/',/\.webp$/],['icons/',/^foodie-.+\.png$/]]){
  for(const name of fs.readdirSync(dir||'.').sort())if(pattern.test(name))files.add(dir+name);
 }
 const entries=[...files].map(name=>[name,hash(fs.readFileSync(name))]);
 const source=fs.readFileSync('src/app/worker.js','utf8');
 const version=hash(JSON.stringify(entries)+source).slice(0,20);
 // Beim Offline-Speichern die identischen Skriptbytes nur einmal herunterladen.
 const home=fs.readFileSync('index.html'),program=fs.readFileSync('foodie.js');
 const offset=home.indexOf(program);
 if(offset<0)throw Error('Das eingebettete Programm weicht von foodie.js ab.');
 const manifest=JSON.stringify({entries,version,rev,program:[offset,offset+program.length]});
 fs.writeFileSync('sw.js','// Generiert mit npm run build\nconst release='+manifest+';\n'+source);
};
