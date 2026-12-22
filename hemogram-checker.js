/* Проверка тренажёра по ключам кафедры. Источник ответов: hemogram-data.js. */
(()=>{
 const $=s=>document.querySelector(s), norm=s=>String(s||'').toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[−–—]/g,'-').replace(/\s+/g,' ').trim();
 const groups=key=>{const a=[];for(const raw of key.split(/\r?\n/)){const t=raw.trim();if(!t||/^--- PAGE \d+ ---$/.test(t))continue;if(/^\d+\.\s*/.test(t))a.push(t.replace(/^\d+\.\s*/,''));else if(a.length)a[a.length-1]+=' '+t}return a};
 const addOption=(sel,text)=>{if(sel&&![...sel.options].some(o=>norm(o.textContent)===norm(text)))sel.add(new Option(text,text))};
 const expectedCommon=c=>{
  const g=groups(c.key),line=i=>g[i]||'',v=[];
  const one=norm(line(0));
  v[0]=one.includes('эритроцитоз')?'Эритроцитоз':(/анемии нет|эритроцитов и гемоглобина в норме/.test(one)?'Анемии нет (эритроциты и гемоглобин в норме)':'Анемия');
  v[1]=/мегалобласт/.test(norm(line(1)))?'Мегалобластический':'Нормобластический';
  const cp=norm(line(2));v[2]=cp.includes('нормохром')?'Нормохромная':cp.includes('гиперхром')?'Гиперхромная'+(cp.includes('ложн')?' ложная':cp.includes('истин')?' истинная':''):/гипохр/.test(cp)?'Гипохромная':'Нормохромная';
  const reg=norm(line(3));v[3]=reg.includes('ареген')?'Арегенераторная':reg.includes('гиперреген')?'Гиперрегенераторная':reg.includes('гипореген')?'Гипорегенераторная':'Норморегенераторная';
  v[4]=/не ускор/.test(norm(line(4)))?'Не ускоренно':'Ускоренно';
  const pl=norm(line(5));v[5]=/тром[бф]оцитопен/.test(pl)?'Тромбоцитопения':pl.includes('тромбоцитоз')?'Тромбоцитоз':'В норме';
  const wb=norm(line(6));v[6]=wb.includes('лейкопен')?'Лейкопения':wb.includes('лейкоцитоз')?'Лейкоцитоз':'В норме';
  return v;
 };
 const cellDefs=[['Базофилы','базофил','Базофилия','Базофилопения'],['Эозинофилы','эозинофил|эозиноп','Эозинофилия','Эозинопения'],['Нейтрофилы','нейтрофил|нейтроп','Нейтрофилия','Нейтропения'],['Лимфоциты','лимфоцит|лимфоп','Лимфоцитоз','Лимфоцитопения'],['Моноциты','моноцит','Моноцитоз','Моноцитопения']];
 function diffExpected(key){
  const rel=Array(5).fill('В норме'),abs=Array(5).fill('В норме');let mode=null;
  for(const raw of key.split(/\r?\n/)){const t=norm(raw);if(/8\.\s*а\s*[.)]?/.test(t)&&/относитель/.test(t))mode=rel;else if(/^б\s*[.)]/.test(t))mode=abs;else if(/^в\s*[.)]/.test(t)||/ядерный индекс|сдвиг яи|заключение/.test(t))mode=null;
   if(!mode)continue;
   cellDefs.forEach(([label,pattern,filia,penia],i)=>{const re=new RegExp(pattern,'i');const m=t.match(re);if(!m)return;const start=m.index,end=t.indexOf(',',start);const phrase=t.slice(start,end<0?t.length:end);mode[i]=/пени|пен|попени/.test(phrase)?penia:/фили|цитоз/.test(phrase)?filia:'В норме';});
  }
  return {rel,abs};
 }
 const diagnosisFor=c=>{const text=norm(c.key);if(/заключение\s*:\s*.*лейкоз/.test(text))return 'Лейкоз';if(/заключение\s*:\s*.*лейкемоидн/.test(text))return 'Лейкемоидная реакция';return 'Анемия'};
 function addLeukemiaOptions(){const grid=document.querySelectorAll('#branch .choicegrid')[1];const fields=[...(grid?.querySelectorAll('.field')||[])];const type=fields.find(x=>/^тип$/i.test(x.querySelector('label')?.textContent?.trim()||''))?.querySelector('select');addOption(type,'Недифференцированный');}
 function setup(c){
  const diagnosis=$('#diagnosis');diagnosis.value='';diagnosis.dispatchEvent(new Event('change'));
  // Make sure normal/rare morphology values are available in the familiar sequential selectors.
  const commonOptions=[['Анемия','Эритроцитоз','Анемии нет (эритроциты и гемоглобин в норме)'],['Нормобластический','Мегалобластический'],['Нормохромная','Гипохромная','Гиперхромная'],['Гипорегенераторная','Норморегенераторная','Гиперрегенераторная','Арегенераторная'],['Ускоренно','Не ускоренно'],['В норме','Тромбоцитопения','Тромбоцитоз'],['В норме','Лейкоцитоз','Лейкопения']];
  commonOptions.forEach((arr,i)=>{const sel=$(`[data-step="${i}"]`);if(i===2)[...sel.options].forEach(o=>{if(/гиперхромная\s+(истинная|ложная)/i.test(o.textContent))o.remove()});arr.forEach(x=>addOption(sel,x))});
  if(diagnosis.value==='Лейкоз')addLeukemiaOptions();
 }
 function setError(msg){$('#checkResult').innerHTML=`<div class="status bad">${msg}</div>`}
 function check(c){
  const errors=[],g=groups(c.key),wants=expectedCommon(c);
  if(norm($('#diagnosis').value)!==norm(diagnosisFor(c)))errors.push('Что это?');
  wants.forEach((want,i)=>{const got=$(`[data-step="${i}"]`)?.value||'';if(i===2&&want.startsWith('Гиперхромная')){if(norm(got)!==norm('Гиперхромная'))errors.push('3. Цветовой показатель');const variant=$('#hyperType')?.value||'';const expected=want.includes('ложная')?'Ложная':'Истинная';if(norm(variant)!==norm(expected))errors.push('3. Истинная или ложная гиперхромия')}else if(norm(got)!==norm(want))errors.push(`${i+1}. ${common[i][0]}`)});
  const branch=$('#branch'),isLeukemia=diagnosisFor(c)==='Лейкоз';
  const diff=diffExpected(c.key),rows=[...branch.querySelectorAll('.leuko-row')];
  if(rows.length===10){for(let i=0;i<5;i++){if(norm(rows[i].querySelector('select')?.value)!==norm(diff.rel[i]))errors.push(`Относительно: ${cellDefs[i][0]}`);if(norm(rows[i+5].querySelector('select')?.value)!==norm(diff.abs[i]))errors.push(`Абсолютно: ${cellDefs[i][0]}`)}}
  const keyText=norm(c.key),idxText=keyText.match(/(?:ядерный индекс|яи)\s*=\s*([0-9]+(?:[,.][0-9]+)?)/);
  if(idxText){const got=$('#yiAccepted')?.textContent||'';if(got==='—'||Math.abs(Number(got.replace(',','.'))-Number(idxText[1].replace(',','.')))>0.005)errors.push('Ядерный индекс');const shift=$$('#branch .field').find(x=>/сдвиг яи/i.test(x.querySelector('label')?.textContent||''))?.querySelector('select')?.value;const char=$$('#branch .field').find(x=>/характер сдвига/i.test(x.querySelector('label')?.textContent||''))?.querySelector('select')?.value;const expectedShift=/сдвиг яи вправо|сдвиг вправо/.test(keyText)?'Вправо':/сдвиг яи влево|сдвиг влево/.test(keyText)?'Влево':'Норма';const expectedChar=/регенеративн/.test(keyText)?'Регенеративный':/дегенеративн/.test(keyText)?'Дегенеративный':'Норма';if(shift&&norm(shift)!==norm(expectedShift))errors.push('Сдвиг ЯИ');if(char&&norm(char)!==norm(expectedChar))errors.push('Характер сдвига')}
  if(isLeukemia){
   const blast=g[7]||'',kind=/лимфобласт/.test(norm(blast))?'Лимфобласты':'Миелобласты',num=blast.match(/(\d+(?:[,.]\d+)?)/)?.[1];const blastType=$('#branch .choicegrid .field select');const blastNum=$('#branch .choicegrid .field input[type="number"]');if(blastType&&norm(blastType.value)!==norm(kind))errors.push('Тип бластов');if(num&&blastNum&&Number(blastNum.value)!==Number(num.replace(',','.')))errors.push('Количество бластов');
   const desc=norm(g[8]||'');const fields=[...($('#branch .choicegrid:nth-of-type(2)')?.querySelectorAll('.field')||[])];const find=label=>fields.find(f=>norm(f.querySelector('label')?.textContent).includes(norm(label)))?.querySelector('select');const course=find('Течение'),type=find('Тип'),count=find('Количество лейкоцитов'),stage=find('Стадия');const wantCourse=/остр/.test(desc)?'Острый':'Хронический';const wantType=/недифференц/.test(desc)?'Недифференцированный':/лимфобласт/.test(desc)?'Лимфобластный':'Миелобластный';const wantCount=/алейкем/.test(desc)?'Алéйкемический':/сублейкем/.test(desc)?'Сублейкемический':'Лейкемический';if(course&&norm(course.value)!==norm(wantCourse))errors.push('Течение лейкоза');if(type&&norm(type.value)!==norm(wantType))errors.push('Тип лейкоза');if(count&&norm(count.value)!==norm(wantCount))errors.push('Количество лейкоцитов');if(wantCourse==='Хронический'&&stage){const wantStage=/терминаль|бластный криз/.test(desc)?'Терминальная':/разгара/.test(desc)?'Разгара':'Начальная';if(norm(stage.value)!==norm(wantStage))errors.push('Стадия лейкоза')}
  }
  const conclusionKey=(c.key.match(/(?:^|\\n)\\s*заключение\\s*:\\s*([\\s\\S]*?)(?=\\n--- PAGE|$)/i)||[])[1]||'';const entered=norm($('#conclusion').value);if(conclusionKey){const stop=new Set(['стадию','стадия','в','при','после','результате','типа','тип','и','на','по','вследствие','анемия','анемию','лейкоз','лейкоза']);const terms=norm(conclusionKey).replace(/[^а-яa-z0-9-]+/gi,' ').split(/\s+/).filter(x=>x.length>=5&&!stop.has(x));const matched=terms.filter(t=>entered.includes(t.slice(0,Math.min(6,t.length)))).length;const needed=Math.max(1,Math.ceil(terms.length*.65));if(!entered||matched<needed)errors.push('Заключение по ключевым терминам')}
  if(errors.length){$('#checkResult').innerHTML=`<div class="status bad">Есть ошибки или незаполненные пункты (${errors.length}):<br>${[...new Set(errors)].map(x=>'• '+x).join('<br>')}</div>`}else $('#checkResult').innerHTML='<div class="status good">Верно! Ответы соответствуют ключу кафедры.</div>';
 }
 const $$=s=>[...document.querySelectorAll(s)];
 const select=$('#caseSelect');select.onchange=()=>{const c=window.HEMOGRAM_CASES.find(x=>x.n===Number(select.value));if(!c){$('#caseText').textContent='Выберите гемограмму выше.';$('#diagnosis').value='';$('#diagnosis').dispatchEvent(new Event('change'));return}$('#caseText').innerHTML=renderHemogramTable(c);$('#checkResult').innerHTML='';$('#conclusion').value='';setup(c)};
 $('#checkBtn').onclick=()=>{const c=window.HEMOGRAM_CASES.find(x=>x.n===Number(select.value));if(!c){setError('Сначала выберите гемограмму.');return}check(c)};
})();
