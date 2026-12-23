(()=>{'use strict';
const cards=[...document.querySelectorAll('.t[id]')].filter(c=>c.querySelector('h2')), title=document.querySelector('h1');
if(!cards.length||!title)return;
const nav=document.createElement('section');nav.className='fipi-controls';nav.setAttribute('aria-label','Управление тренажёром');
nav.innerHTML='<div class="fipi-row"><label>Задание <select data-task></select></label><button class="secondary" type="button" data-step="-1">Назад</button><button class="primary" type="button" data-step="1">Далее</button><button class="secondary" type="button" data-list aria-pressed="false">Все задания</button></div><div class="fipi-picks" role="group" aria-label="Быстрый переход к заданию"></div><p data-position></p><p data-result role="status" tabindex="-1" hidden></p>';
const $=s=>nav.querySelector(s), select=$('[data-task]'), pos=$('[data-position]'), result=$('[data-result]'), previous=$('[data-step="-1"]'), next=$('[data-step="1"]');
const summaryButton=document.querySelector('[data-summary]'),resetButton=document.querySelector('[data-reset]'),progress=document.querySelector('[data-fipi-progress]'),percent=document.querySelector('[data-fipi-percent]'),fill=document.querySelector('#progress-fill');
const scope='lilimath.fipi.trainer.v1:'+location.pathname.split('/').pop();
const allowed=new Set(['correct','wrong','done','again']);let data={}, i=0, list=false;
try{const v=JSON.parse(localStorage.getItem(scope)||'{}');if(v&&typeof v==='object'){data=Object.fromEntries(Object.entries(v).filter(([id,state])=>cards.some(c=>c.id===id)&&allowed.has(state)));}}catch{}
const save=()=>{try{localStorage.setItem(scope,JSON.stringify(data))}catch{}};
const titles=cards.map((c,j)=>{const code=c.querySelector('h2').textContent.match(/\b[A-F0-9]{6}\b/i)?.[0];return '№ '+(j+1)+(code?' · '+code:'')});
const stateText={correct:'Верно',wrong:'Пока неверно',done:'Выполнено',again:'На повторение'};
const readHash=()=>{let v=location.hash.slice(1);try{v=decodeURIComponent(v)}catch{}return cards.findIndex(c=>c.id===v||c.querySelector('h2')?.textContent.match(/\b[A-F0-9]{6}\b/i)?.[0].toUpperCase()===v.toUpperCase()&&/^[A-F0-9]{6}$/i.test(v))};
const options=cards.map((card,j)=>{const o=document.createElement('option');o.value=String(j);o.textContent=titles[j];select.append(o);return o});
const status=cards.map(c=>{const s=document.createElement('span');s.className='fipi-badge';s.hidden=true;c.querySelector('h2').append(' ',s);return s});
const count=()=>{const stat={correct:0,wrong:0,done:0,again:0};for(const v of Object.values(data))if(allowed.has(v))stat[v]++;return stat};
const showResult=()=>{const n=count();result.textContent='Верно по автопроверке: '+n.correct+' · Неверно: '+n.wrong+' · Отмечено вручную: '+n.done+' · На повторение: '+n.again+' · Без отметки: '+(cards.length-n.correct-n.wrong-n.done-n.again)+'.';};
const picks=$('.fipi-picks');let pickStamp='';const drawPicks=()=>{const small=window.matchMedia('(max-width:699px)').matches;const limit=small?5:9;const shown=cards.length<=(small?12:30)?cards.map((_,j)=>j):[...new Set([0,...Array.from({length:limit},(_,k)=>Math.min(Math.max(0,i-Math.floor(limit/2)),cards.length-limit)+k),cards.length-1])].sort((a,b)=>a-b);const sig=shown.map(j=>j+':'+(data[cards[j].id]||'')).join(',')+'i'+i;if(sig===pickStamp)return;pickStamp=sig;const frag=document.createDocumentFragment();let prev=-1;for(const j of shown){if(j-prev>1){const d=document.createElement('span');d.className='skip-range';d.textContent='…';d.setAttribute('aria-hidden','true');frag.append(d)}const b=document.createElement('button');b.type='button';b.dataset.pick=String(j);b.textContent=String(j+1);b.setAttribute('aria-label','Задание '+(j+1)+(data[cards[j].id]?', '+stateText[data[cards[j].id]]:''));b.title=titles[j];if(j===i)b.setAttribute('aria-current','step');if(data[cards[j].id])b.classList.add('is-marked');frag.append(b);prev=j}picks.replaceChildren(frag)};
const draw=()=>{drawPicks();cards.forEach((c,j)=>{c.hidden=!list&&j!==i;const state=data[c.id];status[j].hidden=!state;status[j].textContent=state?stateText[state]:'';options[j].textContent=titles[j]+(state?' · '+stateText[state]:'')});select.value=String(i);previous.disabled=i===0;next.disabled=i===cards.length-1;pos.textContent='Задание '+(i+1)+' из '+cards.length;const listButton=$('[data-list]');listButton.textContent=list?'По одному':'Все задания';listButton.setAttribute('aria-pressed',String(list));const marked=Object.keys(data).length,pct=Math.round(marked*100/cards.length); if(progress)progress.textContent='Отмечено '+marked+' из '+cards.length;if(percent)percent.textContent=pct+'%';if(fill)fill.style.width=pct+'%';if(!result.hidden)showResult()};
const go=(n,focus=false,writeHash=true)=>{if(n<0||n>=cards.length)return;i=n;if(writeHash)try{history.replaceState(null,'','#'+encodeURIComponent(cards[i].id))}catch{}draw();if(focus){const h=cards[i].querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true});if(list)cards[i].scrollIntoView({block:'start'});else nav.scrollIntoView({block:'nearest'});}};
const mark=(c,state)=>{data[c.id]=state;save();draw()};
const makeButton=(label,action)=>{const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=label;b.addEventListener('click',action);return b};
cards.forEach(c=>{const form=c.querySelector('form.answer[data-key]'),input=form?.querySelector('input:not([type=radio])');
if(form&&input&&Number.isFinite(Number(form.dataset.key))&&form.dataset.key.trim()){form.addEventListener('submit',()=>{const s=input.value.trim().replace(/^−/,'-').replace(',','.');if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))return;const n=Number(s);if(Number.isFinite(n))mark(c,Math.abs(n-Number(form.dataset.key))<1e-9?'correct':'wrong')});return}
const raw=document.createElement('div'),line=document.createElement('p');raw.className='fipi-manual';line.textContent=c.querySelector('details')?'Реши на бумаге, затем сверь ход решения и отметь результат.':'Реши на бумаге и отметь выполнение. У этой карточки нет проверенного ключа для автопроверки.';
const row=document.createElement('div');row.className='fipi-row';row.append(makeButton(c.querySelector('details')?'Сверено, получилось':'Отметить выполненным',()=>mark(c,'done')),makeButton('На повторение',()=>mark(c,'again')));raw.append(line,row);c.append(raw)});
const jump=document.querySelector('.jump');if(jump){jump.hidden=true}
const top=document.querySelector('.wrap>.nav')||document.querySelector('.wrap>.route-progress')||title.closest('.page-heading')||title;top.after(nav);picks.addEventListener('click',e=>{const b=e.target.closest('button[data-pick]');if(b)go(Number(b.dataset.pick),true)});const pickMedia=matchMedia('(max-width:699px)');pickMedia.addEventListener?.('change',drawPicks);
select.addEventListener('change',()=>go(Number(select.value),true));previous.addEventListener('click',()=>go(i-1,true));next.addEventListener('click',()=>go(i+1,true));
$('[data-list]').addEventListener('click',()=>{list=!list;draw()});
summaryButton.addEventListener('click',()=>{result.hidden=!result.hidden;summaryButton.setAttribute('aria-expanded',String(!result.hidden));if(!result.hidden){showResult();result.focus()}});
resetButton.addEventListener('click',()=>{if(Object.keys(data).length&&!confirm('Сбросить отметки в этом разделе?'))return;data={};save();cards.forEach(c=>{c.querySelectorAll('.answer input').forEach(x=>x.value='');c.querySelectorAll('.status').forEach(x=>x.textContent='');c.querySelectorAll('details').forEach(d=>d.open=false)});result.hidden=true;summaryButton.setAttribute('aria-expanded','false');list=false;go(0,true)});
window.addEventListener('hashchange',()=>{const n=readHash();if(n>=0)go(n,true,false)});
const start=readHash();go(start<0?0:start,false,false);if(start>=0)requestAnimationFrame(()=>cards[i].scrollIntoView({block:'nearest'}));
})();

/* Reuse the lesson's graph-paper overlay on archive task pages only. */
(() => {
  if (!/\/bank-fipi\/n\d[\w-]*\.html$/.test(location.pathname) || !document.querySelector('.t[id]')) return;
  const title = document.querySelector('h1');
  if (!title || document.getElementById('lili-ppr-show')) return;
  title.insertAdjacentHTML('afterend', '<div class="lili-ppr-trigger"><button id="lili-ppr-show" type="button" aria-controls="lili-ppr-board" aria-expanded="false">Лист в клетку</button></div>');
  const button = document.getElementById('lili-ppr-show');
  const cssURL = '/assets/lesson-paper.css?v=5', jsURL = '/assets/lesson-paper.js?v=5';
  if (!document.querySelector('link[href="' + cssURL + '"]')) {
    const style = document.createElement('link'); style.rel = 'stylesheet'; style.href = cssURL;
    document.head.append(style);
  }
  if (document.getElementById('lili-ppr-board')) return;
  button.disabled = true;
  const existing = document.querySelector('script[src="' + jsURL + '"]');
  const script = existing || document.createElement('script');
  script.addEventListener('load', () => { button.disabled = !document.getElementById('lili-ppr-board'); }, {once:true});
  script.addEventListener('error', () => { button.textContent = 'Лист не загрузился'; button.title = 'Обнови страницу и попробуй снова'; }, {once:true});
  if (!existing) { script.src = jsURL; document.head.append(script); }
})();
