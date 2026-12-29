/* Temporary revocable sessions. No raw passwords or invitations in new storage. Cabinet endpoint only. */
(function(g){'use strict';
if(g.LmAuth)return;
const API='https://script.google.com/macros/s/AKfycbwg68-wqapNubGW4BuTEB_ri38yu41uV8hoQPOhluE84y4ZSRfZ9-sFl--uwv7T7AA_xA/exec';
const T='lm-teacher-session-v1',P='lm-pupil-session-v1',O='lili-fipi-auth-v1',TAB='lili-cabinet-this-tab';
const s=g.sessionStorage,l=g.localStorage,nativeFetch=g.fetch.bind(g);
const get=(storage,key)=>{try{return JSON.parse(storage.getItem(key)||'null')}catch{return null}};
const set=(storage,key,val)=>{try{storage.setItem(key,JSON.stringify(val));return true}catch{return false}};
const remove=(storage,key)=>{try{storage.removeItem(key)}catch{}};
const valid=(x,role)=>x&&new RegExp('^'+(role==='teacher'?'ts1_':'ps1_')+'[a-f0-9]{64}$').test(x.token||'')&&Number.isFinite(x.exp)&&x.exp>Date.now()&&(role==='teacher'||/^[a-z0-9]{10}$/.test(x.code||''));
let t=get(s,T)||get(l,T),p=get(s,P)||get(l,P);
if(!valid(t,'teacher')){t=null;remove(s,T);remove(l,T)}
if(!valid(p,'pupil')){p=null;remove(s,P);remove(l,P)}
// Before any auth path: discard the old persisted teacher password. Do not migrate it.
remove(l,'cab-admin');remove(s,'cab-admin');
for(const k of Object.keys(l))if(k.startsWith('cab-t-'))remove(l,k);
const channel=typeof g.BroadcastChannel==='function'?new BroadcastChannel('lm-session-change-v1'):null;
const announce=(role,token)=>{try{channel?.postMessage({role,token})}catch{}};
function clear(role,token){
 const key=role==='teacher'?T:P,roleVal=role==='teacher'?t:p;const matches=roleVal?.token===token||!token;
 if(matches){if(role==='teacher'){t=null;for(const k of Object.keys(s))if(k.startsWith('cab-t-'))remove(s,k);}else{p=null;remove(s,TAB);remove(s,'lili-oge30-d05-assigned-context-v1');}}
 for(const st of [s,l])if(!token||get(st,key)?.token===token)remove(st,key);
 if(matches)g.dispatchEvent(new CustomEvent('lili:session-ended',{detail:{role,token}}));
}
channel?.addEventListener('message',e=>{if(e.data&&['teacher','pupil'].includes(e.data.role)&&e.data.token)clear(e.data.role,e.data.token)});
async function action(body){
 const r=await nativeFetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body),cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(18000)});
 if(!r.ok)throw Error('net');const j=await r.json();if(j.error||!j.ok)throw Error(j.error||'auth_required');return j;
}
function teacher(){if(valid(t,'teacher'))return t;const other=get(s,T)||get(l,T);return valid(other,'teacher')?t=other:null;}
function teacherToken(){return teacher()?.token||''}
function pupil(){if(valid(p,'pupil'))return p;const other=get(s,P)||get(l,P);return valid(other,'pupil')?p=other:null;}
function save(role,j,remember){
 const key=role==='teacher'?T:P; if(!valid(j,role))throw Error('auth_required');
 const record={token:j.token,exp:j.exp,remember:!!remember,...(role==='pupil'?{code:j.code,name:j.name,cls:Number(j.cls),verified:true}:{})};
 if(!set(s,key,record)&&!remember)throw Error('Нет защищённого сеанса вкладки');
 if(remember)set(l,key,record);else remove(l,key);
 if(role==='teacher')t=record;
 else{p=record;try{s.setItem(TAB,p.code)}catch{}}
 return record;
}
async function teacherLogin(password,remember=false){const j=await action({teacherLogin:1,password:String(password||'')});return save('teacher',j,remember)}
// Never migrate merely because an invitation-like string appeared in the URL.
const legacyQueueDB=()=>new Promise((resolve,reject)=>{if(!g.indexedDB){reject(Error('storage'));return}const r=g.indexedDB.open('lili-fipi-journal',1);r.onupgradeneeded=()=>{const db=r.result,st=db.createObjectStore('queue',{keyPath:'key'});st.createIndex('owner','owner')};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
async function migrateOwner(oldCode,newCode){
 if(oldCode===newCode)return;
 const escCode=x=>String(x).replace(/[.*+?^$\{\}()|[\]\\]/g,'\\$&');
 const scopes=['fipi-assignment-info:','fipi-journal:','fipi-queue:','fipi-receipt:','fipi-outbox:','fipi-draft:','fipi-submission:','cab-data-','cab-v1-','lili-resume-v1:','lili-quiz:','lili:g5:v1:','dz:'];
 const moves=[];let skipped=false;
 for(const k of Object.keys(localStorage)){
   const prefix=scopes.find(x=>k===x+oldCode||k.startsWith(x+oldCode+':'));
   let next=prefix?k.replace(prefix+oldCode,prefix+newCode):'';
   if(!next&&(k.startsWith('lilimath.fipi.trainer.v1:')||k.startsWith('lilimath:oge11-7graphs:v1:'))){const re=new RegExp(':'+escCode(oldCode)+'(?=:|$)');if(re.test(k))next=k.replace(re,':'+newCode)}
   if(!next&&k.includes(':cab:'+oldCode+':'))next=k.replace(':cab:'+oldCode+':',':cab:'+newCode+':');
   if(!next)continue;
   let value=localStorage.getItem(k);
   if(k.startsWith('fipi-submission:')){const o=JSON.parse(value);value=JSON.stringify({...o,c:newCode});}
   if(k.startsWith('fipi-outbox:')||k==='fipi-queue:'+oldCode){const o=JSON.parse(value);const rewrite=e=>({...e,owner:newCode,key:newCode+':'+e.id});value=JSON.stringify(Array.isArray(o)?o.map(rewrite):rewrite(o));}
   if(localStorage.getItem(next)!==null&&localStorage.getItem(next)!==value){
     if(k==='fipi-queue:'+oldCode||k==='fipi-journal:'+oldCode){const a=JSON.parse(localStorage.getItem(next)),b=JSON.parse(value);value=JSON.stringify([...new Map([...a,...b].map(e=>[e.id,e])).values()]);}
     else { // preserve both incompatible preexisting local records, do not erase unsent material
       skipped=true;continue;
     }
   }
   localStorage.setItem(next,value);moves.push([k,next]);
 }
 // Atomically move queued events, not history in an unscoped guest account.
 if(window.indexedDB){
   const db=await legacyQueueDB();
   try{await new Promise((resolve,reject)=>{const tx=db.transaction('queue','readwrite'),store=tx.objectStore('queue'),q=store.index('owner').getAll(oldCode);
     q.onsuccess=()=>{for(const e of q.result){const key=newCode+':'+e.id;store.put({...e,owner:newCode,key});store.delete(e.key)}};
     q.onerror=()=>reject(q.error);tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(tx.error||Error('storage'));
   });}finally{db.close()}
 }
 moves.forEach(([k])=>localStorage.removeItem(k));
 for(const k of ['lili-g5-assignment-v2','lili-oge30-d05-assigned-context-v1']){
   const v=get(s,k);if(v&&typeof v==='object'){
     let changed=false;for(const prop of ['t','code','student','studentCode'])if(v[prop]===oldCode){v[prop]=newCode;changed=true}
     if(changed)set(s,k,v);
   }
 }
 // Grade 6 stores per-assignment attempts as children of one shared map.
 const mapKey='lilimath-fraction-control-6-v1',all=get(l,mapKey);
 if(all&&typeof all==='object'&&!Array.isArray(all)){
   let changed=false;const prefix='cab:'+oldCode+':';
   for(const k of Object.keys(all))if(k.startsWith(prefix)){
    const next='cab:'+newCode+':'+k.slice(prefix.length);
    if(Object.hasOwn(all,next)&&JSON.stringify(all[next])!==JSON.stringify(all[k])){skipped=true;continue;}
    all[next]=all[k];delete all[k];changed=true;
   }
   if(changed&&!set(l,mapKey,all))throw Error('storage');
 }
 // OGE Day 05 uses one session-scoped key per assignment, with an owner field.
 for(const k of Object.keys(s))if(/^lili-oge30-d05-\d{1,20}$/.test(k)){
   const v=get(s,k);if(v?.owner===oldCode){if(!set(s,k,{...v,owner:newCode}))throw Error('storage');}
 }
 clearLegacyPupil(oldCode);
 if(skipped)throw Error('draft_conflict');
}
async function migrateVerified(raw,record){
 try{await migrateOwner(raw,record.code);return record}
 catch(e){g.alert('Ранее сохранённые ответы остались на устройстве: их перенос не подтверждён. Не очищай данные и сообщи Лилии.');return record}
}
async function pupilLogin(invite,remember=false){
 const current=pupil();if(current)throw Error('Сначала выйди из текущего кабинета, чтобы сменить ученика.');
 const raw=String(invite||'').trim().toLowerCase();if(!/^[a-z0-9]{10}$/.test(raw))throw Error('invalid_invite');
 const j=await action({pupilLogin:1,invite:raw,remember:!!remember});
 // Another tab signing in while the link is being checked must not silently switch accounts.
 if(pupil())throw Error('account_changed');
 return migrateVerified(raw,save('pupil',j,remember));
}
// Compare the legacy invite with the *server-side* owner of this session.
async function resolveLegacyLink(invite){
 const raw=String(invite||'').trim().toLowerCase();if(!/^[a-z0-9]{10}$/.test(raw))throw Error('invalid_invite');
 const a=pupil();
 if(!a)return pupilLogin(raw,false);
 if(a.code===raw)return a;
 try{
  const j=await action({pupilSession:1,session:a.token,inviteCheck:raw});
  if(pupil()?.token!==a.token)throw Error('account_changed');
  if(j.code!==a.code)throw Error('invite_mismatch');
  return migrateVerified(raw,save('pupil',{...a,...j},a.remember));
 }catch(e){
  if(e.message==='auth_expired'||e.message==='auth_required'){endExpired('pupil',a.token);throw Error('session_ended')}
  throw e;
 }
}
async function pupilRefresh(){const a=pupil();if(!a)return null;try{const j=await action({pupilSession:1,session:a.token});if(j.code!==a.code)throw Error('auth_required');if(pupil()?.token!==a.token)return null;return save('pupil',{...a,...j},a.remember)}catch(e){if(e.message==='auth_expired'||e.message==='auth_required'){clear('pupil',a.token);announce('pupil',a.token);return null;}throw e}}
async function logout(role){const a=role==='teacher'?teacher():pupil();if(!a)return true;
 try{await action(role==='teacher'?{teacherLogout:1,admin:a.token}:{pupilLogout:1,session:a.token});}catch(e){return false}
 clear(role,a.token);announce(role,a.token);return true;
}
function endExpired(role,token){clear(role,token);announce(role,token)}
function localLock(role){const a=role==='teacher'?teacher():pupil();if(a){clear(role,a.token);announce(role,a.token)}}
function oldPupilCode(){const x=get(s,O)||get(l,O);return /^[a-z0-9]{10}$/i.test(x?.code||'')?x.code:'';}
function clearLegacyPupil(code){for(const st of [s,l])if(get(st,O)?.code===code)remove(st,O);}
async function cabinetFetch(url,opts={}){
 let u;try{u=new URL(String(url),g.location.origin)}catch{return nativeFetch(url,opts)}
 if(u.origin+u.pathname!==API)return nativeFetch(url,opts);
 const o={...opts,referrerPolicy:'no-referrer',cache:'no-store'};
 let body;try{if(typeof o.body==='string')body=JSON.parse(o.body)}catch{}
 const a=pupil(),supplied=body?.t??u.searchParams.get('t');
 if(supplied&&supplied!=='demo'&&!body?.admin&&!body?.teacherLogin&&!body?.pupilLogin&&!body?.pupilSession&&!body?.pupilLogout){
   // Mismatch is not auto-switched. Logged-out alias and mismatched pupils require explicit personal login.
   if(!a||supplied!==a.code)throw Error('Открой свой личный кабинет и войди перед отправкой.');
   if(body){body.t=a.token;body.scope=a.code;o.body=JSON.stringify(body)}
   else{const q=Object.fromEntries(u.searchParams);delete q.t;u=new URL(API);o.method='POST';o.headers={'Content-Type':'text/plain;charset=utf-8'};o.body=JSON.stringify({pupilGet:q,session:a.token,scope:a.code});}
 }
 const response=await nativeFetch(u.href,o);
 if(response.ok){try{const j=await response.clone().json();if(j.error==='auth_expired'||j.error==='auth_required'){if(body?.admin&&teacher()?.token===body.admin)endExpired('teacher',body.admin);else if(a&&supplied===a.code)endExpired('pupil',a.token)}}catch{}}
 return response;
}
g.LmAuth={API,resolveLegacyLink,localLock,teacher,teacherToken,teacherLogin,pupil,pupilLogin,pupilRefresh,logout,endExpired,oldPupilCode,clearLegacyPupil,fetch:cabinetFetch,remove,get};
// The authentication bootstrap is the first blocking script on every protected
// page. Legacy invites remain in this closure, never in history/storage/referrers.
function protectLegacyLink(){
 const u=new URL(location.href),cab=u.pathname==='/kabinet.html';
 const query=u.searchParams.getAll('lili_student');
 const hash=cab&&/^#[a-z0-9]{10}$/i.test(u.hash)?u.hash.slice(1):'';
 if(!query.length&&!hash)return;
 const values=[...query,...(hash?[hash]:[])].map(x=>String(x).trim().toLowerCase());
 let raw=values[0],invalid=values.some(x=>x!==raw)||!/^[a-z0-9]{10}$/.test(raw);
 if(cab&&u.hash&&!hash)invalid=true;
 if(u.pathname==='/bank-fipi/podborka.html'&&u.searchParams.has('fp_assignment')&&u.searchParams.has('lili_hw')&&u.searchParams.get('fp_assignment')!==u.searchParams.get('lili_hw'))invalid=true;
 // Already-authenticated opaque scope, not an invitation. Normal page flow.
 if(!invalid&&pupil()?.code===raw&&query.length<=1&&(!query.length||query[0]===raw)&&(!hash||hash===raw)){
  if(u.pathname==='/bank-fipi/podborka.html'&&/^\d{1,15}$/.test(u.searchParams.get('lili_hw')||'')){u.searchParams.set('fp_assignment',u.searchParams.get('lili_hw'));u.searchParams.delete('lili_hw');history.replaceState(history.state,'',u.pathname+u.search+u.hash);}
  return;
 }
 // Scrub before anything downstream is allowed to read or reuse the URL.
 u.searchParams.delete('lili_student');if(hash)u.hash='';
 const clean=u.pathname+u.search+u.hash;
 history.replaceState(null,'',clean);
 // CSP added synchronously in <head> before the parser reaches page scripts.
 // No trainer, redirects or request hooks should run before owner verification.
 const guard=document.createElement('meta');guard.httpEquiv='Content-Security-Policy';
 guard.content="script-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'";
 document.head.append(guard);
 const ref=document.createElement('meta');ref.name='referrer';ref.content='no-referrer';document.head.append(ref);
 const sty=document.createElement('style');
 sty.textContent='html{background:#16231a!important}body>*{visibility:hidden!important}body>#lm-link-bridge{visibility:visible!important}#lm-link-bridge *{visibility:visible!important}';
 document.head.append(sty);
 const show=()=>{
   document.title='Безопасный вход · lili.math';
   const shell=document.createElement('div');shell.id='lm-link-bridge';document.body.replaceChildren(shell);
   const shadow=shell.attachShadow({mode:'open'});
   const css=document.createElement('style');css.textContent=':host{all:initial;display:block;position:fixed;inset:0;z-index:2147483647;overflow:auto;background:#16231a;color:#f2e6d3;font:16px/1.5 system-ui,-apple-system,sans-serif;visibility:visible!important}main{box-sizing:border-box;max-width:38rem;margin:clamp(1rem,8vh,5rem) auto;padding:1.4rem;border:1px solid #787d61;border-radius:1rem;background:#26392b}h1{font-size:1.5rem;line-height:1.25}p{margin:.8rem 0}button,a{display:block;box-sizing:border-box;width:100%;margin:.8rem 0;padding:.8rem;border-radius:.65rem;font:inherit;border:1px solid #9cab7c;text-align:center;background:#e7d6ba;color:#16231a;cursor:pointer}button:focus-visible,a:focus-visible{outline:3px solid #e5ad62;outline-offset:2px}@media(max-width:480px){main{margin:1rem}}';
   const panel=document.createElement('main'),h=document.createElement('h1'),msg=document.createElement('p'),buttons=document.createElement('div');
   msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');panel.append(h,msg,buttons);shadow.append(css,panel);
   const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);buttons.append(b);return b};
   const link=(label,path)=>{const a=document.createElement('a');a.textContent=label;a.href=path;buttons.append(a);};
   const say=(title,info)=>{h.textContent=title;msg.textContent=info;buttons.replaceChildren()};
   function go(a){
     const target=new URL(clean,location.origin);
     // A return is always this same protected document, never a caller-supplied external destination.
     if(target.origin!==location.origin||target.pathname!==u.pathname){
       raw='';say('Открой личный кабинет','Не удалось безопасно вернуться к заданию. Найди его в своём кабинете.');link('Перейти в кабинет','/kabinet.html');return;
     }
     if(cab){target.hash='';}
     else{target.searchParams.set('lili_student',a.code);}
     if(target.pathname==='/bank-fipi/podborka.html'&&/^\d{1,15}$/.test(target.searchParams.get('lili_hw')||'')){target.searchParams.set('fp_assignment',target.searchParams.get('lili_hw'));target.searchParams.delete('lili_hw')}
     raw=''; // no longer needed
     const path=target.pathname+target.search+target.hash;
     if(path===location.pathname+location.search+location.hash)location.reload();
     else location.replace(path);
   }
   function guest(){
     say('Открыть личное задание','Это личная ссылка. Войди по ней, чтобы продолжить. Черновики других учеников не будут затронуты.');
     button('Войти по этой ссылке',check);if(!cab)button('Ввести личный код',recovery);link('Отмена — общий вход','/vhod-uchenika.html');
   }
   function recovery(){
     say('Вход для выполнения задания','Эта ссылка открывает назначение. Введи личный код или всю личную ссылку, которую прислала Лилия. После входа откроется именно эта работа.');
     const label=document.createElement('label'),input=document.createElement('input'),hint=document.createElement('p');
     label.textContent='Личный код или личная ссылка';input.type='password';input.autocomplete='current-password';input.maxLength=200;
     input.style.cssText='display:block;box-sizing:border-box;width:100%;margin:.5rem 0;padding:.75rem;border-radius:.5rem;font:inherit;color:#16231a;background:#fff';
     label.append(input);hint.setAttribute('role','alert');buttons.append(label,hint);
     let busy=false;const submit=button('Войти и открыть задание',signIn);input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();signIn()}});
     link('Перейти ко входу','/vhod-uchenika.html');
     async function signIn(){
       if(busy)return;
       // Do not change or log out an account which appeared in another tab while the form was open.
       const current=pupil();if(current){if(current.code===raw){go(current);return}mismatch();return}
       let invite=input.value.trim().toLowerCase();input.value='';
       if(invite.startsWith('https://')){try{const p=new URL(invite);if(p.origin!==location.origin||p.pathname!=='/kabinet.html'||p.search||p.username||p.password)throw Error('wrong');invite=p.hash.slice(1)}catch{hint.textContent='Вставь личный код или ссылку на свой кабинет lilimath.ru.';return}}
       if(!/^[a-z0-9]{10}$/.test(invite)){hint.textContent='Проверь личный код: нужно 10 символов.';return}
       busy=true;submit.disabled=true;hint.textContent='Проверяю вход…';
       try{
         const a=await pupilLogin(invite,false);
         // The authenticated server-issued scope must be the same scope as the deep link.
         // A genuine old raw invitation is also permitted, but a different pupil cannot open this assignment.
         if(a.code!==raw&&invite!==raw){mismatch();return}
         go(a);
       }catch(e){hint.textContent=['not_found','invalid_invite','bad_invite','invite_invalid','denied'].includes(e.message)?'Код не подошёл. Проверь его или попроси Лилию прислать личную ссылку.':e.message==='account_changed'?'Открыт другой кабинет. Вернись ко входу.':'Не удалось проверить вход. Попробуй снова.';}
       finally{invite='';busy=false;submit.disabled=false;}
     }
   }
   function mismatch(){
     say('Ссылка другого кабинета','Ты уже вошёл в другой кабинет. Для смены ученика сначала явно выйди из текущего. Неотправленные ответы сохранятся для его следующего входа.');
     button('Выйти и открыть эту ссылку',async()=>{
       say('Выход из текущего кабинета','Сохраняю черновики на устройстве и подтверждаю выход на сервере.');
       if(!await logout('pupil')){say('Не удалось выйти','Нет подтверждения выхода. Текущий кабинет и черновики не изменены. Повтори при наличии связи.');button('Повторить проверку',check);link('Вернуться в текущий кабинет','/kabinet.html');return}
       guest();
     });link('Остаться в текущем кабинете','/kabinet.html');
   }
   async function check(){
     say('Проверяю личную ссылку','Сверяю её с кабинетом. Это не отправка работы.');
     try{const a=await resolveLegacyLink(raw);if(a)go(a);else throw Error('session_ended')}
     catch(e){
       if(e.message==='invite_mismatch'){mismatch();return;}
       if(e.message==='session_ended'){guest();return;}
       const bad=['invalid_invite','bad_invite','no_student','denied','auth_required','not_found','invite_invalid'].includes(e.message);
       // Older or copied links can contain a session alias, not an invitation. Never authorize by alias alone;
       // offer explicit login using the real code, and verify the exact scope before returning to this assignment.
       if(bad&&!cab){if(pupil()){mismatch();return}recovery();return}
       say(bad?'Личная ссылка не действует':'Не удалось проверить ссылку',bad?'Открой новую личную ссылку от преподавателя.':'Проверь подключение к интернету, затем повтори. Не закрывай страницу, если хочешь сохранить эту ссылку для повторной проверки.');
       if(!bad)button('Повторить',check);
       link('Вернуться ко входу','/vhod-uchenika.html');
     }
   }
   if(invalid){raw='';say('Некорректная личная ссылка','В адресе указаны разные или недействительные данные. Попроси преподавателя прислать личную ссылку.');link('Общий вход','/vhod-uchenika.html');return;}
   if(pupil())check();else guest();
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show,{once:true});else show();
}
protectLegacyLink();

})(window);
