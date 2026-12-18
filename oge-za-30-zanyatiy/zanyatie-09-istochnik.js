(function(){
'use strict';
let counter=0;
const E=v=>String(v).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const colors=['#154b89','#9d3e12','#166044','#764187'];
const tick=x=>String(x).replace('-','−');
function value(g,x){
 if(g.fn==='line')return g.k*x+g.b;
 if(g.fn==='quad')return g.a*x*x+g.b*x+g.c;
 if(g.fn==='hyp')return x===0?NaN:g.k/x;
 if(g.fn==='cube')return (g.a??1)*x*x*x;
 if(g.fn==='sqrt')return x<0?NaN:Math.sqrt(x);
}
function graph(defs,options={}){
 const D=Array.isArray(defs)?defs:[defs], [x0,x1,y0,y1]=options.box||D[0].box||[-5,5,-5,5];
 const w=336,h=286,left=40,right=306,top=32,bottom=251;
 const k=Math.min((right-left)/(x1-x0),(bottom-top)/(y1-y0));
 const l=left+(right-left-k*(x1-x0))/2,t=top+(bottom-top-k*(y1-y0))/2;
 const X=x=>+(l+(x-x0)*k).toFixed(2),Y=y=>+(t+(y1-y)*k).toFixed(2);
 const L=X(x0),R=X(x1),T=Y(y1),B=Y(y0),xx=X(0),yy=Y(0);
 const haveX=x0<=0&&x1>=0,haveY=y0<=0&&y1>=0;
 const id='gg-clip-'+(++counter);
 const line=(x,y,x2,y2,prop='')=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" ${prop}/>`;
 let out=`<svg class="gg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${E(options.alt||'Координатный график с осями x и y')}"><defs><clipPath id="${id}"><rect x="${L}" y="${T}" width="${R-L}" height="${B-T}"/></clipPath></defs><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="7" fill="#fff3dc"/><g class="gg-plot-area" clip-path="url(#${id})">`;
 const gx='stroke="#d8c6a9" stroke-width="1"';
 const xs=[],ys=[];
 if(!options.qualitative){
  for(let i=Math.ceil(x0);i<=x1;i++){xs.push(i);if(i!==0)out+=line(X(i),T,X(i),B,gx);}
  for(let i=Math.ceil(y0);i<=y1;i++){ys.push(i);if(i!==0)out+=line(L,Y(i),R,Y(i),gx);}
  out+=`<path d="M${L} ${T}V${B}H${R}" fill="none" stroke="#998469" stroke-width="1.1"/>`;
 }else{
  if(haveX)xs.push(0);if(haveY)ys.push(0);
 }
 const xy='stroke="#393a36" stroke-width="1.6"';
 if(haveX)out+=line(xx,B,xx,T,xy)+`<path d="M${xx-4} ${T+8}L${xx} ${T+1}L${xx+4} ${T+8}" fill="none" ${xy}/>`;
 if(haveY)out+=line(L,yy,R,yy,xy)+`<path d="M${R-8} ${yy-4}L${R-1} ${yy}L${R-8} ${yy+4}" fill="none" ${xy}/>`;
 // Curves, dots and guides stay inside the plot. Text is laid out later in dedicated gutters.
 D.forEach((g,j)=>{
  const c=colors[(j+(options.colorIndex??0))%colors.length];let paths=[];
  let a=g.fn==='sqrt'?Math.max(0,x0):x0,b=x1;
  const ss=g.fn==='hyp'?[[a,Math.min(-0.006,b)],[Math.max(0.006,a),b]]:[[a,b]];
  for(let [L1,R1] of ss){if(R1<=L1)continue;let d='';for(let i=0;i<=500;i++){let x=L1+(R1-L1)*i/500,y=value(g,x);if(!Number.isFinite(y))continue;d+=(d?'L':'M')+X(x)+' '+Y(Math.max(y0-8,Math.min(y1+8,y)));}if(d)paths.push(d);}
  paths.forEach(v=>{out+=`<path d="${v}" fill="none" stroke="${c}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" ${j%2?'stroke-dasharray="7 3"':''}/>`;});
  const mark=options.point;
  for(let p of g.points??[]){if(p[0]<x0||p[0]>x1||p[1]<y0||p[1]>y1)continue;out+=`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3.6" fill="${c}" stroke="#fff3dc" stroke-width="1"/>`;}
  if(mark&&mark[0]>=x0&&mark[0]<=x1&&mark[1]>=y0&&mark[1]<=y1){const [px,py]=mark;out+=line(haveX?xx:L,Y(py),X(px),Y(py),'stroke="#923817" stroke-dasharray="5 4" stroke-width="1.6"')+line(X(px),haveY?yy:B,X(px),Y(py),'stroke="#923817" stroke-dasharray="5 4" stroke-width="1.6"')+`<circle cx="${X(px)}" cy="${Y(py)}" r="6" fill="#973712" stroke="#fff3dc" stroke-width="2"/>`;}
 });
 out+='</g><g class="gg-scale-ticks" fill="none" stroke="#69583f" stroke-width="1">';
 // Use a single regular labeling interval along each axis. Unlabeled minor grid lines still represent one unit.
 const labelStride=d=>Math.max(1,Math.ceil(d/k));
 const useX=xs.filter(i=>i%labelStride(22)===0),useY=ys.filter(i=>i%labelStride(17)===0);
 for(let i of useX)out+=line(X(i),B,X(i),B+4);
 for(let i of useY)out+=line(L-4,Y(i),L,Y(i));
 out+='</g><g class="gg-labels" fill="#342c24">';
 if(haveX)out+=`<text x="${xx}" y="${T-10}" text-anchor="middle" class="gg-axis">y</text>`;
 if(haveY)out+=`<text x="${R+12}" y="${yy+5}" class="gg-axis">x</text>`;
 for(let i of useX)out+=`<text x="${X(i)}" y="${B+19}" text-anchor="middle" class="gg-number">${tick(i)}</text>`;
 for(let i of useY)out+=`<text x="${L-8}" y="${Y(i)+4}" text-anchor="end" class="gg-number">${tick(i)}</text>`;
 return out+'</g></svg>';
}
window.Graphs={graph,value};
})();

(()=>{
'use strict';
const data=JSON.parse(document.getElementById('course-data').textContent),hw=document.body.dataset.page==='home',Q=data.questions;
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const key=hw?'lilimath-oge11-day09-hw-v1':'lilimath-oge11-day09-lesson-v1', area=$('#panel');
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=(a,b)=>`<span class="frac"><span>${a}</span><span>${b}</span></span>`;
const M=s=>E(s).replace(/\{\{([^{}|]+)\|([^{}|]+)\}\}/g,(_,a,b)=>F(a,b)).replace(/([xy])_в/g,'$1<sub>в</sub>').replace(/(−?\([a-z0-9₁₂²−+ ·]+\)|−?\d+|k)\s*\/\s*(\([a-z0-9₁₂²−+ ·]+\)|\d+|x)/gi,(_,a,b)=>F(a,b)).replace('−b/(2a)','−'+F('b','2a')).replace(/√([x\d]+)/g,'<span class="radical">√<span>$1</span></span>');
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
const topicLink=q=>({"Оси координат":"axis","Знаки k и b":"line","Коэффициент гиперболы":"hyper","Знак b у параболы":"para","Коэффициент a параболы":"para","Знаки a и c":"para","График квадратного корня":"other","Сопоставление формул":"route"}[q]||'route');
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
 const letter='АБВ'[i],is=({A:0,B:1,C:2}[opts.mark]===i),p=is||gs.length===1?opts.point:null;
 const figureId=gs.length>1?'График '+letter:'График функции';
 const caption=opts.caption|| (p?'На графике отмечена точка ('+p.map(N).join('; ')+').':is?'Смотрим этот график на текущем шаге.':'Смотри на положение линии относительно осей x и y.');
 return `<figure class="plot ${is?'active':''}">${Graphs.graph(g,{qualitative:opts.qualitative,point:p,colorIndex:i,alt:figureId+'. '+caption})}<figcaption>${gs.length>1?`<span class="letter">${letter}</span>`:''}<span>${E(caption)}</span></figcaption></figure>`;}).join('')}</div>`;
}
const theoryNotes={
 route:['Алгоритм','Назови форму графика, затем найди характерную точку. Для знака достаточно положения графика; для точного значения подставь координаты подходящей точки в формулу.'],
 line:['Как читать k и b','Слева направо прямая поднимается при k > 0 и опускается при k < 0. Точка пересечения с осью y имеет координаты (0; b).'],
 'line-cases':['Два особых случая','Если k = 0, прямая горизонтальна. Если b = 0, она проходит через начало координат; при ненулевом k это график прямой пропорциональности.'],
 hyper:['Квадранты подсказывают знак','При k > 0 ветви в I и III четвертях, при k < 0 — во II и IV. Чтобы найти k по точке графика, умножь её координаты: k = x · y.'],
 para:['Быстрые признаки','Знак a подсказывает направление ветвей. Число c — высота точки пересечения с осью y. Не путай её с высотой вершины.'],
 other:['Откуда начинается график','У графика y = √x начало в (0; 0). Левее оси y точек нет, поскольку под квадратным корнем не бывает отрицательного числа.']
};
const theoryCaptions={
 line:'Прямая возрастает и пересекает ось y выше начала координат.',
 hyper:'Ветви лежат в I и III четвертях: коэффициент k положительный.',
 para:'Парабола раскрыта вверх. Ось симметрии проходит через вершину.',
 other:'График начинается в начале координат и идёт вправо и вверх.'
};
function signCaption(g){
 if(g.fn==='line'){
  if(g.k===0)return 'Горизонтальная прямая: y не меняется.';
  return (g.k>0?'Прямая возрастает':'Прямая убывает')+(g.b===0?' и проходит через (0; 0).':g.b>0?' и пересекает ось y выше нуля.':' и пересекает ось y ниже нуля.');
 }
 if(g.fn==='hyp')return g.k>0?'Ветви в I и III четвертях.':'Ветви во II и IV четвертях.';
 return (g.a>0?'Ветви вверх':'Ветви вниз')+(g.c>0?', пересечение с осью y выше нуля.':', пересечение с осью y ниже нуля.');
}
function theory(){
 area.innerHTML=heading('','Теория')+
 `<div class="g-nav">${data.theory.map(t=>`<a href="#${t.id}">${E(t.name)}</a>`).join('')}</div>
 ${data.theory.map(t=>`<article class="g-card" id="${t.id}" tabindex="-1"><h3>${E(t.name)}</h3>
 ${t.text?.map(v=>'<p>'+M(v)+'</p>').join('')||''}${theoryNotes[t.id]?`<div class="definition"><h4>${E(theoryNotes[t.id][0])}</h4><p>${M(theoryNotes[t.id][1])}</p></div>`:''}${t.formula?`<p class="orig-formula formula-line">${M(t.formula)}</p>`:''}
 ${t.columns?`<div class="orig-matrix">${t.columns.map((c,i)=>`<div><strong>${M(c[0])}</strong>
 ${i===1&&t.mainGraph?`<figure class="orig-graphic">${Graphs.graph(t.mainGraph,{qualitative:true,alt:theoryCaptions[t.id]||t.name})}<figcaption>${E(theoryCaptions[t.id]||t.name)}</figcaption></figure>`:''}
 ${c.slice(1).map(v=>'<p>'+M(v)+'</p>').join('')}</div>`).join('')}</div>`:''}
 ${t.cards?`<div class="orig-signs">${t.cards.map((g,i)=>`<figure class="orig-sign"><p><strong>${M(g.above)}</strong></p><div class="orig-graphic">${Graphs.graph(g.graph,{qualitative:true,colorIndex:i,alt:signCaption(g.graph)})}</div><figcaption>${E(signCaption(g.graph))}</figcaption>${g.below.map(v=>'<p>'+M(v)+'</p>').join('')}</figure>`).join('')}</div>`:''}
 ${t.after?.map(v=>'<p>'+M(v)+'</p>').join('')||''}</article>`).join('')}
 <div class="toolbar"><button class="primary" data-go="examples">Перейти к примерам</button></div>`;
 bindGo();
}
function opts(t){
 const list=t.sourceOptions||t.options;
 return list?`${t.optionsTitle?`<p class="eyebrow">${E(t.optionsTitle)}</p>`:''}<ol class="g-options">${list.map(g=>`<li><span class="formula">${f(g)}</span></li>`).join('')}</ol>`:'';
}
function examples(){
 const t=data.examples[ex], rows=t.steps.filter(z=>!/^Ответ:/i.test(z.body||''));
 const groups=(ex===1||ex===2||ex===5)?[rows.slice(0,3),...rows.slice(3).map(z=>[z])]:ex===0?[[rows[0]],[rows[1]],rows.slice(2)]:rows.map(z=>[z]);
 const steps=groups.flatMap((g,i)=>i<=step?g:[]), s=groups[step]?.at(-1), allSteps=groups.length;
 const stepText=z=>`${z.title?`<h4>${E(z.title)}</h4>`:''}${z.boxTitle?`<strong>${E(z.boxTitle)}</strong>`:''}${z.systems?`<div>${z.systems.map(a=>`<span class="orig-system">${a.map(b=>`<span>${M(b)}</span>`).join('')}</span>`).join('')}</div>`:''}${z.body?`<p class="step-text">${M(z.body)}</p>`:''}`;
 area.innerHTML=heading('','Примеры')+
 `<div class="g-nav example-nav">${data.examples.map((e,i)=>`<button type="button" class="secondary" data-example="${i}" aria-pressed="${i===ex}">${E(e.name)}</button>`).join('')}</div>
 <article class="g-card"><h3 tabindex="-1">${E(t.name)}</h3><span class="orig-note">${E(t.sourcePages)}</span>
 ${t.task?`<p>${M(t.task)}</p>`:''}${t.graphs?.length>1?'<p class="eyebrow">ГРАФИКИ</p>':''}${picture(t.graphs,{qualitative:t.qualitative,point:s?.point,mark:s?.mark})}${opts(t)}
 ${t.instruction?`<p>${M(t.instruction)}</p>`:''}${t.note?`<p class="orig-note">${M(t.note)}</p>`:''}
 <div class="reveal" id="walk-step" tabindex="-1" aria-live="polite">${s?`<p class="eyebrow">${t.supplement?'Дополнительный разбор':'Решение.'} • ${step+1} из ${allSteps}</p>${steps.map(stepText).join('')}${step===allSteps-1?`<p class="formula-line"><strong>Ответ: ${M(t.answer)}.</strong></p>`:''}`:'<p>Нажми «Далее», чтобы открыть первый ход решения.</p>'}</div>
 <div class="toolbar"><button class="secondary" type="button" id="prev" ${step<0?'disabled':''}>Назад</button><button class="primary" type="button" id="next" ${step>=allSteps-1?'disabled':''}>Далее</button><button class="secondary" type="button" id="reset-example" ${step<0?'disabled':''}>Начать разбор заново</button></div>
 ${step>=allSteps-1&&ex+1<data.examples.length?'<button type="button" class="secondary" id="next-example">Следующий пример</button>':''}</article>`;
 const choose=i=>{ex=i;step=-1;examples();focus('.g-card h3')};
 $$('[data-example]').forEach(b=>b.onclick=()=>choose(+b.dataset.example));
 const jump=(n)=>{step=n;examples();focus('#walk-step')};
 $('#prev').onclick=()=>jump(step-1);
 $('#next').onclick=()=>jump(step+1);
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
const sourceInstruction=t=>t.instruction?`<p>${M(t.instruction)}</p>`:'';
function controls(t,i,raw=''){
 if(t.mode==='choice')return `<fieldset class="answer choices"><legend>Выбери вариант</legend>${t.options.map((o,j)=>`<label><input type="radio" name="ans-${i}" value="${j+1}" ${String(raw)===String(j+1)?'checked':''}><span>${j+1}. ${f(o)}</span></label>`).join('')}</fieldset>${sourceInstruction(t)}`;
 return `${opts(t)}${sourceInstruction(t)}<div class="answer"><label for="ans-${i}">${t.options?'Ответ: три цифры без пробелов, в порядке АБВ':'Ответ: число'}</label><input name="ans-${i}" id="ans-${i}" type="text" ${t.options?'inputmode="numeric"':''} value="${E(raw)}" maxlength="24" autocomplete="off"></div>`;
}
// Keep persistent indices append-only. The printed order is only a view.
const questionOrder=Q.map((_,i)=>i);
if(!hw)questionOrder.sort((a,b)=>(Q[a].orig??Infinity)-(Q[b].orig??Infinity)||a-b);
const shownNumber=i=>questionOrder.indexOf(i)+1;
function question(t,i,raw,heading='h3'){
 const id='task-'+i;
 return `<article class="g-card g-task" id="${id}" tabindex="-1"><${heading}>${shownNumber(i)}. ${E(t.topic)}</${heading}>${t.orig?`<p class="orig-note">В источнике: № ${t.orig}</p>`:''}<p>${M(t.task)}</p>${t.graphs?.length>1?'<p class="eyebrow">ГРАФИКИ</p>':''}${picture(t.graphs,{qualitative:t.qualitative})}${controls(t,i,raw)}${t.erratum?'<p class="trap"><strong>Примечание к источнику:</strong> '+M(t.erratum)+'</p>':''}</article>`;
}
function practice(){
 const t=Q[at], r=S.checked[at], checked=Q.filter((_,i)=>S.checked[i]).length;
 area.innerHTML=heading('','Задачи для самостоятельного решения',`Задание ${shownNumber(at)} из ${Q.length}. Проверено: ${checked}. Можно пропускать задания и возвращаться к ним.`)+
 `<div class="g-nav number-nav">${questionOrder.map((i,pos)=>`<button type="button" class="secondary" data-at="${i}" aria-pressed="${i===at}" aria-label="Задание ${pos+1}${S.checked[i]?', проверено':''}">${pos+1}${S.checked[i]?.ok?' ✓':''}</button>`).join('')}</div><form id="practice-form" novalidate>${question(t,at,S.draft[at])}<div class="toolbar"><button type="submit" class="primary">Проверить</button><button type="button" class="secondary" id="practice-next">${shownNumber(at)<Q.length?'Дальше':'К итогам'}</button></div><p role="status" id="feedback" class="status">${E(notice||(!r?'':r.ok?'Верно.':'В прошлый раз ответ не совпал.'))}</p></form><details class="g-card hint"><summary>Подсказка</summary><p>${M(t.hint)}</p></details>${r?`<details class="g-card hint"><summary>Показать разбор</summary><p>${M(t.explanation)}</p></details>`:''}`;
 const goto=i=>{at=i;notice='';practice();focus('#task-'+i)};
 $$('[data-at]').forEach(b=>b.onclick=()=>goto(+b.dataset.at));
 $('#practice-next').onclick=()=>shownNumber(at)<Q.length?goto(questionOrder[shownNumber(at)]):setView('result');
 $('#practice-form').oninput=e=>{if(e.target.name==='ans-'+at){S.draft[at]=e.target.value;save();}};
 $('#practice-form').onsubmit=e=>{e.preventDefault();const raw=S.draft[at], val=normalize(t,raw);
 if(val==null){notice=val===null?'Введи ответ.':t.options&&t.mode!=='choice'?'Нужны три разные цифры 1, 2 и 3.':'Проверь формат ответа.';$('#feedback').textContent=notice;return;}
 const ok=isRight(t,raw);S.checked[at]={ok,n:(r?.n||0)+1};save();notice=ok?'Верно.':'Пока неверно. Можно открыть подсказку и попробовать ещё раз.';practice();focus('#feedback');};
 $('#feedback').tabIndex=-1;
}
function home(){
 area.innerHTML=heading('Самостоятельная работа','Выполни домашнюю работу','Сначала вопросы по теории, затем задачи с графиками. Можно оставить трудное задание и вернуться к нему позже. До завершения ответов и подсказок нет.')+
 `<form id="home-form" novalidate><h3 class="part">Часть 1. Теория и её применение</h3>${Q.slice(0,data.theoryCount).map((q,i)=>question(q,i,S.draft[i],'h4')).join('')}<h3 class="part">Часть 2. Практика с графиками</h3>${Q.slice(data.theoryCount).map((q,i)=>question(q,i+data.theoryCount,S.draft[i+data.theoryCount],'h4')).join('')}<div class="toolbar"><button class="primary" type="submit">Завершить и посмотреть итог</button></div><p id="home-feedback" class="status" role="status" tabindex="-1"></p></form>`;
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
 <div class="toolbar">${hw?(S.sent?`<p class="sent" role="status">Отправка подтверждена: ${E(S.sent.toLowerCase())}.</p>`:'<button type="button" class="primary" id="open-send">Сдать преподавателю</button>'):'<a class="primary" href="zanyatie-09-dz.html">Открыть домашнюю работу</a><button type="button" class="secondary" data-go="practice">Вернуться к заданиям</button>'}</div></div>
 <section class="g-card"><h3>Разбор по заданиям</h3>${questionOrder.map(i=>{const t=Q[i];return `<details class="item-review"><summary>${shownNumber(i)}. ${E(t.topic)}${!hw&&t.orig?' (№ '+t.orig+' в источнике)':''}: <strong class="${m.wr[i]}">${tag(m.wr[i])}</strong></summary><p>${M(t.task)}</p>${hw?picture(t.graphs,{qualitative:t.qualitative}):''}${hw?opts(t):''}${hw&&String(S.draft[i]??'').trim()?`<p>Твой ответ: ${M(S.draft[i])}</p>`:''}
 ${hw||m.wr[i]!=='empty'?`<p>${M(t.explanation)}</p>`:''}${hw?`<a href="zanyatie-09.html#${topicLink(t.topic)}">Повторить правило</a>`:`<button type="button" class="secondary" data-return="${i}">К заданию</button>`}</details>`;}).join('')}</section>`;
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
  const payload={sid:S.sid,test:'ОГЭ за 30 занятий · занятие 9 · № 11: функции и графики',name,kind:'домашняя работа',started:S.started,status,progress:(total-m.empty)+'/'+total,score:m.right,max:total,grade:Math.round(100*m.right/total)+'%',minutes:Math.max(0,Math.round((S.ended-S.started)/60000)),bonus:'Верно: '+m.right+'; неверно: '+m.wrong+'; без ответа: '+m.empty,tasks:m.wr.map((v,i)=>(i+1)+({right:'+',wrong:'~',empty:'-'}[v])).join(' '),report:['Статус: '+status+'.','Теория: '+m.count('right',m.wr.slice(0,data.theoryCount))+'/'+data.theoryCount+'. Практика: '+m.count('right',m.wr.slice(data.theoryCount))+'/'+(total-data.theoryCount)+'.',...m.wr.map((v,i)=>'№ '+(i+1)+' · '+Q[i].topic+': '+tag(v).toLowerCase())].join('\n')};
  try{
   const url='__EXISTING_REPORT_ENDPOINT__';
   const resp=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000),referrerPolicy:'no-referrer'});
   if(!resp.ok||(await resp.text()).trim().toLowerCase()!=='ok')throw Error('not confirmed');
   S.sent=status;save();sd.close();result();focus('#panel-title');
  }catch{$('#send-feedback').textContent='Подтверждение не получено. Итог сохранён здесь. Можно повторить отправку.';}
  finally{busy=false;el.forEach(x=>x.disabled=false)}
 };
}
render();
if(!hw&&/^#(?:axis|line|hyper|para|other|lab|route)$/.test(location.hash))requestAnimationFrame(()=>focus(location.hash));
})();
