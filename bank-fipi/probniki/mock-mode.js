(()=>{'use strict';
const root=document.getElementById('mock-root');if(!root)return;
const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)],variantId=root.dataset.variant;
const F=window.LiliFipi, config=$('#mock-config'),exercise=$('#exercise'),account=$('#mock-account'),status=$('#mock-save'),time=$('#mock-time'),deadline=$('#mock-deadline'),picker=$('#picker'),story=$('#mock-story'),report=$('#report'),cards=$$('#practice article[data-slot]'),inputs=cards.map(c=>c.querySelector('[data-answer]')),modeSelect=$$('input[name=exam-mode]');
if(cards.length!==25||!/^mock-fipi-\d{3}$/.test(variantId)){account.textContent='Не удалось загрузить вариант полностью.';return}
let identity=null, key='',state=null,all=false,at=1,volatile=false,checking=new Set(),sending=false,previousPhase='',changingMatch=false;
// Part 2 final values are kept separate from the written solution. No keys enter the mock page.
const finalForms=new Map();let shapeJob=null,finalShapesReady=false;
const matchCells=$$('#n11 table[aria-label="Таблица ответа"] tbody td').slice(0,3);
const matchSelects=matchCells.map((cell,i)=>{const s=document.createElement('select');s.setAttribute('aria-label','Графики: ответ '+['А','Б','В'][i]);s.append(new Option('—',''),...['1','2','3'].map(x=>new Option(x,x)));cell.replaceChildren(s);return s});
const now=()=>Date.now(), attemptId=()=>globalThis.crypto?.randomUUID?.()||'exam-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const routeOK=()=>/^\/bank-fipi\/probniki\/mock-fipi-\d{3}\.html$/.test(location.pathname);
const loginURL=()=>'/vhod-uchenika.html?return='+encodeURIComponent(routeOK()?location.pathname:'/bank-fipi/probniki/index.html');
const accountText=(a,text)=>{account.replaceChildren(document.createTextNode(text));if(a){const link=document.createElement('a');link.href='/kabinet.html';link.textContent='Личный кабинет';account.append(' ',link)}else{const link=document.createElement('a');link.href=loginURL();link.textContent='Войти в кабинет';account.append(' ',link)}};
const valid=a=>!!(a?.verified&&a.cls===9&&typeof a.token==='string'&&a.token&&a.code&&F?.candidate()?.code===a.code&&F.candidate()?.token===a.token);
const unchanged=a=>valid(a)&&identity?.code===a.code&&identity?.token===a.token;
function ownerStillHere(){if(!identity)return true;const a=F?.candidate();if(a?.code===identity.code)return true;exercise.hidden=true;config.hidden=true;report.hidden=true;accountText(null,'Личный кабинет сменился. Твой черновик сохранён отдельно; войди в нужный кабинет и обнови страницу.');return false;}
function fresh(mode,p1,p2){const t=now();return {version:1,variantId,attemptId:attemptId(),mode,part1Minutes:p1,part2Minutes:p2,startedAt:t,part1EndedAt:null,part2StartedAt:null,answers:Array.from({length:25},()=>({final:'',attempts:[],verdict:'',checkedValue:''})),cursor:1,receipt:null,pending:null,completedAt:null}}
function sane(s){return !!(s&&s.version===1&&s.variantId===variantId&&['none','full','parts'].includes(s.mode)&&typeof s.attemptId==='string'&&Number.isFinite(s.startedAt)&&Array.isArray(s.answers)&&s.answers.length===25&&s.answers.every(a=>a&&typeof a.final==='string'&&Array.isArray(a.attempts)))}
function save(){if(!state||!key)return false;try{localStorage.setItem(key,JSON.stringify(state));volatile=false;return true}catch{volatile=true;status.textContent='Не удалось записать черновик на устройство. Не закрывай страницу до сохранения или сдачи.';return false}}
function load(){try{const a=JSON.parse(localStorage.getItem(key)||'null');return sane(a)?a:null}catch{return null}}

// Teacher preview is an independent, read-only view of the original statements.
// Never creates/restores/edits an exam draft or exposes a key. A strict teacher
// session must pass the existing server-side read-only admin ping.
const previewButton=document.createElement('button');
previewButton.type='button';previewButton.id='mock-teacher-preview';previewButton.className='primary';
previewButton.textContent='Просмотреть задания';previewButton.hidden=true;
previewButton.setAttribute('aria-expanded','false');previewButton.setAttribute('aria-controls','mock-teacher-view');
const previewHint=document.createElement('p');previewHint.id='mock-teacher-hint';previewHint.hidden=true;
previewHint.textContent='Режим преподавателя: только условия и рисунки, без таймера, ответов и отправки результатов.';
config.append(previewButton,previewHint);
let teacherVerified='',previewPanel=null,previewAt=1,previewAll=false,previewCheck=null;
const teacherToken=()=>{try{const t=window.LmAuth?.teacherToken();return /^ts1_[a-f0-9]{64}$/.test(t||'')?t:''}catch{return ''}};
function hideTeacherPreview(){
 teacherVerified='';previewButton.hidden=true;previewHint.hidden=true;
 if(previewPanel)closePreview(false);
}
function closePreview(focus=true){
 if(!previewPanel)return;
 previewPanel.remove();previewPanel=null;account.hidden=false;previewButton.setAttribute('aria-expanded','false');
 if(!state){config.hidden=false;if(focus&&!previewButton.hidden)previewButton.focus()}
}
async function verifyTeacher(){
 const token=teacherToken();
 if(!token||state||!F?.api){hideTeacherPreview();return false}
 if(previewCheck&&previewCheck.token===token)return previewCheck.promise;
 const check={token,promise:null};
 check.promise=(async()=>{
  try{
   const r=await F.api({admin:token,op:'ping'});
   if(r?.ok!==true||teacherToken()!==token||state){hideTeacherPreview();return false}
   teacherVerified=token;previewButton.hidden=false;previewHint.hidden=false;return true;
  }catch{hideTeacherPreview();return false}
  finally{if(previewCheck===check)previewCheck=null}
 })();
 previewCheck=check;return check.promise;
}
function previewClean(node){
 // The task statements and choice text are cloned, never the answer form or
 // a pupil's attempted values. Matching selections become empty table cells.
 node.querySelectorAll('form,input,select,textarea,button,details,.status,.mock-status,script').forEach(el=>el.remove());
 for(const el of [node,...node.querySelectorAll('*')]){
  for(const a of [...el.attributes]){
   if(a.name.startsWith('on')||['contenteditable','data-answer','data-mock-input','data-key','data-choice','tabindex'].includes(a.name))el.removeAttribute(a.name);
  }
 }
 return node;
}
function previewIds(node){
 const map=new Map();
 node.querySelectorAll('[id]').forEach(el=>{
  const old=el.id,n='teacher-preview-'+old;map.set(old,n);el.id=n;
 });
 for(const el of [node,...node.querySelectorAll('*')]){
  for(const a of [...el.attributes]){
   let val=a.value;
   if(['href','xlink:href'].includes(a.name)&&val.startsWith('#'))val='#'+(map.get(val.slice(1))||val.slice(1));
   if(['aria-labelledby','aria-describedby','for'].includes(a.name))val=val.split(/\s+/).map(x=>map.get(x)||x).join(' ');
   val=val.replace(/url\(#([^\)]+)\)/g,(m,id)=>'url(#'+(map.get(id)||id)+')');
   if(val!==a.value)el.setAttribute(a.name,val);
  }
 }
}
function renderPreview(){
 if(!previewPanel)return;
 if(teacherToken()!==teacherVerified||!teacherVerified||state){hideTeacherPreview();return}
 const box=previewPanel.querySelector('.mock-preview-practice');
 const cs=[...box.querySelectorAll('article')];cs.forEach((c,i)=>c.hidden=!previewAll&&i+1!==previewAt);
 box.querySelector('.mock-preview-story').hidden=!previewAll&&previewAt>5;
 const nav=previewPanel.querySelector('.task-nav');nav.replaceChildren(...cs.map((c,i)=>{
  const b=document.createElement('button');b.type='button';b.textContent=String(i+1);
  b.setAttribute('aria-current',i+1===previewAt?'step':'false');
  b.onclick=()=>{previewAt=i+1;renderPreview();(previewAt<=5?box.querySelector('.mock-preview-story'):cs[i]).scrollIntoView({block:'start'})};return b
 }));
 previewPanel.querySelector('[data-preview-list]').setAttribute('aria-pressed',String(previewAll));
 previewPanel.querySelector('[data-preview-back]').disabled=previewAt===1;
 previewPanel.querySelector('[data-preview-next]').disabled=previewAt===25;
}
function showPreview(){
 if(state||!teacherVerified||teacherToken()!==teacherVerified)return;
 if(previewPanel)return;
 previewAt=1;previewAll=false;previewPanel=document.createElement('section');
 previewPanel.id='mock-teacher-view';previewPanel.className='mock-teacher-view';
 previewPanel.setAttribute('aria-label','Просмотр заданий преподавателем');
 previewPanel.innerHTML='<div class="t mock-preview-head"><h2>Просмотр заданий</h2><p>Режим преподавателя: только условия и рисунки. Ответы, решения, таймер, попытки и отправка результатов недоступны.</p><button type="button" class="primary" data-preview-return>Вернуться к режиму пробника</button></div><div class="lm-exercise-head"><button type="button" class="lm-all-tasks" data-preview-list aria-pressed="false">Все задания</button></div><div class="task-nav" aria-label="Выбор задания"></div><div class="mock-preview-practice"></div><div class="mock-actions"><button type="button" data-preview-back>Назад</button><button type="button" data-preview-next>Далее</button><button type="button" class="primary" data-preview-return>Вернуться к режиму пробника</button></div>';
 const box=previewPanel.querySelector('.mock-preview-practice');
 const copyStory=previewClean(story.cloneNode(true));copyStory.hidden=false;copyStory.classList.add('mock-preview-story');box.append(copyStory);
 cards.forEach((c,i)=>{
  const article=document.createElement('article');article.className=c.className;article.id='n'+(i+1);
  const h=c.querySelector('h2');if(h)article.append(h.cloneNode(true));
  const st=c.querySelector('.mock-statement');if(st)article.append(previewClean(st.cloneNode(true)));
  // Multiple-choice wording belongs to conditions, but radio buttons and
  // selected state belong only to the exam. Render each option as plain text.
  const field=c.querySelector('form[data-mock-input] fieldset');
  if(field){
   const list=document.createElement('div');list.className='mock-preview-choices';list.setAttribute('role','list');list.setAttribute('aria-label','Варианты ответа');
   for(const label of field.querySelectorAll('label')){
    const item=document.createElement('div');item.className='mock-preview-choice';item.setAttribute('role','listitem');
    for(const child of label.childNodes)if(child.nodeType!==1||child.tagName!=='INPUT')item.append(child.cloneNode(true));
    list.append(previewClean(item))
   }
   if(list.childElementCount)article.append(list)
  }
  box.append(article)
 });
 // Re-ID all statement SVG clip paths/markers/masks to avoid collisions with
 // the untouched, hidden exam DOM. Preserve existing source-specific layout.
 previewIds(box);
 for(const style of document.head.querySelectorAll('style')){
  const css=style.textContent||'';
  if(!css.includes('#mock-story table.pechi-source-table')&&!css.includes('#practice #n5 .match-table'))continue;
  const copy=document.createElement('style');
  copy.textContent=css.replaceAll('#mock-story','#teacher-preview-mock-story').replaceAll('#practice #n5','.mock-preview-practice #teacher-preview-n5');
  previewPanel.prepend(copy)
 }
 previewPanel.querySelectorAll('[data-preview-return]').forEach(b=>b.onclick=()=>closePreview());
 previewPanel.querySelector('[data-preview-list]').onclick=()=>{previewAll=!previewAll;renderPreview()};
 previewPanel.querySelector('[data-preview-back]').onclick=()=>{previewAt=Math.max(1,previewAt-1);renderPreview()};
 previewPanel.querySelector('[data-preview-next]').onclick=()=>{previewAt=Math.min(25,previewAt+1);renderPreview()};
 config.hidden=true;account.hidden=true;root.insertBefore(previewPanel,exercise);
 previewButton.setAttribute('aria-expanded','true');renderPreview();
 previewPanel.querySelector('[data-preview-return]').focus()
}
previewButton.onclick=async()=>{previewButton.disabled=true;try{if(await verifyTeacher())showPreview()}finally{previewButton.disabled=false}};
window.addEventListener('lili:session-ended',e=>{if(e.detail?.role==='teacher')hideTeacherPreview()});
function teacherSessionChanged(){
 if(teacherVerified&&teacherToken()!==teacherVerified)hideTeacherPreview();
 if(!state&&teacherToken())void verifyTeacher();
}
window.addEventListener('focus',teacherSessionChanged);
window.addEventListener('storage',teacherSessionChanged);
window.addEventListener('pageshow',teacherSessionChanged);
window.addEventListener('pagehide',()=>{if(previewPanel)closePreview(false)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)teacherSessionChanged()});
setInterval(()=>{if(teacherVerified&&teacherToken()!==teacherVerified)hideTeacherPreview()},1000);
// When a teacher leaves the preview open, revalidate on the same strict
// server route. This interval never runs for a student, a guest or an exam.
setInterval(()=>{if(previewPanel&&!document.hidden)void verifyTeacher()},60000);
void verifyTeacher();
function textFor(which){return String(state?.answers[which-1]?.final||'')}
function submittedText(a){return a.final.trim()?a.final:(Array.isArray(a.match)&&a.match.some(Boolean)?a.match.map(x=>x||'—').join(''):'')}
function hasAnswer(a,slot){return !!(submittedText(a).trim()||slot>=20&&typeof a.finalAnswer==='string'&&a.finalAnswer.trim())}
function answered(s){return s.answers.filter((a,i)=>hasAnswer(a,i+1)).length}
function phase(){if(!state)return'config';if(state.receipt)return'done';if(state.pending)return'pending';if(state.mode==='none')return'none';if(state.mode==='full')return now()>=state.startedAt+235*60000?'expired':'full';if(state.part2StartedAt!==null)return now()>=state.part2StartedAt+state.part2Minutes*60000?'expired':'part2';return now()>=state.startedAt+state.part1Minutes*60000?'part1Expired':'part1'}
function allowed(i){const p=phase();if(p==='part1'||p==='part1Expired')return i<=19;if(p==='part2')return i>=20;return p!=='config'}
function editable(i){const p=phase();if(['done','pending','expired','part1Expired','config'].includes(p))return false;return p==='part1'?i<=19:p==='part2'?i>=20:true}
function displayClock(ms){const sec=Math.max(0,Math.ceil(ms/1000));return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(x=>String(x).padStart(2,'0')).join(':')}
function setNotice(s){deadline.hidden=!s;deadline.textContent=s}
function paintClock(){
 if(!state||!ownerStillHere())return;const p=phase();
 if(p==='none')time.textContent='Без времени';
 else if(p==='full')time.textContent='Осталось '+displayClock(state.startedAt+235*60000-now());
 else if(p==='part1'||p==='part1Expired')time.textContent='Часть 1 · '+displayClock(state.startedAt+state.part1Minutes*60000-now());
 else if(p==='part2')time.textContent='Часть 2 · '+displayClock(state.part2StartedAt+state.part2Minutes*60000-now());
 else if(p==='expired')time.textContent='Время вышло';
 else if(p==='pending')time.textContent='Ожидается подтверждение сдачи';
 else if(p==='done')time.textContent='Работа сдана';
 if(p==='expired')setNotice('Время закончилось. Введённое сохранилось. Нажми «Сдать работу», чтобы отправить результаты. До этого ничего не отправляется.');
 else if(p==='part1Expired')setNotice('Время первой части вышло. Ответы сохранены. Нажми кнопку перехода ко второй части, когда будешь готов.');
 else if(p==='part2')setNotice('Часть 1 закончена: её ответы уже нельзя изменить. Началась часть 2.');
 else if(p==='pending')setNotice('Работа запечатана, но сервер ещё не подтвердил получение. Нажми «Повторить сдачу»; ответы не потеряны.');
 else if(p==='done')setNotice('');
 else setNotice('');
 const was=previousPhase;previousPhase=p;
 if(was!==p)paintCards();
}
function showFeedback(i){const a=state.answers[i-1],el=$('#feedback-'+i);if(!el)return;el.classList.remove('ok','wrong');if(!a.final.trim()){el.textContent='';return}
 if(a.checkedValue!==a.final){el.textContent='';return}if(a.verdict==='correct'){el.textContent='Верно';el.classList.add('ok')}else if(a.verdict==='wrong'){el.textContent='Неверно';el.classList.add('wrong')}else if(a.verdict==='format'){el.textContent='Проверь формат записи ответа.';el.classList.add('wrong')}else el.textContent='';
}
function paintCards(){
 if(!state||!ownerStillHere())return;const p=phase();
 if(p==='part1'||p==='part1Expired')at=Math.min(19,at);if(p==='part2')at=Math.max(20,at);
 cards.forEach((c,index)=>{const i=index+1,show=allowed(i)&&(all||i===at);c.hidden=!show;inputs[index].disabled=!editable(i);c.querySelectorAll('button, input[type=radio], select').forEach(x=>x.disabled=!editable(i)||checking.has(i));const f=finalForms.get(i);if(f){f.setDisabled(!editable(i),checking.has(i));showFinalFeedback(i)}showFeedback(i)});
 story.hidden=!((all||at<=5)&&allowed(1));picker.replaceChildren(...cards.map((c,index)=>{const i=index+1,b=document.createElement('button');b.type='button';b.textContent=i;b.disabled=!allowed(i);b.setAttribute('aria-current',i===at?'step':'false');b.dataset.entered=String(hasAnswer(state.answers[index],i));b.onclick=()=>go(i);return b}));
 $('#mock-back').disabled=at<=1||!allowed(at-1);$('#mock-next').disabled=at>=25||!allowed(at+1);
 $('#progress').textContent='Заполнено: '+answered(state)+' из 25';
 $('#mock-part2').hidden=state.mode!=='parts'||!['part1','part1Expired'].includes(p);
 $('#mock-submit').disabled=sending||p==='done';$('#mock-submit').textContent=p==='pending'?'Повторить сдачу':'Сдать работу';$('#mock-submit').hidden=p==='done';
 if(p==='done'){report.hidden=false;const r=state.receipt;$('#mock-result').textContent='Работа сдана. Верно в первой части: '+r.correct+' из 19. Заполнено: '+r.answered+' из 25. Развёрнутые ответы: '+r.manualPending+' направлено преподавателю на проверку.';$('#mock-receipt').textContent='Результат подтверждён сервером и сохранён в личном кабинете.'}
 state.cursor=at;
}
function go(i){if(!allowed(i)||i<1||i>25)return;at=i;state.cursor=i;paintCards();save();if(!all){(i<=5?story:cards[i-1]).scrollIntoView({block:'start'})}}
function restore(){hideTeacherPreview();config.hidden=true;exercise.hidden=false;at=Math.max(1,Math.min(25,state.cursor||1));changingMatch=true;cards.forEach((c,i)=>{inputs[i].value=textFor(i+1);inputs[i].dispatchEvent(new Event('input',{bubbles:true}))});changingMatch=false;const m=state.answers[10].match||state.answers[10].final.split('');matchSelects.forEach((s,i)=>s.value=/^[123]$/.test(m[i]||'')?m[i]:'');restoreFinalInputs();paintClock();paintCards()}
function draft(i,v){if(!state||!ownerStillHere()||state.pending||state.receipt||!editable(i))return;let a=state.answers[i-1];const final=String(v).slice(0,i<=19?24:2000);if(final===a.final)return;
 a.final=final;if(a.checkedValue!==final){a.verdict='';a.checkedValue='';showFeedback(i)}save();
 $('#progress').textContent='Заполнено: '+answered(state)+' из 25';
 const b=picker.children[i-1];if(b)b.dataset.entered=String(hasAnswer(a,i));
}
async function guarded(payload){
 let a;try{a=await F.identity()}catch{throw Error('Войди в личный кабинет');}
 if(!valid(a)||identity?.code!==a.code)throw Error('Сессия изменилась. Войди в свой кабинет, чтобы продолжить.');
 identity=a;
 const res=await F.api({...payload,session:a.token,scope:a.code});if(!unchanged(a))throw Error('Сессия изменилась. Ответ сервера не применён.');return res;
}

function restoreFinalInputs(){if(!state)return;for(const [i,f] of finalForms){const a=state.answers[i-1];f.setRaw(typeof a.finalAnswer==='string'?a.finalAnswer.slice(0,1800):'');showFinalFeedback(i)}}
function showFinalFeedback(i){const a=state?.answers?.[i-1],f=finalForms.get(i);if(!a||!f)return;if(typeof a.finalAnswer!=='string'||!a.finalAnswer.trim()||a.finalCheckedValue!==a.finalAnswer){f.setFeedback();return}const v=a.finalVerdict;f.setFeedback(v==='correct'?'Верно':v==='wrong'?'Неверно':v==='format'?'Проверь формат записи ответа.':'',v)}
function draftFinal(i,raw){if(!state||!ownerStillHere()||state.pending||state.receipt||!editable(i)||!finalForms.has(i))return;const a=state.answers[i-1],answer=String(raw).slice(0,1800);if(a.finalAnswer===answer)return;a.finalAnswer=answer;a.finalVerdict='';a.finalCheckedValue='';save();$('#progress').textContent='Заполнено: '+answered(state)+' из 25';const b=picker.children[i-1];if(b)b.dataset.entered=String(hasAnswer(a,i));}
async function checkFinal(i,raw){const f=finalForms.get(i);if(!f||!state||!ownerStillHere()||!editable(i)||checking.has(i))return;
 draftFinal(i,raw);const a=state.answers[i-1],val=a.finalAnswer;if(!val?.trim()){f.setFeedback('Сначала введи ответ.','format');return}
 const attempt=state.attemptId;let failed=false;save();checking.add(i);paintCards();f.setFeedback('Проверяем…');
 try{const r=await guarded({fipiExam:'check',variantId,slot:i,answer:val,checkKind:'final'});if(!r?.ok||!['correct','wrong','format'].includes(r.verdict))throw Error('Проверка не подтверждена');
  if(state?.attemptId===attempt&&state.answers[i-1]===a&&a.finalAnswer===val&&editable(i)){a.finalVerdict=r.verdict;a.finalCheckedValue=val;save();showFinalFeedback(i)}
 }catch{failed=true}
 finally{checking.delete(i);paintCards();if(failed&&state?.attemptId===attempt&&a.finalAnswer===val&&editable(i))f.setFeedback('Не удалось проверить. Итоговый ответ сохранён.','format')}
}
function loadFinalUI(){if(window.FipiFinalUI)return Promise.resolve();return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='/assets/fipi-final-ui.js?v=1';s.onload=resolve;s.onerror=reject;document.head.append(s)})}
async function loadFinalShapes(){
 if(shapeJob)return shapeJob;
 shapeJob=(async()=>{try{
  const [r]=await Promise.all([guarded({fipiExam:'shape',variantId}),loadFinalUI()]);
  if(!r?.ok||r.variantId!==variantId||!Array.isArray(r.slots)||!window.FipiFinalUI||!identity||!ownerStillHere())return;
  for(const x of r.slots){const i=Number(x?.slot);if(!Number.isInteger(i)||i<20||i>25||finalForms.has(i)||!x.shape)continue;const f=FipiFinalUI.create(x.shape,{id:'mock-final-'+i,onInput:raw=>draftFinal(i,raw),onCheck:raw=>checkFinal(i,raw)});if(!f)continue;
   // Textarea remains the independent written solution, and is still sent through the existing workflow.
   const target=inputs[i-1].parentElement;if(!target)continue;target.before(f.form);finalForms.set(i,f);
  }
  finalShapesReady=true;if(state){restoreFinalInputs();paintCards()}
 }catch{/* Older server, or offline: retain the existing full-solution submission path. */}})();
 return shapeJob;
}
async function check(i){
 if(!state||!ownerStillHere()||!editable(i)||i>19||checking.has(i))return;
 const raw=inputs[i-1].value;draft(i,raw);const a=state.answers[i-1],val=a.final;
 if(!val.trim()){$('#feedback-'+i).textContent='Сначала введи ответ.';return}
 // Keep the first genuinely submitted check attempt, even if the network fails;
 // avoid duplicate values on an accidental double click.
 if(a.attempts.at(-1)!==val){if(a.attempts.length>=12)a.attempts[11]=val;else a.attempts.push(val)}
 save();checking.add(i);paintCards();$('#feedback-'+i).textContent='Проверяем…';
 try{
  const r=await guarded({fipiExam:'check',variantId,slot:i,answer:val});
  if(!r?.ok||!['correct','wrong','format'].includes(r.verdict))throw Error('Проверка не подтверждена');
  if(state.answers[i-1].final===val&&editable(i)){a.verdict=r.verdict;a.checkedValue=val;save();showFeedback(i);}
 }catch{if(state.answers[i-1].final===val)$('#feedback-'+i).textContent='Не удалось проверить. Ответ сохранён: можно повторить.';}
 finally{checking.delete(i);const feedback=$('#feedback-'+i),message=feedback?.textContent;paintCards();if(message&&!a.verdict)feedback.textContent=message;}
}
function payload(){return {fipiExam:'submit',variantId,stateVersion:1,attemptId:state.attemptId,mode:state.mode,startedAt:state.startedAt,part1Minutes:state.mode==='parts'?state.part1Minutes:undefined,part2Minutes:state.mode==='parts'?state.part2Minutes:undefined,part1EndedAt:state.part1EndedAt||undefined,completedAt:state.completedAt,answers:state.answers.map((a,i)=>({slot:i+1,attempts:a.attempts.slice(0,12),final:submittedText(a),...(i>=19&&typeof a.finalAnswer==='string'&&a.finalAnswer.trim()?{finalAnswer:a.finalAnswer.slice(0,1800)}:{})}))}}
async function submit(){
 if(!state||!ownerStillHere()||state.receipt||sending)return;
 let typedCount=(state.pending?.answers||state.answers).filter((a,i)=>i>=19&&typeof a.finalAnswer==='string'&&a.finalAnswer.trim()).length;
 if(typedCount&&!finalShapesReady){sending=true;paintCards();try{shapeJob=null;await loadFinalShapes()}finally{sending=false;paintCards()}if(!finalShapesReady){status.textContent='Итоговые ответы сохранены на устройстве; сервер пока не подтвердил возможность их принять. Повтори сдачу после восстановления связи.';return}}
 if(typedCount&&(!state||!ownerStillHere()||state.receipt||sending))return;
 if(!state.pending){
  const msg='Сдать пробник? Заполнено: '+answered(state)+' из 25. После отправки изменить ответы нельзя.';
  if(!confirm(msg))return;
  state.completedAt=now();state.pending=JSON.parse(JSON.stringify(payload()));
  if(!save()){state.pending=null;state.completedAt=null;paintClock();return}
 }
 typedCount=state.pending.answers.filter((a,i)=>i>=19&&typeof a.finalAnswer==='string'&&a.finalAnswer.trim()).length;
 sending=true;paintClock();paintCards();status.textContent='Отправляем работу. Ждём подтверждения…';
 try{
  const r=await guarded(state.pending);
  if(!r?.ok||r.attemptId!==state.attemptId||r.variantId!==variantId||!Number.isFinite(Number(r.correct))||!Number.isFinite(Number(r.answered))||!Number.isFinite(Number(r.manualPending))||typedCount&&Number(r.finalAnswered)!==typedCount)throw Error('Сдача не подтверждена сервером');
  state.receipt={attemptId:r.attemptId,variantId:r.variantId,correct:+r.correct,answered:+r.answered,manualPending:+r.manualPending,receipt:r.receipt||null,...(typedCount?{finalAnswered:typedCount}:{})};state.pending=null;save();status.textContent='Работа отправлена и подтверждена.';
 }catch{status.textContent='Не удалось получить подтверждение. Работа сохранена, повтори сдачу после восстановления связи.'}
 finally{sending=false;paintClock();paintCards();if(state.receipt)report.scrollIntoView({block:'start'});}
}
matchSelects.forEach(s=>s.addEventListener('change',()=>{if(!state||!ownerStillHere()||!editable(11))return;const m=matchSelects.map(x=>x.value);state.answers[10].match=m;changingMatch=true;inputs[10].value=m.every(Boolean)?m.join(''):'';inputs[10].dispatchEvent(new Event('input',{bubbles:true}));changingMatch=false;save();paintCards()}));
cards.forEach((c,index)=>{const i=index+1,inp=inputs[index];inp.addEventListener('input',()=>{draft(i,inp.value);if(i===11&&state&&editable(11)&&!changingMatch){const m=inp.value.split('').slice(0,3);matchSelects.forEach((s,k)=>s.value=/^[123]$/.test(m[k]||'')?m[k]:'');state.answers[10].match=matchSelects.map(s=>s.value);save()}});c.querySelector('form[data-mock-input]')?.addEventListener('submit',e=>{e.preventDefault();check(i)});c.querySelectorAll('input[type=radio]').forEach(r=>r.addEventListener('change',()=>{if(r.checked&&editable(i)){inp.value=r.value;inp.dispatchEvent(new Event('input',{bubbles:true}))}}))});
modeSelect.forEach(x=>x.addEventListener('change',()=>$('#mock-parts').hidden=!modeSelect.find(y=>y.checked&&y.value==='parts')));
$('#mock-start').onclick=()=>{if(!identity||state)return;const mode=modeSelect.find(x=>x.checked)?.value||'none',p1=Number($('#part1').value),p2=Number($('#part2').value);
 if(mode==='parts'&&(!Number.isInteger(p1)||!Number.isInteger(p2)||p1<1||p2<1||p1>235||p2>235||p1+p2>470)){accountText(identity,'Укажи целое число минут от 1 до 235 для каждой части.');return}
 state=fresh(mode,p1,p2);if(!save()){state=null;accountText(identity,'Начать не удалось: браузер не разрешает сохранить черновик.');return}restore();
};
$('#mock-part2').onclick=()=>{if(!state||!['part1','part1Expired'].includes(phase()))return;if(!confirm('Закончить первую часть? Вернуться и изменить её ответы будет нельзя.'))return;const t=now();state.part1EndedAt=Math.min(t,state.startedAt+state.part1Minutes*60000);state.part2StartedAt=t;at=20;save();paintClock();paintCards();go(20)};
const again=document.createElement('button');again.type='button';again.className='primary';again.textContent='Новая попытка';again.onclick=()=>{if(!state?.receipt||!ownerStillHere())return;if(!confirm('Начать новую попытку? Предыдущая работа уже отправлена и сохранится в кабинете.'))return;try{localStorage.removeItem(key)}catch{return}state=null;location.reload()};report.append(again);
$('#mock-back').onclick=()=>go(at-1);$('#mock-next').onclick=()=>go(at+1);$('#mock-submit').onclick=submit;root.querySelector('[data-list]').onclick=e=>{all=!all;e.target.setAttribute('aria-pressed',String(all));paintCards()};
window.addEventListener('storage',()=>ownerStillHere());window.addEventListener('focus',()=>ownerStillHere());
window.addEventListener('beforeunload',()=>{if(state)save()});window.addEventListener('online',()=>{if(state?.pending)status.textContent='Связь восстановилась. Нажми «Повторить сдачу».'});
window.addEventListener('pageshow',()=>{if(state){paintClock();paintCards()}});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state){paintClock();paintCards()}});
setInterval(paintClock,1000);
(async()=>{try{if(!F)throw Error('Модуль кабинета не загрузился');
 const a=await F.identity();if(!valid(a)){accountText(null,'Для проверки и сдачи пробника войди под своим личным кодом.');return}
 identity=a;key='lili-mock-v1:'+a.code+':'+variantId;accountText(a,'Личный кабинет подключён: '+(a.name||'ученик 9 класса'));
 state=load();$('#mock-start').disabled=!!state;if(state)restore();void loadFinalShapes();
}catch{accountText(null,'Не удалось подключиться. Введённый черновик останется на этом устройстве.')}})();
})();
