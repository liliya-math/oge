(()=>{
'use strict';
const data=JSON.parse(document.getElementById('course-data').textContent),hw=document.body.dataset.page==='home',Q=data.questions;
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const key=hw?'lilimath-oge15-day13-hw-v1':'lilimath-oge15-day13-lesson-v1', area=$('#panel');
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
const topicLink=t=>t.section||'route';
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
const triCaptions={"ex3": "Точки идут в порядке M, H, A, P. A — середина MP; одинаковые засечки отмечают MK = AK.", "ex4": "BK — высота к AC. По засечкам видно: AK = KC и BP = PC.", "ex5": "Высота CH делит основание AB пополам. AC и BC — равные боковые стороны.", "ex5b": "Во вспомогательном треугольнике 3 — катет напротив угла A₁, 10 — гипотенуза.", "ex6": "AC = BC = 20; высота CH делит основание 24 на два отрезка по 12.", "ex6b": "В уменьшенной копии катеты 3 и 4, гипотенуза 5. В решении правую вершину обозначаем H₁.", "ex7": "PR — основание, PH перпендикулярна MR в точке H.", "ex7b": "При угле R₁ прилежащий катет равен 2, а противолежащий равен √21.", "ex8": "Одинаковые засечки на NP и PK показывают, что P — середина гипотенузы NK. MP — медиана.", "ex9": "MH перпендикулярна гипотенузе PK. HK — проекция катета MK на гипотенузу; угол при K общий.", "ex10": "Сторона MN продолжена за N до T. Угол KNT — внешний угол при вершине N.", "ex12": "Засечки отмечают MN = NK, поэтому MK — основание. Угол 150° при M — внешний.", "ex13": "MN — гипотенуза. При угле M катет MK прилежащий, KN — противолежащий.", "ex14": "При угле N катет KN прилежащий, MK — противолежащий.", "ex14b": "Слева треугольник со сторонами 7, 24 и 25; справа исходный, с гипотенузой 50.", "ex16": "P — середина NK, Q — середина MK. Значит, средняя линия PQ параллельна MN.", "ex17": "Угол B равен 30°. Катет напротив него отмечен b на левом чертеже и 1 на правом.", "ex18": "Высота BH делит основание AC пополам: AH = HC = 2.", "ex20": "Высота BH проходит через середину AC. В треугольнике BHC угол C равен 60°."} ;
function picture(t){
 const figs=t.figures||[];
 if(figs[0]==='special-angles')return ['special30','special45'].map(x=>window.TriFigures?.make(x)||'').join('');
 return figs.map(f=>{
  if(!f.startsWith('./tri15/'))return window.TriFigures?.make(f)||'';
  const id=f.split('/').pop().replace(/\.png$/,''), c=triCaptions[id], label=c||('Чертёж к '+(t.name||('задаче № '+t.num)));
  return `<figure class="geo-figure"><img src="${E(f)}" alt="${c?'':E(label)}" loading="lazy">${c?`<figcaption>${M(c)}</figcaption>`:''}</figure>`;
 }).join('');
}
const list=(v,tag='ul')=>v?.length?`<${tag}>${v.map(x=>'<li>'+M(x)+'</li>').join('')}</${tag}>`:'';
const notes=t=>[t.clarification,t.note].filter(Boolean).map(s=>`<aside class="editor-note"><strong>Уточнение к источнику:</strong> ${M(Array.isArray(s)?s.join(' '):s)}</aside>`).join('');
const prose=v=>(v||[]).map(x=>`<p>${M(x)}</p>`).join('');
function theory(){
 area.innerHTML=heading('Геометрия · ОГЭ № 15','Теория')+
 `<article class="g-card" id="route"><h3>О чём задание № 15</h3><p class="eyebrow">Текст источника</p><p>${M(data.intro)}</p></article>
 <div class="g-nav">${data.sections.map(s=>`<a href="#${E(s.id)}">${E(s.title)}</a>`).join('')}</div>
 ${data.sections.map(s=>`<article class="g-card" id="${E(s.id)}"><h3>${E(s.title)}</h3>${s.sub?`<p>${M(s.sub)}</p>`:''}${s.blocks.map(b=>`<div class="theory-block">${b.title?`<h4>${E(b.title)}</h4>`:''}${prose(b.text)}${b.diagram==='iso-height'?`<ol>${b.items.map((item,i)=>`<li>${M(item)}${i<4?picture({figures:[['iso-base-angles','iso-bisector','iso-altitude','iso-median'][i]]}):''}</li>`).join('')}</ol>`:`${b.diagram?picture({figures:[b.diagram]}):''}${list(b.items,b.ordered?'ol':'ul')}`}</div>`).join('')}</article>`).join('')}
 <section class="g-card" id="extra"><p class="eyebrow">Пояснения к примерам · не текст источника</p><h3>Что ещё пригодится в задачах</h3>
 <details class="hint"><summary>Зачем нужны катеты, гипотенуза, синус и косинус?</summary><p>Гипотенуза лежит напротив прямого угла; две оставшиеся стороны — катеты. Выбери острый угол. Катет, который с ним не соприкасается, называется противолежащим; другой — прилежащим. Синус сравнивает противолежащий катет с гипотенузой, а косинус — прилежащий с гипотенузой. Тангенс сравнивает два катета: противолежащий с прилежащим.</p><p>Например, для угла напротив катета 3 в треугольнике со сторонами 3, 4, 5 синус равен 3/5, косинус — 4/5, тангенс — 3/4. В треугольниках одинаковой формы эти отношения не меняются.</p></details>
 <details class="hint"><summary>Чем площадь отличается от периметра?</summary><p>Периметр — длина линии по краю фигуры: складываем три стороны. Площадь — сколько места внутри. Площадь равна половине произведения стороны на перпендикулярную ей высоту: S = a · h / 2. Для прямоугольного треугольника берём два катета, потому что они уже перпендикулярны.</p><p>Если даны две стороны a и b и угол α между ними, высота к a равна b · sin α, поэтому S = ab · sin α / 2. Если α тупой, высота строится к продолжению стороны, а sin α = sin (180° − α).</p><p>Для равностороннего треугольника периметр равен 3a. Высота делит основание пополам, и по Пифагору h = a√3/2. Подставляем в формулу площади и получаем S = a²√3/4.</p></details>
 <details class="hint"><summary>Почему площадь меняется не так, как стороны?</summary><p>Если стороны уменьшаем в 2 раза, высота уменьшается во столько же. В формуле площади умножаем сторону на высоту, поэтому площадь уменьшается в 2 · 2 = 4 раза.</p></details>
 <details class="hint"><summary>Медиана к гипотенузе и высота к гипотенузе: в чём разница?</summary><p>Медиана идёт в середину гипотенузы, и в прямоугольном треугольнике её длина равна половине гипотенузы. Высота же пересекает гипотенузу под прямым углом. Когда нужно найти катет по его проекции на гипотенузу, помогают подобные треугольники: квадрат катета равен произведению гипотенузы и проекции этого катета (пример 9).</p></details></section>
 <aside class="g-card"><p class="eyebrow">Дополнительное пояснение</p><h3>Как начать решение</h3><ol><li>Отметь на чертеже данные, а не то, что кажется верным на глаз.</li><li>Выбери правило по отметкам: равные стороны, прямой угол, середина стороны или две равные части угла.</li><li>Сопоставь искомое с обозначениями: в записи ∠ABC вершина — B.</li></ol></aside><div class="toolbar"><button class="primary" data-go="examples">Перейти к примерам</button></div>`;
 bindGo();
}
const triWalk={"8": [[[0], "Медиана из прямого угла равна половине гипотенузы: MP = NK/2. Сначала найдём NK."], [[1], "NK² = 12² + 5² = 169, поэтому NK = 13."], [[2], "Подставляем найденную гипотенузу: MP = 13/2 = 6,5."]], "9": [[[0], "В △MPK прямой угол при M, в △HMK — при H. Угол при K общий, поэтому треугольники подобны."], [[1], "HK соответствует MK, а гипотенуза MK малого — гипотенузе PK большого. Поэтому HK/MK = MK/PK."], [[2], "Перемножаем крест-накрест: MK² = 4 · 18 = 72. Значит, MK = √72 = 6√2."]], "13": [[[0, 1, 2], "Уменьшаем известные стороны в 4 раза: 20/4 = 5, 12/4 = 3. Угол M не изменится."], [[3, 4], "Третий катет в тройке 3, 4, 5 равен 4 и лежит напротив угла M. Поэтому sin M = 4/5 = 0,8."], [[5, 6], "По Пифагору KN = √(20² − 12²) = 16, поэтому sin M = 16/20 = 0,8."], [[7, 8], "Начинаем с прилежащего катета: cos M = MK/MN = 12/20 = 3/5."], [[9], "Теперь sin² M = 1 − 9/25 = 16/25. Берём положительный корень, поскольку M острый: sin M = 4/5 = 0,8."]], "16": [[[0, 1], "Средняя линия даёт PK = NK/2 и QK = MK/2. Стороны большого треугольника в 2 раза больше."], [[2], "В напечатанном отношении первый знаменатель должен быть S△QPK. Верно: S△MNK / S△QPK = 2² = 4. Получаем S△QPK = 120/4 = 30."]], "20": [[[0, 1], "BH делит AC пополам: AC = 2HC. Тогда S = BH · AC/2 = BH · HC."], [[2, 3], "В △BHC угол C = 60°, поэтому BH/HC = tg 60° = √3. Значит, HC = BH/√3 = 7/√3."], [[4], "В напечатанной строке лишняя четвёрка в двух знаменателях. Верное вычисление: S · √3 = 7 · (7/√3) · √3 = 7² = 49."]]};
function examples(){
 const t=data.examples[ex],plan=triWalk[t.num]||t.source.map((_,i)=>[[i],t.steps[i]||'']),n=plan.length,done=step>=n-1;
 const visible=plan.slice(0,step+1).map(([inds,plain],i)=>`<section class="source-step${i===step?' current-step':''}"><h4>Шаг ${i+1}</h4>${inds.map(j=>t.source[j]?`<p class="solution-line">${M(t.source[j])}</p>`:'').join('')}${plain?`<p class="plain-step"><strong>Почему так:</strong> ${M(plain)}</p>`:''}</section>`).join('');
 area.innerHTML=heading('Разбор с пояснениями','Примеры')+`<div class="g-nav example-nav">${data.examples.map((e,i)=>`<button type="button" class="secondary" data-example="${i}" aria-pressed="${i===ex}" aria-label="${E(e.name)}">${E(e.num)}</button>`).join('')}</div>
 <article class="g-card"><h3 tabindex="-1">${E(t.name)}</h3>${prose(t.task.split('\n'))}${picture(t)}${notes(t)}${t.given.length?`<div class="given">${prose(t.given)}</div>`:''}
 <div class="reveal" id="walk-step" tabindex="-1" aria-live="polite"><h4 class="walk-heading">Решение</h4>${step<0?'<p>Нажми «Далее», чтобы открыть первый шаг решения.</p>':`<p class="eyebrow">Шаг ${step+1} из ${n}</p>${visible}`}${done&&t.answer?`<p><strong>Ответ: ${M(t.answer)}.</strong></p>`:''}</div>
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
const opts=t=>t.options?`<ol>${t.options.map(o=>`<li>${M(o)}</li>`).join('')}</ol>`:'';
const solution=t=>`${list(t.steps,'ol')}<p><strong>Ответ: ${M(t.answer)}.</strong></p>`;
const tag=(r)=>({right:'Верно',wrong:'Неверно',empty:'Без ответа'}[r]);
function controls(t,i,raw=''){
 if(t.mode==='choice')return `<fieldset class="answer choices"><legend>Выбери вариант</legend>${t.options.map((o,j)=>`<label><input type="radio" name="ans-${i}" value="${j+1}" ${String(raw)===String(j+1)?'checked':''}><span>${j+1}. ${f(o)}</span></label>`).join('')}</fieldset>`;
 return `${opts(t)}<div class="answer"><label for="ans-${i}">${t.radical?'Точный ответ с корнем, например 2√3 или 2sqrt(3)':'Ответ: число'}</label><input name="ans-${i}" id="ans-${i}" type="text" ${t.options?'inputmode="numeric"':''} value="${E(raw)}" maxlength="24" autocomplete="off"></div>`;
}
function question(t,i,raw,heading='h3'){
 const id='task-'+i;
 return `<article class="g-card g-task" id="${id}" tabindex="-1"><${heading}>${E(t.topic)}</${heading}>${prose(t.task.split('\n'))}${picture(t)}${notes(t)}${controls(t,i,raw)}</article>`;
}
function practice(){
 const t=Q[at], r=S.checked[at], checked=Object.keys(S.checked).length;
 area.innerHTML=heading('Практика на уроке','Отработка',`Задание ${at+1} из ${Q.length}. Проверено: ${checked}. Можно пропускать задания и возвращаться к ним.`)+
 `<div class="g-nav number-nav">${Q.map((q,i)=>`<button type="button" class="secondary" data-at="${i}" aria-pressed="${i===at}" aria-label="Задание ${q.num}${S.checked[i]?', проверено':''}">${q.num}${S.checked[i]?.ok?' ✓':''}</button>`).join('')}</div><form id="practice-form" novalidate>${question(t,at,S.draft[at])}<div class="toolbar"><button type="submit" class="primary">Проверить</button><button type="button" class="secondary" id="practice-next">${at<Q.length-1?'Дальше':'К итогам'}</button></div><p role="status" id="feedback" class="status">${E(notice||(!r?'':r.ok?'Верно.':'В прошлый раз ответ не совпал.'))}</p></form><details class="g-card hint"><summary>Подсказка</summary><p>${M(t.hint||'Отметь на чертеже данные и назови правило, которое их связывает.')}</p></details>${r?`<details class="g-card hint"><summary>Показать разбор</summary>${solution(t)}</details>`:''}`;
 if(data.excluded)area.insertAdjacentHTML('beforeend',`<details class="g-card hint"><summary>Задача № 1 из источника: почему она не оценивается</summary>${prose(data.excluded.task.split('\n'))}${notes(data.excluded)}${list(data.excluded.steps,'ol')}</details>`);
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
 area.innerHTML=heading('Самостоятельная работа','Выполни домашнюю работу','Сначала вопросы по теории, затем задачи на треугольники. Можно оставить трудное задание и вернуться к нему позже. До завершения ответов и подсказок нет.')+
 `<form id="home-form" novalidate><h3 class="part">Часть 1. Теория и её применение</h3>${Q.slice(0,data.theoryCount).map((q,i)=>question(q,i,S.draft[i],'h4')).join('')}<h3 class="part">Часть 2. Практика</h3>${Q.slice(data.theoryCount).map((q,i)=>question(q,i+data.theoryCount,S.draft[i+data.theoryCount],'h4')).join('')}<div class="toolbar"><button class="primary" type="submit">Завершить и посмотреть итог</button></div><p id="home-feedback" class="status" role="status" tabindex="-1"></p></form>`;
 const form=$('#home-form');
 form.oninput=e=>{const m=/^ans-(\d+)$/.exec(e.target.name||'');if(m){start();S.draft[m[1]]=e.target.value;e.target.removeAttribute('aria-invalid');$('#home-feedback').textContent='';save();}};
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
 <div class="toolbar">${hw?(S.sent?`<p class="sent" role="status">Отправка подтверждена: ${E(S.sent.toLowerCase())}.</p>`:'<button type="button" class="primary" id="open-send">Сдать преподавателю</button>'):'<a class="primary" href="zanyatie-13-dz.html">Открыть домашнюю работу</a><button type="button" class="secondary" data-go="practice">Вернуться к заданиям</button>'}</div></div>
 <section class="g-card"><h3>Разбор по заданиям</h3>${Q.map((t,i)=>`<details class="item-review"><summary>${E(t.topic)}: <strong class="${m.wr[i]}">${tag(m.wr[i])}</strong></summary><p>${M(t.task)}</p>${hw?picture(t):''}${hw?opts(t):''}${hw&&String(S.draft[i]??'').trim()?`<p>Твой ответ: ${M(S.draft[i])}</p>`:''}
 ${hw||m.wr[i]!=='empty'?`${solution(t)}`:''}${hw?`<a href="zanyatie-13.html#${topicLink(t)}">Повторить правило</a>`:`<button type="button" class="secondary" data-return="${i}">К заданию</button>`}</details>`).join('')}</section>`;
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
  const payload={sid:S.sid,test:'ОГЭ за 30 занятий · занятие 13 · № 15: треугольники',name,kind:'домашняя работа',started:S.started,status,progress:(total-m.empty)+'/'+total,score:m.right,max:total,grade:Math.round(100*m.right/total)+'%',minutes:Math.max(0,Math.round((S.ended-S.started)/60000)),bonus:'Верно: '+m.right+'; неверно: '+m.wrong+'; без ответа: '+m.empty,tasks:m.wr.map((v,i)=>(i+1)+({right:'+',wrong:'~',empty:'-'}[v])).join(' '),report:['Статус: '+status+'.','Теория: '+m.count('right',m.wr.slice(0,data.theoryCount))+'/'+data.theoryCount+'. Практика: '+m.count('right',m.wr.slice(data.theoryCount))+'/'+(total-data.theoryCount)+'.',...m.wr.map((v,i)=>'№ '+(i+1)+' · '+Q[i].topic+': '+tag(v).toLowerCase())].join('\n')};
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
if(!hw&&[...data.sections.map(s=>s.id),'route'].includes(location.hash.slice(1)))requestAnimationFrame(()=>focus(location.hash));
})();
