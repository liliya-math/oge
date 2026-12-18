(()=>{
 const q=document.querySelector('#route-data');
 if(!q)return;
 const D=JSON.parse(q.textContent);
 const label={lesson:'Урок',theory:'Теория',home:'Домашняя работа',test:'Тест на время'};
 const wrap=document.createElement('nav');wrap.className='oge-route';wrap.setAttribute('aria-label','Разделы задания № '+D.num);
 const strong=document.createElement('span');strong.className='route-label';strong.textContent='ОГЭ № '+D.num+' · '+D.title;wrap.append(strong);
 const locationFile=location.pathname.split('/').pop();
 for(const kind of ['lesson','theory','home','test']){
  const target=D[kind];if(!target)continue;
  const a=document.createElement('a');a.textContent=label[kind];a.className='button';a.href=target;
  if(target.split('#')[0]===locationFile&&!target.includes('#'))a.setAttribute('aria-current','page');
  if(kind==='theory'&&target.startsWith('#'))a.addEventListener('click',e=>{const b=document.querySelector('#tab-theory');if(b){e.preventDefault();b.click();}});
  wrap.append(a);
 }
 const path=document.querySelector('main > nav');if(path)path.after(wrap);else document.querySelector('main')?.prepend(wrap);
 const native=document.querySelector('#tab-result');if(native)native.textContent='Мой итог';
 const dest=location.hash.slice(1),map={teoriya:'theory',primery:'examples',otrabotka:'practice',itog:'result'};
 if(map[dest])document.querySelector('#tab-'+map[dest])?.click();
 if(locationFile==='zanyatie-05.html'){
  const practice=document.querySelector('#trenirovka');if(!practice)return;
  const saved='lili-oge30-day05-study-checks-v1';
  let marks={};try{marks=JSON.parse(localStorage.getItem(saved)||'{}')||{};}catch{}
  const counts={right:0,wrong:0,empty:0};
  const result=document.createElement('section');result.className='card oge-day5-result';result.id='itog';
  result.innerHTML='<h2>Мой итог</h2><p aria-live="polite"></p><p>Это результат отработки. Он не отправляется преподавателю.</p><div class="actions"><a class="button" href="#trenirovka">Продолжить отработку</a><a class="button primary" href="zanyatie-05-dz.html">Открыть домашнюю работу</a></div>';
  practice.after(result);const bs=[...practice.querySelectorAll('[data-train-check]')];
  const render=()=>{counts.right=bs.filter(b=>marks[b.dataset.trainCheck]==='right').length;counts.wrong=bs.filter(b=>marks[b.dataset.trainCheck]==='wrong').length;counts.empty=bs.length-counts.right-counts.wrong;
   result.querySelector('p').textContent='Верно: '+counts.right+' · Нужно исправить: '+counts.wrong+' · Не проверено: '+counts.empty+'.';};
  for(const b of bs)b.addEventListener('click',()=>{queueMicrotask(()=>{const msg=b.closest('article').querySelector('.feedback')?.textContent||'';
   if(/^Верно\./.test(msg))marks[b.dataset.trainCheck]='right';
   else if(/^(Пока неверно|Значение верное)/.test(msg))marks[b.dataset.trainCheck]='wrong';
   else return;
   try{localStorage.setItem(saved,JSON.stringify(marks))}catch{} render();
  });});render();
  for(const [text,hash] of [['Примеры','#primery'],['Отработка','#trenirovka'],['Мой итог','#itog']]){const a=document.createElement('a');a.className='button';a.href=hash;a.textContent=text;wrap.append(a);}
 }
})();
