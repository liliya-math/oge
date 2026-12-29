/* lili.math • персональный журнал практики. Public task links never contain a pupil credential. */
(()=>{'use strict';
const API='https://script.google.com/macros/s/AKfycbwg68-wqapNubGW4BuTEB_ri38yu41uV8hoQPOhluE84y4ZSRfZ9-sFl--uwv7T7AA_xA/exec';
const AUTH='lili-fipi-auth-v1',TAB='lili-cabinet-this-tab',LOGIN='/vhod-uchenika.html',CAB='/kabinet.html';
const PAGES=['n01-05','n01-05-avdeevo','n01-05-bumaga','n01-05-divnaya','n01-05-elochki','n01-05-grushevka','n01-05-kvartira','n01-05-lyagushkino','n01-05-maslovka','n01-05-osinovka','n01-05-pechi','n01-05-pirozhki','n01-05-pribor','n01-05-shiny','n01-05-shinyb','n01-05-shinyc','n01-05-shinyd','n01-05-shinye','n01-05-shinyf','n01-05-shinyg','n01-05-shinyh','n01-05-shinyi','n01-05-shinyj','n01-05-shinyk','n01-05-shinyl','n01-05-shinym','n01-05-shinyn','n01-05-tarify','n01-05-uchastok','n01-05-vasilkovo','n01-05-yasnaya','n06','n07','n08','n09','n10','n12','n13','n14','n15','n16','n17','n18','n19','n20','n21','n22','n23','n24','n25'].map(x=>'/bank-fipi/'+x+'.html').concat('/oge-za-30-zanyatiy/praktika-11-grafiki.html');
const validCode=x=>/^[a-z0-9]{10}$/i.test(String(x||'')),validAnchor=x=>/^[A-Za-z0-9_-]{1,100}$/.test(String(x||''));
const read=(s,k,d=null)=>{try{return JSON.parse(s.getItem(k)||'null')??d}catch{return d}},write=(s,k,v)=>{try{s.setItem(k,JSON.stringify(v));return true}catch{return false}};
const rawTab=()=>{try{return sessionStorage.getItem(TAB)||''}catch{return ''}};
const rawAuth=()=>LmAuth.pupil();
function candidate(){if(new URLSearchParams(location.search).has('fipi_teacher')||LmAuth.teacherToken()&&!rawTab())return null;return LmAuth.pupil();}
function clearAuth(){return logout();}
async function logout(returnTo=location.pathname+location.search+location.hash){
 const a=candidate();if(!a){location.assign(loginURL(returnTo));return;}
 // A shared browser must not drop pending FIPI work. Stop offline logout until server confirms.
 await flush().catch(()=>{});
 const pending=await queueAll(a.code).then(x=>x.length);
 const pendingSub=Object.keys(localStorage).some(k=>k.startsWith('fipi-submission:'+a.code+':')&&['pending','sending'].includes(read(localStorage,k)?.phase));
 if(pending||pendingSub){if(confirm('Есть ещё неотправленные работы. Можно закрыть локальный доступ, сохранив их для твоего следующего входа; серверный выход пока не подтверждён. Закрыть доступ?')){LmAuth.localLock('pupil');location.assign(loginURL(returnTo));}return;}
 const drafts=Object.keys(localStorage).filter(k=>k.startsWith('fipi-draft:'+a.code+':')&&String(read(localStorage,k,'')).trim());
 if(drafts.length){if(confirm('Есть черновики ФИПИ. Закрыть доступ, сохранив их для своего следующего входа?')){LmAuth.localLock('pupil');location.assign(loginURL(returnTo));}return;}
 if(!await LmAuth.logout('pupil')){if(confirm('Серверный выход не подтверждён. Закрыть доступ на этом устройстве?')){LmAuth.localLock('pupil');location.assign(loginURL(returnTo));}return;}
 if(!a.remember){const keys=Object.keys(localStorage).filter(k=>k==='fipi-journal:'+a.code||k==='fipi-queue:'+a.code||k==='fipi-receipt:'+a.code||k==='cab-v1-'+a.code||k==='cab-data-'+a.code||k==='lili-resume-v1:'+a.code||k.startsWith('fipi-assignment-info:'+a.code+':')||k.startsWith('fipi-submission:'+a.code+':')&&['confirmed','submitted'].includes(read(localStorage,k)?.phase)||k.startsWith('lilimath.fipi.trainer.v1:')&&(k.endsWith(':'+a.code)||k.includes(':'+a.code+':'))||k.startsWith('lilimath:oge11-7graphs:v1:'+a.code));keys.forEach(k=>localStorage.removeItem(k));}
 auth=null;location.assign(loginURL(returnTo));
}
window.addEventListener('lili:session-ended',e=>{if(e.detail.role==='pupil'&&auth?.token===e.detail.token){auth=null;location.reload()}});
function examPath(p){return /^\/bank-fipi\/probniki\/(?:index|mock-fipi-\d{3})\.html$/.test(p)}
function safeReturn(raw){try{const u=new URL(raw||CAB,location.origin);if(u.origin!==location.origin||u.username||u.password||!([CAB,'/bank-fipi/index.html','/bank-fipi/','/bank-fipi/podborka.html','/bank-fipi/moy-oge.html'].includes(u.pathname)||PAGES.includes(u.pathname)||examPath(u.pathname)))return CAB;
 if(examPath(u.pathname))return u.pathname+(/^#n(?:[1-9]|1\d|2[0-5])$/.test(u.hash)?u.hash:'');
 for(const k of ['lili_student','student','code','t','admin','lili_hw','lili_resume'])u.searchParams.delete(k);if(u.pathname===CAB)u.hash='';return u.pathname+u.search+u.hash;}catch{return CAB}}
function loginURL(target){return LOGIN+'?return='+encodeURIComponent(safeReturn(target))}
function isFipi(raw){try{const u=new URL(raw,location.origin);return u.origin===location.origin&&!u.username&&!u.password&&(PAGES.includes(u.pathname)||examPath(u.pathname)||['/bank-fipi/podborka.html','/bank-fipi/moy-oge.html','/bank-fipi/index.html','/bank-fipi/'].includes(u.pathname))}catch{return false}}
async function api(payload){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);try{const r=await LmAuth.fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),cache:'no-store',signal:controller.signal});if(!r.ok)throw Error('Сервер пока недоступен');const j=await r.json();if(j.error)throw Error(j.error);return j}finally{clearTimeout(timer)}}
let auth=null,authPromise=null;
async function authenticate(code,remember){const c=String(code||'').trim().toLowerCase();if(!validCode(c))throw Error('Нужен личный код из 10 символов.');auth=await LmAuth.pupilLogin(c,remember);return auth;}
async function identity(){const a=candidate();if(!a)return null;if(auth&&auth.token===a.token)return auth;if(authPromise)return authPromise;
 authPromise=LmAuth.pupilRefresh().then(x=>auth=x).catch(()=>{auth=a;return a;}).finally(()=>authPromise=null);return authPromise}
function registerCabinet(code,name,cls){const a=LmAuth.pupil();if(a&&a.code===code)auth=a;}
function getCabinetCode(){return candidate()?.code||''}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uuid=()=>crypto.randomUUID?.()||('x'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2));
const database=()=>new Promise((resolve,reject)=>{if(!window.indexedDB){reject(Error('Нет хранилища'));return}const r=indexedDB.open('lili-fipi-journal',1);r.onupgradeneeded=()=>{const db=r.result,s=db.createObjectStore('queue',{keyPath:'key'});s.createIndex('owner','owner')};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
// Every new attempt has its own key. A synchronous write survives navigation and
// avoids read/modify/write races between tabs. Keep both legacy queue formats.
const outboxPrefix=c=>'fipi-outbox:'+c+':',receiptKey=c=>'fipi-receipt:'+c;
const validOwner=c=>validCode(c)&&candidate()?.code===c;
const currentOwner=()=>{const a=candidate();return a?.verified?a:(auth?.code===a?.code?auth:null)};
const failures=new Map(),receipts=new Map(),jobs=new Map(),finalCaps=new Set();
let indicatorVersion=0,retryTimer=0,retryMs=4000;
function outboxRows(c){const rows=[],prefix=outboxPrefix(c);try{for(let n=0;n<localStorage.length;n++){const k=localStorage.key(n);if(k?.startsWith(prefix)){const r=read(localStorage,k);if(r?.owner===c&&r.id)rows.push(r)}}}catch{}return rows}
async function dbOp(mode,operation){const db=await database();try{return await new Promise((res,rej)=>{const tx=db.transaction('queue',mode);let value;const r=operation(tx.objectStore('queue'));if(r)r.onsuccess=()=>{value=r.result};tx.oncomplete=()=>res(value);tx.onabort=tx.onerror=()=>rej(tx.error||Error('Хранилище недоступно'))})}finally{db.close()}}
async function queueAll(c){let db=[];try{db=await dbOp('readonly',s=>s.index('owner').getAll(c))}catch{}const old=read(localStorage,'fipi-queue:'+c,[]);return [...new Map([...db,...(Array.isArray(old)?old:[]),...outboxRows(c)].filter(e=>e?.owner===c&&e.id).map(e=>[e.id,e])).values()].sort((a,b)=>a.created-b.created)}
async function pendingCount(c){return validCode(c)?(await queueAll(c)).length:0}
async function enqueue(c,e){const row={...e,key:c+':'+e.id,owner:c,created:Date.now()};if(write(localStorage,outboxPrefix(c)+e.id,row))return true;try{await dbOp('readwrite',s=>s.put(row));return true}catch{return false}}
async function deleteAcknowledged(c,ids){if(!ids.length)return;for(const id of ids){try{localStorage.removeItem(outboxPrefix(c)+id)}catch{}}try{await dbOp('readwrite',s=>{ids.forEach(id=>s.delete(c+':'+id))})}catch{}const k='fipi-queue:'+c,old=read(localStorage,k,[]);if(Array.isArray(old)&&old.some(e=>ids.includes(e.id)))write(localStorage,k,old.filter(e=>!ids.includes(e.id)))}
function acknowledge(c,ids){if(!ids.length)return;const receipt={at:Date.now()};receipts.set(c,receipt);write(localStorage,receiptKey(c),receipt)}
function confirmedIds(j,batch){if(!j||j.error||j.ok===false||!Array.isArray(j.ack))return [];const sent=new Set(batch.map(e=>e.id));return [...new Set(j.ack.filter(id=>typeof id==='string'&&sent.has(id)))]}
function retryLater(c){clearTimeout(retryTimer);if(!navigator.onLine||!validOwner(c))return;retryTimer=setTimeout(()=>{if(validOwner(c))flush().then(notifyRefresh)},retryMs);retryMs=Math.min(retryMs*2,120000)}
async function flush(){const a=currentOwner()||await identity();if(!a||a.cls!==9||!validOwner(a.code)||!navigator.onLine)return [];const c=a.code;
 const existing=jobs.get(c);if(existing){existing.again=true;return existing.promise}
 const job={again:false};jobs.set(c,job);
 const run=async()=>{const saved=[];let failed=false,deferredFinal=false;
  do{job.again=false;deferredFinal=false;let pending=await queueAll(c);
    // A rollback must not strand ordinary queued events behind an unsupported new typed event.
    if(pending.some(e=>e.event==='final_attempt')){await retrieve();if(!validOwner(c)||!navigator.onLine)return saved;if(!finalCaps.has(c)){deferredFinal=true;pending=pending.filter(e=>e.event!=='final_attempt')}}
    for(const path of new Set(pending.map(e=>e.path))){const items=pending.filter(e=>e.path===path);
      for(let i=0;i<items.length;i+=40){if(!validOwner(c)||!navigator.onLine)return saved;const batch=items.slice(i,i+40);
        try{const j=await api({t:c,fipi:{op:'record',events:batch.map(({id,path,anchor,event,answer})=>({id,path,anchor,event,answer})),after:lastSeq(c)}});
            if(!validOwner(c))return saved;
            const ids=confirmedIds(j,batch),entries=Array.isArray(j.events)?j.events:[];
            if(entries.length){merge(c,entries);saved.push(...entries)}
            if(ids.length){acknowledge(c,ids);await deleteAcknowledged(c,ids)}
            if(ids.length!==batch.length)failed=true;
        }catch{failed=true;break}
      }if(failed)break;
    }
  }while(job.again&&!failed&&validOwner(c));
  if(failed||deferredFinal){failures.set(c,failed?'Сервер ещё не подтвердил отправку.':'Итоговые ответы сохранены на устройстве, синхронизация ожидает сервер.');retryLater(c)}else{failures.delete(c);retryMs=4000;clearTimeout(retryTimer)}
  return saved};
 // Web Locks serialises the same account across tabs. Without it stable IDs
 // still deduplicate a retried or concurrently submitted event at the server.
 job.promise=(navigator.locks?.request?navigator.locks.request('lili-fipi-send:'+c,run):run())
  .catch(()=>{if(validOwner(c))retryLater(c);return []}).finally(()=>{jobs.delete(c);updateIndicators()});return job.promise
}
const journalKey=c=>'fipi-journal:'+c;
const historyFor=c=>read(localStorage,journalKey(c),[]);
function lastSeq(c){return historyFor(c).reduce((a,x)=>Math.max(a,x.seq||0),0)}
function merge(c,entries){const m=new Map(historyFor(c).map(x=>[x.id,x]));for(const x of entries)if(x.id)m.set(x.id,x);write(localStorage,journalKey(c),[...m.values()].sort((a,b)=>(a.seq||0)-(b.seq||0)));return [...m.values()]}
async function retrieve(){const a=await identity();if(!a||a.cls!==9)return [];
 try{const j=await api({t:a.code,fipi:{op:'read',after:lastSeq(a.code)}});if(validOwner(a.code)){if(j?.finalAnswers===true)finalCaps.add(a.code);else finalCaps.delete(a.code);merge(a.code,j.events||[])}}catch{finalCaps.delete(a.code);/* Reading failed, so keep previously confirmed history. */}return historyFor(a.code)}
const labels={correct:'Верно',wrong:'Ошибка',partial:'Не завершено',self_done:'Сверено самостоятельно',again:'На повторение',request_review:'На проверке',reviewed:'Проверено преподавателем',needs_revision:'Нужно исправить',needs_help:'Нужна помощь',review_unlinked:'Отправка не найдена в очереди',solution:'Открыт разбор'};
function aggregate(events){const aliases=new Map();for(const e of events){if(e.code)aliases.set(e.locator,e.code)}const map=new Map();
 for(const e of [...events].sort((a,b)=>(a.seq||0)-(b.seq||0))){const id=aliases.get(e.locator)||e.code||e.task||e.locator;if(!id)continue;let x=map.get(id)||{...e,tries:0,opened:false,errors:0,state:'',answer:'',attemptHistory:[]};
  if(e.state==='solution'){x.opened=true;}
  else if(e.kind==='typed_final'&&['correct','wrong','partial'].includes(e.state)){const fin={kind:'typed_final',state:e.state,answer:e.answer,expected:e.expected,at:e.at,seq:e.seq};x.finalAttempt=fin;x.finalTries=(x.finalTries||0)+1;if(e.state==='wrong')x.finalErrors=(x.finalErrors||0)+1;x.attemptHistory.push(fin);if(!x.state){x.at=e.at;x.kind='typed_final';x.answer='';}}
  else {if(['wrong','correct','partial','request_review','self_done','again','reviewed','needs_revision','needs_help','review_unlinked'].includes(e.state)){x.tries++;x.attemptHistory.push({state:e.state,at:e.at,answer:e.answer,expected:e.expected,feedback:e.feedback,reviewedAt:e.reviewedAt})}if(e.state==='wrong')x.errors++;
    const keep=x.state==='correct'&&e.state==='partial';if(!keep)Object.assign(x,{state:e.state,at:e.at,answer:e.answer,expected:e.expected??x.expected,kind:e.kind,homework:e.homework??x.homework,feedback:e.feedback||'',reviewedAt:e.reviewedAt||0,reviewStatus:e.reviewStatus||''});}
  x.code=e.code||x.code;x.path=e.path||x.path;x.anchor=e.anchor||x.anchor;x.locator=e.locator||x.locator;x.n=e.n||x.n;x.label=e.label||x.label;map.set(id,x);
 }return [...map.values()]}
async function record(task,event,answer=''){const a=currentOwner()||await identity();if(!a||a.cls!==9||!validOwner(a.code)||!PAGES.includes(task.path)||!validAnchor(task.anchor))return false;
 const c=a.code,e={id:uuid(),path:task.path,anchor:task.anchor,event,answer:String(answer).slice(0,2000)};
 // No awaited network round-trip before the synchronous outbox write.
 if(!await enqueue(c,e)){failures.set(c,'Не удалось сохранить на устройстве. Не закрывай страницу.');updateIndicators();if(!navigator.onLine||!validOwner(c))return false;
  try{const j=await api({t:c,fipi:{op:'record',events:[e],after:lastSeq(c)}});if(!validOwner(c)||!confirmedIds(j,[e]).length)return false;acknowledge(c,[e.id]);if(Array.isArray(j.events))merge(c,j.events);failures.delete(c);updateIndicators();notifyRefresh();return true}catch{return false}}
 failures.delete(c);updateIndicators();if(navigator.onLine)flush().then(notifyRefresh);return true
}
async function recordFinal(task,answer){const a=currentOwner()||await identity();if(!a||a.cls!==9||!validOwner(a.code)||new URLSearchParams(location.search).has('fipi_teacher')||typeof answer!=='string'||!answer.trim()||answer.length>1800)return false;
 if(!finalCaps.has(a.code)&&navigator.onLine)await retrieve();if(!validOwner(a.code)||!finalCaps.has(a.code))return false;return record(task,'final_attempt',answer)}
let stateListeners=[];const notifyRefresh=()=>{if(auth?.code)stateListeners.forEach(fn=>fn(aggregate(historyFor(auth.code))))};
function addStyle(){if(document.getElementById('fipi-sync-style'))return;const st=document.createElement('style');st.id='fipi-sync-style';st.textContent='.fipi-account{display:flex;flex-wrap:wrap;align-items:center;gap:.55rem;margin:0 0 1rem;padding:.8rem;border:1px solid #b49d79;border-radius:12px;background:var(--card,#fff5e6);color:var(--ink,#283d31);font:inherit}.fipi-account p{margin:0;flex:1 1 170px}.fipi-account button,.fipi-account a,.fipi-controls button{font:inherit;font-size:16px;padding:.55rem .8rem;border:1px solid #66846a;border-radius:9px;background:var(--card,#fff8ee);color:var(--ink,#183e2d);cursor:pointer}.fipi-controls button{background:#fff1d8;color:#1c3024;border-color:#b9a57b}.fipi-account button,.fipi-account a{background:#20362a;color:#f4e4c9;border-color:#758c72}.fipi-controls button:focus-visible,.fipi-account button:focus-visible,.fipi-account a:focus-visible{outline:3px solid #dda455;outline-offset:2px}.fipi-controls{display:flex;flex-wrap:wrap;gap:.5rem;margin:1rem 0}.fipi-review-input{display:block;width:100%;min-height:110px;box-sizing:border-box;border:1px solid #8a9478;border-radius:9px;padding:.7rem;font:inherit}.fipi-sync-feedback{font-size:.94rem;min-height:1.4em;overflow-wrap:anywhere}.fipi-link-note{font-size:.9rem;color:inherit}.fipi-mini{margin:1rem 0;overflow-wrap:anywhere}.fipi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:.6rem}.fipi-row{padding:.7rem;border:1px solid #a89b80;border-radius:10px;min-width:0}.fipi-row a{overflow-wrap:anywhere}.fipi-answer-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:.6rem}.fipi-answer-pair p{white-space:pre-wrap;overflow-wrap:anywhere;margin:.2rem 0}.fipi-err{color:#be5b49}.fipi-correct{color:inherit}.fipi-code{font-family:monospace}';document.head.append(st)}
const el=(tag,text='',cls='')=>{const x=document.createElement(tag);x.textContent=text;if(cls)x.className=cls;return x};
const button=(label,act)=>{const b=el('button',label);b.type='button';b.onclick=act;return b};
function link(href,label){const a=el('a',label);a.href=href;return a}
function publicLink(task){return location.origin+task.path+'#'+encodeURIComponent(task.anchor)}
function safePublicLink(task){return task.path+'#'+encodeURIComponent(task.anchor)}
async function copy(text,b){try{await navigator.clipboard.writeText(text);b.textContent='Скопировано'}catch{const i=el('input');i.readOnly=true;i.value=text;b.after(i);i.select();b.textContent='Скопируй выделенную ссылку'}}
function banner(root){if(new URLSearchParams(location.search).has('fipi_teacher'))return null;addStyle();const bar=el('section','','fipi-account');bar.setAttribute('aria-label','Личный прогресс ОГЭ');const status=el('p','Проверяю вход…');status.setAttribute('role','status');bar.append(status);root.prepend(bar);updateIndicators();return bar}
async function updateIndicators(){const version=++indicatorVersion,a=currentOwner()||candidate(),c=a?.code,waiting=a?.verified&&a.cls===9?await pendingCount(c):0;
 if(version!==indicatorVersion||c!==candidate()?.code)return;
 const rec=c&&(receipts.get(c)||read(localStorage,receiptKey(c))),prior=c&&historyFor(c).some(e=>e?.id&&e.seq>0);
 let state=waiting?'pending':rec||prior?'received':'empty',status=waiting?'Сохранено на устройстве · Ожидает отправки: '+waiting:(rec||prior?'Получено преподавателем':'Пока нет отправленных результатов.');
 if(waiting&&(rec||prior))status+=' · Предыдущие результаты: получено преподавателем.';
 if(c&&failures.get(c))status+=' · '+failures.get(c);
 if(waiting&&!navigator.onLine)status+=' · Нет сети.';
 document.querySelectorAll('.fipi-account').forEach(bar=>{let p=bar.querySelector('p');if(!p){p=el('p');bar.prepend(p)}p.setAttribute('role','status');p.setAttribute('aria-live','polite');p.dataset.delivery=a?.verified&&a.cls===9?state:'unlinked';
 p.textContent=a?.verified?(a.cls===9?('Кабинет: '+a.name+' · '+status):'Это кабинет '+a.cls+' класса. Практика без записи в ОГЭ.'):'Гость · результаты сохраняются только на этом устройстве.';
 const mode=a?.verified?('in:'+a.cls):'out';if(bar.dataset.mode!==mode){bar.dataset.mode=mode;[...bar.children].filter(x=>x!==p).forEach(x=>x.remove());
 if(a?.verified)bar.append(link(a.cls===9?'/bank-fipi/moy-oge.html':CAB,a.cls===9?'Мой ОГЭ':'Мой кабинет'),button('Сменить ученика',()=>logout()));else bar.append(link(loginURL(location.href),'Войти в кабинет'))}});
 window.dispatchEvent(new CustomEvent('lili:fipi-sync',{detail:{state,pending:waiting}}))
}
function wakeSync(){const a=currentOwner();if(a?.cls===9&&navigator.onLine){flush().then(notifyRefresh)}updateIndicators()}
window.addEventListener('online',wakeSync);window.addEventListener('offline',updateIndicators);
window.addEventListener('pageshow',wakeSync);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')wakeSync()});
window.addEventListener('storage',e=>{const c=currentOwner()?.code;if(!c)return;if(e.key?.startsWith(outboxPrefix(c))||e.key===receiptKey(c)||e.key==='fipi-queue:'+c)updateIndicators()});
function addTaskControls(c,t,manual=false,doCheck=null){
 const row=el('div','','fipi-controls');const copyBtn=button('Копировать ссылку',()=>copy(publicLink(t),copyBtn));row.append(copyBtn);
 if(doCheck)row.append(button('Проверить задание',doCheck));
 if(manual&&!new URLSearchParams(location.search).has('fipi_teacher')){const box=el('textarea');box.className='fipi-review-input';box.placeholder='Запиши ответ и ход решения, если нужна проверка преподавателя';box.setAttribute('aria-label','Моё решение');box.maxLength=2000;const draftOwner=currentOwner()?.code,draftKey=draftOwner?'fipi-draft:'+draftOwner+':'+t.path+'#'+t.anchor:null;
 if(draftKey){box.value=read(localStorage,draftKey,'')||'';box.addEventListener('input',()=>{if(validOwner(draftOwner))write(localStorage,draftKey,box.value)})}const feedback=el('p','','fipi-sync-feedback');feedback.setAttribute('role','status');const r=button('Отправить решение преподавателю',async()=>{if(!box.value.trim()){feedback.textContent='Сначала напиши решение.';return}if(!confirm('Отправить это решение преподавателю для ручной проверки?'))return;r.disabled=true;const submitted=box.value;const ok=await record(t,'request_review',submitted);if(ok){if(draftKey&&validOwner(draftOwner)&&read(localStorage,draftKey)===submitted){try{localStorage.removeItem(draftKey)}catch{}}if(box.value===submitted)box.value='';feedback.textContent='Решение принято к отправке. Статус доставки указан вверху.'}else feedback.textContent=currentOwner()?.cls===9?'Решение не отправлено. Не закрывай страницу и повтори попытку.':'Войди в кабинет 9 класса, чтобы отправить решение.';r.disabled=false});c.append(box,row,feedback);row.append(r)}
 else c.append(row);
 c.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open&&!d.dataset.fipiOpened){d.dataset.fipiOpened='1';record(t,'solution')}}));
}
function taskFromCard(c,n,path=location.pathname){const code=c.dataset.fipiCode||'';return {path,anchor:c.id||c.getAttribute('aria-labelledby'),code,n}}
function sectionNumber(path){if(path.includes('praktika-11-'))return 11;if(path.includes('n01-05'))return 1;return +(path.match(/n(\d+)\.html$/)||[])[1]}
async function connect({cards,restore}){addStyle();const root=document.querySelector('main')||document.body;banner(root);const tasks=cards.map(c=>taskFromCard(c,sectionNumber(location.pathname)));
 const a=await identity();if(a?.cls===9){stateListeners.push(restore);await retrieve();notifyRefresh();flush().then(notifyRefresh)}
 for(let i=0;i<cards.length;i++){const c=cards[i],t=tasks[i];if(!validAnchor(t.anchor))continue;const f=c.querySelector('form.answer[data-key]');addTaskControls(c,t,!f)}
 updateIndicators();window.addEventListener('online',()=>retrieve().then(notifyRefresh));
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')retrieve().then(notifyRefresh)});
 return {connected:!!a?.verified&&a.cls===9,task:c=>taskFromCard(c,sectionNumber(location.pathname)),record,recordFinal}
}
async function parsePage(path){if(!PAGES.includes(path))throw Error('Неизвестный раздел');const r=await fetch(path,{cache:'no-cache'});if(!r.ok)throw Error('Не удалось открыть раздел');const doc=new DOMParser().parseFromString(await r.text(),'text/html'),n=sectionNumber(path);
 const cards=path.includes('praktika-11-')?[...doc.querySelectorAll('section.task[data-fipi-code]')]:[...doc.querySelectorAll('#practice .t[id]')];return cards.flatMap((c,i)=>{const title=c.querySelector('h2');if(!title)return [];const code=(c.dataset.fipiCode||title.textContent.match(/\b[a-f\d]{6}\b/i)?.[0]||'').toUpperCase(),anchor=c.id||c.getAttribute('aria-labelledby')||'t'+(i+1),label=title.textContent.split('·')[0].trim();return validAnchor(anchor)?[{path,anchor,code,n,label:label||'Задание '+(i+1)}]:[]})}
function selectionURL(items){const data=items.map(x=>x.path+'#'+x.anchor).join('|');if(data.length>3000||items.length>30)throw Error('До 30 заданий в подборке.');return '/bank-fipi/podborka.html?tasks='+encodeURIComponent(data)}
function selectionFromURL(){const raw=new URLSearchParams(location.search).get('tasks')||'';if(raw.length>3000)return [];return raw.split('|').slice(0,30).flatMap(v=>{const [path,anchor,...rest]=v.split('#');return !rest.length&&PAGES.includes(path)&&validAnchor(anchor)?[{path,anchor}]:[]})}
const formatDate=ms=>ms?new Date(ms).toLocaleDateString('ru-RU',{day:'2-digit',month:'2-digit',year:'2-digit'}):'';
window.LiliFipi={API,AUTH,PAGES,LOGIN,CAB,rawAuth,candidate,identity,authenticate,registerCabinet,getCabinetCode,clearAuth,logout,safeReturn,loginURL,isFipi,api,record,recordFinal,flush,retrieve,aggregate,historyFor,labels,esc,addStyle,el,button,link,banner,connect,taskFromCard,addTaskControls,sectionNumber,parsePage,selectionURL,selectionFromURL,safePublicLink,publicLink,copy,formatDate,updateIndicators,notifyRefresh};
window.LiliFipi.pendingCount=pendingCount;
// Return to the same signed-in cabinet resumes only an expressly requested submission.
if(!document.querySelector('script[src*="/assets/fipi-assignment-delivery.js"]')&&window.LmAuth?.pupil()){
 const sc=document.createElement('script');sc.src='/assets/fipi-assignment-delivery.js?v=1';document.head.append(sc)
}
// The archive index loads this bridge dynamically, sometimes after pageshow.
if(document.readyState!=='loading'&&currentOwner()?.cls===9)queueMicrotask(wakeSync);
})();

;(()=>{if(!window.LiliLessonJournal&&!document.querySelector("script[data-lj-load]")&&location.pathname!=="/kabinet.html"){const s=document.createElement("script");s.src="/assets/fipi-lesson-journal.js?v=journal2";s.dataset.ljLoad="1";document.head.append(s)}})();
