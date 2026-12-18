(()=>{
'use strict';
const data=JSON.parse(document.getElementById('course-data').textContent),hw=document.body.dataset.page==='home',Q=data.questions;
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const key=hw?'lilimath-oge20-urok-hw-v1':'lilimath-oge20-urok-lesson-v1', area=$('#panel');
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
function mathMarkup(raw){
 const s=String(raw??'');
 if(!s.includes('/')&&!s.includes('√'))return fractions(s);
 const atom=/[a-z0-9₁₂₃⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ√]/i;
 const sup=/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]/;
 const close=(start,d)=>{
  const left=d===1?'(' : ')',right=d===1?')':'(';
  let n=0;
  for(let i=start;i>=0&&i<s.length;i+=d){
   if(s[i]===left)n++;else if(s[i]===right&&!--n)return i;
  }return -1;
 };
 const cuts=[];
 for(let i=0;i<s.length;i++){
  if(s[i]!=='/'||s[i-1]==='/'||s[i+1]==='/')continue;
  let l=i-1,r=i+1;
  while(s[l]===' ')l--;while(s[r]===' ')r++;
  if(!s[l]||!s[r])continue;
  const le=l,rs=r;
  while(l>=0&&sup.test(s[l]))l--;
  if(s[l]===')'){const j=close(l,-1); if(j<0)continue;l=j;if(s[l-1]==='√')l--;}
  else if(atom.test(s[l]??'!'))while(l>0&&atom.test(s[l-1]))l--;
  else continue;
  if(s[r]==='-'||s[r]==='−')r++;
  if(s[r]==='√'&&s[r+1]==='(')r++;
  if(s[r]==='('){const j=close(r,1);if(j<0)continue;r=j+1;while(sup.test(s[r]??'!'))r++;}
  else if(atom.test(s[r]??'!')){r++;while(atom.test(s[r]??'!'))r++;}
  else continue;
  if(cuts.length&&l<cuts.at(-1).r)continue;
  cuts.push({l,r,a:s.slice(l,le+1),b:s.slice(rs,r)});
 }
 const rad=raw2=>{
  const some=String(raw2);let out='',offset=0;
  for(let i=0;i<some.length;i++){
   if(some[i]!=='√')continue;
   let end=i+1;
   if(some[end]==='('||some[end]==='['){
    const l=some[end],r=l==='('?')':']';let n=1,end2=end+1;
    for(;end2<some.length&&n;end2++){if(some[end2]===l)n++;else if(some[end2]===r)n--;}
    if(!n)end=end2;
   }else while(/[0-9x]/.test(some[end]??'!'))end++;
   if(end===i+1)continue;
   out+=fractions(some.slice(offset,i))+'<span class="radical">√<span>'+mathMarkup(some.slice(i+1,end))+'</span></span>';
   offset=end;i=end-1;
  }
  return out+fractions(some.slice(offset));
 };
 if(!cuts.length)return rad(s);
 let last=0,result='';
 for(const c of cuts){result+=rad(s.slice(last,c.l))+F(rad(c.a),rad(c.b));last=c.r;}
 return result+rad(s.slice(last));
}

const M=mathMarkup;
const N=n=>String(n).replace('-','−');
const fresh=()=>({draft:{},checked:{},finished:false,sent:'',sid:'',started:0,ended:0,name:''});
let S=fresh(), durable=true, busy=false;
try{const val=JSON.parse(localStorage.getItem(key));if(val&&typeof val==='object'&&val.draft&&val.checked){S={...S,...val};}}catch{durable=false}
function save(){try{localStorage.setItem(key,JSON.stringify(S));durable=true;}catch{durable=false}$('#saved').textContent=durable?'Прогресс сохраняется в этом браузере.':'Хранилище недоступно: прогресс сохранится только до закрытия страницы.';}
function start(){if(!S.started){S.started=Date.now();S.sid=crypto.randomUUID?.()||'urok-20-'+S.started+'-'+Math.random().toString(36).slice(2,10)}}
const ids=hw?['home','result']:['theory','examples','practice','result'];
let view=hw?(S.finished?'result':'home'):'theory', ex=0, step=-1, at=0, notice='';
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
function picture(t){return '';}
const list=(v,tag='ul')=>v?.length?`<${tag}>${v.map(x=>'<li>'+M(x)+'</li>').join('')}</${tag}>`:'';
const notes=t=>[t.clarification,t.note].filter(Boolean).map(s=>`<aside class="editor-note"><strong>Уточнение:</strong> ${M(Array.isArray(s)?s.join(' '):s)}</aside>`).join('');
const prose=v=>(v||[]).map(x=>`<p>${M(x)}</p>`).join('');
const printed=(row,alt='Фрагмент оригинальной страницы',full=false)=>{
 const [page,w,h,top,sh]=row, file='num20-p'+page+'.webp';
 return `<figure class="paper-scan"><svg viewBox="0 ${top} ${w} ${sh}" width="${w}" height="${sh}" role="img" aria-label="${E(alt)}"><image href="${file}" width="${w}" height="${h}" x="0" y="0"/></svg>${full?`<figcaption><a href="${file}" target="_blank" rel="noopener">Открыть страницу ${page} крупнее</a></figcaption>`:''}</figure>`;
};
const originalCondition=t=>`<div class="printed-lines">${prose(t.task.split('\n'))}</div>`;
function theory(){
 area.innerHTML=heading('ОГЭ № 20','Теория')+'<section id="route"></section><div class="toolbar"><button class="primary" data-go="examples">Перейти к примерам</button></div>';
 const where=$('#route'),source=$('#exact-theory');
 if(source)where.append(source.content.cloneNode(true));
 for(const group of data.scans){
  const pg=group[0];
  where.insertAdjacentHTML('beforeend',`<details class="g-card paper-theory" id="page-${pg}" ${pg===296?'open':''}><summary>Страница ${pg}</summary>${printed(group,'Оригинал, страница '+pg,true)}
  ${data.exactTheory?.[pg]?.length?`<details class="paper-note"><summary>Текст страницы</summary>${data.exactTheory[pg].map(t=>`<h4>${E(t.title)}</h4>${prose(t.lines)}`).join('')}</details>`:''}</details>`);
 }
 const h=location.hash;if(/^#page-\d+$/.test(h)){const d=$(h);if(d)d.open=true;}
 bindGo();
}
function examples(){
 const t=data.examples[ex],n=t.images.length-1,done=step>=n-1;
 const steps=t.images.slice(1,step+2).map((row,i)=>`<section class="source-step${i===step?' current-step':''}"><h4>Шаг ${i+1}</h4>${printed(row,'Пример '+t.num+', фрагмент решения со страницы '+row[0],false)}</section>`).join('');
 const note=t.note?`<details class="paper-note"><summary>Опечатка в печатном решении</summary><p>${M(t.note)}</p></details>`:'';
 area.innerHTML=heading('','Примеры')+`<div class="g-nav example-nav">${data.examples.map((e,i)=>`<button type="button" class="secondary" data-example="${i}" aria-pressed="${i===ex}" aria-label="${E(e.name)}">${e.num}</button>`).join('')}</div>
 <article class="g-card"><h3 tabindex="-1">${E(t.name)}</h3>${printed(t.images[0],'Условие примера '+t.num+', страница '+t.images[0][0],false)}
 <div class="reveal" id="walk-step" tabindex="-1" aria-live="polite"><h4 class="walk-heading">Решение</h4>${step<0?'<p>Нажми «Далее», чтобы открыть первый шаг решения.</p>':`<p class="eyebrow">Шаг ${step+1} из ${n}</p>${steps}`}${done?note:''}</div>
 <div class="toolbar"><button class="secondary" type="button" id="prev" ${step<0?'disabled':''}>Назад</button><button class="primary" type="button" id="next" ${done?'disabled':''}>Далее</button><button class="secondary" type="button" id="reset-example" ${step<0?'disabled':''}>Начать разбор заново</button></div>
 ${done&&ex+1<data.examples.length?'<button type="button" class="secondary" id="next-example">Следующий пример</button>':''}</article>`;
 const choose=i=>{ex=i;step=-1;examples();focus('.g-card h3')};
 $$('[data-example]').forEach(b=>b.onclick=()=>choose(+b.dataset.example));
 const jump=j=>{step=j;examples();focus('#walk-step')};
 $('#prev').onclick=()=>jump(step-1);$('#next').onclick=()=>jump(step+1);
 $('#reset-example').onclick=()=>jump(-1);$('#next-example')?.addEventListener('click',()=>choose(ex+1));
}
function exactValue(s){
 s=s.toLowerCase().replace(/\s/g,'').replace(/sqrt/g,'√').replace(/[×·]/g,'*').replace(/,/g,'.');
 if(s.length>88||!/^[0-9.()+*/√-]+$/.test(s))return undefined;
 let i=0,depth=0,hasRadical=false;
 function atom(){
   if(++depth>16)throw Error();
   let v;
   const ch=s[i];
   if(ch==='+'||ch==='-'){i++;v=(ch==='-'?-1:1)*atom();}
   else if(ch==='√'){i++;hasRadical=true;let rad=atom();if(rad<0)throw Error();v=Math.sqrt(rad);}
   else if(ch==='('){i++;v=sum();if(s[i++]!==')')throw Error();}
   else{const num=/^(?:\d+(?:\.\d+)?|\.\d+)/.exec(s.slice(i));if(!num||num[0].length>17)throw Error();i+=num[0].length;v=+num[0];}
   depth--;if(!Number.isFinite(v))throw Error();return v;
 }
 function product(){let x=atom();while(i<s.length&&'*/(√'.includes(s[i])){const op=s[i];if(op==='*'||op==='/')i++;const y=atom();x=op==='/'?x/y:x*y;}return x;}
 function sum(){let x=product();while(s[i]==='+'||s[i]==='-'){const op=s[i++];const y=product();x=op==='-'?x-y:x+y;}return x;}
 try{const value=sum();if(i===s.length&&Number.isFinite(value)&&Math.abs(value)<1e11)return {value,hasRadical};}catch{}
}
const words=s=>s.toLowerCase().replace(/\s+/g,' ').replace(/ё/g,'е');
function parseSet(s,mode){
 const z=words(s).replace(/[{}]/g,'').trim();
 if(/^(нет|нет корней|нет решений|пустое множество|∅|0 корней|решений нет|корней нет)$/.test(z))return {named:'none'};
 if(/^(любое число|любые числа|все числа|все действительные числа|r|ℝ)$/.test(z))return {named:'all'};
 let a=z.split(';');
 if(a.length>1&&mode!=='roots'||a.length>15)return undefined;
 let vals=[];
 for(let part of a){
  part=part.trim().replace(/^x\s*=\s*/,'').replace(/¼/g,'(1/4)').replace(/½/g,'(1/2)').replace(/¾/g,'(3/4)');
  const expanded=part.includes('±') && mode==='roots' && part.split('±').length===2?[part.replace('±',part.startsWith('±')?'':'+'),part.replace('±','-')]:[part];
  for(const p of expanded){const v=exactValue(p);if(!v)return undefined;vals.push(v);}
 }
 vals.sort((a,b)=>a.value-b.value);
 if(vals.some((v,i)=>i&&nearly(v.value,vals[i-1].value)))return undefined;
 return {vals};
}
const nearly=(x,y)=>Math.abs(x-y)<=8*Number.EPSILON*Math.max(1,Math.abs(x),Math.abs(y));

function pairs(value){
 const s=String(value??'').trim().replace(/[−–]/g,'-');
 const rx=/\(\s*([^;]*?)\s*;\s*([^;]*?)\s*\)/g;
 const found=Array.from(s.matchAll(rx));
 if(!found.length||s.replace(rx,'').replace(/[\s;,]/g,'')!=='')return;
 const a=found.map(m=>[exactValue(m[1])?.value,exactValue(m[2])?.value]);
 if(a.some(z=>z.includes(undefined)))return;
 a.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 return a;
}
function intervals(value){
 const s=String(value??'').trim().replace(/[−–]/g,'-').replace(/\s/g,'').replace(/\bU\b/g,'∪').replace(/\}\s*;\s*(?=[(\[])/g,'}∪').replace(/([)\]])[;,](?=[(\[{])/g,'$1∪');
 const out=[];
 const bound=(a)=>/^[-+]?(∞|inf)$/i.test(a)?(a.startsWith('-')?-Infinity:Infinity):exactValue(a)?.value;
 const eq=(a,b)=>a===b||Number.isFinite(a)&&Number.isFinite(b)&&nearly(a,b);
 for(const part of s.split('∪')){
  const v=part.match(/^(\[|\()([^;]+);([^;]+)(\]|\))$/);
  if(v){
   const a=bound(v[2]),b=bound(v[3]), left=v[1]==='[',right=v[4]===']';
   if(a===undefined||b===undefined||a>b||eq(a,b)&&!(left&&right)||!Number.isFinite(a)&&left||!Number.isFinite(b)&&right)return;
   out.push([a,b,left,right]);continue;
  }
  const q=part.match(/^\{([^{}]+)\}$/);if(!q)return;
  for(const v of q[1].split(';')){const k=exactValue(v)?.value;if(k===undefined)return;out.push([k,k,true,true]);}
 }
 out.sort((a,b)=>a[0]-b[0]||Number(b[2])-Number(a[2]));
 const union=[];
 for(const q of out){
  const last=union.at(-1);
  if(!last||q[0]>last[1]&&!eq(q[0],last[1])||eq(q[0],last[1])&&!q[2]&&!last[3])union.push(q);
  else if(q[1]>last[1]&&!eq(q[1],last[1])){last[1]=q[1];last[3]=q[3];}
  else if(eq(q[1],last[1]))last[3]=last[3]||q[3];
 }
 return union;
}
function setEqual(a,b){
 return a.length===b.length&&a.every((row,i)=>row.every((v,j)=>{
  const k=b[i][j];return v===k||(typeof v==='number'&&typeof k==='number'&&Number.isFinite(v)&&Number.isFinite(k)&&nearly(v,k));
 }));
}

function normalize(t,v){
 const s=String(v??'').trim().replace(/[−–]/g,'-');
 if(!s)return null;
 if(t.mode==='choice')return /^[1-4]$/.test(s)?s:undefined;
 if(t.mode==='pairs')return pairs(s);
 if(t.mode==='interval')return intervals(s);
 return parseSet(s,t.mode);
}
const isRight=(t,v)=>{
 const a=normalize(t,v),b=normalize(t,t.answer);
 if(t.mode==='choice')return a===b;
 if(!a||!b)return false;
 if(t.mode==='pairs'||t.mode==='interval')return setEqual(a,b);
 if(a.named||b.named)return a.named===b.named;
 return a.vals.length===b.vals.length&&a.vals.every((v,i)=>{
  const w=b.vals[i];return nearly(v.value,w.value)&&(!w.hasRadical||Number.isInteger(w.value)||v.hasRadical);
 });
};
const opts=t=>t.options?`<ol>${t.options.map(o=>`<li>${M(o)}</li>`).join('')}</ol>`:'';
const solution=t=>`${list(t.steps,'ol')}<p><strong>Ответ: ${M(t.options?t.options[Number(t.answer)-1]:t.answer)}.</strong></p>`;
const tag=(r)=>({right:'Верно',wrong:'Неверно',empty:'Без ответа'}[r]);
function controls(t,i,raw=''){
 if(t.mode==='choice')return `<fieldset class="answer choices"><legend>Выбери вариант</legend>${t.options.map((o,j)=>`<label><input type="radio" name="ans-${i}" value="${j+1}" ${String(raw)===String(j+1)?'checked':''}><span>${j+1}. ${M(o)}</span></label>`).join('')}</fieldset>`;
 return `${opts(t)}<div class="answer"><label for="ans-${i}">${t.mode==='pairs'?'Пары вида (x; y); (x; y)':t.mode==='interval'?'Промежутки через ∪, числа через ;':t.mode==='roots'?'Корни через точку с запятой (или «нет»)':'Точный ответ: число, дробь или корень'}</label><input name="ans-${i}" id="ans-${i}" type="text" inputmode="text" value="${E(raw)}" maxlength="180" spellcheck="false" autocomplete="off"></div>`;
}
function question(t,i,raw,heading='h3'){
 const id='task-'+i;
 return `<article class="g-card g-task" id="${id}" tabindex="-1"><${heading}>${E(t.topic)}</${heading}>${originalCondition(t)}${t.reference?'<p class="source-credit">'+E(t.reference)+'</p>':''}${picture(t)}${notes(t)}${controls(t,i,raw)}</article>`;
}
function practice(){
 const t=Q[at], r=S.checked[at], checked=Object.keys(S.checked).length;
 area.innerHTML=heading('Практика на уроке','Отработка',`Задание ${at+1} из ${Q.length}. Проверено: ${checked}. Можно пропускать задания и возвращаться к ним.`)+
 `<div class="g-nav number-nav">${Q.map((q,i)=>`<button type="button" class="secondary" data-at="${i}" aria-pressed="${i===at}" aria-label="Задание ${q.num}${S.checked[i]?', проверено':''}">${q.num}${S.checked[i]?.ok?' ✓':''}</button>`).join('')}</div><form id="practice-form" novalidate>${question(t,at,S.draft[at])}<div class="toolbar"><button type="submit" class="primary">Проверить</button><button type="button" class="secondary" id="practice-next">${at<Q.length-1?'Дальше':'К итогам'}</button></div><p role="status" id="feedback" class="status">${E(notice||(!r?'':r.ok?'Верно.':'В прошлый раз ответ не совпал.'))}</p></form>${r?`<details class="g-card hint"><summary>Показать ответ</summary>${solution(t)}</details>`:''}`;
 data.excluded?.forEach(t=>area.insertAdjacentHTML('beforeend',`<details class="g-card hint"><summary>Задача № ${E(t.num)} из источника: почему она не оценивается</summary>${prose(t.task.split('\n'))}${picture(t)}${notes(t)}${list(t.steps,'ol')}</details>`));
 const goto=i=>{at=i;notice='';practice();focus('#task-'+i)};
 $$('[data-at]').forEach(b=>b.onclick=()=>goto(+b.dataset.at));
 $('#practice-next').onclick=()=>at+1<Q.length?goto(at+1):setView('result');
 $('#practice-form').oninput=e=>{if(e.target.name==='ans-'+at){S.draft[at]=e.target.value;save();}};
 $('#practice-form').onsubmit=e=>{e.preventDefault();const raw=S.draft[at], val=normalize(t,raw);
 if(val==null){notice=val===null?'Введи ответ.':'Проверь формат ответа.';$('#feedback').textContent=notice;return;}
 const ok=isRight(t,raw);S.checked[at]={ok,n:(r?.n||0)+1};save();notice=ok?'Верно.':'Пока неверно. Попробуй ещё раз.';practice();focus('#feedback');};
 $('#feedback').tabIndex=-1;
}
function home(){
 area.innerHTML=heading('Самостоятельная работа','Выполни домашнюю работу','Сначала вопросы по теории, затем задачи по теме. Можно оставить трудное задание и вернуться к нему позже. Задания без номера страницы составлены для закрепления. До завершения ответов и подсказок нет.')+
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
 <div class="toolbar">${hw?(S.sent?`<p class="sent" role="status">Отправка подтверждена: ${E(S.sent.toLowerCase())}.</p>`:'<button type="button" class="primary" id="open-send">Сдать преподавателю</button>'):'<a class="primary" href="urok-20-dz.html">Открыть домашнюю работу</a><button type="button" class="secondary" data-go="practice">Вернуться к заданиям</button>'}</div></div>
 <section class="g-card"><h3>Результаты по заданиям</h3>${Q.map((t,i)=>`<details class="item-review"><summary>${E(t.topic)}: <strong class="${m.wr[i]}">${tag(m.wr[i])}</strong></summary><p>${M(t.task)}</p>${hw?picture(t):''}${hw?opts(t):''}${hw&&String(S.draft[i]??'').trim()?`<p>Твой ответ: ${M(t.options?t.options[Number(S.draft[i])-1]:S.draft[i])}</p>`:''}
 ${hw||m.wr[i]!=='empty'?`${solution(t)}`:''}${hw?`<a href="urok-20.html#${topicLink(t)}">Повторить правило</a>`:`<button type="button" class="secondary" data-return="${i}">К заданию</button>`}</details>`).join('')}</section>`;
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
  const payload={sid:S.sid,test:'ОГЭ за 30 занятий · № 20: уравнения и преобразования выражений',name,kind:'домашняя работа',started:S.started,status,progress:(total-m.empty)+'/'+total,score:m.right,max:total,grade:Math.round(100*m.right/total)+'%',minutes:Math.max(0,Math.round((S.ended-S.started)/60000)),bonus:'Верно: '+m.right+'; неверно: '+m.wrong+'; без ответа: '+m.empty,tasks:m.wr.map((v,i)=>(i+1)+({right:'+',wrong:'~',empty:'-'}[v])).join(' '),report:['Статус: '+status+'.','Теория: '+m.count('right',m.wr.slice(0,data.theoryCount))+'/'+data.theoryCount+'. Практика: '+m.count('right',m.wr.slice(data.theoryCount))+'/'+(total-data.theoryCount)+'.',...m.wr.map((v,i)=>'№ '+(i+1)+' · '+Q[i].topic+': '+tag(v).toLowerCase())].join('\n')};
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
if(!hw&&/^(#route|#original|#page-\d+)$/.test(location.hash))requestAnimationFrame(()=>focus(location.hash));
})();
