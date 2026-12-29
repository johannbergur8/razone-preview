(()=>{
 const campaigns=$$('.campaign');
 const motion=matchMedia('(prefers-reduced-motion:reduce)');
 let active, frame=0, introHeight=0;
 function paint(){
  frame=0;
  const y=Math.max(0,window.scrollY);
  document.body.classList.toggle('browsing',y>16);
  if(!active||!introHeight)return;
  const fraction=motion.matches?0:Math.min(1,y/introHeight);
  active.style.setProperty('--piece-y',(-Math.min(55,introHeight*.068)*fraction).toFixed(2)+'px');
  active.style.setProperty('--letters-y',(Math.min(72,introHeight*.105)*fraction).toFixed(2)+'px');
 }
 function redraw(){if(!frame)frame=requestAnimationFrame(paint)}
 const resize=new ResizeObserver(()=>{introHeight=active?.offsetHeight||0;redraw()});
 window.addEventListener('scroll',redraw,{passive:true});
 window.addEventListener('pageshow',redraw);
 motion.addEventListener('change',redraw);
 function header(){
  document.body.classList.toggle('over-photo',!!active&&(active.dataset.collection==='streetwear'||active.dataset.photo!=='0'));
 }
 const seen=new Set();
 function selectCollection(){
  const campaign=campaigns.find(el=>el.dataset.collection===filter.line);
  if(active===campaign)return;
  resize.disconnect();
  active=campaign;
  introHeight=active?.offsetHeight||0;
  header();
  redraw();
  if(!active)return;
  resize.observe(active);
  if(motion.matches||!['','#streetwear','#razone'].includes(location.hash)||seen.has(active))return;
  seen.add(active);
  const key=filter.line==='razone'?'rz:visited':'rz:streetwear:visited';
  try{if(sessionStorage.getItem(key))return;sessionStorage.setItem(key,'1')}catch{}
  if(performance.getEntriesByType('navigation')[0]?.type==='back_forward')return;
  campaign.classList.add('arrive');
  setTimeout(()=>campaign.classList.remove('arrive'),650);
 }
 function jump(e){
  if(filter.line==='hugmyndir')return;
  e.preventDefault();
  $('#vorur').focus({preventScroll:true});
  $('#vorur').scrollIntoView({behavior:reduced()?'instant':'smooth'});
 }
 function bind(front){
  const shots=[...front.querySelectorAll('.campaign-views button')];
  const scenes=front.querySelectorAll('.campaign-scene');
  let current=0,touch=null;
  function choose(n){
   current=(n+shots.length)%shots.length;
   front.dataset.photo=current;
   header();
   shots.forEach((shot,i)=>{
    shot.setAttribute('aria-pressed',i===current);
    scenes[i].setAttribute('aria-hidden',i!==current);
   });
  }
  shots.forEach((shot,i)=>shot.addEventListener('click',()=>choose(i)));
  front.addEventListener('keydown',e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();choose(current+(e.key==='ArrowRight'?1:-1));shots[current].focus({preventScroll:true});
   }
  });
  front.addEventListener('touchstart',e=>{
   touch=e.touches.length===1&&e.target.closest('.campaign-art')?e.touches[0]:null;
  },{passive:true});
  front.addEventListener('touchcancel',()=>touch=null,{passive:true});
  front.addEventListener('touchend',e=>{
   if(!touch)return;
   const dx=touch.clientX-e.changedTouches[0].clientX,dy=touch.clientY-e.changedTouches[0].clientY;
   touch=null;
   if(Math.abs(dx)>48&&Math.abs(dx)>2*Math.abs(dy))choose(current+Math.sign(dx));
  },{passive:true});
  front.querySelector('.campaign-jump').addEventListener('click',jump);
 }
 campaigns.forEach(bind);
 $('.skip').addEventListener('click',jump);
 document.addEventListener('collectionchange',selectCollection);
 selectCollection();
})();
