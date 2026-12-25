/* lili.math • персональный журнал практики. Public task links never contain a pupil credential. */
(()=>{'use strict';
const API='https://script.google.com/macros/s/AKfycbwg68-wqapNubGW4BuTEB_ri38yu41uV8hoQPOhluE84y4ZSRfZ9-sFl--uwv7T7AA_xA/exec';
const AUTH='lili-fipi-auth-v1',TAB='lili-cabinet-this-tab',LOGIN='/vhod-uchenika.html',CAB='/kabinet.html';
const PAGES=['n01-05','n01-05-avdeevo','n01-05-bumaga','n01-05-elochki','n01-05-grushevka','n01-05-kvartira','n01-05-maslovka','n01-05-osinovka','n01-05-pechi','n01-05-pribor','n01-05-shiny','n01-05-shinyb','n01-05-shinyc','n01-05-shinyd','n01-05-shinye','n01-05-shinyf','n01-05-shinyg','n01-05-shinyh','n01-05-uchastok','n06','n07','n08','n09','n10','n12','n14','n15','n16','n17','n18','n20','n21','n22','n23','n24','n25'].map(x=>'/bank-fipi/'+x+'.html').concat('/oge-za-30-zanyatiy/praktika-11-grafiki.html');
const validCode=x=>/^[a-z0-9]{10}$/i.test(String(x||'')),validAnchor=x=>/^[A-Za-z0-9_-]{1,100}$/.test(String(x||''));
const read=(s,k,d=null)=>{try{return JSON.parse(s.getItem(k)||'null')??d}catch{return d}},write=(s,k,v)=>{try{s.setItem(k,JSON.stringify(v));return true}catch{return false}};
const rawTab=()=>{try{return sessionStorage.getItem(TAB)||''}catch{return ''}};
const rawAuth=()=>read(sessionStorage,AUTH)||read(localStorage,AUTH);
function candidate(){if(new URLSearchParams(location.search).has('fipi_teacher'))return null;const a=rawAuth(),t=rawTab();try{if(!validCode(t)&&!read(sessionStorage,AUTH)&&localStorage.getItem('cab-admin'))return null}catch{};if(validCode(t)&&a?.code!==t)return {code:t};return validCode(a?.code)?a:validCode(t)?{code:t}:null}
function saveAuth(c,info,remember=false){const a={code:c,name:info.name,cls:Number(info.cls),verified:true};write(sessionStorage,AUTH,a);try{sessionStorage.setItem(TAB,c);if(remember)write(localStorage,AUTH,a);else if(read(localStorage,AUTH)?.code===c){}else localStorage.removeItem(AUTH)}catch{}return a}
function clearAuth(){auth=null;try{sessionStorage.removeItem(AUTH);sessionStorage.removeItem(TAB);localStorage.removeItem(AUTH);sessionStorage.removeItem('lili-oge30-d05-assigned-context-v1')}catch{}}
const bc=typeof BroadcastChannel==='function'?new BroadcastChannel('lili-fipi-auth'):null;
function logout(returnTo=location.pathname+location.search+location.hash){clearAuth();try{bc?.postMessage('logout')}catch{}location.assign(loginURL(returnTo))}
bc?.addEventListener('message',e=>{if(e.data==='logout'){clearAuth();location.reload()}});
function safeReturn(raw){try{const u=new URL(raw||CAB,location.origin);if(u.origin!==location.origin||u.username||u.password||!([CAB,'/bank-fipi/index.html','/bank-fipi/','/bank-fipi/podborka.html','/bank-fipi/moy-oge.html'].includes(u.pathname)||PAGES.includes(u.pathname)))return CAB;
 for(const k of ['lili_student','student','code','t','admin','lili_hw','lili_resume'])u.searchParams.delete(k);if(u.pathname===CAB)u.hash='';return u.pathname+u.search+u.hash;}catch{return CAB}}
function loginURL(target){return LOGIN+'?return='+encodeURIComponent(safeReturn(target))}
function isFipi(raw){try{const u=new URL(raw,location.origin);return u.origin===location.origin&&(PAGES.includes(u.pathname)||['/bank-fipi/podborka.html','/bank-fipi/moy-oge.html','/bank-fipi/index.html','/bank-fipi/'].includes(u.pathname))}catch{return false}}
async function api(payload){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);try{const r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),cache:'no-store',signal:controller.signal});if(!r.ok)throw Error('Сервер пока недоступен');const j=await r.json();if(j.error)throw Error(j.error);return j}finally{clearTimeout(timer)}}
let auth=null,authPromise=null;
async function authenticate(code,remember){const c=String(code||'').trim().toLowerCase();if(!validCode(c))throw Error('Нужен личный код из 10 символов.');const j=await api({fipiLogin:1,t:c});if(j.ok!==true)throw Error('Сервер не подтвердил вход');auth=saveAuth(c,j,remember);return auth}
async function identity(){if(auth)return auth;if(authPromise)return authPromise;const a=candidate();if(!a)return null;
 authPromise=authenticate(a.code,read(localStorage,AUTH)?.code===a.code).catch(e=>{if(e.message==='not_found'){clearAuth();return null}if(a.verified){auth=a;return a}return null}).finally(()=>authPromise=null);return authPromise}
function registerCabinet(code,name,cls){if(!validCode(code))return;const old=read(localStorage,AUTH);auth=saveAuth(code,{name,cls},old?.code===code)}
function getCabinetCode(){return candidate()?.code||''}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uuid=()=>crypto.randomUUID?.()||('x'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2));
const database=()=>new Promise((resolve,reject)=>{if(!window.indexedDB){reject(Error('Нет хранилища'));return}const r=indexedDB.open('lili-fipi-journal',1);r.onupgradeneeded=()=>{const db=r.result,s=db.createObjectStore('queue',{keyPath:'key'});s.createIndex('owner','owner')};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
async function queueAll(code){let items=[];try{const db=await database();items=await new Promise((res,rej)=>{const tx=db.transaction('queue','readonly'),r=tx.objectStore('queue').index('owner').getAll(code);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});db.close()}catch{}const fallback=read(localStorage,'fipi-queue:'+code,[]);return [...new Map([...items,...fallback].map(e=>[e.key,e])).values()].sort((a,b)=>a.created-b.created)}
async function enqueue(code,event){const record={...event,key:code+':'+event.id,owner:code,created:Date.now()};try{const db=await database();await new Promise((res,rej)=>{const tx=db.transaction('queue','readwrite');tx.objectStore('queue').put(record);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)});db.close();return true}catch{}const k='fipi-queue:'+code,items=read(localStorage,k,[]);return write(localStorage,k,[...items,record])}
async function deleteAcknowledged(code,ids){try{const db=await database();await new Promise((res,rej)=>{const tx=db.transaction('queue','readwrite'),s=tx.objectStore('queue');ids.forEach(id=>s.delete(code+':'+id));tx.oncomplete=res;tx.onerror=()=>rej(tx.error)});db.close()}catch{}const k='fipi-queue:'+code;write(localStorage,k,read(localStorage,k,[]).filter(e=>!ids.includes(e.id)))}
let inflight=null,lastError='';
async function flush(){const a=await identity();if(!a||a.cls!==9)return [];
 if(inflight)return inflight;
 inflight=(async()=>{let saved=[];const pending=await queueAll(a.code),paths=[...new Set(pending.map(e=>e.path))];
 try{for(const path of paths){const events=pending.filter(e=>e.path===path);for(let i=0;i<events.length;i+=40){const batch=events.slice(i,i+40),after=lastSeq(a.code);const j=await api({t:a.code,fipi:{op:'record',events:batch.map(({id,path,anchor,event,answer})=>({id,path,anchor,event,answer})),after}});const entries=j.events||[];merge(a.code,entries);saved.push(...entries);await deleteAcknowledged(a.code,j.ack||[]);if(j.reject?.length)lastError='Часть записей пока ждёт повторной отправки.';} }}catch(e){lastError='Не удалось синхронизировать, попытки сохранены на устройстве.';}return saved})().finally(()=>{inflight=null;updateIndicators()});return inflight
}
const journalKey=c=>'fipi-journal:'+c;
const historyFor=c=>read(localStorage,journalKey(c),[]);
function lastSeq(c){return historyFor(c).reduce((a,x)=>Math.max(a,x.seq||0),0)}
function merge(c,entries){const m=new Map(historyFor(c).map(x=>[x.id,x]));for(const x of entries)if(x.id)m.set(x.id,x);write(localStorage,journalKey(c),[...m.values()].sort((a,b)=>(a.seq||0)-(b.seq||0)));return [...m.values()]}
async function retrieve(){const a=await identity();if(!a||a.cls!==9)return [];
 try{const j=await api({t:a.code,fipi:{op:'read',after:lastSeq(a.code)}});merge(a.code,j.events||[])}catch{lastError='Нет связи, показан сохранённый прогресс.'}return historyFor(a.code)}
const labels={correct:'Верно',wrong:'Ошибка',partial:'Не завершено',self_done:'Сверено самостоятельно',again:'На повторение',request_review:'На проверке',reviewed:'Проверено преподавателем',needs_revision:'Нужно исправить',needs_help:'Нужна помощь',review_unlinked:'Отправка не найдена в очереди',solution:'Открыт разбор'};
function aggregate(events){const aliases=new Map();for(const e of events){if(e.code)aliases.set(e.locator,e.code)}const map=new Map();
 for(const e of [...events].sort((a,b)=>(a.seq||0)-(b.seq||0))){const id=aliases.get(e.locator)||e.code||e.task||e.locator;if(!id)continue;let x=map.get(id)||{...e,tries:0,opened:false,errors:0,state:'',answer:'',attemptHistory:[]};
  if(e.state==='solution'){x.opened=true;}
  else {if(['wrong','correct','partial','request_review','self_done','again','reviewed','needs_revision','needs_help','review_unlinked'].includes(e.state)){x.tries++;x.attemptHistory.push({state:e.state,at:e.at,answer:e.answer,expected:e.expected,feedback:e.feedback,reviewedAt:e.reviewedAt})}if(e.state==='wrong')x.errors++;
    const keep=x.state==='correct'&&e.state==='partial';if(!keep)Object.assign(x,{state:e.state,at:e.at,answer:e.answer,expected:e.expected??x.expected,kind:e.kind,homework:e.homework??x.homework,feedback:e.feedback||'',reviewedAt:e.reviewedAt||0,reviewStatus:e.reviewStatus||''});}
  x.code=e.code||x.code;x.path=e.path||x.path;x.anchor=e.anchor||x.anchor;x.locator=e.locator||x.locator;x.n=e.n||x.n;x.label=e.label||x.label;map.set(id,x);
 }return [...map.values()]}
async function record(task,event,answer=''){const a=await identity();if(!a||a.cls!==9)return false;
 if(!PAGES.includes(task.path)||!validAnchor(task.anchor))return false;
 const e={id:uuid(),path:task.path,anchor:task.anchor,event,answer:String(answer).slice(0,2000)};
 if(!(await enqueue(a.code,e))){lastError='Не удалось сохранить запись на устройстве. Повтори попытку при доступе к сети.';try{const j=await api({t:a.code,fipi:{op:'record',events:[e],after:lastSeq(a.code)}});merge(a.code,j.events||[]);return (j.ack||[]).includes(e.id)}catch{return false}}
 lastError='';updateIndicators();flush().then(()=>notifyRefresh());return true
}
let stateListeners=[];const notifyRefresh=()=>{if(auth?.code)stateListeners.forEach(fn=>fn(aggregate(historyFor(auth.code))))};
function addStyle(){if(document.getElementById('fipi-sync-style'))return;const st=document.createElement('style');st.id='fipi-sync-style';st.textContent='.fipi-account{display:flex;flex-wrap:wrap;align-items:center;gap:.55rem;margin:0 0 1rem;padding:.8rem;border:1px solid #b49d79;border-radius:12px;background:var(--card,#fff5e6);color:var(--ink,#283d31);font:inherit}.fipi-account p{margin:0;flex:1 1 170px}.fipi-account button,.fipi-account a,.fipi-controls button{font:inherit;font-size:16px;padding:.55rem .8rem;border:1px solid #66846a;border-radius:9px;background:var(--card,#fff8ee);color:var(--ink,#183e2d);cursor:pointer}.fipi-controls button{background:#fff1d8;color:#1c3024;border-color:#b9a57b}.fipi-account button,.fipi-account a{background:#20362a;color:#f4e4c9;border-color:#758c72}.fipi-controls button:focus-visible,.fipi-account button:focus-visible,.fipi-account a:focus-visible{outline:3px solid #dda455;outline-offset:2px}.fipi-controls{display:flex;flex-wrap:wrap;gap:.5rem;margin:1rem 0}.fipi-review-input{display:block;width:100%;min-height:110px;box-sizing:border-box;border:1px solid #8a9478;border-radius:9px;padding:.7rem;font:inherit}.fipi-sync-feedback{font-size:.94rem;min-height:1.4em;overflow-wrap:anywhere}.fipi-link-note{font-size:.9rem;color:inherit}.fipi-mini{margin:1rem 0;overflow-wrap:anywhere}.fipi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:.6rem}.fipi-row{padding:.7rem;border:1px solid #a89b80;border-radius:10px;min-width:0}.fipi-row a{overflow-wrap:anywhere}.fipi-answer-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:.6rem}.fipi-answer-pair p{white-space:pre-wrap;overflow-wrap:anywhere;margin:.2rem 0}.fipi-err{color:#be5b49}.fipi-correct{color:inherit}.fipi-code{font-family:monospace}';document.head.append(st)}
const el=(tag,text='',cls='')=>{const x=document.createElement(tag);x.textContent=text;if(cls)x.className=cls;return x};
const button=(label,act)=>{const b=el('button',label);b.type='button';b.onclick=act;return b};
function link(href,label){const a=el('a',label);a.href=href;return a}
function publicLink(task){return location.origin+task.path+'#'+encodeURIComponent(task.anchor)}
function safePublicLink(task){return task.path+'#'+encodeURIComponent(task.anchor)}
async function copy(text,b){try{await navigator.clipboard.writeText(text);b.textContent='Скопировано'}catch{const i=el('input');i.readOnly=true;i.value=text;b.after(i);i.select();b.textContent='Скопируй выделенную ссылку'}}
function banner(root){if(new URLSearchParams(location.search).has('fipi_teacher'))return null;addStyle();const bar=el('section','','fipi-account');bar.setAttribute('aria-label','Личный прогресс ОГЭ');const status=el('p','Проверяю вход…');status.setAttribute('role','status');bar.append(status);root.prepend(bar);updateIndicators();return bar}
async function updateIndicators(){const a=auth||candidate(),waiting=a?.cls===9?(await queueAll(a.code)).length:0;
 document.querySelectorAll('.fipi-account').forEach(bar=>{bar.replaceChildren();const p=el('p',a?.verified?(a.cls===9?('Кабинет: '+a.name+' · '+(waiting?'В очереди на отправку: '+waiting:'Прогресс синхронизируется')+(lastError?' · '+lastError:'')):'Это кабинет '+a.cls+' класса. Практика без записи в ОГЭ.'):'Гость · результаты сохраняются только на этом устройстве.');p.setAttribute('role','status');bar.append(p);
 if(a?.verified){bar.append(link(a.cls===9?'/bank-fipi/moy-oge.html':CAB,a.cls===9?'Мой ОГЭ':'Мой кабинет'),button('Сменить ученика',()=>logout()))}
 else bar.append(link(loginURL(location.href),'Войти в кабинет'))})
}
function addTaskControls(c,t,manual=false,doCheck=null){
 const row=el('div','','fipi-controls');const copyBtn=button('Копировать ссылку',()=>copy(publicLink(t),copyBtn));row.append(copyBtn);
 if(doCheck)row.append(button('Проверить задание',doCheck));
 if(manual&&!new URLSearchParams(location.search).has('fipi_teacher')){const box=el('textarea');box.className='fipi-review-input';box.placeholder='Запиши ответ и ход решения, если нужна проверка преподавателя';box.setAttribute('aria-label','Моё решение');box.maxLength=2000;row.before();const feedback=el('p','','fipi-sync-feedback');feedback.setAttribute('role','status');const r=button('Отправить решение преподавателю',async()=>{if(!box.value.trim()){feedback.textContent='Сначала напиши решение.';return}if(!confirm('Отправить это решение преподавателю для ручной проверки?'))return;r.disabled=true;const ok=await record(t,'request_review',box.value);feedback.textContent=ok?'Решение добавлено к отправке. Подтверждение — в «Мой ОГЭ».':'Войди в кабинет 9 класса, чтобы отправить решение.';r.disabled=false});c.append(box,row,feedback);row.append(r)}
 else c.append(row);
 c.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open&&!d.dataset.fipiOpened){d.dataset.fipiOpened='1';record(t,'solution')}}));
}
function taskFromCard(c,n,path=location.pathname){const code=c.dataset.fipiCode||'';return {path,anchor:c.id||c.getAttribute('aria-labelledby'),code,n}}
function sectionNumber(path){if(path.includes('praktika-11-'))return 11;if(path.includes('n01-05'))return 1;return +(path.match(/n(\d+)\.html$/)||[])[1]}
async function connect({cards,restore}){addStyle();const root=document.querySelector('main')||document.body;banner(root);const tasks=cards.map(c=>taskFromCard(c,sectionNumber(location.pathname)));
 const a=await identity();if(a?.cls===9){stateListeners.push(restore);await retrieve();notifyRefresh();flush().then(notifyRefresh)}
 for(let i=0;i<cards.length;i++){const c=cards[i],t=tasks[i];if(!validAnchor(t.anchor))continue;const f=c.querySelector('form.answer[data-key]');addTaskControls(c,t,!f)}
 updateIndicators();window.addEventListener('online',()=>flush().then(()=>retrieve()).then(notifyRefresh));
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')flush().then(()=>retrieve()).then(notifyRefresh)});
 return {connected:!!a?.verified&&a.cls===9,task:c=>taskFromCard(c,sectionNumber(location.pathname)),record}
}
async function parsePage(path){if(!PAGES.includes(path))throw Error('Неизвестный раздел');const r=await fetch(path,{cache:'no-cache'});if(!r.ok)throw Error('Не удалось открыть раздел');const doc=new DOMParser().parseFromString(await r.text(),'text/html'),n=sectionNumber(path);
 const cards=path.includes('praktika-11-')?[...doc.querySelectorAll('section.task[data-fipi-code]')]:[...doc.querySelectorAll('#practice .t[id]')];return cards.flatMap((c,i)=>{const title=c.querySelector('h2');if(!title)return [];const code=(c.dataset.fipiCode||title.textContent.match(/\b[a-f\d]{6}\b/i)?.[0]||'').toUpperCase(),anchor=c.id||c.getAttribute('aria-labelledby')||'t'+(i+1),label=title.textContent.split('·')[0].trim();return validAnchor(anchor)?[{path,anchor,code,n,label:label||'Задание '+(i+1)}]:[]})}
function selectionURL(items){const data=items.map(x=>x.path+'#'+x.anchor).join('|');if(data.length>3000||items.length>30)throw Error('До 30 заданий в подборке.');return '/bank-fipi/podborka.html?tasks='+encodeURIComponent(data)}
function selectionFromURL(){const raw=new URLSearchParams(location.search).get('tasks')||'';if(raw.length>3000)return [];return raw.split('|').slice(0,30).flatMap(v=>{const [path,anchor,...rest]=v.split('#');return !rest.length&&PAGES.includes(path)&&validAnchor(anchor)?[{path,anchor}]:[]})}
const formatDate=ms=>ms?new Date(ms).toLocaleDateString('ru-RU',{day:'2-digit',month:'2-digit',year:'2-digit'}):'';
window.LiliFipi={API,AUTH,PAGES,LOGIN,CAB,rawAuth,candidate,identity,authenticate,registerCabinet,getCabinetCode,clearAuth,logout,safeReturn,loginURL,isFipi,api,record,flush,retrieve,aggregate,historyFor,labels,esc,addStyle,el,button,link,banner,connect,taskFromCard,addTaskControls,sectionNumber,parsePage,selectionURL,selectionFromURL,safePublicLink,publicLink,copy,formatDate,updateIndicators,notifyRefresh};
})();
