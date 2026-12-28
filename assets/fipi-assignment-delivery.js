/* Deliberate submission only. No intent is created by a practice attempt or "Мой итог". */
(()=>{'use strict';const F=window.LiliFipi;if(!F||window.LiliFipiSubmission)return;
const terminal=new Set(['submitted','checked','done']),jobs=new Map();
const prefix=c=>'fipi-submission:'+c+':',key=(c,r)=>prefix(c)+r,info=(c,r)=>'fipi-assignment-info:'+c+':'+r;
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,x)=>{try{localStorage.setItem(k,JSON.stringify(x));return true}catch{return false}};
const pupil=()=>{if(new URLSearchParams(location.search).has('fipi_teacher'))return null;const p=window.LmAuth?.pupil();return p&&p.cls===9&&F.candidate()?.code===p.code?p:null};
const live=c=>pupil()?.code===c,valid=r=>Number.isSafeInteger(r)&&r>1,stat=(c,r)=>live(c)?read(key(c,r)):null;
const emit=()=>window.dispatchEvent(new Event('lili:fipi-assignment'));
function kind(url){try{const u=new URL(url,location.origin);if(u.origin!==location.origin||u.pathname!=='/bank-fipi/podborka.html')return '';const tasks=(u.searchParams.get('tasks')||'').split('|');if(!tasks.length||tasks.length>30||tasks.some(x=>!x))return '';return [...new Set(tasks)].sort().join('|')}catch{return ''}}
function readRecord(j,r){const h=j?.hw?.find(h=>h.id===r);if(!h)return null;const sig=kind(h.url);if(!sig)return null;return {r,sig,rev:String(h.revision||''),title:String(h.t||''),due:String(h.due||''),status:String(h.status||'')}}
async function fetchSnapshot(c,r){if(!live(c)||!navigator.onLine)throw Error('unavailable');const auth=window.LmAuth,token=auth.pupil()?.token;if(!token)throw Error('unavailable');
 // Private POST only. Use the same read route as the signed-in pupil cabinet.
 // Do not persist the returned cabinet data; retain only this assignment's fields.
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),14000);
 try{const res=await auth.fetch(F.API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({pupilGet:{},session:token,scope:c}),cache:'no-store',referrerPolicy:'no-referrer',signal:ctrl.signal});if(!res.ok)throw Error('unavailable');const j=await res.json();if(!live(c)||!Array.isArray(j.hw)||j.error)throw Error('unavailable');return readRecord(j,r)}finally{clearTimeout(timer)}}
const same=(a,b)=>a&&b&&a.sig===b.sig&&a.r===b.r&&a.title===b.title&&a.due===b.due;
const pending=x=>x&&['pending','sending'].includes(x.phase);
function set(c,r,x){if(!live(c))return false;const ok=put(key(c,r),x);emit();return ok}
let timer=0,back=4000;
function later(){clearTimeout(timer);if(navigator.onLine&&pupil())timer=setTimeout(resume,back);back=Math.min(120000,back*2)}
function keys(c){try{return Object.keys(localStorage).filter(k=>k.startsWith(prefix(c)))}catch{return []}}
function confirmAgain(c,r,x,note){set(c,r,{...x,phase:'changed',note})}
async function recover(c,r){
 const x=stat(c,r);if(!pending(x)||!live(c)||!navigator.onLine)return;
 if(Date.now()-x.at>7*86400000){confirmAgain(c,r,x,'Задание давно не открывали. Проверь его перед сдачей.');return}
 if(await F.pendingCount(c)>0){later();return}
 const current=await fetchSnapshot(c,r);if(!live(c))return;
 if(!same(x.base,current)){confirmAgain(c,r,x,'Назначение изменилось. Старая заявка не отправлена. Открой задание из кабинета.');return}
 if(terminal.has(current.status)){set(c,r,{...x,phase:'received',confirmedAt:Date.now()});return}
 if(x.base.rev!==current.rev||x.base.status!==current.status){confirmAgain(c,r,x,'Преподаватель изменил работу. Проверь её и подтверди сдачу заново.');return}
 if(!live(c)||!set(c,r,{...x,phase:'sending'}))return;
 try{const j=await F.api({t:c,fipi:{op:'submit',assignment:r,expectedRevision:x.base.rev,expectedState:x.base.status,expectedTasks:x.base.sig.split('|'),expectedTitle:x.base.title,expectedDue:x.base.due}});if(!live(c))return;if(j.ok!==true)throw Error('unconfirmed');set(c,r,{...x,phase:'received',confirmedAt:Date.now()});back=4000}
 catch(err){if(!live(c))return;if(err?.message==='submission_changed'){confirmAgain(c,r,x,'Назначение изменилось. Открой его заново из кабинета.');return}if(err?.message==='empty_assignment'||err?.message==='no_assignment'){confirmAgain(c,r,x,err.message==='empty_assignment'?'Сначала проверь хотя бы один ответ, затем подтверди сдачу.':'Задание больше не назначено.');return}set(c,r,{...x,phase:'pending'});later()}
}
async function resume(){const c=pupil()?.code;if(!c||!navigator.onLine||jobs.has(c))return;const list=()=>keys(c).map(k=>read(k)).filter(x=>pending(x)&&valid(x.r)&&x.c===c);if(!list().length)return;
 jobs.set(c,true);try{const run=async()=>{for(const x of list()){if(!live(c))return;try{await recover(c,x.r)}catch{later()}}};await(navigator.locks?.request?navigator.locks.request('lili-fipi-submit:'+c,run):run())}finally{jobs.delete(c)}}
async function capture(r,url){const c=pupil()?.code;if(!c||!valid(r))return null;const sig=kind(url);if(!sig)return null;
 let base=read(info(c,r));if(navigator.onLine){try{const now=await fetchSnapshot(c,r);if(!live(c))return null;if(!now||now.sig!==sig){try{localStorage.removeItem(info(c,r))}catch{}return null}put(info(c,r),now);base=now;
 const st=stat(c,r);if(st?.phase==='received'&&!terminal.has(now.status)&&now.rev!==st.base.rev){set(c,r,{...st,phase:'changed',note:'Работа обновлена. Проверь её перед повторной сдачей.'})}
 }catch{/* Offline with previously verified assignment identity. */}}return base?.sig===sig?base:null}
function request(r,url){const c=pupil()?.code;if(!c||!valid(r))return 'Открой задание из своего кабинета ученика.';const sig=kind(url),x=stat(c,r);
 if(pending(x))return 'Сдача уже ожидает подтверждения.';
 const base=read(info(c,r));if(!sig||!base||base.sig!==sig)return 'Не удалось сверить назначение. Подключись к сети, открой подборку из кабинета и подтверди сдачу.';
 if(terminal.has(base.status)){set(c,r,{c,r,base,at:Date.now(),phase:'received',confirmedAt:Date.now()});return ''}
 // Commit synchronously before any fetch: a close or restart must not erase consent.
 const ok=set(c,r,{c,r,base,at:Date.now(),phase:'pending'});if(!ok)return 'Не удалось сохранить запрос. Не закрывай страницу и повтори попытку.';
 if(navigator.onLine)resume();return ''
}
function message(r){const c=pupil()?.code,x=c&&stat(c,r);if(!x)return '';if(x.phase==='received')return 'Получено преподавателем: сдача подборки подтверждена.';if(pending(x))return 'Сдача сохранена на устройстве. Ожидает отправки или подтверждения. Повторно нажимать не нужно.';return x.note||''}
window.LiliFipiSubmission={capture,request,resume,message};
window.addEventListener('online',resume);window.addEventListener('pageshow',resume);
window.addEventListener('storage',e=>{const c=pupil()?.code;if(c&&e.key?.startsWith(prefix(c))){emit();resume()}});
window.addEventListener('lili:fipi-sync',e=>{if(e.detail?.pending===0)resume()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')resume()});queueMicrotask(resume);
})();
