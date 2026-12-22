(()=>{
 const body=document.body,stepper=document.querySelector('.question-stepper');if(!stepper)return;
 const controls=document.createElement('div');controls.className='reader-controls';controls.setAttribute('role','group');controls.setAttribute('aria-label','Настройки чтения');
 const focus=document.createElement('button');focus.type='button';focus.className='reader-control';focus.id='readerModeToggle';focus.setAttribute('aria-pressed','false');focus.textContent='Режим чтения';focus.title='Убрать лишние элементы и читать в спокойном режиме';
 const smaller=document.createElement('button');smaller.type='button';smaller.className='reader-control font-control';smaller.textContent='A−';smaller.setAttribute('aria-label','Уменьшить размер текста');smaller.title='Уменьшить размер текста';
 const larger=document.createElement('button');larger.type='button';larger.className='reader-control font-control';larger.textContent='A+';larger.setAttribute('aria-label','Увеличить размер текста');larger.title='Увеличить размер текста';
 const reset=document.createElement('button');reset.type='button';reset.className='reader-control font-control';reset.textContent='A';reset.setAttribute('aria-label','Сбросить размер текста');reset.title='Сбросить размер текста';
 controls.append(focus,smaller,larger,reset);stepper.append(controls);
 let scale=Number(localStorage.getItem('pathophys-reader-scale'))||1;scale=Math.min(1.3,Math.max(.9,scale));document.documentElement.style.setProperty('--reader-scale',String(scale));
 const setMode=on=>{body.classList.toggle('reader-mode',on);focus.setAttribute('aria-pressed',String(on));focus.textContent=on?'Выйти из чтения':'Режим чтения';};
 focus.addEventListener('click',()=>setMode(!body.classList.contains('reader-mode')));
 const setScale=n=>{scale=Math.max(.9,Math.min(1.3,n));document.documentElement.style.setProperty('--reader-scale',String(scale));localStorage.setItem('pathophys-reader-scale',String(scale));};
 smaller.addEventListener('click',()=>setScale(scale-.1));larger.addEventListener('click',()=>setScale(scale+.1));reset.addEventListener('click',()=>setScale(1));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&body.classList.contains('reader-mode'))setMode(false)});
 document.getElementById('backBtn')?.addEventListener('click',()=>setMode(false));
})();
