// Aus dem vorhandenen Foodie-Logo. Einmalig mit Playwright erzeugen, PNGs mit einchecken.
const { chromium }=require('playwright');
const fs=require('node:fs');
const logo=fs.readFileSync('foodie.in','utf8').match(/class="brand"[^>]*>(<svg.*?<\/svg>)/)[1];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const page=await browser.newPage();
  for(const [name,size] of [['apple',180],['192',192],['512',512],['maskable',512]]){
   await page.setViewportSize({width:size,height:size});
   await page.setContent('<style>body{margin:0;display:grid;place-items:center;height:100vh;background:#125740}svg{height:auto;width:'+(name==='maskable'?84:100)+'%}</style>'+logo);
   await page.screenshot({path:'icons/foodie-'+name+'.png'});
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
