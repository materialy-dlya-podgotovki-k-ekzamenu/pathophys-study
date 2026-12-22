(()=>{
 const api=window.PathoTheory;if(!api)return;
 const stack=[];let observer;
 const normalizePath=(q)=>api.theoryData.find(x=>x.n===Number(q));
 const markerPattern=/\[\[q:(\d{1,3})\]\]/giu;
 const explicitPattern=/((?:см\.\s*(?:также\s*)?вопрос(?:е|а|у)?\s*№?\s*)|(?:(?:мостик|переход)\s+к\s+вопрос(?:у|а)?\s*№?\s*))(\d{1,3})/giu;
 function makeLink(n,label){const b=document.createElement('button');b.type='button';b.className='q-ref-link';b.dataset.qref=String(n);b.textContent=label||`Вопрос ${n} ↗`;b.title=`Открыть вопрос ${n}`;b.setAttribute('aria-label',`Перейти к вопросу ${n}; можно вернуться обратно`);return b}
 function decorate(root){
  if(!root)return;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  for(const node of nodes){const parent=node.parentElement;if(!parent||parent.closest('button,a,script,style,pre,code,summary,.q-ref-link'))continue;const text=node.nodeValue;const matches=[];
   markerPattern.lastIndex=0;for(const m of text.matchAll(markerPattern))matches.push({start:m.index,end:m.index+m[0].length,n:Number(m[1]),prefix:'',suffix:'',label:`К вопросу ${m[1]} ↗`});
   explicitPattern.lastIndex=0;for(const m of text.matchAll(explicitPattern))matches.push({start:m.index,end:m.index+m[0].length,n:Number(m[2]),prefix:m[1],suffix:'',label:`вопрос ${m[2]} ↗`});
   matches.sort((a,b)=>a.start-b.start);let last=0,frag=null;
   for(const m of matches){if(m.start<last||!normalizePath(m.n))continue;if(!frag)frag=document.createDocumentFragment();frag.append(document.createTextNode(text.slice(last,m.start)));if(m.prefix)frag.append(document.createTextNode(m.prefix));frag.append(makeLink(m.n,m.label));if(m.suffix)frag.append(document.createTextNode(m.suffix));last=m.end;}
   if(frag){frag.append(document.createTextNode(text.slice(last)));node.parentNode.replaceChild(frag,node)}
  }
 }
 function decorateQuestions(){document.querySelectorAll('#questions .short-answer,#questions .full-answer .answer').forEach(decorate)}
 const root=document.getElementById('questions');if(root){observer=new MutationObserver(()=>decorateQuestions());observer.observe(root,{childList:true,subtree:true});decorateQuestions()}
 function activateTheory(){document.querySelectorAll('.tab,.panel').forEach(x=>x.classList.remove('active'));document.querySelector('[data-tab="theory"]')?.classList.add('active');document.getElementById('theory')?.classList.add('active')}
 function setMaterialState(card,visible,fullOpen){const study=card?.querySelector('.study-content'),toggle=card?.querySelector('.answer-toggle'),details=card?.querySelector('.full-answer');if(!study||!toggle)return;study.classList.toggle('hidden',!visible);toggle.setAttribute('aria-expanded',String(visible));toggle.textContent=visible?'Скрыть материалы':'Показать материалы';if(details)details.open=Boolean(fullOpen)}
 function renderReturnBar(){const bar=document.getElementById('crossRefReturn'),button=document.getElementById('crossRefReturnBtn'),label=document.getElementById('crossRefReturnLabel');if(!bar||!button||!label)return;const state=stack[stack.length-1];if(!state){bar.classList.add('hidden');return}bar.classList.remove('hidden');button.textContent=`← Вернуться к вопросу ${state.question}`;label.textContent=state.title||'Вернуться к месту, откуда открыта ссылка'}
 function navigateTo(n,sourceCard){
  const target=normalizePath(n);if(!target)return;
  const sourceN=Number(sourceCard?.id?.replace('q-',''));if(!sourceN)return;
  const source=normalizePath(sourceN),study=sourceCard.querySelector('.study-content'),details=sourceCard.querySelector('.full-answer');
  stack.push({question:sourceN,section:source.section,title:source.title,scrollY:window.scrollY,visible:study&&!study.classList.contains('hidden'),fullOpen:Boolean(details?.open)});
  activateTheory();api.openSection(target.section);const card=document.getElementById(`q-${target.n}`);if(!card)return;setMaterialState(card,true,true);renderReturnBar();
  setTimeout(()=>{card.scrollIntoView({behavior:'smooth',block:'start'});window.updateQuestionStepper?.(target.n);card.classList.add('q-ref-target');setTimeout(()=>card.classList.remove('q-ref-target'),1300);decorateQuestions()},60);
 }
 function goBack(){const state=stack.pop();if(!state)return;activateTheory();api.openSection(state.section);const card=document.getElementById(`q-${state.question}`);if(card)setMaterialState(card,state.visible,state.fullOpen);renderReturnBar();setTimeout(()=>{window.scrollTo({top:state.scrollY,behavior:'smooth'});window.updateQuestionStepper?.(state.question);if(card){card.classList.add('q-ref-target');setTimeout(()=>card.classList.remove('q-ref-target'),1100)}decorateQuestions()},60)}
 document.addEventListener('click',e=>{const link=e.target.closest('.q-ref-link');if(!link)return;e.preventDefault();navigateTo(Number(link.dataset.qref),link.closest('.q'))});
 document.getElementById('crossRefReturnBtn')?.addEventListener('click',goBack);
 const back=document.getElementById('backBtn');if(back){const original=back.onclick;back.onclick=()=>stack.length?goBack():original?.()}
})();
