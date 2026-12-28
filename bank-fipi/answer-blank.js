(()=>{'use strict';
const cellsFor=(single,len)=>single?1:Math.max(8,len);
const normal=v=>v.replace(/[−–—]/g,'-').replace(/\./g,',').replace(/\s/g,'');
document.querySelectorAll('form.answer[data-key]').forEach(form=>{
 const input=form.querySelector('input[type=text]');if(!input)return;
 const single=form.classList.contains('fipi-choice-form'),digits=form.dataset.answerKind==='digits';
 const rowLabel=input.id && [...form.querySelectorAll('label')].find(l=>l.htmlFor===input.id);
 const wrap=document.createElement('div');wrap.className='fipi-blank-wrap';
 const surface=document.createElement('span');surface.className='fipi-blank'+(single?'':' fipi-blank--number');
 const row=document.createElement('div');row.className='fipi-blank-row';
 const minus=single||digits?null:document.createElement('button');
 if(minus){minus.type='button';minus.className='fipi-blank-minus';minus.textContent='−';minus.setAttribute('aria-label','Поставить или убрать минус в начале ответа');minus.setAttribute('aria-pressed','false');}
 const visual=document.createElement('span');visual.className='fipi-blank-cells';visual.setAttribute('aria-hidden','true');
 const note=document.createElement('small');note.className='fipi-blank-note';note.id=input.id+'-blank-note';note.textContent=digits?'Впиши '+form.dataset.key.length+' цифры подряд без пробелов и других знаков.':single?'Впиши номер варианта одной цифрой.':'Начни с первой клетки. Цифры, минус и запятая занимают по одной клетке. Кнопка «−» ставит или убирает минус.';
 input.setAttribute('aria-describedby',([input.getAttribute('aria-describedby'),note.id].filter(Boolean)).join(' '));
 input.classList.add('fipi-blank-input');
 if(single)input.maxLength=1;
 input.before(wrap);if(rowLabel){rowLabel.classList.add('fipi-blank-label');wrap.append(rowLabel);}
 wrap.append(row,note);row.append(surface);if(minus)row.append(minus);surface.append(visual,input);form.classList.add('fipi-blank-ready');
 const radios=single?[...form.querySelectorAll('input[type=radio]')]:[];
 function sync(){
   const raw=input.value, at=input.selectionStart??raw.length, end=input.selectionEnd??at;
   const val=single?raw.replace(/\s/g,'').slice(0,1):digits?raw:normal(raw);
   if(val!==raw){input.value=val;const k=single?val.length:normal(raw.slice(0,at)).length;input.setSelectionRange(k,k);}
   const caret=input.selectionStart??val.length,to=input.selectionEnd??caret, sel=document.activeElement===input;
   const n=cellsFor(single,val.length);
   while(visual.children.length<n){const cell=document.createElement('span');cell.className='fipi-blank-cell';visual.append(cell);}
   while(visual.children.length>n)visual.lastElementChild.remove();
   [...visual.children].forEach((cell,i)=>{
     cell.textContent=(val[i]||'').replace('-','−');cell.toggleAttribute('data-caret',sel&&i===Math.min(caret,n-1));cell.toggleAttribute('data-selected',sel&&i>=caret&&i<to);
   });
   if(minus)minus.setAttribute('aria-pressed',String(val.startsWith('-')));
   radios.forEach(r=>{r.checked=val===r.dataset.choice;});
 }
 if(minus){
   minus.addEventListener('mousedown',event=>event.preventDefault());
   minus.addEventListener('click',()=>{
     const val=normal(input.value), had=val.startsWith('-');
     const next=had?val.slice(1):'-'+val.replace(/^\+/,'');
     if(input.maxLength>=0&&next.length>input.maxLength)return;
     input.value=next;
     // The click is a real user gesture, so a phone can also open its keyboard here.
     input.focus({preventScroll:true});input.setSelectionRange(next.length,next.length);
     input.dispatchEvent(new Event('input',{bubbles:true}));
   });
 }
 input.addEventListener('input',sync);input.addEventListener('focus',sync);input.addEventListener('blur',sync);input.addEventListener('select',sync);input.addEventListener('keyup',sync);
 input.addEventListener('click',event=>{if(event.detail!==1){sync();return;}const bounds=visual.getBoundingClientRect(), slots=visual.children.length;
  if(bounds.width>0){const i=Math.max(0,Math.min(input.value.length,Math.floor((event.clientX-bounds.left)/(bounds.width/slots))));input.setSelectionRange(i,i);}
  sync();
 });
 form.addEventListener('submit',sync,true);
 document.querySelector('[data-reset]')?.addEventListener('click',()=>queueMicrotask(sync));
 sync();
});
})();