(()=>{
'use strict';
const data=JSON.parse(document.getElementById('course-data').textContent),hw=document.body.dataset.page==='home',Q=data.questions;
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const grid=document.body.dataset.page==='grid';
const key=grid?'lilimath-oge19-grid-v1':hw?'lilimath-oge19-urok-hw-v1':'lilimath-oge19-urok-lesson-v1', area=$('#panel');
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=(a,b)=>`<span class="frac"><span>${a}</span><span>${b}</span></span>`;
function fractions(s){
 const a=E(s);let i=0;
 function part(end){
  let out='';
  while(i<a.length){
   if(end&&a.startsWith(end,i)){i+=end.length;return out;}
   if(a.startsWith('{{',i)){i+=2;const top=part('|'),bottom=part('}}');out+=F(top,bottom);continue;}
   out+=a[i++];
  }return out;
 }
 return part('').replace(/\b([tT])_([CF])/g,'$1<sub>$2</sub>');
}
const M=s=>fractions(s).replace(/(−?\([a-z0-9₁₂²−+ ·]+\)|−?\d+|k)\s*\/\s*(\([a-z0-9₁₂²−+ ·]+\)|\d+|x)/gi,(_,a,b)=>F(a,b)).replace('−b/(2a)','−'+F('b','2a')).replace(/√([x\d]+)/g,'<span class="radical">√<span>$1</span></span>');
const N=n=>String(n).replace('-','−');
const fresh=()=>({draft:{},checked:{},finished:false,sent:'',sid:'',started:0,ended:0,name:''});
let S=fresh(), durable=true, busy=false;
try{const val=JSON.parse(localStorage.getItem(key));if(val&&typeof val==='object'&&val.draft&&val.checked){S={...S,...val};}}catch{durable=false}
function save(){try{localStorage.setItem(key,JSON.stringify(S));durable=true;}catch{durable=false}$('#saved').textContent=durable?'Прогресс сохраняется в этом браузере.':'Хранилище недоступно: прогресс сохранится только до закрытия страницы.';}
function start(){if(!S.started){S.started=Date.now();S.sid=crypto.randomUUID?.()||'urok-19-'+S.started+'-'+Math.random().toString(36).slice(2,10)}}
const ids=hw?['home','result']:grid?['practice','result']:['theory','examples','practice','result'];
let view=hw?(S.finished?'result':'home'):grid?'practice':'theory', ex=0, step=-1, at=0, notice='';
const topicLink=t=>t.section||'method19';
function focus(sel){const el=$(sel);if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'start'});}}
function setView(v,anchor){if(!ids.includes(v))return;if(hw&&v==='home'&&S.finished)v='result';view=v;notice='';render();if(anchor)focus(anchor);else focus('#panel-title');}
function render(){
 for(const b of $$('[role=tab]')){const on=b.dataset.tab===view;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;}
 area.setAttribute('aria-labelledby','tab-'+view);
 if(view==='theory')theory();
 else if(view==='examples')examples();
 else if(view==='practice')practice();
 else if(view==='home')home();
 else result();
 $('#saved').textContent=durable?'Прогресс сохраняется в этом браузере.':'Хранилище недоступно: прогресс только до закрытия страницы.';
}
const heading=(e,h,txt='')=>`<header class="g-head"><p class="eyebrow">${e}</p><h2 id="panel-title" tabindex="-1">${h}</h2>${txt?'<p>'+txt+'</p>':''}</header>`;
function picture(t){return t.figure?`<figure class="source-grid"><img src="${E(t.figure)}" alt="${E(t.alt)}"></figure>`:'';}
const list=(v,tag='ul')=>v?.length?`<${tag}>${v.map(x=>'<li>'+M(x)+'</li>').join('')}</${tag}>`:'';
const notes=t=>[t.clarification,t.note].filter(Boolean).map(s=>`<aside class="editor-note"><strong>Уточнение:</strong> ${M(Array.isArray(s)?s.join(' '):s)}</aside>`).join('');
const prose=v=>(v||[]).map(x=>`<p>${M(x)}</p>`).join('');
function theory(){
 area.innerHTML=heading('ОГЭ № 19','Теория')+
 '<section id="route"></section><div class="toolbar"><button class="primary" data-go="examples">Перейти к примерам</button></div>';
 const source=$('#exact-theory');
 if(source)$('#route').append(source.content.cloneNode(true));
 const input=$('#angle'), update=()=>{const a=Number(input.value),b=180-a,theta=a*Math.PI/180;
 $('#out-angle').textContent=a+'°';
 $('#lab-ray').setAttribute('x2',150+88*Math.cos(theta));$('#lab-ray').setAttribute('y2',112-88*Math.sin(theta));
 $('#angle-caption').textContent='Первый угол '+a+'°, второй '+b+'°. Вместе 180°.';
 $('#angle-status').textContent=a===90?'Оба угла прямые. Это контрпример: тупого угла нет.':'При '+a+'° один угол тупой. Но один случай ещё не доказывает слово «всегда».';
 }; if(input){input.oninput=update;$('#make-right').onclick=()=>{input.value=90;update()};}
 bindGo();
}
function examples(){
 const t=data.examples[ex],sections=Array.from({length:Math.max(t.source.length,t.steps.length)},(_,i)=>[i]),explain=t.steps,n=sections.length,done=step>=n-1;
 const visibleSteps=sections.slice(0,step+1).map((part,i)=>{
  const raw=part.map(j=>t.source[j]).filter(Boolean).map(v=>/^I{1,2} способ\.$/.test(v)?`<p class="eyebrow method">${M(v)}</p>`:`<p class="solution-line">${M(v)}</p>`).join('');
  return `<section class="source-step${i===step?' current-step':''}"><h4>Шаг ${i+1}</h4>${raw}${t.exampleGraphic?.[i]||''}${explain[i]?`<p class="plain-step"><strong>Пояснение:</strong> ${M(explain[i])}</p>`:''}</section>`;
 }).join('');
 area.innerHTML=heading('Разбор с пояснениями','Примеры','Строки из присланных страниц и дополнительные пояснения показаны отдельно.')+`<div class="g-nav example-nav">${data.examples.map((e,i)=>`<button type="button" class="secondary" data-example="${i}" aria-pressed="${i===ex}" aria-label="${E(e.name)}">${E(e.num)}</button>`).join('')}</div>
 <article class="g-card"><h3 tabindex="-1">${E(t.name)}</h3><div class="example-statements">${prose(t.task.split('\n'))}</div>${picture(t)}${t.given.length?`<div class="given">${prose(t.given)}</div>`:''}
 <div class="reveal" id="walk-step" tabindex="-1" aria-live="polite"><h4 class="walk-heading">Решение</h4>${step<0?'<p>Нажми «Далее», чтобы открыть первый шаг решения.</p>':`<p class="eyebrow">Шаг ${step+1} из ${n}</p>${visibleSteps}`}${done&&t.answer?`<p class="walk-answer"><strong>Ответ: ${M(pretty(t,t.answer))}.</strong></p>${notes(t)}`:''}</div>
 <div class="toolbar"><button class="secondary" type="button" id="prev" ${step<0?'disabled':''}>Назад</button><button class="primary" type="button" id="next" ${done?'disabled':''}>Далее</button><button class="secondary" type="button" id="reset-example" ${step<0?'disabled':''}>Начать разбор заново</button></div>
 ${done&&ex+1<data.examples.length?'<button type="button" class="secondary" id="next-example">Следующий пример</button>':''}</article>`;
 const choose=i=>{ex=i;step=-1;examples();focus('.g-card h3')};
 $$('[data-example]').forEach(b=>b.onclick=()=>choose(+b.dataset.example));
 const jump=n=>{step=n;examples();focus('#walk-step')};
 $('#prev').onclick=()=>jump(step-1);$('#next').onclick=()=>jump(step+1);
 $('#reset-example').onclick=()=>jump(-1);$('#next-example')?.addEventListener('click',()=>choose(ex+1));
}
function normalize(t,v){
 const s=String(v??'').trim().replace(/[−–]/g,'-');
 if(!s)return null;
 if(t.mode==='multi')return /^[1-3]{1,3}$/.test(s)&&new Set(s).size===s.length?s.split('').sort().join(''):undefined;
 if(t.mode==='choice')return /^[1-4]$/.test(s)?s:undefined;
 if(t.radical){
  const z=s.toLowerCase().replace(/\s/g,'').replace(/sqrt\(?([\d.,]+)\)?$/,'√$1').replace(/√\(([\d.,]+)\)$/,'√$1');
  const m=/^([+-]?(?:\d+(?:[.,]\d+)?)?)[*·×]?√(\d+(?:[.,]\d+)?)$/.exec(z);
  if(!m)return /^[-+]?\d+(?:[.,]\d+)?$/.test(z)?'decimal':undefined;
  const c=m[1]===''||m[1]==='+'?1:m[1]==='-'?-1:+m[1].replace(',','.'), r=+m[2].replace(',','.');
  return c===0||r===0?'square:0':'square:'+Math.sign(c)*+(c*c*r).toPrecision(14);
 }
 return /^[-+]?\d+(?:[.,]\d+)?°?$/.test(s)?String(+s.replace(',','.').replace('°','')):undefined;
}

const isRight=(t,v)=>normalize(t,v)===normalize(t,t.answer);
const pretty=(t,a)=>t.mode==='choice'?t.options[Number(a)-1]??a:a;
const opts=t=>t.options?`<ol>${t.options.map(o=>`<li>${M(o)}</li>`).join('')}</ol>`:'';
const solution=t=>`${list(t.steps,'ol')}<p><strong>Ответ: ${M(pretty(t,t.answer))}.</strong></p>`;
const tag=(r)=>({right:'Верно',wrong:'Неверно',empty:'Без ответа'}[r]);
function controls(t,i,raw=''){
 if(t.mode==='multi')return `<fieldset class="answer choices multi" data-multi="${i}"><legend>Отметь все верные утверждения</legend>${t.options.map((o,j)=>`<label><input type="checkbox" value="${j+1}" ${String(raw).includes(String(j+1))?'checked':''}><span>${j+1}. ${M(o)}</span></label>`).join('')}<input type="hidden" name="ans-${i}" value="${E(raw)}"></fieldset>`;
 if(t.mode==='choice')return `<fieldset class="answer choices"><legend>Выбери вариант</legend>${t.options.map((o,j)=>`<label><input type="radio" name="ans-${i}" value="${j+1}" ${String(raw)===String(j+1)?'checked':''}><span>${j+1}. ${M(o)}</span></label>`).join('')}</fieldset>`;
 return `${opts(t)}<div class="answer"><label for="ans-${i}">${t.radical?'Точный ответ с корнем, например 2√3 или 2sqrt(3)':'Ответ: число'}</label><input name="ans-${i}" id="ans-${i}" type="text" inputmode="decimal" value="${E(raw)}" maxlength="24" autocomplete="off"></div>`;
}
function syncMulti(target){const fs=target.closest('[data-multi]');if(!fs||target.type!=='checkbox')return target;
 const field=fs.querySelector('input[type=hidden]'); field.value=Array.from(fs.querySelectorAll('input:checked')).map(el=>el.value).join('');return field;
}
function question(t,i,raw,heading='h3'){
 const id='task-'+i;
 return `<article class="g-card g-task" id="${id}" tabindex="-1"><${heading}>${E(t.topic)}</${heading}>${prose(t.task.split('\n'))}${picture(t)}${notes(t)}${controls(t,i,raw)}</article>`;
}
function practice(){
 const t=Q[at], r=S.checked[at], checked=Object.keys(S.checked).length;
 area.innerHTML=heading('Практика на уроке','Отработка',`Задание ${at+1} из ${Q.length}. Проверено: ${checked}. Можно пропускать задания и возвращаться к ним.`)+
 `<div class="g-nav number-nav">${Q.map((q,i)=>`<button type="button" class="secondary" data-at="${i}" aria-pressed="${i===at}" aria-label="Задание ${q.num}${S.checked[i]?', проверено':''}">${q.num}${S.checked[i]?.ok?' ✓':''}</button>`).join('')}</div><form id="practice-form" novalidate>${question(t,at,S.draft[at])}<div class="toolbar"><button type="submit" class="primary">Проверить</button><button type="button" class="secondary" id="practice-next">${at<Q.length-1?'Дальше':'К итогам'}</button></div><p role="status" id="feedback" class="status">${E(notice||(!r?'':r.ok?'Верно.':'В прошлый раз ответ не совпал.'))}</p></form><details class="g-card hint"><summary>Подсказка</summary><p>${M(t.hint||'Определи, какое правило понадобится для первого шага.')}</p></details>${r?`<details class="g-card hint"><summary>Показать разбор</summary>${solution(t)}</details>`:''}`;
 data.excluded?.forEach(t=>area.insertAdjacentHTML('beforeend',`<details class="g-card hint"><summary>Задача № ${E(t.num)} из источника: почему она не оценивается</summary>${prose(t.task.split('\n'))}${picture(t)}${notes(t)}${list(t.steps,'ol')}</details>`));
 const goto=i=>{at=i;notice='';practice();focus('#task-'+i)};
 $$('[data-at]').forEach(b=>b.onclick=()=>goto(+b.dataset.at));
 $('#practice-next').onclick=()=>at+1<Q.length?goto(at+1):setView('result');
 $('#practice-form').oninput=e=>{const target=syncMulti(e.target);if(target.name==='ans-'+at){S.draft[at]=target.value;save();}};
 $('#practice-form').onsubmit=e=>{e.preventDefault();const raw=S.draft[at], val=normalize(t,raw);
 if(val==null){notice=val===null?(t.mode==='multi'?'Отметь хотя бы одно утверждение.':'Введи ответ.'):'Проверь формат ответа.';$('#feedback').textContent=notice;return;}
 const ok=isRight(t,raw);S.checked[at]={ok,n:(r?.n||0)+1};save();notice=ok?'Верно.':'Пока неверно. Можно открыть подсказку и попробовать ещё раз.';practice();focus('#feedback');};
 $('#feedback').tabIndex=-1;
}
function home(){
 area.innerHTML=heading('Самостоятельная работа','Выполни домашнюю работу','Сначала вопросы по теории, затем задачи по теме. Задания с пометкой «из учебных материалов» взяты из присланных страниц; остальные составлены для закрепления. До завершения ответов и подсказок нет.')+
 `<form id="home-form" novalidate><h3 class="part">Часть 1. Теория и её применение</h3>${Q.slice(0,data.theoryCount).map((q,i)=>question(q,i,S.draft[i],'h4')).join('')}<h3 class="part">Часть 2. Практика</h3>${Q.slice(data.theoryCount).map((q,i)=>question(q,i+data.theoryCount,S.draft[i+data.theoryCount],'h4')).join('')}<div class="toolbar"><button class="primary" type="submit">Завершить и посмотреть итог</button></div><p id="home-feedback" class="status" role="status" tabindex="-1"></p></form>`;
 const form=$('#home-form');
 form.oninput=e=>{const target=syncMulti(e.target);const m=/^ans-(\d+)$/.exec(target.name||'');if(m){start();S.draft[m[1]]=target.value;target.removeAttribute('aria-invalid');$('#home-feedback').textContent='';save();}};
 form.onsubmit=e=>{e.preventDefault();const marks=Q.map((t,i)=>normalize(t,S.draft[i]));
  const bad=marks.findIndex(x=>x===undefined);if(bad>=0){const input=form.querySelector('[name="ans-'+bad+'"]');$('#home-feedback').textContent='Проверь формат ответа в задании '+(bad+1)+'.';input.setAttribute('aria-invalid','true');input.focus();return;}
  if(marks.every(x=>x===null)){$('#home-feedback').textContent='Ответь хотя бы на один вопрос, чтобы получить итог.';focus('#home-feedback');return;}
  const blank=marks.filter(x=>x===null).length;
  $('#finish-text').textContent=blank?'Без ответа: '+blank+'. Они не будут отмечены как неверные.':'Все ответы заполнены. После завершения откроется итог и изменить эту попытку уже нельзя.';
  $('#finish').showModal();$('#do-finish').onclick=()=>{S.finished=true;S.ended=Date.now();save();$('#finish').close();setView('result');};
 };
}
function metrics(){
 const wr=Q.map((t,i)=>hw?S.finished?(normalize(t,S.draft[i])==null?'empty':isRight(t,S.draft[i])?'right':'wrong'):'empty':S.checked[i]?(S.checked[i].ok?'right':'wrong'):'empty');
 const count=(which,ar=wr)=>ar.filter(v=>v===which).length;
 return {wr,count,right:count('right'),wrong:count('wrong'),empty:count('empty')};
}
function result(){
 const m=metrics(), total=Q.length;
 if(hw&&!S.finished){area.innerHTML=heading('Домашняя работа','Мой итог','Пока работа не завершена. Здесь появятся балл и разбор ошибок.')+'<button class="primary" data-go="home">Вернуться к заданиям</button>';bindGo();return;}
 const topics=[...new Set(Q.filter((_,i)=>m.wr[i]!=='right').map(t=>t.topic))];
 const counts=hw?`<p>Теория: <strong>${m.count('right',m.wr.slice(0,data.theoryCount))} из ${data.theoryCount}</strong>. Практика: <strong>${m.count('right',m.wr.slice(data.theoryCount))} из ${total-data.theoryCount}</strong>.</p>`:'';
 area.innerHTML=heading(hw?'Домашняя работа':'Результат на уроке','Мой итог')+
 `<div class="g-card result-card"><p class="score"><strong>${m.right}</strong> из ${total}</p><p>Верно: ${m.right} · Неверно: ${m.wrong} · Без ответа: ${m.empty}</p>${counts}
 ${topics.length?`<p><b>К чему вернуться:</b> ${topics.map(E).join(', ')}.</p>`:'<p>Все задания решены верно.</p>'}
 <div class="toolbar">${hw?(S.sent?`<p class="sent" role="status">Отправка подтверждена: ${E(S.sent.toLowerCase())}.</p>`:'<button type="button" class="primary" id="open-send">Сдать преподавателю</button>'):'<a class="primary" href="urok-19-dz.html">Открыть домашнюю работу</a><button type="button" class="secondary" data-go="practice">Вернуться к заданиям</button>'}</div></div>
 <section class="g-card"><h3>Разбор по заданиям</h3>${Q.map((t,i)=>`<details class="item-review"><summary>${E(t.topic)}: <strong class="${m.wr[i]}">${tag(m.wr[i])}</strong></summary><p>${M(t.task)}</p>${picture(t)}${opts(t)}${hw&&String(S.draft[i]??'').trim()?`<p>Твой ответ: ${M(pretty(t,S.draft[i]))}</p>`:''}
 ${hw||m.wr[i]!=='empty'?`${solution(t)}`:''}${hw?`<a href="urok-19.html#${topicLink(t)}">Повторить правило</a>`:`<button type="button" class="secondary" data-return="${i}">К заданию</button>`}</details>`).join('')}</section>`;
 bindGo();
 $('#open-send')?.addEventListener('click',()=>{if(busy)return;$('#student').value=S.name;$('#partial-wrap').hidden=!m.empty;$('#partial').required=!!m.empty;$('#partial').checked=false;$('#send-feedback').textContent='';$('#send-dialog').showModal();});
 $$('[data-return]').forEach(b=>b.onclick=()=>{at=+b.dataset.return;setView('practice','#task-'+at)});
}
function bindGo(){$$('[data-go]').forEach(b=>b.onclick=()=>setView(b.dataset.go));}
$$('[role=tab]').forEach((b,i)=>{b.onclick=()=>setView(b.dataset.tab);b.onkeydown=e=>{
 let a=['ArrowLeft','ArrowRight','Home','End'].indexOf(e.key);if(a<0)return;e.preventDefault();
 const j=[(i+ids.length-1)%ids.length,(i+1)%ids.length,0,ids.length-1][a];setView(ids[j]);$('#tab-'+ids[j]).focus();
};});
$('#reset').onclick=()=>{if(!busy)$('#reset-dialog').showModal()};
$('#do-reset').onclick=()=>{if(busy)return;S=fresh();save();$('#reset-dialog').close();ex=0;at=0;step=-1;setView(ids[0]);};
$$('[data-close]').forEach(b=>b.onclick=()=>{if(!busy)$('#'+b.dataset.close).close()});
if(hw){
 const sd=$('#send-dialog');
 sd.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 $('#send-form').onsubmit=async e=>{
  e.preventDefault();const m=metrics(),total=Q.length;
  if(busy||!S.finished||S.sent||m.empty===total||(m.empty&&!$('#partial').checked))return;
  const name=$('#student').value.trim().replace(/\s+/g,' ');
  if(!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} .’'\-]{0,59}$/u.test(name)){$('#send-feedback').textContent='Укажи имя или обозначение, по которому преподаватель тебя узнает.';$('#student').focus();return;}
  start();S.name=name;save();busy=true;const el=$$('#send-form button, #send-form input');el.forEach(x=>x.disabled=true);
  $('#send-feedback').textContent='Отправляю…';
  const status=m.empty?'Сдано частично':'Сдано';
  const payload={sid:S.sid,test:'ОГЭ за 30 занятий · № 19: верные утверждения по геометрии',name,kind:'домашняя работа',started:S.started,status,progress:(total-m.empty)+'/'+total,score:m.right,max:total,grade:Math.round(100*m.right/total)+'%',minutes:Math.max(0,Math.round((S.ended-S.started)/60000)),bonus:'Верно: '+m.right+'; неверно: '+m.wrong+'; без ответа: '+m.empty,tasks:m.wr.map((v,i)=>(i+1)+({right:'+',wrong:'~',empty:'-'}[v])).join(' '),report:['Статус: '+status+'.','Теория: '+m.count('right',m.wr.slice(0,data.theoryCount))+'/'+data.theoryCount+'. Практика: '+m.count('right',m.wr.slice(data.theoryCount))+'/'+(total-data.theoryCount)+'.',...m.wr.map((v,i)=>'№ '+(i+1)+' · '+Q[i].topic+': '+tag(v).toLowerCase())].join('\n')};
  try{
   const url='https://script.google.com/macros/s/AKfycbyJKYatO3xdOpYJ1WZzszbxqMnOWZ30lsfr5HH7Y23svvX6iqjNNbIUR-RCUeZ8pB15/exec';
   const resp=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000),referrerPolicy:'no-referrer'});
   if(!resp.ok||(await resp.text()).trim().toLowerCase()!=='ok')throw Error('not confirmed');
   S.sent=status;save();sd.close();result();focus('#panel-title');
  }catch{$('#send-feedback').textContent='Подтверждение не получено. Итог сохранён здесь. Можно повторить отправку.';}
  finally{busy=false;el.forEach(x=>x.disabled=false)}
 };
}
render();
if(!hw&&!grid&&/^(#route|#original|#method19|#geo-\d+)$/.test(location.hash))requestAnimationFrame(()=>{const el=$(location.hash);if(el?.tagName==='DETAILS')el.open=true;focus(location.hash)});
})();
