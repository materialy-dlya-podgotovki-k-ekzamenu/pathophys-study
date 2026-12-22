/* Celebration for every 20 newly learned theory questions. */
(()=>{
 const storageKey='pathophys-celebrated-milestones';
 let celebrated=new Set();
 try{celebrated=new Set(JSON.parse(localStorage.getItem(storageKey)||'[]').map(Number))}catch{}
 let previous=Number.isFinite(window.__initialLearnedCount)?window.__initialLearnedCount:null;
 const palette=['#d895c2','#bda0d7','#8d6caf','#f0a9cd','#f1c8dc','#e8dff0'];
 function confettiBurst(){
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx)return;
  canvas.className='milestone-confetti';document.body.appendChild(canvas);
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const resize=()=>{canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.setTransform(dpr,0,0,dpr,0,0)};resize();
  const x=innerWidth/2,y=Math.max(90,innerHeight*.34),particles=Array.from({length:125},()=>{const angle=-Math.PI/2+(Math.random()-.5)*2.45,speed=3+Math.random()*8;return{x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-Math.random()*2,size:4+Math.random()*7,rotation:Math.random()*Math.PI,spin:(Math.random()-.5)*.28,color:palette[Math.floor(Math.random()*palette.length)],circle:Math.random()<.25}});
  const start=performance.now(),duration=2600;
  function frame(now){const t=now-start;ctx.clearRect(0,0,innerWidth,innerHeight);for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.18;p.vx*=.994;p.rotation+=p.spin;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rotation);ctx.globalAlpha=Math.max(0,1-t/duration);ctx.fillStyle=p.color;if(p.circle){ctx.beginPath();ctx.arc(0,0,p.size*.45,0,Math.PI*2);ctx.fill()}else ctx.fillRect(-p.size/2,-p.size/3,p.size,p.size*.68);ctx.restore()}if(t<duration)requestAnimationFrame(frame);else canvas.remove()}
  window.addEventListener('resize',resize,{once:true});requestAnimationFrame(frame);
 }
 function showMilestone(number,total){
  confettiBurst();
  const overlay=document.createElement('div');overlay.className='milestone-overlay';overlay.setAttribute('role','presentation');
  const complete=number>=total;
  overlay.innerHTML=`<section class="milestone-card" role="dialog" aria-modal="true" aria-labelledby="milestone-title" aria-describedby="milestone-copy"><button class="milestone-close" type="button" aria-label="Закрыть">×</button><div class="milestone-kicker">${complete?'ФИНИШНАЯ ПРЯМАЯ':'НОВАЯ ОТМЕТКА'}</div><div class="milestone-number">${number}<span> / ${total}</span></div><h2 id="milestone-title">${complete?'Весь курс пройден!':number===20?'Первый большой виток!':`Ура, уже ${number}!`}</h2><p id="milestone-copy">${complete?'Весь курс пройден — змейка доползла до финиша. Это большая работа!':`Ты выучил(-а) ещё 20 вопросов. Змейка рада твоему прогрессу — продолжаем в том же темпе!`}</p><button class="btn milestone-continue" type="button">Продолжить</button></section>`;
  document.body.appendChild(overlay);const close=()=>{overlay.remove();document.body.style.overflow='';document.removeEventListener('keydown',onKey)};const onKey=e=>{if(e.key==='Escape')close()};document.body.style.overflow='hidden';overlay.querySelectorAll('.milestone-close,.milestone-continue').forEach(b=>b.addEventListener('click',close));overlay.addEventListener('click',e=>{if(e.target===overlay)close()});document.addEventListener('keydown',onKey);overlay.querySelector('.milestone-continue').focus();
 }
 window.checkLearningMilestone=(done,total)=>{
  if(previous===null){previous=done;return}
  if(done>previous){const from=Math.floor(previous/20)+1,to=Math.floor(done/20);for(let step=from;step<=to;step++){const number=step*20;if(number<=total&&!celebrated.has(number)){celebrated.add(number);try{localStorage.setItem(storageKey,JSON.stringify([...celebrated]))}catch{}showMilestone(number,total);break}}}
  previous=done;
 };
})();
