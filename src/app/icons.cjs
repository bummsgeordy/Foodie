// Für App, Browser und Vorschau dieselben Vektoren wie im Kopf und auf der Startseite verwenden.
const { chromium }=require('playwright');
const fs=require('node:fs');
const logo=fs.readFileSync('src/zeichen/foodie.svg','utf8');
const kitchen=fs.readFileSync('bilder/kueche.svg','utf8');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const page=await browser.newPage();
  for(const [name,size] of [['32',32],['apple',180],['192',192],['512',512],['maskable',512]]){
   await page.setViewportSize({width:size,height:size});
   await page.setContent('<style>body{margin:0;display:grid;place-items:center;height:100vh;background:#e2f3eb}svg{height:auto;width:'+(name==='maskable'?66:size===32?100:81)+'%}</style>'+logo);
   await page.screenshot({path:'icons/foodie-'+name+'.png'});
  }
  await page.setViewportSize({width:1200,height:630});
  await page.setContent(`<!doctype html><html lang="de"><style>
    body{margin:0;background:#e2f3eb;color:#253536;display:flex;align-items:center;
         padding:0 62px;height:100vh;font:650 61px/1.12 system-ui;letter-spacing:-.04em}
    div{flex:1}header{display:flex;align-items:center;gap:18px;margin-bottom:32px;color:#205d4b}
    body>svg{width:450px;height:auto}header svg{width:76px;height:76px}
    small{display:block;color:#254f74;font-size:31px;letter-spacing:0;margin-top:35px}
  </style><body><div><header>${logo} Foodie</header>Wie kann ich mich gesund ernähren und die Umwelt schonen?<small>foodie.engert.me</small></div>${kitchen}</body></html>`);
  await page.screenshot({path:'bilder/foodie-vorschau.jpg',quality:92});
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
