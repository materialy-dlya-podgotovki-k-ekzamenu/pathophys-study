(()=>{
 const api=window.PathoTheory;if(!api)return;
 const stack=[];let observer;
 const normalizePath=(q)=>api.theoryData.find(x=>x.n===Number(q));
 const markerPattern=/\[\[q:(\d{1,3})\]\]/giu;
 const explicitPattern=/((?:см\.\s*(?:также\s*)?вопрос(?:е|а|у)?\s*№?\s*)|(?:(?:мостик|переход)\s+к\s+вопрос(?:у|а)?\s*№?\s*))(\d{1,3})/giu;
 // Bare question-number mentions that were verified as internal cross-references.
 // Source bibliography references (Frolov, method handouts, FOS, etc.) are deliberately excluded.
 const verifiedRefs={31:[32],36:[33,37],69:[71],70:[71],102:[105],106:[109],180:[63]};
 const bareRefPattern=(n)=>new RegExp(`(^|[^а-яёa-z0-9_])(вопрос(?:е|а|у)?\\s*(?:№\\s*)?${n})(?=$|[^а-яёa-z0-9_])`,'giu');
 // Curated thematic neighborhoods, ordered by prerequisite then nearby topic.
 const relatedExtras={
  2:[1],
  3:[1,2],
  4:[1,5],
  5:[4],
  6:[7,15],
  7:[1],
  8:[7],
  9:[7,8],
  10:[1,11,16],
  11:[10,17],
  12:[10,11],
  13:[12,22,28],
  14:[7,27],
  15:[6,11],
  16:[10,11,17,18,29],
  17:[16,18,19],
  18:[17,19,20,21],
  19:[17,18,21],
  20:[18,21],
  21:[18,19,20],
  22:[13,17,23,24,25,26,27,28],
  23:[22,25,28],
  24:[22,27],
  25:[22,28,67],
  26:[22,27],
  27:[7,22],
  28:[22,17,19],
  29:[16,30,36,38],
  30:[29,31,33,35],
  31:[29,30,32],
  32:[29,30,31],
  33:[29,30,31],
  34:[30,33,35],
  35:[29,30,34],
  36:[29,37],
  37:[29,36],
  38:[29,36,37],
  39:[22,40,47],
  40:[39,41,47,178],
  41:[40,42,43,44,177],
  42:[29,36,37,41],
  43:[41,42,54],
  44:[43,45,46,47],
  45:[43,48],
  46:[43,47,58],
  47:[39,40,46,178],
  48:[45,46,49,50,51,52],
  49:[48,52,53],
  50:[48],
  51:[39,48],
  52:[49,53],
  53:[48,49,54],
  54:[43,53,55,56,57],
  55:[54,56],
  56:[43,54,58],
  57:[54,55,56],
  58:[59,60,46],
  59:[58,60,72],
  60:[58,59],
  61:[39,62,63,64,179,180],
  62:[61,63,64,179],
  63:[61,62,64,180],
  64:[61,62,63,179],
  65:[39,66,67,160],
  66:[65,67],
  67:[65,66,160],
  68:[67,69,70,73,76],
  69:[68,71],
  70:[68,71],
  71:[69,72],
  72:[59,69,71],
  73:[29,38,74,77,78,80],
  74:[73],
  75:[7,73,74],
  76:[68,69,73,77],
  77:[73,74,76,78],
  78:[29,73,77,80],
  79:[73,78],
  80:[73,78,82],
  81:[73,80,84],
  82:[73,77,83],
  83:[82],
  84:[73,83],
  85:[73,82,83],
  86:[50,73,87,90,92],
  87:[14,86,88,92,95],
  88:[87,92],
  89:[9,86,90,91],
  90:[86,89,91],
  91:[86,90],
  92:[86,90,93],
  93:[29,38,92],
  94:[90,93,95],
  95:[9,90],
  96:[9,90],
  97:[86,92],
  98:[18,20,99,100,101],
  99:[98,100,101],
  100:[98,99,101],
  101:[98,99,100],
  102:[15,18,20,103,104,105,110],
  103:[17,102],
  104:[102,103,105],
  105:[102,104,106],
  106:[102],
  107:[106,108,109,110],
  108:[102,104,106,107],
  109:[106,108],
  110:[102,105,106,108,109],
  111:[69,72,102,110,112,113,114,115],
  112:[111,113,114],
  113:[111,112,114],
  114:[111,112,113],
  115:[102,110,111],
  116:[110,125],
  117:[22,23,25,28,118,119,120,121,122],
  118:[117,119,121],
  119:[117,121],
  120:[117,119],
  121:[22,27,119],
  122:[117,119,121],
  123:[117,119,120,124],
  124:[117,120,123],
  125:[65,66,67],
  126:[24,29,38,127,128,129,130,131,133],
  127:[126,128,131],
  128:[126],
  129:[126],
  130:[126,128],
  131:[126,128],
  132:[131,133],
  133:[126,131],
  134:[135,136,137,138,139],
  135:[134],
  136:[134,135],
  137:[134,135,136],
  138:[90,91,139],
  139:[134,138],
  140:[72,73,141,142,143,144,145],
  141:[140],
  142:[140,141,143],
  143:[72,140,145],
  144:[59,72,143],
  145:[72,143,144],
  146:[73,85,147,148,149],
  147:[73,146],
  148:[73,146,149],
  149:[73,148,151],
  150:[48,51,73,151,152,153,154,155],
  151:[39,150],
  152:[150,151],
  153:[126],
  154:[150,151,152],
  155:[151,152,154],
  156:[51,67,157,158,159,160,162],
  157:[39,65,66,156],
  158:[51,156,159],
  159:[48,67,158],
  160:[67,159],
  161:[65,66,156],
  162:[29,156],
  163:[156,164,165],
  164:[156,163,165],
  165:[151,156,163,164],
  166:[16,17,18,20,167,168,169,170,171,172],
  167:[18,166],
  168:[157,161,167],
  169:[167],
  170:[64,166],
  171:[166,170],
  172:[29,170,171],
  173:[15,166],
  174:[166,173],
  175:[18,41,172],
  176:[39,173,174],
  177:[42,43,44,178],
  178:[40,47,177],
  179:[61,62,64,180],
  180:[61,63,64,179]
 };
 function relatedFor(n){const ids=relatedExtras[n]||[];return [...new Set(ids)].filter(x=>x<n&&normalizePath(x)).slice(0,4)}
 function addRelatedTopics(){document.querySelectorAll('#questions .q').forEach(card=>{const n=Number(card.id.replace('q-',''));const answer=card.querySelector('.full-answer .answer');if(!answer||answer.querySelector(':scope > .related-topics'))return;const ids=relatedFor(n);if(!ids.length)return;const box=document.createElement('aside');box.className='related-topics';const heading=document.createElement('strong');heading.className='related-topics-heading';heading.textContent='Связанные темы для повторения';const list=document.createElement('div');list.className='related-topics-list';for(const id of ids){const q=normalizePath(id);const short=q.title.split(/[.;:!?]/)[0].trim();list.append(makeLink(id,`Вопрос ${id} · ${short.length>48?short.slice(0,45)+'…':short} ↗`))}box.append(heading,list);answer.prepend(box)})}
 function installRelatedStyles(){if(document.getElementById('related-topic-styles'))return;const style=document.createElement('style');style.id='related-topic-styles';style.textContent='.related-topics{display:grid;gap:7px;margin:0 0 16px;padding:10px 12px;border:1px solid #e8dced;border-left:3px solid #8c6393;border-radius:10px;background:#faf6fb}.related-topics-heading{font-size:13px;color:#65446b}.related-topics-list{display:flex;flex-wrap:wrap;gap:6px}.related-topics-list .q-ref-link{white-space:normal;text-align:left}';document.head.append(style)}
 function makeLink(n,label){const b=document.createElement('button');b.type='button';b.className='q-ref-link';b.dataset.qref=String(n);b.textContent=label||`Вопрос ${n} ↗`;b.title=`Открыть вопрос ${n}`;b.setAttribute('aria-label',`Перейти к вопросу ${n}; можно вернуться обратно`);return b}
 function decorate(root){
  if(!root)return;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  for(const node of nodes){const parent=node.parentElement;if(!parent||parent.closest('button,a,script,style,pre,code,summary,.q-ref-link'))continue;const text=node.nodeValue;const matches=[];
   markerPattern.lastIndex=0;for(const m of text.matchAll(markerPattern))matches.push({start:m.index,end:m.index+m[0].length,n:Number(m[1]),prefix:'',suffix:'',label:`К вопросу ${m[1]} ↗`});
   explicitPattern.lastIndex=0;for(const m of text.matchAll(explicitPattern))matches.push({start:m.index,end:m.index+m[0].length,n:Number(m[2]),prefix:m[1],suffix:'',label:`вопрос ${m[2]} ↗`});
   const sourceN=Number(root.closest('.q')?.id?.replace('q-',''))||0;for(const n of verifiedRefs[sourceN]||[]){const re=bareRefPattern(n);for(const m of text.matchAll(re)){const prefix=m[1]||'',label=m[2]||m[0],start=m.index+prefix.length;matches.push({start,end:start+label.length,n,prefix,suffix:'',label:`${label} ↗`})}}
   matches.sort((a,b)=>a.start-b.start);let last=0,frag=null;
   for(const m of matches){if(m.start<last||!normalizePath(m.n))continue;if(!frag)frag=document.createDocumentFragment();frag.append(document.createTextNode(text.slice(last,m.start)));if(m.prefix)frag.append(document.createTextNode(m.prefix));frag.append(makeLink(m.n,m.label));if(m.suffix)frag.append(document.createTextNode(m.suffix));last=m.end;}
   if(frag){frag.append(document.createTextNode(text.slice(last)));node.parentNode.replaceChild(frag,node)}
  }
 }
 function decorateQuestions(){installRelatedStyles();addRelatedTopics();document.querySelectorAll('#questions .short-answer,#questions .full-answer .answer').forEach(decorate)}
 const root=document.getElementById('questions');if(root){observer=new MutationObserver(()=>decorateQuestions());observer.observe(root,{childList:true,subtree:true});decorateQuestions()}
 function activateTheory(){document.querySelectorAll('.tab,.panel').forEach(x=>x.classList.remove('active'));document.querySelector('[data-tab="theory"]')?.classList.add('active');document.getElementById('theory')?.classList.add('active')}
 function setMaterialState(card,visible,fullOpen){if(!card)return;window.setPathoAnswerMode?.(card,fullOpen?'full':'short',visible)}
 function renderReturnBar(){const bar=document.getElementById('crossRefReturn'),button=document.getElementById('crossRefReturnBtn'),label=document.getElementById('crossRefReturnLabel');if(!bar||!button||!label)return;const state=stack[stack.length-1];if(!state){bar.classList.add('hidden');return}bar.classList.remove('hidden');button.textContent=`← Вернуться к вопросу ${state.question}`;label.textContent=state.title||'Вернуться к месту, откуда открыта ссылка'}
 function navigateTo(n,sourceCard){
  const target=normalizePath(n);if(!target)return;
  const sourceN=Number(sourceCard?.id?.replace('q-',''));if(!sourceN)return;
  const source=normalizePath(sourceN),study=sourceCard.querySelector('.study-content');
  stack.push({question:sourceN,section:source.section,title:source.title,scrollY:window.scrollY,visible:study&&!study.classList.contains('hidden'),fullOpen:sourceCard.dataset.answerMode==='full'});
  activateTheory();api.openSection(target.section);const card=document.getElementById(`q-${target.n}`);if(!card)return;setMaterialState(card,true,true);renderReturnBar();
  setTimeout(()=>{card.scrollIntoView({behavior:'smooth',block:'start'});window.updateQuestionStepper?.(target.n);card.classList.add('q-ref-target');setTimeout(()=>card.classList.remove('q-ref-target'),1300);decorateQuestions()},60);
 }
 function goBack(){const state=stack.pop();if(!state)return;activateTheory();api.openSection(state.section);const card=document.getElementById(`q-${state.question}`);if(card)setMaterialState(card,state.visible,state.fullOpen);renderReturnBar();setTimeout(()=>{window.scrollTo({top:state.scrollY,behavior:'smooth'});window.updateQuestionStepper?.(state.question);if(card){card.classList.add('q-ref-target');setTimeout(()=>card.classList.remove('q-ref-target'),1100)}decorateQuestions()},60)}
 document.addEventListener('click',e=>{const link=e.target.closest('.q-ref-link');if(!link)return;e.preventDefault();navigateTo(Number(link.dataset.qref),link.closest('.q'))});
 document.getElementById('crossRefReturnBtn')?.addEventListener('click',goBack);
 const back=document.getElementById('backBtn');if(back){const original=back.onclick;back.onclick=()=>stack.length?goBack():original?.()}
})();
