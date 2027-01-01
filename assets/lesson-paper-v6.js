/* Graph paper for lili.math. Local notebooks only; no account or network API. */
(()=>{if(window.LiliMathNotation||document.querySelector('script[data-lili-math-notation]'))return;const s=document.createElement('script');s.src='/assets/math-notation.js?v=2';s.dataset.liliMathNotation='1';s.async=true;document.head.append(s);})();
(()=>{
'use strict';
const trigger=document.getElementById('lili-ppr-show');
if(!trigger||document.getElementById('lili-ppr-board'))return;
const S=960,H=1560,K=2,BASE_W=720,BASE_H=1170,MAX_PAGES=100,MAX_FILE=32*1024*1024;
const palette=['#203b45','#2b3d2b','#42678f','#8a5d10','#a34f1e'];
const shapes=['l','a','o'];
const clamp=(v,min,max)=>Math.min(Math.max(v,min),Math.max(min,max));
const context=location.pathname;
const oldPrefix='lili.paper.lesson.1:'+context+':';
const recoveryPrefix='lili.paper.recovery.2:'+encodeURIComponent(context)+':';
const uuid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const tabId=uuid();
const $=id=>document.getElementById('lili-ppr-'+id);
const clone=x=>JSON.parse(JSON.stringify(x));
const fmtErr=(err)=>err?.name==='QuotaExceededError'?'Память браузера заполнена.':err?.message==='conflict'?'Тетрадь изменилась в другой вкладке.':'Не удалось сохранить тетрадь.';
const unknownColor=c=>palette.includes(c)?c:palette[0];
function validateStroke(a,legacy=false){
 if(!a||!['p','e','l','a','o'].includes(a.t)||!Array.isArray(a.p)||!a.p.length||a.p.length%2||
    (shapes.includes(a.t)&&a.p.length!==4)||a.p.length>200000||
    !a.p.every(v=>Number.isFinite(v)&&Math.abs(v)<1000000)||
    (!legacy&&!palette.includes(a.c)))throw Error('Повреждён штрих');
 return {t:a.t,c:unknownColor(a.c),p:a.p.slice()};
}
function validatePages(pages,legacy=false){
 if(!Array.isArray(pages)||!pages.length||pages.length>MAX_PAGES)throw Error('Некорректное число листов');
 let size=0,count=0;
 return pages.map(p=>{
  if(!Array.isArray(p))throw Error('Повреждён лист');
  count+=p.length;if(count>100000)throw Error('Слишком много штрихов');
  return p.map(a=>{const s=validateStroke(a,legacy);size+=s.p.length;if(size>2000000)throw Error('Слишком много точек');return s});
 });
}
function validateBackup(raw){
 if(typeof raw!=='string'||raw.length>MAX_FILE)throw Error('Файл слишком большой');
 const p=JSON.parse(raw);
 if(!p||p.format!=='lili-paper-notebook'||p.version!==2)throw Error('Это не резервная копия листа');
 const pages=validatePages(p.pages);
 return {pages,page:Number.isInteger(p.page)&&p.page>=0&&p.page<pages.length?p.page:0};
}
function backupOf(n){return {format:'lili-paper-notebook',version:2,pages:n.pages,page:n.page}}
function newDoc(pages=[[]],page=0,label='Новая тетрадь'){return {key:context+'\n'+uuid(),context,label,pages,page,rev:0,updated:Date.now()}}
let db=null, dbUnavailable=false;
function openDB(){
 return new Promise((resolve,reject)=>{
  if(!globalThis.indexedDB){reject(Error('IndexedDB unavailable'));return}
  let done=false;const finish=(f,v)=>{if(!done){done=true;clearTimeout(timer);f(v)}};
  let req;
  const timer=setTimeout(()=>finish(reject,Error('Storage timeout')),4000);
  try{req=indexedDB.open('lili-paper-notebooks',2)}catch(e){finish(reject,e);return}
  req.onupgradeneeded=()=>{
   const base=req.result;
   const st=base.objectStoreNames.contains('notebooks')?req.transaction.objectStore('notebooks'):base.createObjectStore('notebooks',{keyPath:'key'});if(!st.indexNames.contains('context'))st.createIndex('context','context');
  };
  req.onerror=()=>finish(reject,req.error);req.onblocked=()=>finish(reject,Error('Storage blocked'));
  req.onsuccess=()=>{if(done){req.result.close();return}const base=req.result;base.onversionchange=()=>base.close();finish(resolve,base)};
 });
}
function readAll(){
 return new Promise((resolve,reject)=>{
  if(!db){resolve([]);return}
  try{const tx=db.transaction('notebooks','readonly'),req=tx.objectStore('notebooks').index('context').getAll(context);
   req.onsuccess=()=>resolve(req.result.map(n=>({key:n.key,label:typeof n.label==='string'?n.label:'Тетрадь',updated:n.updated||0})));
   req.onerror=()=>reject(req.error);tx.onabort=()=>reject(tx.error);
  }catch(e){reject(e)}
 });
}
function readDoc(key){
 return new Promise((resolve,reject)=>{
  if(!db){reject(Error('Storage unavailable'));return}
  try{const tx=db.transaction('notebooks','readonly'),req=tx.objectStore('notebooks').get(key);
   req.onsuccess=()=>{const r=req.result;try{if(!r||r.context!==context||!Number.isInteger(r.rev)||r.rev<1)throw Error('Тетрадь недоступна');const pages=validatePages(r.pages);resolve({...r,pages,page:clamp(Number.isInteger(r.page)?r.page:0,0,pages.length-1)})}catch(e){reject(e)}};
   req.onerror=()=>reject(req.error);tx.onabort=()=>reject(tx.error);
  }catch(e){reject(e)}
 });
}
/* Actual revision compare and write occur in one IndexedDB read/write transaction. */
function writeDoc(record,expected){
 return new Promise((resolve,reject)=>{
  if(!db){reject(Error('Storage unavailable'));return}
  let conflict=false;
  try{
   const tx=db.transaction('notebooks','readwrite'),st=tx.objectStore('notebooks'),req=st.get(record.key);
   req.onsuccess=()=>{const old=req.result;if((old?.rev||0)!==expected||(old&&old.context!==context)){conflict=true;tx.abort();return}
    try{st.put({...record,rev:expected+1,updated:Date.now()})}catch{tx.abort()};
   };
   tx.oncomplete=()=>resolve(expected+1);
   tx.onabort=()=>reject(conflict?Error('conflict'):tx.error||Error('Transaction aborted'));
   tx.onerror=()=>{}; // onabort is the single error path
  }catch(e){reject(e)}
 });
}
function recoveryKey(n){return recoveryPrefix+encodeURIComponent(n.key)+':'+tabId}
function journal(n){
 try{localStorage.setItem(recoveryKey(n),JSON.stringify({backup:backupOf(n),updated:Date.now()}));return true}
 catch{return false}
}
function clearJournal(n){try{localStorage.removeItem(recoveryKey(n))}catch{}}
function recoveries(){
 const out=[];
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(recoveryPrefix))continue;try{const r=JSON.parse(localStorage.getItem(k));const x=validateBackup(JSON.stringify(r.backup));out.push({key:k,...x,updated:r.updated||0})}catch{}}}catch{}
 return out.sort((a,b)=>b.updated-a.updated);
}
function getOld(){
 let found=false,damaged=false, pageCount=1,selected=0;const pages=[];
 try{
  const header=localStorage.getItem(oldPrefix+'pages');
  if(header!==null){found=true;try{const v=JSON.parse(header);if(!Number.isInteger(v.count)||v.count<1||v.count>MAX_PAGES)throw Error();pageCount=v.count;selected=clamp(Number.isInteger(v.page)?v.page-1:0,0,pageCount-1)}catch{damaged=true}}
  // Only scan the old graph-paper namespace. Discover orphaned numbered sheets.
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);if(!k?.startsWith(oldPrefix))continue;
   const suffix=k.slice(oldPrefix.length),mm=/^sheet:(\d+):(?:n|\d+)$/.exec(suffix);
   if(mm&&+mm[1]>=2&&+mm[1]<=MAX_PAGES){found=true;pageCount=Math.max(pageCount,+mm[1])}
   if(suffix==='n'||/^\d+$/.test(suffix))found=true;
  }
  for(let n=1;n<=pageCount;n++){
   const pre=n===1?oldPrefix:oldPrefix+'sheet:'+n+':',p=[];let count=0;
   const raw=localStorage.getItem(pre+'n');
   if(raw!==null){const v=Number(raw);if(Number.isInteger(v)&&v>=0&&v<=50000)count=v;else damaged=true}
   else{
    // Count is missing, but the old implementation may have written completed strokes.
    while(count<50000&&localStorage.getItem(pre+count)!==null)count++;
    if(count)damaged=true;
   }
   for(let j=0;j<count;j++){try{p.push(validateStroke(JSON.parse(localStorage.getItem(pre+j)),true))}catch{damaged=true}}
   pages.push(p);
  }
  return found?{pages:validatePages(pages,true),page:selected,damaged}:null;
 }catch{return found?{pages:[[]],page:0,damaged:true,unreadable:true}:null}
}
document.body.insertAdjacentHTML('beforeend',`
<section id="lili-ppr-board" aria-label="Рабочий лист" hidden>
 <div class="bar" id="lili-ppr-titlebar"><strong id="lili-ppr-drag" tabindex="0" title="Перетащи окно или используй стрелки клавиатуры">⠿ Лист в клетку</strong><button id="lili-ppr-full" type="button" aria-pressed="false" aria-label="На весь экран">⛶</button><button id="lili-ppr-hide" type="button" aria-label="Скрыть лист, сохранив записи">Скрыть</button></div>
 <div class="paper-notebooks">
  <label for="lili-ppr-notebook" class="paper-label">Тетрадь</label>
  <select id="lili-ppr-notebook" aria-label="Открыть локальную тетрадь"><option value="">Выбрать тетрадь</option></select>
  <button type="button" id="lili-ppr-newbook">Новая</button><button type="button" id="lili-ppr-rename">Название</button><button type="button" id="lili-ppr-copybook" title="Открыть копию отдельной тетрадью">Копия</button>
  <button type="button" id="lili-ppr-legacy" hidden>Прежние записи</button><button type="button" id="lili-ppr-recover" hidden>Восстановить копию</button>
  <small>Тетради хранятся только в этом браузере, не в кабинете ученика.</small>
 </div>
 <div class="tools" role="group" aria-label="Инструменты">
  <button type="button" id="lili-ppr-pen" aria-pressed="true">Перо</button><button type="button" id="lili-ppr-erase" aria-pressed="false">Ластик</button><button type="button" id="lili-ppr-undo" title="Отменить последнее действие">↶ Отмена</button><button type="button" id="lili-ppr-redo" title="Вернуть последнее действие">↷ Повтор</button>
  <span class="lili-paper-palette" role="group" aria-label="Цвет пера"></span>
  <div class="paper-geom" role="group" aria-label="Чертёж"><button type="button" data-paper-tool="h" aria-pressed="false">Рука</button><button type="button" data-paper-tool="l" aria-pressed="false">Отрезок</button><button type="button" data-paper-tool="a" aria-pressed="false">Стрелка</button><button type="button" data-paper-tool="o" aria-pressed="false">Окружность</button><label><input type="checkbox" class="paper-snap"> К узлам сетки</label><label title="Игнорировать касания пальцами во время письма"><input type="checkbox" id="lili-ppr-penonly"> Только перо</label></div>
  <div class="paper-pages" role="group" aria-label="Листы"><button type="button" data-paper-page="prev" aria-label="Предыдущий лист">‹</button><span aria-live="polite"></span><button type="button" data-paper-page="next" aria-label="Следующий лист">›</button><button type="button" data-paper-page="new">Новый лист</button></div>
  <div class="paper-export"><button type="button" id="lili-ppr-png">PNG листа</button><button type="button" id="lili-ppr-pdf">PDF всех листов</button><button type="button" id="lili-ppr-backup">Сохранить JSON</button><button type="button" id="lili-ppr-import">Открыть JSON</button><input id="lili-ppr-file" type="file" accept=".json,application/json" hidden></div>
 </div>
 <div class="sheet"><div class="paper" id="lili-ppr-paper"><canvas id="lili-ppr-ink" width="1920" height="3120" aria-label="Лист для письма пером, мышью или пальцем">Для рукописных записей нужен браузер с поддержкой canvas.</canvas></div><div class="paper-empty" id="lili-ppr-empty">Выбери тетрадь или создай новую.</div></div>
 <div class="foot"><span aria-live="polite" id="lili-ppr-status">Выбери тетрадь</span><div class="paper-zoom" role="group" aria-label="Масштаб листа"><button id="lili-ppr-zoomout" type="button" aria-label="Меньше масштаб">−</button><button id="lili-ppr-fit" type="button" title="Уместить по ширине">100%</button><button id="lili-ppr-zoomin" type="button" aria-label="Больше масштаб">+</button></div><button id="lili-ppr-grip" aria-label="Перетяни, чтобы изменить размер окна" title="Изменить размер окна">⤡</button></div>
</section>
`);
const box=$('board'),ink=$('ink'),ctx=ink.getContext('2d'),paper=$('paper'),sheet=box.querySelector('.sheet'),tools=box.querySelector('.tools');
if(!ctx){box.remove();return}
const swatches=box.querySelector('.lili-paper-palette');
for(let i=0;i<palette.length;i++){
 const b=document.createElement('button');b.type='button';b.dataset.inkColor=palette[i];b.style.setProperty('--ink-swatch',palette[i]);b.setAttribute('aria-label',['Тёмные чернила','Хвойный','Синий','Золотой','Терракотовый'][i]);b.title=b.getAttribute('aria-label');swatches.append(b);
}
const geom=[...tools.querySelectorAll('[data-paper-tool]')],snap=tools.querySelector('.paper-snap'),pageNav=tools.querySelector('.paper-pages'),prev=pageNav.querySelector('[data-paper-page="prev"]'),next=pageNav.querySelector('[data-paper-page="next"]'),add=pageNav.querySelector('[data-paper-page="new"]'),pageLabel=pageNav.querySelector('span');
const svgNS='http://www.w3.org/2000/svg',ghost=document.createElementNS(svgNS,'svg'),guide=document.createElementNS(svgNS,'path');
ghost.setAttribute('viewBox','0 0 '+S+' '+H);ghost.setAttribute('aria-hidden','true');ghost.setAttribute('class','paper-ghost');guide.setAttribute('fill','none');guide.setAttribute('stroke-width','2.8');guide.setAttribute('stroke-linecap','round');ghost.append(guide);paper.append(ghost);
let totalStrokes=0,totalNumbers=0;let doc=null,undoFuture=[],color=palette[0],tool='p',active=null,hand=null,pid=null,pos=null,zoom=1,full=false,loading=false,exporting=false;
let dirty=false,saving=false,conflict=false,journalOK=false,lastSavedRev=0,pending=null;
let memoryBooks=new Map(),initial=null;
const say=(s,error=false)=>{if($('status').textContent!==s)$('status').textContent=s;$('status').classList.toggle('warn',error)};
function currentLog(){return doc?doc.pages[doc.page]:[]}
function buttons(){
 const off=!doc||loading||exporting;
 for(const el of [$('pen'),$('erase'),$('png'),$('pdf'),$('backup'),$('rename'),$('copybook'),...geom,...swatches.children,snap,$('penonly')])el.disabled=off;
 $('undo').disabled=off||active!==null||!currentLog().length;$('redo').disabled=off||active!==null||!undoFuture.length;
 prev.disabled=off||doc.page<=0;next.disabled=off||doc.page>=doc.pages.length-1;add.disabled=off||doc.pages.length>=MAX_PAGES;
 pageLabel.textContent=doc?'Лист '+(doc.page+1)+' из '+doc.pages.length:'Нет тетради';
 $('empty').hidden=!!doc;paper.hidden=!doc;
 $('notebook').disabled=loading||exporting;$('newbook').disabled=loading||exporting;$('import').disabled=loading||exporting;$('legacy').disabled=loading||exporting;$('recover').disabled=loading||exporting;
 if(exporting){$('png').disabled=true;$('pdf').disabled=true;$('backup').disabled=true}
}
function mode(t){
 tool=t;ink.classList.toggle('paper-hand',t==='h');
 for(const b of geom)b.setAttribute('aria-pressed',String(t===b.dataset.paperTool));
 for(const b of swatches.children)b.setAttribute('aria-pressed',String(t==='p'&&b.dataset.inkColor===color));
 $('pen').setAttribute('aria-pressed',String(t==='p'));$('erase').setAttribute('aria-pressed',String(t==='e'));
}
function piece(g,t,x,y,u,v,c){
 const w=t==='e'?20:2.8;g.globalCompositeOperation=t==='e'?'destination-out':'source-over';g.fillStyle=g.strokeStyle=unknownColor(c);g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();if(x===u&&y===v){g.arc(x,y,w/2,0,Math.PI*2);g.fill()}else{g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
}
function shapePath(t,p){
 const [x,y,u,v]=p,dx=u-x,dy=v-y,d=Math.hypot(dx,dy);if(!d)return '';
 if(t==='o')return 'M '+(x+d)+' '+y+' A '+d+' '+d+' 0 1 0 '+(x-d)+' '+y+' A '+d+' '+d+' 0 1 0 '+(x+d)+' '+y;
 let path='M '+x+' '+y+' L '+u+' '+v;
 if(t==='a'){const a=Math.atan2(dy,dx),w=Math.min(18,d*.43),c=Math.PI/6;path+=' M '+(u-w*Math.cos(a-c))+' '+(v-w*Math.sin(a-c))+' L '+u+' '+v+' L '+(u-w*Math.cos(a+c))+' '+(v-w*Math.sin(a+c))}return path;
}
function drawShape(g,a){
 const d=shapePath(a.t,a.p);if(!d)return;g.globalCompositeOperation='source-over';g.strokeStyle=unknownColor(a.c);g.lineWidth=2.8;g.lineCap=g.lineJoin='round';g.stroke(new Path2D(d));
}
function drawLog(g,log,scale){
 g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,S,H);
 for(const a of log){if(shapes.includes(a.t)){drawShape(g,a);continue}const p=a.p;piece(g,a.t,p[0],p[1],p[0],p[1],a.c);for(let i=2;i<p.length;i+=2)piece(g,a.t,p[i-2],p[i-1],p[i],p[i+1],a.c)}
 g.globalCompositeOperation='source-over';
}
function paint(){drawLog(ctx,currentLog(),K);buttons()}
function coord(e){
 const r=ink.getBoundingClientRect();return [Math.round(clamp((e.clientX-r.left)*S/r.width,0,S)*10)/10,Math.round(clamp((e.clientY-r.top)*H/r.height,0,H)*10)/10];
}
function shapePoint(e){return coord(e).map((v,i)=>clamp(snap.checked?Math.round(v/24)*24:v,0,i?H:S))}
function shapeEnd(e){const q=shapePoint(e);active.p.splice(2,2,...q);guide.setAttribute('stroke',active.c);guide.setAttribute('d',shapePath(active.t,active.p))}
function append(e){
 const [x,y]=coord(e),p=active.p,u=p[p.length-2],v=p[p.length-1];if(u===x&&v===y)return;if(p.length>=200000||totalNumbers+p.length+2>2000000)return;
 piece(ctx,active.t,u??x,v??y,x,y,active.c);p.push(x,y);
}
function finish(){
 if(!active)return;
 const a=active;active=null;pid=null;guide.removeAttribute('d');
 if(!doc){paint();return}
 if(shapes.includes(a.t)){if(!shapePath(a.t,a.p)){buttons();return}drawShape(ctx,a)}
 if(a.p.length){if(totalStrokes>=100000||totalNumbers+a.p.length>2000000){paint();say('Тетрадь заполнена. Начни новую или сделай копию JSON.',true);return}currentLog().push({t:a.t,c:a.c,p:a.p});totalStrokes++;totalNumbers+=a.p.length;undoFuture=[];markDirty()}
 buttons();
}
function cancelActive(){active=null;pid=null;guide.removeAttribute('d');paint()}
ink.onpointerdown=e=>{
 if(!doc||loading||exporting||hand||(e.button!==0&&e.button!==5&&e.buttons!==32))return;
 if(tool!=='h'&&(totalStrokes>=100000||totalNumbers>=1999998)){say('Тетрадь заполнена. Начни новую.',true);return}
 if($('penonly').checked&&e.pointerType!=='pen'&&tool!=='h')return;
 if(pid!==null){if(active?.pointerType==='touch'&&e.pointerType==='pen'){cancelActive()}else return}
 if(!e.isPrimary&&e.pointerType!=='pen')return;
 e.preventDefault();
 if(tool==='h'&&e.button===0){hand={id:e.pointerId,x:e.clientX,y:e.clientY,l:sheet.scrollLeft,t:sheet.scrollTop};try{ink.setPointerCapture(e.pointerId)}catch{}ink.classList.add('paper-drag');return}
 pid=e.pointerId;const t=e.button===5||e.buttons===32?'e':tool;
 active={t,c:color,p:[],pointerType:e.pointerType};try{ink.setPointerCapture(pid)}catch{}
 if(shapes.includes(t)){const q=shapePoint(e);active.p.push(...q,...q)}else append(e);
 buttons();
};
ink.onpointermove=e=>{
 if(hand?.id===e.pointerId){e.preventDefault();sheet.scrollLeft=hand.l+hand.x-e.clientX;sheet.scrollTop=hand.t+hand.y-e.clientY;return}
 if(e.pointerId!==pid||!active)return;e.preventDefault();
 if(shapes.includes(active.t)){shapeEnd(e);return}const evs=e.getCoalescedEvents?.()||[];evs.forEach(append);append(e);
};
function endHand(e){if(hand?.id===e.pointerId){hand=null;ink.classList.remove('paper-drag')}}
ink.onpointerup=e=>{endHand(e);if(e.pointerId===pid&&active){if(shapes.includes(active.t))shapeEnd(e);else append(e);finish()}};
ink.onpointercancel=ink.onlostpointercapture=e=>{endHand(e);if(e.pointerId===pid)finish()};
ink.oncontextmenu=e=>e.preventDefault();
for(const b of swatches.children)b.onclick=()=>{color=b.dataset.inkColor;mode('p')};$('pen').onclick=()=>mode('p');$('erase').onclick=()=>mode('e');for(const b of geom)b.onclick=()=>mode(b.dataset.paperTool);
$('undo').onclick=()=>{if(doc&&!active&&currentLog().length){const a=currentLog().pop();undoFuture.push(a);totalStrokes--;totalNumbers-=a.p.length;markDirty();paint()}};
$('redo').onclick=()=>{if(doc&&!active&&undoFuture.length){const a=undoFuture.pop();currentLog().push(a);totalStrokes++;totalNumbers+=a.p.length;markDirty();paint()}};
function snapshot(){return clone(doc)}
function markDirty(){
 if(!doc)return;
 dirty=true;doc.updated=Date.now();journalOK=journal(doc);
 if(!db||conflict){say(conflict?'Тетрадь изменена в другой вкладке. Сохрани JSON или новую копию.':journalOK?'Резерв сохранён локально. Скачай JSON.':'Не сохранено. Скачай JSON.',true);memoryBooks.set(doc.key,snapshot());return}
 pending=snapshot();say(journalOK?'Сохраняю…':'Сохраняю… Резерв недоступен',!journalOK);pump();
}
async function pump(){
 if(saving||!pending||!db||conflict)return;
 saving=true;
 while(pending&&!conflict){
  const n=pending;pending=null;
  try{
   lastSavedRev=await writeDoc(n,lastSavedRev);
   if(doc&&doc.key===n.key)doc.rev=lastSavedRev;
   if(!pending){
    dirty=false;memoryBooks.delete(n.key);clearJournal(n);say('Сохранено в браузере');
   }
  }catch(e){
   if(e?.message==='conflict')conflict=true;
   // Keep the latest in-memory document and its journal. No further writes to a conflicted revision.
   pending=null;dirty=true;say(fmtErr(e)+' Сохрани JSON или новую копию.',true);
  }
 }
 saving=false;
}
async function settle(){
 finish();while(saving)await new Promise(r=>setTimeout(r,25));
 if(dirty&&doc){
  if(!confirm('Есть несохранённые изменения. Сначала скачай JSON, если нужно сохранить их. Перейти к другой тетради, не удаляя резервную копию?'))return false;
  memoryBooks.set(doc.key,snapshot());
 }
 return true;
}
async function refreshList(){
 const selected=doc?.key||'',select=$('notebook');let list=[];
 try{list=await readAll()}catch{}
 const seen=new Set(list.map(x=>x.key));
 for(const n of memoryBooks.values()){if(!seen.has(n.key))list.push({key:n.key,label:n.label,updated:n.updated})}
 if(doc){const item=list.find(n=>n.key===doc.key);if(item){item.label=doc.label;item.updated=doc.updated}else list.push({key:doc.key,label:doc.label,updated:doc.updated})}
 list.sort((a,b)=>b.updated-a.updated);
 select.replaceChildren(new Option('Выбрать тетрадь',''));
 for(const n of list){select.add(new Option(n.label,n.key))}
 select.value=selected;
 const old=getOld(),recover=recoveries();
 $('legacy').hidden=!old;$('recover').hidden=!recover.length;
 return {list,old,recover};
}
function useDoc(n){
 doc=n;totalStrokes=0;totalNumbers=0;for(const p of n.pages)for(const a of p){totalStrokes++;totalNumbers+=a.p.length}undoFuture=[];dirty=false;conflict=false;pending=null;lastSavedRev=n.rev||0;
 guide.removeAttribute('d');sheet.scrollTop=sheet.scrollLeft=0;paint();
 say(n.rev?'Записи восстановлены':'Новая тетрадь');
}
async function createNotebook(pages=[[]],page=0,label){
 if(loading||exporting||!await settle()||loading||exporting)return false;
 loading=true;buttons();
 try{
  const n=newDoc(validatePages(pages,true),clamp(page,0,pages.length-1),label||'Тетрадь '+new Date().toLocaleString('ru-RU',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}));
  useDoc(n);memoryBooks.set(n.key,snapshot());markDirty();
  while(saving)await new Promise(r=>setTimeout(r,25));
  await refreshList();
  return !dirty||journalOK;
 }finally{loading=false;buttons();layout()}
}
$('newbook').onclick=()=>createNotebook();
$('copybook').onclick=async()=>{if(!doc)return;finish();const old=snapshot();if(!confirm('Сохранить текущие записи отдельной тетрадью?'))return;await createNotebook(old.pages,old.page,'Копия тетради')};
$('notebook').onchange=async()=>{
 if(loading)return;const key=$('notebook').value;
 if(!key){$('notebook').value=doc?.key||'';return}
 if(key===doc?.key)return;
 if(!await settle()){$('notebook').value=doc?.key||'';return}
 loading=true;buttons();
 try{
  const draft=memoryBooks.get(key),n=draft||await readDoc(key);
  useDoc(clone(n));if(draft||!n.rev)markDirty();
 }catch(e){say('Не удалось открыть выбранную тетрадь. Другие записи не затронуты.',true)}
 finally{loading=false;await refreshList();buttons();layout()}
};
$('rename').onclick=async()=>{
 if(!doc)return;const label=prompt('Название тетради (только в этом браузере)',doc.label);
 if(label===null)return;const name=label.trim().slice(0,80);if(!name)return;
 doc.label=name;markDirty();await refreshList();
};
$('legacy').onclick=async()=>{
 const old=getOld();if(!old)return;
 if(old.unreadable){say('Прежние записи не читаются. Исходные данные не изменены.',true);return}
 const note=old.damaged?' Часть старой записи повреждена: будут скопированы все читаемые штрихи.':'';
 if(!confirm('Скопировать прежние записи в отдельную тетрадь? Старые записи останутся на месте.'+note))return;
 try{await createNotebook(old.pages,old.page,'Прежние записи')}catch{say('Не удалось восстановить старую тетрадь. Исходные данные сохранены.',true)}
};
$('recover').onclick=async()=>{
 const list=recoveries();if(!list.length){await refreshList();return}
 const choice=list.length===1?1:Number(prompt('Найдено резервных копий: '+list.length+'. Введи номер (1 — самая свежая).', '1'));
 if(!Number.isInteger(choice)||choice<1||choice>list.length)return;
 const r=list[choice-1];if(!confirm('Открыть копию отдельной тетрадью? Существующие тетради не будут перезаписаны.'))return;
 try{const ok=await createNotebook(r.pages,r.page,'Восстановленная копия');if(ok&&db&&!dirty){try{localStorage.removeItem(r.key)}catch{}}await refreshList()}catch{say('Не удалось восстановить копию. Она не удалена.',true)}
};
function changePage(n){
 if(!doc||n<0||n>=doc.pages.length)return;finish();doc.page=n;undoFuture=[];sheet.scrollTop=sheet.scrollLeft=0;paint();markDirty();
}
prev.onclick=()=>changePage(doc.page-1);next.onclick=()=>changePage(doc.page+1);
add.onclick=()=>{if(doc&&doc.pages.length<MAX_PAGES){finish();doc.pages.push([]);changePage(doc.pages.length-1)}};
function setZoom(next,anchor=true){
 finish();const old=zoom;zoom=clamp(next,.25,2.5);
 const x=anchor?(sheet.scrollLeft+sheet.clientWidth/2)/old:sheet.clientWidth/2/zoom;
 const y=anchor?(sheet.scrollTop+sheet.clientHeight/2)/old:sheet.clientHeight/2/zoom;
 paper.style.setProperty('--paper-w',BASE_W*zoom+'px');paper.style.setProperty('--paper-h',BASE_H*zoom+'px');paper.style.setProperty('--paper-cell',18*zoom+'px');
 $('fit').textContent=Math.round(zoom*100)+'%';
 sheet.scrollLeft=anchor?x*zoom-sheet.clientWidth/2:0;sheet.scrollTop=anchor?y*zoom-sheet.clientHeight/2:0;
}
$('zoomout').onclick=()=>setZoom(zoom/1.2);$('zoomin').onclick=()=>setZoom(zoom*1.2);$('fit').onclick=()=>setZoom(Math.min(1,Math.max(.25,(sheet.clientWidth-2)/BASE_W)),false);
function viewport(){const v=window.visualViewport;return {w:v?.width||document.documentElement.clientWidth,h:v?.height||innerHeight,x:v?.offsetLeft||0,y:v?.offsetTop||0}}
function layout(){
 if(box.hidden||!pos)return;const {w:vw,h:vh,x:ox,y:oy}=viewport();
 if(full){
  box.style.left=ox+'px';box.style.top=oy+'px';box.style.width=vw+'px';box.style.height=vh+'px';box.style.maxHeight=vh+'px';box.style.setProperty('--sheet-height','auto');return
 }
 const w=clamp(pos.w,Math.min(290,vw-12),Math.min(920,vw-12));box.style.width=w+'px';box.style.height='auto';box.style.maxHeight=Math.max(80,vh-12)+'px';
 box.style.setProperty('--sheet-height',Math.max(72,Math.min(600,vh*.62))+'px');
 const h=box.offsetHeight;pos.x=clamp(pos.x,6,vw-w-6);pos.y=clamp(pos.y,6,vh-h-6);box.style.left=pos.x+ox+'px';box.style.top=pos.y+oy+'px';
}
function toggleFull(force){
 finish();hand=null;ink.classList.remove('paper-drag');full=typeof force==='boolean'?force:!full;
 box.classList.toggle('paper-full',full);$('full').setAttribute('aria-pressed',String(full));$('full').setAttribute('aria-label',full?'Выйти из полноэкранного режима':'На весь экран');
 layout();if(full&&viewport().w<750)setZoom(Math.min(1,Math.max(.25,(sheet.clientWidth-2)/BASE_W)),false);
}
async function open(){
 box.hidden=false;trigger.setAttribute('aria-expanded','true');
 if(!pos){const vw=viewport().w,w=Math.min(680,vw-12,Math.max(310,vw*.52));pos={w,x:vw-w-12,y:Math.min(130,viewport().h*.2)}}layout();
 if(viewport().w<600&&!full)toggleFull(true);
 if(!initial){loading=true;buttons();initial=(async()=>{try{db=await openDB()}catch{dbUnavailable=true;say('Хранилище недоступно. Работай с резервной копией JSON.',true)}finally{loading=false;await refreshList();buttons();layout()}})()}
 await initial;await refreshList();buttons();layout();if(!doc)$('notebook').focus({preventScroll:true});
}
function close(){
 hand=null;ink.classList.remove('paper-drag');finish();if(full)toggleFull(false);box.hidden=true;trigger.setAttribute('aria-expanded','false');trigger.focus({preventScroll:true});
}
trigger.onclick=open;$('hide').onclick=close;$('full').onclick=()=>toggleFull();window.addEventListener('resize',layout);window.visualViewport?.addEventListener('resize',layout);window.visualViewport?.addEventListener('scroll',layout);
function gesture(el,size){let start=null;el.onpointerdown=e=>{if(full||!e.isPrimary||e.button!==0||e.target.closest?.('button')&&el!==$('grip'))return;e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch{}start={id:e.pointerId,x:e.clientX,y:e.clientY,l:pos.x,t:pos.y,w:box.offsetWidth}};el.onpointermove=e=>{if(!start||start.id!==e.pointerId)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(size){pos.w=start.w+(Math.abs(dx)>=Math.abs(dy)?dx:dy*S/H)}else{pos.x=start.l+dx;pos.y=start.t+dy}layout()};el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(start?.id===e.pointerId)start=null}}
gesture($('titlebar'),false);gesture($('grip'),true);
$('drag').onkeydown=e=>{if(full)return;const m={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]};if(m[e.key]){e.preventDefault();pos.x+=m[e.key][0];pos.y+=m[e.key][1];layout()}};
box.onkeydown=e=>{
 if(e.key==='Escape'){e.preventDefault();if(full)toggleFull(false);else close();return}
 if(e.target.matches?.('input,textarea,select'))return;
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();(e.shiftKey?$('redo'):$('undo')).click()}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='y'){e.preventDefault();$('redo').click()}
};
window.addEventListener('pagehide',()=>{finish();if(dirty&&doc)journal(doc)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){finish();if(dirty&&doc)journal(doc)}});
window.addEventListener('beforeunload',e=>{if(dirty&&!journalOK){e.preventDefault();e.returnValue=''}});
function renderExport(log,scale=2){
 const layer=document.createElement('canvas'),out=document.createElement('canvas');
 layer.width=out.width=Math.round(S*scale);layer.height=out.height=Math.round(H*scale);
 drawLog(layer.getContext('2d'),log,scale);const g=out.getContext('2d');g.fillStyle='#fff8e9';g.fillRect(0,0,out.width,out.height);g.strokeStyle='#c6d3cb';g.beginPath();for(let x=0;x<out.width;x+=24*scale){g.moveTo(x+.5,0);g.lineTo(x+.5,out.height)}for(let y=0;y<out.height;y+=24*scale){g.moveTo(0,y+.5);g.lineTo(out.width,y+.5)}g.stroke();g.drawImage(layer,0,0);layer.width=layer.height=1;return out;
}
function asBlob(c,type,quality){return new Promise((resolve,reject)=>{if(typeof c.toBlob!=='function'){reject(Error('Экспорт недоступен'));return}c.toBlob(b=>b&&b.type===type?resolve(b):reject(Error('Экспорт недоступен')),type,quality)})}
function download(blob,name){
 const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
/* Small, dependency-free raster PDF writer. JPEG data stays entirely in browser. */
async function makePDF(pages){
 const enc=new TextEncoder(),chunks=[],offset=[0];let length=0;
 const push=x=>{const p=typeof x==='string'?enc.encode(x):x;chunks.push(p);length+=p.byteLength??p.size};
 const obj=(n,body)=>{offset[n]=length;push(n+' 0 obj\n');push(body);push('\nendobj\n')};
 const count=pages.length,ids=pages.map((_,i)=>3+3*i);
 push('%PDF-1.4\n% graph paper\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Count '+count+' /Kids ['+ids.map(i=>i+' 0 R').join(' ')+'] >>');
 for(let i=0;i<count;i++){
  const n=ids[i],canvas=renderExport(pages[i],1.5),w=canvas.width,h=canvas.height,jpg=await asBlob(canvas,'image/jpeg',.91);
  canvas.width=canvas.height=1;
  const iw=Math.min(555.28,801.89*w/h),ih=iw*h/w,x=(595.28-iw)/2,y=(841.89-ih)/2;
  const stream=enc.encode('q\n'+iw.toFixed(3)+' 0 0 '+ih.toFixed(3)+' '+x.toFixed(3)+' '+y.toFixed(3)+' cm\n/Im0 Do\nQ\n');
  obj(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 '+(n+2)+' 0 R >> >> /Contents '+(n+1)+' 0 R >>');
  offset[n+1]=length;push((n+1)+' 0 obj\n<< /Length '+stream.byteLength+' >>\nstream\n');push(stream);push('endstream\nendobj\n');
  offset[n+2]=length;push((n+2)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.size+' >>\nstream\n');push(jpg);push('\nendstream\nendobj\n');
 }
 const xref=length;push('xref\n0 '+offset.length+'\n0000000000 65535 f \n');for(let i=1;i<offset.length;i++)push(String(offset[i]).padStart(10,'0')+' 00000 n \n');push('trailer\n<< /Size '+offset.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(chunks,{type:'application/pdf'});
}
async function exported(task){
 if(!doc||exporting)return;finish();exporting=true;buttons();
 try{await task();say(dirty?'Файл скачан. Есть несохранённые изменения.':'Файл скачан',dirty)}
 catch(e){say('Не удалось подготовить файл. Записи остались на листе.',true)}finally{exporting=false;buttons()}
}
$('png').onclick=()=>exported(async()=>{const c=renderExport(currentLog());const b=await asBlob(c,'image/png');c.width=c.height=1;download(b,'lilimath-list-'+(doc.page+1)+'.png')});
$('pdf').onclick=()=>exported(async()=>{say('Готовлю PDF всех листов…');const b=await makePDF(clone(doc.pages));download(b,'lilimath-tetrad.pdf')});
$('backup').onclick=()=>exported(async()=>{const raw=JSON.stringify(backupOf(doc));if(raw.length>MAX_FILE)throw Error();download(new Blob([raw],{type:'application/json'}),'lilimath-tetrad.json')});
$('import').onclick=()=>$('file').click();$('file').onchange=async()=>{
 const f=$('file').files?.[0];$('file').value='';if(!f)return;
 try{if(f.size>MAX_FILE)throw Error('Файл слишком большой');const parsed=validateBackup(await f.text());if(!confirm('Открыть '+parsed.pages.length+' листов отдельной тетрадью? Ничего не будет перезаписано.'))return;await createNotebook(parsed.pages,parsed.page,'Импортированная тетрадь')}
 catch(e){say('Не удалось прочитать JSON: '+(e.message||'ошибка'),true)}
};
mode('p');buttons();setZoom(1,false);
})();
