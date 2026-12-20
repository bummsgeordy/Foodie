// Das Mehr-Menü und die Fußnavigation verwenden die Kapitel und Zieladressen
// der Website. Es gibt genau ein Kochbuch, unabhängig vom Einstieg.
const dock=$('altDock'),panel=$('panel'),openPanel=dock.querySelector('button');
const linkKey=a=>a.dataset.live||a.dataset.route;
function initNavigation(){
 const icons={
  themen:'M12 11v6M12 7v.5M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  alltag:'M3 11h18q0 8-9 8t-9-8M8 21h8M8 8c-3-3 3-3 0-6m7 6c-3-3 3-3 0-6',
  kochbuch:'M12 6Q8 3 2 5v15q5-2 10 0 5-2 10 0V5q-5-2-10 1v14M5 9h4M5 12h3M15 9h4M15 12h3',
  rechner:'M5 2h14v20H5zM8 6h8M8 11h2m4 0h2m-8 4h2m4 0h2m-8 4h2m4 0h2',
  quellen:'M4 3h16v18H5q-2 0-2-2V5q0-2 2-2M3 18q0-2 2-2h15M8 7h8M8 11h5',
  mehr:'M3 6h18M3 12h18M3 18h18'
 };
 for(const a of dock.children){
  const key=a===openPanel?'mehr':linkKey(a);
  a.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>');
 }
 function add(parent,key,title=titles[key]){
  const a=document.createElement('a');
  if(key==='kochbuch'){
   a.href=site(key);a.dataset.live=key;
   title=katalog.entries.get(key).title;
  }else{
   a.dataset.route=key;a.href=guideURL(key);
  }
  a.textContent=title;
  if(key==='alltag')a.setAttribute('aria-label',title);
  parent.append(a);
 }
 const tiles=panel.querySelector('.tiles'),footer=shadow.querySelector('.footerNav');
 for(const key of ['sitemap','start','quellen','grafiken','themen','alltag','kochbuch','rechner'])add(tiles,key);
 for(const key of ['start','themen','alltag','kochbuch','rechner','quellen','sitemap','grafiken'])add(footer,key);
 for(const [chapter,groups] of Object.entries(gruppen)){
  const section=document.createElement('section');
  section.className='tree';
  add(section,chapter);
  for(const [id,title] of groups)add(section,chapter+'/'+id,title);
  panel.append(section);
 }
}
function markPrimary(view){
 header.dataset.section=view;
 const area=view==='grafiken'?'themen':view;
 for(const a of shadow.querySelectorAll('#altDock a,#panel .tiles a,#hybridTop .brand,#graphLink,.footerNav a')){
  const target=a.parentNode===dock?area:view;
  if(linkKey(a)===target)a.setAttribute('aria-current',target===view?'page':'location');
  else a.removeAttribute('aria-current');
 }
 if(view==='sitemap')openPanel.setAttribute('aria-current','location');
 else openPanel.removeAttribute('aria-current');
}
openPanel.onclick=()=>{
 const chapter=shadow.querySelector('#hybridTop a:not(.brand,#graphLink)[aria-current]')?.dataset.route||
  (header.dataset.section==='alltag'?'alltag':'');
 const active=shadow.querySelector('.subnav [aria-current]')?.dataset.topic;
 for(const a of panel.querySelectorAll('.tree a')){
  if(linkKey(a)===chapter+(active?'/'+active:''))a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current');
 }
 panel.showModal();
 openPanel.setAttribute('aria-expanded','true');
 panel.scrollTop=0;
};
panel.addEventListener('click',e=>{
 if(!panel.open)return;
 if(e.target.closest('button,a')||e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close();
});
panel.addEventListener('close',()=>openPanel.setAttribute('aria-expanded','false'));
if(window.ResizeObserver){
 const watchDock=new ResizeObserver(()=>{
  if(dock.offsetHeight)document.documentElement.style.setProperty('--food-dock',dock.offsetHeight+'px');
 });
 watchDock.observe(dock);
}
