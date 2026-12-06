const SHEET_URL='https://script.google.com/macros/s/AKfycbyJKYatO3xdOpYJ1WZzszbxqMnOWZ30lsfr5HH7Y23svvX6iqjNNbIUR-RCUeZ8pB15/exec';
const app=document.querySelector('#app');
const KEY='lili:'+D.key;
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch{};
if(!S||!Array.isArray(S.r)||S.version!==1)S={version:1,name:'',sid:Date.now().toString(36)+Math.random().toString(36).slice(2),i:0,r:D.tasks.map(()=>({tries:0,hint:false,status:'',answers:[],idea:''})),done:false};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function math(){}
function same(raw,t){if(t.kind==='choice')return raw===t.a;const v=String(raw).trim().replace(/[−–—]/g,'-').replace(',','.');if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v))return false;return Number.isFinite(+v)&&Math.abs(+v-Number(t.a.replace(',','.')))<1e-9}

function logo(){return `<span class="lockup"><svg width="28" height="28" viewBox="0 0 64 64" role="img" aria-label="25/25"><rect x="2" y="2" width="60" height="60" rx="19" fill="#1747c9"/><text x="32" y="27" text-anchor="middle" font-family="-apple-system,Inter,sans-serif" font-weight="800" font-size="18" fill="#f3ece2">25</text><rect x="15" y="32" width="34" height="3.4" rx="1.7" fill="#f2905e"/><text x="32" y="53" text-anchor="middle" font-family="-apple-system,Inter,sans-serif" font-weight="800" font-size="18" fill="#f3ece2">25</text></svg><span class="lw">lili<i>.</i>math</span></span>`}
const mark={ok:'ok',wrong:'bad',unknown:'idk',idea:'th'};
const elapsed=()=>Math.max(0,Math.round((Date.now()-(S.started||Date.now()))/1000));
const fmtT=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function topbar(){return `<div class="top"><div class="toprow">${logo()}<div class="sp"></div><span class="pill">решено <strong>${S.r.filter(r=>r.status==='ok').length}/${D.tasks.length}</strong></span><span class="pill"><strong id="tmr">${fmtT(elapsed())}</strong></span></div><div class="track" style="grid-template-columns:repeat(${D.tasks.length},1fr)" aria-hidden="true">${D.tasks.map((t,i)=>`<span class="${mark[S.r[i].status]||(i===S.i&&!S.done?'cur':'')}"></span>`).join('')}</div></div>`}
setInterval(()=>{const t=document.querySelector('#tmr');if(t)t.textContent=fmtT(elapsed())},1000);


function start(){
app.innerHTML=`<section class="card"><div class="kick">7 класс · ДЗ · День ${D.no}</div><h1>${esc(D.topic.split(' ')[0])} <span>${esc(D.topic.split(' ').slice(1).join(' '))}</span></h1><p class="lead">${esc(D.title)}</p><label class="note" for="name">Имя и фамилия</label><div class="irow"><input class="field" id="name" placeholder="Например, Мария Иванова" autocomplete="name" value="${esc(S.name)}"><button class="btn" id="go">Начать</button></div><div id="message" aria-live="polite"></div></section>`;
 document.querySelector('#go').onclick=()=>{const n=document.querySelector('#name').value.trim();if(!n){document.querySelector('#message').textContent='Введите имя и фамилию.';return}S.name=n;S.started=S.started||Date.now();save();S.done?finish(false):render()};
 document.querySelector('#name').onkeydown=e=>{if(e.key==='Enter')document.querySelector('#go').click()};math();
}
function send(){
 const report=D.tasks.map((t,i)=>({n:t.n,level:t.level,status:S.r[i].status,tries:S.r[i].tries,hint:S.r[i].hint,answers:S.r[i].answers,idea:S.r[i].idea}));
 const ok=S.r.filter(r=>r.status==='ok').length;
 const payload={sid:S.sid,test:document.title,name:S.name,kind:'ДЗ',started:S.started,status:S.done?'завершено':'в процессе',progress:S.r.filter(r=>r.status).length+'/'+D.tasks.length,score:ok,max:D.tasks.length,grade:Math.round(100*ok/D.tasks.length)+'%',minutes:Math.round((Date.now()-S.started)/60000),tasks:report.map(t=>t.n+': '+t.status).join('; '),report:JSON.stringify(report)};
 try{fetch(SHEET_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),keepalive:true}).then(()=>{S.sent=true;save()}).catch(()=>{S.sent=false;save()})}catch{}
}
function render(msg=''){
 if(S.i>=D.tasks.length){finish();return}
 const t=D.tasks[S.i],r=S.r[S.i];

 app.innerHTML=topbar()+`<article class="card"><div class="thead"><div class="num">${t.n}</div><div><div class="part">${t.level===1?'Теория':'Практика'} · ${S.i%5+1} из 5</div></div></div><div class="stmt"><p>${t.q}</p></div><div class="ans">${r.status?'':t.kind==='number'?'<div class="irow"><input aria-label="Ответ" class="field" id="answer" inputmode="decimal" autocomplete="off" placeholder="Ответ"><button class="btn" id="check">Проверить</button></div>':`<div class="answer-options" role="radiogroup" aria-label="Варианты ответа">${t.options.map((a,i)=>`<label class="answer-option"><input type="radio" name="choice" value="${i}"><span>${a}</span></label>`).join('')}</div><div class="irow"><button class="btn" id="check">Проверить</button></div>`}${r.hint?`<div class="hints"><div class="hint"><small>Подсказка</small>${t.h}</div></div>`:''}<div id="feedback" class="fb ${msg==='Верно.'?'ok':'neu'}" aria-live="polite" ${!msg&&!r.status?'hidden':''}>${msg||(r.status?'Ответ записан. Разберём решение на занятии.':'')}</div>${r.status?`<button class="btn next" id="next">${S.i===D.tasks.length-1?'Смотреть результат':'Дальше'}</button>`:`<div class="alts">${!r.hint?'<button class="chip" id="hint">Подсказка</button>':'<button id="hint" hidden disabled></button>'}<button class="chip" id="showIdea">Есть идея, но дальше никак</button><button class="chip" id="skip">Не знаю, как решать</button></div><div id="ideaPane" hidden><textarea id="idea" aria-label="Моя идея" placeholder="Напиши, что ты пробовал(а) и где застрял(а)">${esc(r.idea)}</textarea><div class="irow"><div class="sp"></div><button class="btn" id="ideaSave">Записать и дальше</button></div></div>`}</div></article>`;

 math();
 if(r.status){document.querySelector('#next').onclick=()=>{S.i++;save();render()};return}
 document.querySelector('#showIdea').onclick=()=>{document.querySelector('#ideaPane').hidden=false;};
 document.querySelector('#check').onclick=()=>{
 let raw;if(t.kind==='number')raw=document.querySelector('#answer').value;else{const n=document.querySelector('input[name=choice]:checked');if(n)raw=t.options[+n.value]}
 if(raw==null||!String(raw).trim()){document.querySelector('#feedback').hidden=false;document.querySelector('#feedback').textContent='Сначала введите ответ или выберите вариант.';return}
 if(t.kind==='number'&&!/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(raw.trim().replace(/[−–—]/g,'-'))){document.querySelector('#feedback').hidden=false;document.querySelector('#feedback').textContent='Нужно одно конечное число. Например: −0,5.';return}
 r.tries++;r.answers.push(raw);
 if(same(raw,t)){r.status='ok';save();send();render('Верно.');return}
 if(r.tries>=2){r.status='wrong';save();send();render('Ответ записан. Разберём на занятии.');return}
 save();document.querySelector('#feedback').hidden=false;document.querySelector('#feedback').textContent='Пока не совпало. Проверьте решение: осталась одна попытка.';
 };
 const input=document.querySelector('#answer');if(input)input.onkeydown=e=>{if(e.key==='Enter')document.querySelector('#check').click()};
 document.querySelector('#hint').onclick=()=>{const a=document.querySelector('#answer');const v=a?.value;r.hint=true;save();render();if(v!=null)document.querySelector('#answer').value=v};
 document.querySelector('#skip').onclick=()=>{r.status='unknown';save();send();render('Отмечено. Разберём на занятии.')};
 document.querySelector('#ideaSave').onclick=()=>{const v=document.querySelector('#idea').value.trim();if(!v){document.querySelector('#feedback').hidden=false;document.querySelector('#feedback').textContent='Запишите вашу идею или используйте «Не знаю».';return}r.idea=v;r.status='idea';save();send();render('Идея записана. Разберём на занятии.')};
}

function finish(transmit=true){
 S.done=true;save();if(transmit)send();const ok=S.r.filter(r=>r.status==='ok').length;
 const weak=D.tasks.filter((t,i)=>S.r[i].status!=='ok');
 const blk=k=>{const all=D.tasks.filter(t=>t.level===k);const good=all.filter(t=>S.r[t.n-1].status==='ok').length;const pc=Math.round(100*good/all.length);return `<div class="blk"><div class="h">${k===1?'Теория':'Практика'}<b>${pc}%</b></div><div class="bar"><i style="width:${pc}%"></i></div><div class="h"><span>${good} из ${all.length}</span></div></div>`};
 app.innerHTML=topbar()+`<article class="card"><div class="rhead"><div class="kick">${esc(S.name)}, работа завершена</div><div class="big">${Math.round(ok/D.tasks.length*100)}<span style="font-size:.4em">%</span></div><div class="quiet">верно: ${ok} из ${D.tasks.length} · время ${fmtT(elapsed())}</div></div><div class="cells">${D.tasks.map((t,i)=>`<div class="cell ${mark[S.r[i].status]||''}">${t.n}</div>`).join('')}</div><div class="legend"><span><i style="background:var(--mint)"></i>верно</span><span><i style="background:var(--miss)"></i>не сошлось</span><span><i style="background:var(--amber)"></i>была идея</span><span><i style="background:#6f625a"></i>не знаю</span></div><div class="blocks">${[1,2].map(blk).join('')}</div><div class="weak"><div class="kick" style="margin:0">Что подтянуть</div><p>${weak.length?'Задания для разбора: '+weak.map(t=>t.n).join(', '):'Всё решено. Подтягивать нечего.'}</p></div><div class="send"><p class="quiet">Получение результата таблицей проверяет преподаватель.</p><button class="btn" id="retrySend">Повторить отправку</button><button class="btn ghost" id="reset">Начать заново</button></div></article>`;
 document.querySelector('#retrySend').onclick=()=>{send();document.querySelector('#retrySend').textContent='Запрос отправлен повторно'};
 document.querySelector('#reset').onclick=()=>{if(confirm('Удалить сохранённые ответы этой работы и начать заново?')){localStorage.removeItem(KEY);location.reload()}};math();
}
window.homeworkCheck=same;
S.name?(S.done?finish(false):render()):start();
