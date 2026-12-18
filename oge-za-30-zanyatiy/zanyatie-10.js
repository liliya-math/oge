(()=>{
'use strict';
const data=JSON.parse(document.getElementById('course-data').textContent),hw=document.body.dataset.page==='home',Q=data.questions;
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const key=hw?'lilimath-oge12-day10-hw-v1':'lilimath-oge12-day10-lesson-v1', area=$('#panel');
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
function f(g){
 if(typeof g==='string')return M(g);
 const term=(n,x)=>n===0?'':(n<0?'−':'')+(Math.abs(n)===1?'':Math.abs(n)===.5?F('1','2'):Math.abs(n))+x;
 const plus=(n,text='')=>n>0?' + '+n+text:n<0?' − '+Math.abs(n)+text:'';
 switch(g.fn){
 case 'line':return 'y = '+(g.k===0?N(g.b):term(g.k,'x')+plus(g.b));
 case 'quad':return 'y = '+term(g.a,'x²')+(g.b?' '+(g.b>0?'+':'−')+' '+(Math.abs(g.b)===1?'':Math.abs(g.b))+'x':'')+plus(g.c);
 case 'hyp':return 'y = '+(g.k<0?'−':'')+F(Math.abs(g.k),'x');
 case 'sqrt':return 'y = '+M('√x');
 case 'cube':return 'y = x³';
 }
}
const fresh=()=>({draft:{},checked:{},finished:false,sent:'',sid:'',started:0,ended:0,name:''});
let S=fresh(), durable=true, busy=false;
try{const val=JSON.parse(localStorage.getItem(key));if(val&&typeof val==='object'&&val.draft&&val.checked){S={...S,...val};}}catch{durable=false}
function save(){try{localStorage.setItem(key,JSON.stringify(S));durable=true;}catch{durable=false}$('#saved').textContent=durable?'Прогресс сохраняется в этом браузере.':'Хранилище недоступно: прогресс сохранится только до закрытия страницы.';}
function start(){if(!S.started){S.started=Date.now();S.sid=crypto.randomUUID?.()||'oge11-'+S.started+'-'+Math.random().toString(36).slice(2,10)}}
const ids=hw?['home','result']:['theory','examples','practice','result'];
let view=hw?(S.finished?'result':'home'):'theory', ex=0, step=-1, at=0, notice='';
let lab={type:'line',k:1,b:1,a:1,h:0,m:1};
const topicLink=q=>({
"Температура: °F → °C":"f-c","Температура: °C → °F":"c-f","Радиус описанной окружности":"rad","Гипотенуза по радиусу":"triangle","Энергия конденсатора":"energy","Диагональ по площади":"diagonal"
}[q]||'route');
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
function picture(gs,opts={}){
 if(!gs?.length)return '';
 return `<div class="g-plots ${gs.length===1?'solo':''}">${gs.map((g,i)=>{
 const letter='АБВ'[i],is=({A:0,B:1,C:2}[opts.mark]===i);
 return `<figure class="plot ${is?'active':''}">${gs.length>1?`<figcaption><span class="letter">${letter}</span>${is?'<span>Смотрим сюда</span>':''}</figcaption>`:''}${Graphs.graph(g,{qualitative:opts.qualitative,point:is||gs.length===1?opts.point:null,colorIndex:i,alt:(gs.length>1?'График '+letter+'. ':'')+(opts.point&&(is||gs.length===1)?'Выделена точка ('+opts.point.map(N).join('; ')+').':'График с осями x и y.')})}</figure>`;}).join('')}</div>`;
}
const formulaRows={
 'example-1':['t_C = {{5|9}}(86 − 32)','t_C = {{5|9}} · 54','t_C = 5 · 6 = 30 °C'],
 'example-2':['F = 1,8 · 29 + 32','F = 52,2 + 32','F = 84,2 °F'],
 'example-3':['R = {{10|2 · {{1|3}}}}','R = 10 : {{2|3}}','R = 10 · {{3|2}} = 15'],
 'example-4':['5 = {{12 + 35 − c|2}}','10 = 47 − c','c = 47 − 10 = 37'],
 'example-5':['W = {{10⁻⁴ · 16²|2}}','W = {{8 · 16|10 000}}','W = {{128|10 000}} = 0,0128 Дж'],
 'example-6':['45 = {{d₁ · 16 · {{5|8}}|2}}','45 = {{d₁ · 10|2}} = 5d₁','d₁ = 45 : 5 = 9']
};
const formulaTitles={
 'example-1':['Подставляем 86','Вычисляем в скобках','Умножаем на дробь'],
 'example-2':['Подставляем 29','Сначала умножаем','Прибавляем 32'],
 'example-3':['Подставляем сторону и синус','Собираем знаменатель','Делим на дробь'],
 'example-4':['Подставляем радиус и катеты','Умножаем обе части на 2','Находим гипотенузу'],
 'example-5':['Подставляем ёмкость и напряжение','Упрощаем дробь','Получаем число в джоулях'],
 'example-6':['Подставляем известные числа','Упрощаем числовой множитель','Делим обе части на 5']
};
const formulaTrap={'f-c':'Сначала вычти 32, затем умножай на дробь.','c-f':'Число 32 не умножаем на 1,8.','rad':'На произведение 2sin α делим целиком.','triangle':'c означает гипотенузу, не один из катетов.','energy':'Квадрат относится только к U.','diagonal':'α — угол между диагоналями, а не между соседними сторонами.'};
function formulaDiagram(id){
 const figures={
 'rad':['Сторона a лежит напротив угла α; R соединяет центр окружности с вершиной.',`<circle cx="130" cy="82" r="52" stroke="royalblue"/><path d="M130 30L85 108H175Z"/><path d="M130 82H182" stroke="royalblue"/><circle cx="130" cy="82" r="2"/><text x="146" y="76">R</text><text x="128" y="59">α</text><text x="126" y="125">a</text>`],
 'triangle':['a и b — катеты, c — гипотенуза. Окружность касается всех трёх сторон.',`<path d="M60 26V116H180Z M60 104H72V116"/><circle cx="90" cy="86" r="30" stroke="royalblue"/><text x="45" y="77">a</text><text x="120" y="134">b</text><text x="128" y="62">c</text>`],
 'diagonal':['Диагонали d₁ и d₂ пересекаются; α — один из углов между ними.',`<path d="M52 93L112 26L199 54L171 123Z"/><path d="M52 93L199 54 M112 26L171 123" stroke="royalblue"/><text x="174" y="47">d₁</text><text x="156" y="109">d₂</text><text x="150" y="76">α</text>`]
 };
 const f=figures[id];
 return f?`<figure class="geo-figure"><svg viewBox="0 0 250 155" width="300" style="max-width:100%;height:auto" role="img" aria-label="${E(f[0])}"><rect x="1" y="1" width="248" height="153" fill="#fff3dc" rx="8"/><g fill="none" stroke="#264236" stroke-width="2">${f[1].replace(/<text/g,'<text fill="#264236" stroke="none" font-family="system-ui,sans-serif" font-weight="700"')}</g></svg><figcaption>${E(f[0])}</figcaption></figure>`:'';
}
function theory(){
 const blocks=[
 ['f-c','Из °F в °C','t_C = {{5|9}}(t_F − 32)','Найди данное число по шкале Фаренгейта. Подставь его вместо t_F. Сначала вычти 32, затем умножь на дробь.','При t_F = 50: (50 − 32) = 18, а {{5|9}} · 18 = 10 °C.'],
 ['c-f','Из °C в °F','F = 1,8C + 32','C — значение в градусах Цельсия. Умножаем его на 1,8, затем прибавляем 32. Отрицательное число пишем в скобках.','При C = −20: 1,8 · (−20) + 32 = −36 + 32 = −4 °F.'],
 ['rad','Описанная окружность','R = {{a|2sin α}}','a — длина стороны. Sin α в этих задачах дан как готовое число: угол искать не нужно. Делим на весь знаменатель.','Если a = 9 и sin α = {{1|2}}, знаменатель 2 · {{1|2}} = 1. Значит, R = 9.'],
 ['triangle','Вписанная окружность','r = {{a + b − c|2}}','a и b — катеты, c — гипотенуза. При поиске c умножаем обе стороны равенства на 2: 2r = a + b − c. Затем c = a + b − 2r.','При a = 5, b = 12 и r = 2 получается c = 5 + 12 − 4 = 13. Длина должна быть положительной.'],
 ['energy','Энергия конденсатора','W = {{CU²|2}}','W — энергия в джоулях, C — ёмкость, U — разность потенциалов. В квадрат возводится только U. Число 10⁻⁴ — это одна десятитысячная.','Если C = 10⁻⁴ и U = 6, то W = {{36|20 000}} = 0,0018 Дж.'],
 ['diagonal','Площадь по диагоналям','S = {{d₁d₂sin α|2}}','d₁ и d₂ — длины диагоналей. Чтобы найти одну, умножь площадь на 2 и раздели на произведение другой диагонали и синуса.','При S = 24, d₂ = 8 и sin α = {{1|2}} имеем 2S = 2 · 24 = 48. Значит, d₁ = 48 : (8 · {{1|2}}) = 12.']
 ];
 area.innerHTML=heading('','Теория')+
 `<article class="g-card" id="route" tabindex="-1"><h3>Задание №12</h3><p>${M(data.theory)}</p></article>
 <section class="g-card"><h3>Пояснения к формулам</h3><p>Буква обозначает величину, то есть то, что можно измерить или вычислить. В задании сначала назови букву, которую надо найти. Затем выпиши известные числа рядом с их буквами.</p><ol><li>Если искомая буква уже отдельно слева, подставь данные справа и посчитай.</li><li>Если буква спрятана внутри формулы, подставь известное и реши уравнение.</li><li>Проверь знак и единицы. В экзаменационный бланк записывают число, если другой формат не указан.</li></ol></section>
 <div class="g-nav">${blocks.map(([id,n])=>`<a href="#${id}">${E(n)}</a>`).join('')}</div>
 ${blocks.map(([id,n,f,desc,ex])=>`<article class="g-card" id="${id}" tabindex="-1"><h3>${E(n)}</h3><p class="formula-line">${M(f)}</p><h4>Как пользоваться формулой</h4><p>${M(desc)}</p>${formulaDiagram(id)}<p class="trap"><strong>Не перепутай:</strong> ${E(formulaTrap[id])}</p><p><strong>Быстрый пример:</strong> ${M(ex)}</p></article>`).join('')}
 <div class="toolbar"><button class="primary" data-go="examples">Перейти к примерам</button></div>`;
 bindGo();
}
function opts(t){return t.options?`<ol class="g-options">${t.options.map(g=>`<li><span class="formula">${f(g)}</span></li>`).join('')}</ol>`:'';}
function examples(){
 const t=data.examples[ex], done=step>=t.steps.length-1, current=t.steps[step];
 const rows=formulaRows[t.id], titles=formulaTitles[t.id];
 area.innerHTML=heading('','Примеры')+`<div class="g-nav example-nav">${data.examples.map((e,i)=>`<button type="button" class="secondary" data-example="${i}" aria-pressed="${i===ex}">${E(e.name)}</button>`).join('')}</div>
 <article class="g-card"><h3 tabindex="-1">${E(t.name)}</h3><p class="eyebrow">Условие</p><p>${M(t.source)}</p><details class="hint"><summary>Подсказка</summary><p>${M(t.hint)}</p></details>
 <div class="reveal" id="walk-step" tabindex="-1" aria-live="polite">${current?`<p class="eyebrow">Шаг ${step+1} из ${t.steps.length}</p>${t.steps.slice(0,step+1).map((text,i)=>`<section class="source-step"><h4>${E(titles[i])}</h4><p class="formula-line">${M(rows[i])}</p><p>${M(text)}</p></section>`).join('')}`:'<p>Нажми «Далее», чтобы открыть подстановку.</p>'}
 ${done?`<p class="formula-line"><strong>Ответ: ${M(t.answer)}.</strong></p><details class="source-solution"><summary>Всё решение одной записью</summary>${t.solution.map(x=>`<p class="formula-line">${M(x)}</p>`).join('')}</details>`:''}</div>
 <div class="toolbar"><button class="secondary" type="button" id="prev" ${step<0?'disabled':''}>Назад</button><button class="primary" type="button" id="next" ${done?'disabled':''}>Далее</button><button class="secondary" type="button" id="reset-example" ${step<0?'disabled':''}>Начать разбор заново</button></div>
 ${done&&ex+1<data.examples.length?'<button type="button" class="secondary" id="next-example">Следующий пример</button>':''}</article>`;
 const choose=i=>{ex=i;step=-1;examples();focus('.g-card h3')};
 $$('[data-example]').forEach(b=>b.onclick=()=>choose(+b.dataset.example));
 const jump=(n)=>{step=n;examples();focus('#walk-step')};
 $('#prev').onclick=()=>jump(step-1);$('#next').onclick=()=>jump(step+1);
 $('#reset-example').onclick=()=>jump(-1);
 $('#next-example')?.addEventListener('click',()=>choose(ex+1));
}
function normalize(t,v){
 const s=String(v??'').trim().replace(/[−–]/g,'-');
 if(!s)return null;
 if(t.mode==='choice')return /^[1-4]$/.test(s)?s:undefined;
 if(t.options)return /^[123]{3}$/.test(s)&&new Set(s).size===3?s:undefined;
 return /^[-+]?\d+(?:[.,]\d+)?$/.test(s)?String(+s.replace(',','.')):undefined;
}
const isRight=(t,v)=>normalize(t,v)===normalize(t,t.answer);
const tag=(r)=>({right:'Верно',wrong:'Неверно',empty:'Без ответа'}[r]);
function controls(t,i,raw=''){
 if(t.mode==='choice')return `<fieldset class="answer choices"><legend>Выбери вариант</legend>${t.options.map((o,j)=>`<label><input type="radio" name="ans-${i}" value="${j+1}" ${String(raw)===String(j+1)?'checked':''}><span>${j+1}. ${f(o)}</span></label>`).join('')}</fieldset>`;
 return `${opts(t)}<div class="answer"><label for="ans-${i}">${t.options?'Ответ: три цифры без пробелов, в порядке АБВ':'Ответ: число'}</label><input name="ans-${i}" id="ans-${i}" type="text" ${t.options?'inputmode="numeric"':''} value="${E(raw)}" maxlength="24" autocomplete="off"></div>`;
}
function question(t,i,raw,heading='h3'){
 const id='task-'+i;
 return `<article class="g-card g-task" id="${id}" tabindex="-1"><${heading}>${i+1}. ${E(t.topic)}</${heading}><p>${M(t.task)}</p>${picture(t.graphs,{qualitative:t.qualitative})}${controls(t,i,raw)}</article>`;
}
function practice(){
 const t=Q[at], r=S.checked[at], checked=Object.keys(S.checked).length;
 area.innerHTML=heading('Практика на уроке','Отработка',`Задание ${at+1} из ${Q.length}. Проверено: ${checked}. Можно пропускать задания и возвращаться к ним.`)+
 `<div class="g-nav number-nav">${Q.map((q,i)=>`<button type="button" class="secondary" data-at="${i}" aria-pressed="${i===at}" aria-label="Задание ${i+1}${S.checked[i]?', проверено':''}">${i+1}${S.checked[i]?.ok?' ✓':''}</button>`).join('')}</div><form id="practice-form" novalidate>${question(t,at,S.draft[at])}<div class="toolbar"><button type="submit" class="primary">Проверить</button><button type="button" class="secondary" id="practice-next">${at<Q.length-1?'Дальше':'К итогам'}</button></div><p role="status" id="feedback" class="status">${E(notice||(!r?'':r.ok?'Верно.':'В прошлый раз ответ не совпал.'))}</p></form><details class="g-card hint"><summary>Подсказка</summary><p>${M(t.hint)}</p></details>${r?`<details class="g-card hint"><summary>Показать разбор</summary><p>${M(t.explanation)}</p></details>`:''}`;
 area.insertAdjacentHTML('beforeend',`<details class="g-card hint" id="source-note"><summary>Задача № 10 из источника: проверяем данные</summary><p>${M(data.excluded.task)}</p><p><strong>Примечание:</strong> ${M(data.excluded.explanation)} Эта задача не входит в балл.</p></details>`);
 const goto=i=>{at=i;notice='';practice();focus('#task-'+i)};
 $$('[data-at]').forEach(b=>b.onclick=()=>goto(+b.dataset.at));
 $('#practice-next').onclick=()=>at+1<Q.length?goto(at+1):setView('result');
 $('#practice-form').oninput=e=>{if(e.target.name==='ans-'+at){S.draft[at]=e.target.value;save();}};
 $('#practice-form').onsubmit=e=>{e.preventDefault();const raw=S.draft[at], val=normalize(t,raw);
 if(val==null){notice=val===null?'Введи ответ.':t.options&&t.mode!=='choice'?'Нужны три разные цифры 1, 2 и 3.':'Проверь формат ответа.';$('#feedback').textContent=notice;return;}
 const ok=isRight(t,raw);S.checked[at]={ok,n:(r?.n||0)+1};save();notice=ok?'Верно.':'Пока неверно. Можно открыть подсказку и попробовать ещё раз.';practice();focus('#feedback');};
 $('#feedback').tabIndex=-1;
}
function home(){
 area.innerHTML=heading('Самостоятельная работа','Выполни домашнюю работу','Сначала вопросы по теории, затем вычисления по формулам. Можно оставить трудное задание и вернуться к нему позже. До завершения ответов и подсказок нет.')+
 `<form id="home-form" novalidate><h3 class="part">Часть 1. Теория и её применение</h3>${Q.slice(0,data.theoryCount).map((q,i)=>question(q,i,S.draft[i],'h4')).join('')}<h3 class="part">Часть 2. Практика</h3>${Q.slice(data.theoryCount).map((q,i)=>question(q,i+data.theoryCount,S.draft[i+data.theoryCount],'h4')).join('')}<div class="toolbar"><button class="primary" type="submit">Завершить и посмотреть итог</button></div><p id="home-feedback" class="status" role="status" tabindex="-1"></p></form>`;
 const form=$('#home-form');
 form.oninput=e=>{const m=/^ans-(\d+)$/.exec(e.target.name||'');if(m){start();S.draft[m[1]]=e.target.value;e.target.removeAttribute('aria-invalid');$('#home-feedback').textContent='';save();}};
 form.onsubmit=e=>{e.preventDefault();const marks=Q.map((t,i)=>normalize(t,S.draft[i]));
  const bad=marks.findIndex(x=>x===undefined);if(bad>=0){const input=form.elements.namedItem('ans-'+bad);$('#home-feedback').textContent='Проверь формат ответа в задании '+(bad+1)+'.';input.setAttribute('aria-invalid','true');focus('#ans-'+bad);return;}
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
 <div class="toolbar">${hw?(S.sent?`<p class="sent" role="status">Отправка подтверждена: ${E(S.sent.toLowerCase())}.</p>`:'<button type="button" class="primary" id="open-send">Сдать преподавателю</button>'):'<a class="primary" href="zanyatie-10-dz.html">Открыть домашнюю работу</a><button type="button" class="secondary" data-go="practice">Вернуться к заданиям</button>'}</div></div>
 <section class="g-card"><h3>Разбор по заданиям</h3>${Q.map((t,i)=>`<details class="item-review"><summary>${i+1}. ${E(t.topic)}: <strong class="${m.wr[i]}">${tag(m.wr[i])}</strong></summary><p>${M(t.task)}</p>${hw?picture(t.graphs,{qualitative:t.qualitative}):''}${hw?opts(t):''}${hw&&String(S.draft[i]??'').trim()?`<p>Твой ответ: ${M(S.draft[i])}</p>`:''}
 ${hw||m.wr[i]!=='empty'?`<p>${M(t.explanation)}</p>`:''}${hw?`<a href="zanyatie-10.html#${topicLink(t.topic)}">Повторить правило</a>`:`<button type="button" class="secondary" data-return="${i}">К заданию</button>`}</details>`).join('')}</section>`;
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
  const payload={sid:S.sid,test:'ОГЭ за 30 занятий · занятие 10 · № 12: вычисления по формулам',name,kind:'домашняя работа',started:S.started,status,progress:(total-m.empty)+'/'+total,score:m.right,max:total,grade:Math.round(100*m.right/total)+'%',minutes:Math.max(0,Math.round((S.ended-S.started)/60000)),bonus:'Верно: '+m.right+'; неверно: '+m.wrong+'; без ответа: '+m.empty,tasks:m.wr.map((v,i)=>(i+1)+({right:'+',wrong:'~',empty:'-'}[v])).join(' '),report:['Статус: '+status+'.','Теория: '+m.count('right',m.wr.slice(0,data.theoryCount))+'/'+data.theoryCount+'. Практика: '+m.count('right',m.wr.slice(data.theoryCount))+'/'+(total-data.theoryCount)+'.',...m.wr.map((v,i)=>'№ '+(i+1)+' · '+Q[i].topic+': '+tag(v).toLowerCase())].join('\n')};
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
if(!hw&&/^#(?:f-c|c-f|rad|triangle|energy|diagonal|route)$/.test(location.hash))requestAnimationFrame(()=>focus(location.hash));
})();
