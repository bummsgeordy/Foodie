// Kleine Tischszenen im Stil des Zeitplans. Die Motive zeigen das jeweilige
// Grundrezept vor Änderungen der Zutaten. Keine externen Bildabhängigkeiten.
const fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/motive.svg','utf8');
const parts=new Map();
for(const [markup,,id] of source.matchAll(/<(linearGradient|g) id="m-([^"]+)"[^>]*>[\s\S]*?<\/\1>/g))
 parts.set(id,markup);
const path=(d,fill='none',stroke='none',size=1.4)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${size}"/>`;
const oval=(x,y,w,h,fill,stroke='none',size=1.4)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${size}"/>`;
const group=(children,x,y,a=0,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${children}</g>`;
const put=(key,...coords)=>group('<use href="#m-'+key+'"/>',...coords);
const set=(key,positions)=>positions.map(p=>put(key,...p)).join('');
const register=(key,body)=>parts.set(key,'<g id="m-'+key+'">'+body+'</g>');
const lines=(d,color,size)=>path(d,'none',color,size);
const drizzle=lines('M0 1q8-11 13-1t13-2t13 0t13 0','#8c441e',4)+lines('M0 0q8-11 13-1t13-2t13 0t13 0','#f4bd6f',2.7);

register('mushroom',path('M-3 0L-5 8Q0 11 5 8L3 0','#ffe8cb','#835538')+
 path('M-11 0C-10-14 10-13 11 1Q9 5 4 2Q0-2-4 2Q-10 5-11 0','#be8960','#6c4031')+lines('M-7-3Q-6-6-2-6','#ffe2ad',2.5));
register('potato',path('M-16 0Q-10-8 12-6Q19-5 12 1C4 11-13 10-16 0','#c07029','#884326')+
 path('M-16 0Q-4-10 15-6Q-2 6-16 0','#ffdb75')+lines('M-9-1L0-4','#fff3b1',1.8));
register('leaf',path('M0 0Q-6-18 17-17Q19 3 0 0','#59a43e','#28603c')+lines('M-2 2L11-12M6-6L6-12M3-3L11-4','#c1de68',1.3));
register('pea',oval(0,0,4,4,'#80b33a','#416a20',1)+oval(-1,-1,1.5,1.5,'#c8e775'));
register('bean',path('M-5-3Q-4-6-1-5L2-6Q1-4 4-3C10 6-7 10-5-3','#e89d37','#99512a',1)+lines('M-3-1Q-3-3-1-3','#ffe595',2));
register('salad',path('M-29 1Q-36-7-22-6Q-18-13-10-7Q-2-12 5-7Q12-13 20-6Q31-7 28-2Q37 4 22 5Q15 11 9 5Q-4 12-9 5Q-20 11-23 5Q-32 6-29 1','#94c444','#406e26')+
 lines('M-25 0Q-21-5-16-2M-11 0Q-7-6 2-1M11 0Q16-5 21 1','#d6e881',2.5));
register('bread',path('M-29-8Q-28-15-14-14L22-11Q32-10 30-2L25 14Q23 19 14 18L-21 15Q-29 13-29 8Z','#ae602a','#774022',2)+
 path('M-29-8Q-28-16-14-15L22-12Q32-11 30-3L25 8Q24 12 12 12L-22 8Q-30 6-29-8Z','#d89653','#774022')+lines('M-22 2l4 1M-8-6l4 1M2 5l4-1M15-7l2 1M21 2l2-1','#ffe5ac',2));
register('apple',path('M-13 1Q-1 0 11-7C16 9-9 17-13 1','#ffefb0','#d4472f',2.5)+lines('M-7 3L-2 3','#fff',3));
register('carrot',path('M-14-3L15-1L13 5L-15 3Z','#f58028','#c2511c',1)+lines('M-11-1L10 1','#ffbd5a',2));
register('cucumber',oval(0,0,12,8,'#ceeb7b','#3a8443',2)+oval(0,0,7.5,4.7,'#ebf3ab')+lines('M-4-1l2-1M4 0l1 1M-1 3h2','#a5c959',1.8));
register('pepper',path('M-12 3Q-3-12 13 0L11 6Q-3-4-10 8Z','#e74627','#a5321c')+lines('M-7 1Q-3-3 4-2','#ff9365',2));
register('egg',oval(0,0,13,16,'#fffef3','#c2936a')+oval(0,2,8,8,'#ffb61d','#f69f25')+lines('M-5 0Q-4-3-1-3','#ffe289',2));
register('walnut',path('M-10 0Q-8-6-3-5Q3-10 7-6Q13-6 8 0Q12 6 6 6Q4 10-3 6Q-12 7-10 0','#d09045','#935328')+lines('M-6 2l1-3 3 3 3-6 3 5 2-2','#feda88',2));
register('crunch',path('M-21-5L16-6L21-1L17 6L-16 6L-22 2Z','#da862e','#8d4719')+
 path('M-20-4L16-5L19-2L-15 2Z','#ffcd63')+lines('M-15-2l3 1M-7-3l1 1M0-1h4M10-3l1 1M-8 4h3M9 3l2-1','#fff1a1',2));
register('tomato',oval(0,0,28,8,'#d63723','#9e331a')+oval(0,-3,27,6,'#fa6331','#b83924')+lines('M-19-2l2 1M-13-4l2-1M16-3l3 1','#ffca66',2));

const rice=put('rice-mound',31,25,0,1.05);
const peas=set('pea',[[36,57],[42,47],[49,53],[42,61],[50,64],[56,56],[39,69],[48,73],[57,70]]);
const wedges=set('potato',[[102,33,12],[113,39,-6],[101,45,-8],[119,53,28],[108,58,-16],[107,69,32],[114,76,-15]]);
const broccoli=set('broc',[[92,19,20,.89],[106,43,7,.68],[71,29,-20,.8]]);
const mushrooms=set('mushroom',[[58,34,-30],[69,48,20],[45,48,-15]]);
const sticks=set('carrot',[[96,43,55],[105,39,55],[116,39,55]]);
const spinach=set('leaf',[[55,41,-70],[54,40,-24],[56,46,3],[48,51,-89]]);
const carrots=set('carrot',[[106,64,-53],[117,65,-57],[126,58,-62]]);
const paprikas=set('pepper',[[105,30,18],[117,44,74],[100,45,26],[109,61,103],[119,59,94]]);
const tofu=key=>set(key,[[60,31,-13,.69],[79,22,10,.75],[38,41,12,.76],[56,57,-12,.74],[83,45,14,.77],[99,58,-10,.6]]);
const dip=color=>path('M-19 0Q-17 17 0 17Q18 17 19 0','#d5e0d7','#497968')+oval(0,0,19,10,'#fff9ed','#497968')+
 oval(0,0,15,7,color)+lines('M-10 0Q-8-4 2-3T4 2','#fffbeb',1.8);
const cress=lines('M-15 1L11-9M-14 5L16-1M-13 11L16 4M-5 14L19 9M-6-7L5-13','#91225c',6)+
 lines('M-15 0L11-10M-14 4L16-2M-13 10L16 3M-5 13L19 8M-6-8L5-14','#ec7eac',2.8);
const noodles=Array.from({length:6},(_,i)=>{
 const d='M-39 1C-35-9-26-10-20-2S-7 9 1 1S12-8 19 1S34 6 39-2';
 return group(lines(d,'#ad6230',6)+lines(d,'#f9c664',3.6),79,33+i*8,i%2?7:-8);
}).join('');
const slices=set('apple',[[89,39,40],[104,42,45],[116,48,60]]);
const sauce=group(drizzle,48,61,-9,1.2);
const basil=set('leaf',[[79,49,-83],[80,48,-18],[78,48,34]]);
const lentils=[[-18,-9],[-8,-10],[3,-12],[14,-7],[23,-2],[-25,0],[-13,1],[-3,0],[7,2],[13,10],[3,12],[-9,11],[-20,9]];
const grains=(fill,stroke)=>lentils.map(([x,y])=>oval(x,y,5,4,fill,stroke,1)+oval(x-1,y-1,2,1,'#ffda88')).join('');

function burger(id){
 const chick=id==='kichererbsen';
 return wedges+group(oval(0,19,34,11,'#cc742c','#89451e',2)+oval(0,14,34,10,'#ffbd53','#a6591f')+
 put('salad',0,11,0,1.17)+oval(0,4,34,12,chick?'#dd8b2f':id==='soja'?'#9c5529':'#763b25','#68381f',2)+
 lines('M-26 6l3 1M-17 11l4-1M-7 10l1 1M3 8l5 3M18 10l3-1M26 6h1',chick?'#ffda83':'#ce8764',2.4)+
 (chick?path('M-35-1L0 11L34 0L31-9L-28-8Z','#ffcf33','#da8020'):'')+
 put('tomato',0,-4,0,1.12)+oval(0,-8,32,8,'none','#b66d99',3)+
 path('M-34-12C-33-46 33-46 34-12C34-2-34-2-34-12','#e48e34','#88431d',2)+
 path('M-30-14C-29-42 28-42 29-14Q4-4-30-14','#ffbf56')+lines('M-22-21Q-17-28-9-28','#ffe794',4),62,53);
}
function grill(id){
 const cheese=id==='halloumi';
 const meat=cheese?'M-28-13H22L28 9L25 15H-24Z':'M-31-7Q-25-23-8-14T21-16Q35-14 30 1C26 21-40 24-31-7';
 const portion=path(meat,cheese?'#ffe591':id==='seitan'?'#b46931':'#8d4429',cheese?'#c37822':'#623019',2)+
 lines('M-22-7l8 16M-11-10l11 22M3-10l10 19M16-11l7 14',cheese?'#c27927':'#54281b',3);
 return wedges+group(mushrooms,20,-7)+put('broc',26,37,-20,.89)+group(portion,72,65,-10);
}
function bolognese(id){
 const pasta=Array.from({length:7},(_,i)=>group(oval(0,0,45,17,'none','#a15c24',5)+oval(0,0,45,17,'none','#ffcb59',3.3),80,44+i*3.3,i%2?10:-10)).join('');
 return pasta+oval(78,55,34,20,'#c74521','#ac341f')+group(grains(id==='linsen'?'#c88a3f':id==='soja'?'#d97527':'#923920','#9b371d'),79,54,-8,1.05)+
 (id==='linsen'?lines('M53 54l5 4M64 49l10-4M83 51l6 8M57 64l9-3M92 65l5-3M75 68l6-3M93 48l6 3','#fff1a5',2.8):'')+basil;
}
function curry(id){
 const protein=id==='ei'?set('egg',[[84,61,39],[109,52,-12]]):id==='tofu'?set('block',[[81,32,7,.65],[99,46,10,.7],[70,48,12,.68]]):
 path('M66 51Q68 39 80 46L93 59Q96 70 85 71L68 62Z M94 36Q105 28 116 38Q120 44 115 56Q104 60 100 48Z','#f6ac52','#ae4f15',2)+lines('M72 51l10 5M101 38l7 6','#ffdb96',3);
 return rice+oval(90,56,40,25,'#d76119','#bd491b')+set('leaf',[[68,64,-86],[85,48,-56],[99,58,18],[97,73,29]])+protein;
}
function bowl(id){
 const main=id==='tofu'?set('block',[[52,31,-8,.6],[77,27,14,.71],[61,52,-10,.76]]):id==='lachs'?
 path('M52 51L93 31L107 45L108 54L62 76L51 62Z','#f58651','#ab4829',2)+lines('M61 49l12 15M72 44l12 15M82 39l12 14M93 37l10 11','#ffd297',3):
 lines('M52 53q10-12 23-5t22-6M56 64q10-12 23-5t22-6M65 72q10-10 23-5t19-6','#e68a13',10)+lines('M52 51q10-12 23-5t22-6M56 62q10-12 23-5t22-6M65 70q10-10 23-5t19-6','#ffda54',6);
 return rice+peas+sticks+group(grains('#ffcc43','#e4a126'),109,61,14,.7)+lines('M59 27l28 6M62 36l25 6M58 44l28 6','#54883e',7)+
 lines('M59 26l28 6M62 35l25 6M58 43l28 6','#c5e17c',4)+main+sauce;
}
function food(id){
 const [dish,variant]=id.split('-');
 switch(dish){
  case 'burger':return burger(variant);
  case 'grill':return grill(variant);
  case 'spaghetti':return bolognese(variant);
  case 'curry':return curry(variant);
  case 'bowl':return bowl(variant);
  case 'sesam':return rice+broccoli+tofu('glaze');
  case 'ramen':return noodles+spinach+sticks+mushrooms+set('block',[[54,52,10,.56],[78,40,-9,.73],[87,58,-5,.61]])+put('nut',65,40,.5,.75);
  case 'suppe':return noodles+mushrooms+set('mushroom',[[100,37,32],[85,65,41],[116,53,-15]])+set('block',[[51,53,10,.63],[74,28,-7,.64]]);
  case 'rotkohl':return oval(99,55,33,22,'#ffecaf','#daaa64')+set('crunch',[[90,39,12],[88,52,12]])+
   [31,25,19,13,7].map(n=>oval(58,55,n,n*.83,'#883465','#ed97b8',2)).join('')+lines('M38 40l34 33M30 61l43-23','#e191a5',2);
  case 'miso':return noodles+broccoli+group(cress,47,43)+tofu('glaze');
  case 'hoisin':return rice+paprikas+tofu('glaze');
  case 'ingwer':return rice+broccoli+tofu('block')+sauce;
  case 'hafer':return oval(80,51,53,27,'#f1cb8b')+group(grains('#efc477','#dcaf6f'),75,53,0,1.8)+
   lines('M59 38l32-5M60 43l36-5M58 48l33-6M65 53l31-5M55 60l33-5M63 64l34-5','#fff5be',3.3)+set('walnut',[[50,43,17],[95,38,-6],[78,56,-23],[102,61,24],[55,62,54]]);
  case 'tempeh':return group(grains('#deb26b','#c58a38'),55,56,-23,1)+group(grains('#deb26b','#c58a38'),80,67,0,.9)+paprikas+set('crunch',[[59,41,-14],[63,53,-14],[67,65,-14]])+lines('M60 46l23 18M59 62l22-21M73 40l15 18','#fff1ac',3);
  case 'blech':return wedges+group(paprikas,-43,0)+group(dip('#eeb961'),50,53)+put('leaf',47,53,14,.63);
  case 'snack':return set('bean',lentils.map(([x,y])=>[68+x*1.3,53+y*1.6,x,1.39]))+group(dip('#ffcf50'),111,54);
  case 'gurkenbrot':return [55,99].map(x=>group(put('bread',0,0)+oval(0,-2,25,11,'#ebbc6a')+set('cucumber',[[-16,-3],[0,-3],[15,-4]]),x,53,-54,1.25)).join('');
  case 'rauchtofu':return [57,99].map(x=>group(put('bread',0,11)+put('salad',0,10)+put('tomato',0,2)+put('crunch',0,-2)+put('bread',0,-18),x,55,x===57?-12:15,1.13)).join('');
  case 'brotzeit':return slices+carrots+put('bread',59,52,-32,1.2)+group(oval(0,0,29,12,'#b46726')+lines('M-16-2Q17-9 12-1T-8 4','#f2a351',3),58,48,-29);
  case 'gemuesepfanne':return put('bread',101,43,20)+tofu('block')+peas+carrots;
  case 'linsenreis':return rice+group(rice,20,19,0,.91)+paprikas+group(grains('#b47233','#7d481e'),60,42,10,.89)+group(grains('#b47233','#7d481e'),81,64,-6,.88)+put('pepper',58,52,-20)+put('pepper',86,53,60);
  case 'knuspertofu':return group(cress,60,44,12,1.4)+group(cress,61,62,11,1.5)+lines('M49 32l11 30M44 67l33-21M57 71l23-28','#ffeeb3',3)+
   set('crunch',[[88,48,55],[98,45,55],[110,42,55]])+group(dip('#fffbe5'),88,72,0,.8);
  case 'backkartoffel':return group(oval(0,0,45,27,'#bb7536','#884b28',2)+oval(0,-3,40,19,'#ffdf89')+oval(0,-5,34,11,'#fffdf5')+
   set('bean',lentils.map(([x,y])=>[x,y-4,x,.9]))+lines('M-23-8l3 2M0 1l4 4M16-12l5 4','#df3620',7),74,54,-16)+group(dip('#fffbef'),112,57);
  case 'linsenpaprika':return spinach+group(spinach,51,5,12)+[60,101].map(x=>group(oval(0,0,22,25,'#ea4724','#a83624',2)+
   group(grains('#ae622f','#884122'),0,-5,6,.72)+lines('M-9-9l2 2M8-2l1 2M-5 4l1 2','#fffae7',6),x,56,x===60?-19:25)).join('');
  default:throw Error('Rezeptbild fehlt für '+id);
 }
}
module.exports=function rezeptbild(recipe){
 const deep=/^(?:ramen|suppe|sesam|hoisin|ingwer|bowl-|miso|hafer)/.test(recipe.id);
 const meal=food(recipe.id);
 const table=path('M0 0H160V120H0Z','#faf1de')+group(path('M-18-120H18V120H-18Z','#e7c4a4')+
  lines('M-14-120V120M14-120V120','#fff2dd',2),35,75,25)+oval(81,79,61,28,'#dcccb1');
 const plate=path('M15 54C17 117 143 117 145 54Z','url(#m-porcelain)','#4e7a6c',2)+
  oval(80,54,65,40,'#fffdf4','#3b7162',2)+oval(80,54,59,35,'none','#90baa5')+oval(80,55,53,30,'#f4e7c9');
 const vessel=oval(80,50,59,32,'#fff8df','#306453',2)+oval(80,50,55,27,'#da9a51')+meal+
  path('M21 50C26 89 128 96 139 50C132 123 31 123 21 50','url(#m-celadon)','#1c5947',2)+
  lines('M25 63C42 90 119 95 135 63','#d9e8d1',2.2)+lines('M44 83Q52 90 65 93','#8dbfa9',3);
 const body=table+(deep?vessel:plate+meal);
 // Nur verwendete Motive und ihre Abhängigkeiten exportieren.
 const defs=new Map();
 function collect(s){
  for(const [,key] of s.matchAll(/#m-([a-z-]+)/g)){
   if(defs.has(key))continue;
   if(!parts.has(key))throw Error(key);
   const item=parts.get(key);
   defs.set(key,item);collect(item);
  }
 }
 collect(body);
 return ('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 160 120" stroke-linecap="round" stroke-linejoin="round"><defs>'+
  [...defs.values()].join('')+'</defs>'+body+'</svg>').replace(/>\s+</g,'><')+'\n';
};
