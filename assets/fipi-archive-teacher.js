/* Direct teacher mode on the FIPI archive home. Existing APIs and calendar are unchanged. */
(()=>{'use strict';
if(window.LiliArchiveTeacher||window.top!==window||!/^\/bank-fipi\/(?:index\.html)?$/.test(location.pathname))return;
window.LiliArchiveTeacher={version:1};
const KEY='lj-direct-drafts-v1', CAT='/assets/fipi-lesson-catalog.json?v=direct1', CSS='/assets/fipi-lesson-journal.css?v=lesson1';
const MARK={easy:'Легко',help:'С подсказкой',repeat:'Нужно повторить'}, mark=v=>v===null||Object.prototype.hasOwnProperty.call(MARK,v);
const date=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const fmt=v=>date(v)?v.split('-').reverse().join('.'):v;
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Samara'}).format(new Date());
const teacherToken=x=>typeof x==='string'&&/^ts1_[a-f0-9]{64}$/.test(x);
const codeOK=x=>typeof x==='string'&&/^[a-z0-9]{10}$/i.test(x);
const fipiCode=x=>typeof x==='string'&&/^[A-F0-9]{6}$/.test(x);
const n=(t,s='',d=document)=>{const e=d.createElement(t);if(s)e.textContent=s;return e};
const button=(s,d=document)=>{const b=n('button',s,d);b.type='button';b.className='btn ghost';return b};
const option=(v,s,d=document)=>{const e=n('option',s,d);e.value=v;return e};
const label=(s,e,d=document)=>{const l=n('label',s,d);l.append(e);return l};
const word=v=>v%10===1&&v%100!==11?'задание':v%10>=2&&v%10<=4&&!(v%100>=12&&v%100<=14)?'задания':'заданий';
const statusText=e=>({auth_expired:'Сеанс истёк. Войди как преподаватель снова.',auth_required:'Нужно снова войти как преподаватель.',bad_password:'Пароль не подошёл.',locked:'Вход временно заблокирован. Попробуй позже.',journal_conflict:'Отметки изменились на сервере. Открой день заново и проверь черновик.',journal_catalog_changed:'Архив обновился. Открой режим преподавателя заново.',journal_off:'Журнал пока недоступен.',not_found:'Ученик не найден или недоступен.',changed:'Данные ученика изменились. Открой его снова.',busy:'Сейчас идёт другое сохранение. Повтори немного позже.',save_unknown:'Нет подтверждения назначения. Сначала проверь, появилось ли ДЗ в кабинете.',verify_missing:'Назначение пока не найдено; не отправляю его автоматически.',catalog:'Не удалось загрузить каталог.'}[e?.message]||'Не удалось получить подтверждение. Проверь связь и повтори.');
const sha=async s=>{if(!window.crypto?.subtle)return null;try{return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(b=>b.toString(16).padStart(2,'0')).join('')}catch{return null}};
function css(d=document){if(d.querySelector('link[data-lj-direct-css],link[data-lj-css]'))return;const l=n('link','',d);l.rel='stylesheet';l.href=CSS;l.dataset.ljDirectCss='';d.head.append(l)}
function readShelf(fingerprint){try{let x=JSON.parse(sessionStorage.getItem(KEY)||'null');if(fingerprint&&x&&x.fingerprint===fingerprint&&typeof x.drafts==='object'&&x.drafts&&!Array.isArray(x.drafts))return x;sessionStorage.removeItem(KEY)}catch{}return {fingerprint,drafts:{},current:null}}
function putShelf(x){if(!x.fingerprint)return false;try{sessionStorage.setItem(KEY,JSON.stringify(x));return true}catch{return false}}
function clearShelf(){try{sessionStorage.removeItem(KEY)}catch{}}
function selectionKeys(raw,F){try{const u=new URL(raw,location.origin);if(u.origin!==location.origin||u.pathname!=='/bank-fipi/podborka.html')return null;const a=(u.searchParams.get('tasks')||'').split('|');if(!a.length||a.length>30||a.some(x=>{const p=x.split('#');return p.length!==2||!F.PAGES.includes(p[0])||!(/^[A-Za-z0-9_-]{1,100}$/).test(p[1])}))return null;return [...new Set(a)].sort()}catch{return null}}
function allAssigned(hw,cat,day,F){
 const out=new Set();
 for(const h of hw||[]){if(!h||['cancelled','canceled','archived'].includes(h.status)||!String(h.t||'').startsWith('[На '+fmt(day)+'] '))continue;
  let ks=selectionKeys(h.url,F);
  if(!ks){try{const u=new URL(h.url,location.origin);if(u.origin!==location.origin||!u.hash)continue;const k=u.pathname+u.hash;ks=cat[k]?[k]:Object.keys(cat).filter(q=>q.split('#')[0]===u.pathname&&cat[q][1]===u.hash.slice(1).toUpperCase())}catch{ks=[]}}
  for(const k of ks||[])if(cat[k])out.add(k);
 }return out;
}
function matchExact(hw,p,F){return (hw||[]).find(h=>String(h.t||'').startsWith('[На '+fmt(p.day)+'] ')&&JSON.stringify(selectionKeys(h.url,F))===JSON.stringify(selectionKeys(p.url,F)))}
function payloadFor(owner,p){return {admin:p.token,op:'hwAdd',t:owner,text:'[На '+fmt(p.day)+'] '+p.title,url:p.url,label:'Решать',due:p.due,n:'',file:'',sec:'огэ',files:[],notify:false}}
function addedExactly(before,after,p){const old=new Set((before||[]).map(h=>h.id));return (after||[]).filter(h=>!old.has(h.id)&&h.t===p.text&&h.n===(p.n||'')&&h.due===p.due&&h.url===p.url&&h.label===p.label&&(h.files||[]).length===0).length===1}
function validateStudent(d,c){if(!d||d.code!==c||d.active===false||Number(d.cls)!==9||!Array.isArray(d.hw))throw Error('changed');return d}
async function assign({F,A,owner,token,p,cat,allowed}){
 if(!allowed()||A.teacherToken()!==token||!teacherToken(token)||!codeOK(owner)||typeof p.title!=='string'||!p.title.startsWith('ФИПИ · ')||!date(p.day)||!date(p.due)||p.due<p.day)throw Error('changed');
 const ks=selectionKeys(p.url,F);if(!ks||ks.some(k=>!cat[k]))throw Error('catalog');
 const get=async()=>{const j=await F.api({admin:token,op:'get',t:owner});if(!allowed()||A.teacherToken()!==token)throw Error('changed');return validateStudent(j.d,owner)};
 const before=await get();
 if(matchExact(before.hw,p,F))return {hw:before.hw,already:true};
 const assigned=allAssigned(before.hw,cat,p.day,F),overlap=ks.filter(k=>assigned.has(k));
 if(overlap.length)return {hw:before.hw,overlap};
 if(p.verifyOnly)return {hw:before.hw,missing:true};
 const b=payloadFor(owner,{...p,token});
 let res;try{res=await F.api(b)}catch(e){
   if(['auth_expired','auth_required','bad_value','changed','not_found'].includes(e?.message))throw e;
   // The write may already have succeeded. Read it back; do not send twice.
   try{const check=await get();if(addedExactly(before.hw,check.hw,b)||matchExact(check.hw,p,F))return {hw:check.hw,recovered:true}}catch{}
   throw Error('save_unknown');
 }
 if(!allowed()||A.teacherToken()!==token)throw Error('changed');
 try{const d=validateStudent(res?.d,owner);if(addedExactly(before.hw,d.hw,b)||matchExact(d.hw,p,F))return {hw:d.hw}}catch{}
 try{const check=await get();if(addedExactly(before.hw,check.hw,b)||matchExact(check.hw,p,F))return {hw:check.hw,recovered:true}}catch{}
 throw Error('save_unknown');
}
let catalogJob;function catalog(F){return catalogJob||(catalogJob=fetch(CAT,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('catalog');return r.json()}).then(j=>{if(!j||Array.isArray(j)||typeof j!=='object')throw Error('catalog');const map=Object.create(null);for(const [k,v] of Object.entries(j)){const q=k.split('#');if(q.length===2&&F.PAGES.includes(q[0])&&/^[A-Za-z0-9_-]{1,100}$/.test(q[1])&&Array.isArray(v)&&Number.isInteger(v[0])&&(v[1]===''||fipiCode(v[1])))map[k]=v;}if(!Object.keys(map).length)throw Error('catalog');return map}).catch(e=>{catalogJob=null;throw e}))}
function currentMarks(raw,cat){const out=Object.create(null);const rev=new Map(Object.entries(cat).filter(([,v])=>fipiCode(v[1])).map(([k,v])=>[v[1],k]));for(const [c,v] of Object.entries(raw||{})){const k=rev.get(c);if(k&&mark(v)&&v!==null)out[k]=v}return out}
function codeFromCard(c){return String(c.dataset.fipiCode||c.querySelector('h2')?.textContent.match(/\b[A-F\d]{6}\b/i)?.[0]||'').toUpperCase()}
function cardKey(c,p){return p+'#'+(c.id||c.getAttribute('aria-labelledby')||'')}
function verifiedCard(c,k,cat){const v=cat[k];if(!v)return false;return v[1]?codeFromCard(c)===v[1]:c.querySelector('h2')?.textContent.split('·')[0].trim()===v[2]}
function restoreDraft(raw,cat,original,already,day){
 const diff=new Map(),picks=new Set();let skipped=0,uncertain=raw?.uncertain===true;
 for(const e of Array.isArray(raw?.diff)?raw.diff.slice(0,100):[]){
  if(!e||!cat[e.k]||!cat[e.k][1]||cat[e.k][1]!==e.c||!mark(e.was)||!mark(e.is)){skipped++;continue}
  const now=original[e.k]||null;if(now===e.is)continue;if(now!==e.was){skipped++;continue}diff.set(e.k,e.is);
 }
 for(const e of Array.isArray(raw?.picks)?raw.picks.slice(0,30):[]){if(!e||!cat[e.k]||cat[e.k][1]!==e.c){skipped++;continue}if(!already.has(e.k))picks.add(e.k)}
 if(!picks.size)uncertain=false;
 return {diff,picks,uncertain,skipped,due:date(raw?.due)&&raw.due>=day?raw.due:day,last:typeof raw?.last==='string'&&cat[raw.last]?raw.last:''}
}
function workspace(ctx){
 if(document.querySelector('.lj-direct-workspace')||!ctx.allowed())return;
 const {F,A,owner,token,day,name}=ctx;css();
 const d=n('dialog');d.className='workflow-dialog lj lj-dlg lj-direct-workspace';d.setAttribute('aria-label','Разбор ФИПИ и домашка');document.body.append(d);
 const heading=n('h2',name+' · '+fmt(day));const explanation=n('p','На карточках отметь, как разобрали задание, и отдельно выбери задания в ДЗ. Черновик не отправляется ученику, пока не нажмёшь «Назначить ДЗ».');
 const controls=n('div'),section=n('select'),search=n('input'),find=button('Найти'),matches=n('select'),frame=n('iframe'),actions=n('div'),save=button('Сохранить отметки'),due=n('input'),send=button('Назначить ДЗ'),erase=button('Очистить черновик'),close=button('Закрыть'),count=n('p'),msg=n('p','Загружаю задания…');
 controls.className='lj-bar';actions.className='lj-actions';count.setAttribute('aria-live','polite');msg.className='lj-status';msg.setAttribute('role','status');search.type='search';search.placeholder='Код или номер, например 6.10';search.maxLength=55;section.setAttribute('aria-label','Раздел архива');matches.hidden=true;matches.setAttribute('aria-label','Найденные задания');frame.title='Задания архива ФИПИ';frame.referrerPolicy='no-referrer';due.type='date';due.min=day;due.value=day;
 controls.append(label('Раздел архива',section),label('Поиск задания',search),find,matches);actions.append(save,label('Срок ДЗ',due),send,erase,close);d.append(heading,explanation,controls,frame,count,actions,msg);d.showModal();
 let cat,original={},already=new Set(),picks=new Set(),diff=new Map(),ready=false,busy=false,uncertain=false,last='',pages=[],persisted=true;
 const still=()=>d.isConnected&&d.open&&ctx.allowed()&&A.teacherToken()===token;
 const pending=()=>diff.size+picks.size;
 function persist(){if(!ready||!still()||busy)return;const data={due:due.value,last,uncertain,diff:[...diff].map(([k,is])=>({k,c:cat[k][1],was:original[k]||null,is})),picks:[...picks].map(k=>({k,c:cat[k][1]}))};persisted=ctx.stash(data);}
 function sync(){save.disabled=!ready||busy||!diff.size;send.disabled=!ready||busy||!picks.size;send.textContent=uncertain?'Проверить назначение':'Назначить ДЗ'+(picks.size?' ('+picks.size+')':'');due.disabled=!ready||busy||uncertain;erase.disabled=!ready||busy||!pending()||uncertain;close.disabled=busy;section.disabled=search.disabled=find.disabled=matches.disabled=!ready||busy;count.textContent='Черновик: отметок '+diff.size+' · заданий в ДЗ '+picks.size+(uncertain?' · отправка требует проверки':'');if(ready&&still()&&!busy)persist();}
 function nav(k){if(!still()||!ready||!cat[k])return;last=k;const [p,a]=k.split('#');section.value=p;frame.src=p+'?fipi_teacher=1&lj_pick=1#'+encodeURIComponent(cat[k][1]||a);persist()}
 function paint(){
  if(!still()||!ready)return;let doc,p;try{doc=frame.contentDocument;p=frame.contentWindow.location.pathname;if(!doc||!pages.includes(p))return}catch{return}css(doc);
  for(const c of doc.querySelectorAll('#practice .t[id],section.task[data-fipi-code]')){
   const k=cardKey(c,p);if(!verifiedCard(c,k,cat))continue;
   let box=c.querySelector('[data-lj-direct-control]');
   if(!box){box=n('div','',doc);box.dataset.ljDirectControl='1';box.className='lj lj-card';
    const s=n('select','',doc);s.setAttribute('aria-label','Как разобрали '+cat[k][2]);s.append(option('','Без отметки',doc),...Object.entries(MARK).map(([v,z])=>option(v,z,doc)));
    const check=n('input','',doc);check.type='checkbox';const hw=label('В домашку',check,doc);hw.prepend(check);const note=n('small','',doc);
    box.append(label('На уроке: ',s,doc),hw,note);const top=c.querySelector('h2')||c.firstElementChild;if(top)top.after(box);else c.prepend(box);
    s.onchange=()=>{if(!still()||busy||!cat[k][1])return;const v=s.value||null;if(v===(original[k]||null))diff.delete(k);else if(diff.size<100||diff.has(k))diff.set(k,v);else msg.textContent='Сохрани первые 100 отметок.';paint();sync()};
    check.onchange=()=>{if(!still()||busy||uncertain||already.has(k))return;if(check.checked&&picks.size>=30){check.checked=false;msg.textContent='В подборке не больше 30 заданий.';return}check.checked?picks.add(k):picks.delete(k);sync()};
   }
   const s=box.querySelector('select'),check=box.querySelector('input');
   s.value=(diff.has(k)?diff.get(k):original[k])||'';s.disabled=busy||!cat[k][1];check.checked=picks.has(k)||already.has(k);check.disabled=busy||uncertain||already.has(k);
   box.querySelector('small').textContent=[!cat[k][1]?'Без однозначного кода ФИПИ — отметка недоступна.':'',already.has(k)?'Уже назначено на этот день':''].filter(Boolean).join(' ');
  }
 }
 frame.addEventListener('load',paint);section.onchange=()=>{const k=Object.keys(cat||{}).find(k=>k.startsWith(section.value+'#'));if(k)nav(k)};
 search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();find.click()}};
 find.onclick=()=>{if(!ready||busy)return;const q=search.value.trim().toUpperCase().replace(/^№\s*/,'').replace(',','.'),pair=/^(\d{1,2})\.(\d+)$/.exec(q),hits=Object.entries(cat).filter(([,v])=>q&&(v[1]===q||String(v[0])===q||String(v[2]).toUpperCase()===q||String(v[2]).toUpperCase()==='ЗАДАНИЕ '+q||(pair&&Number(pair[1])===v[0]&&(String(v[2])==='Задание '+Number(pair[2])||String(v[2])===q)))).map(([k])=>k);matches.replaceChildren();matches.hidden=hits.length<2;if(!hits.length){msg.textContent='Задание не найдено.';return}for(const k of hits)matches.append(option(k,'№'+cat[k][0]+' · '+cat[k][2]+' · '+cat[k][1]));nav(hits[0]);msg.textContent='Найдено: '+hits.length;};
 matches.onchange=()=>nav(matches.value);due.onchange=()=>sync();
 save.onclick=async()=>{if(!still()||busy||!diff.size)return;busy=true;sync();paint();try{const r=await F.api({lessonJournal:'write',admin:token,target:owner,day,entries:[...diff].map(([k,is])=>({k,c:cat[k][1],was:original[k]||null,is}))});if(!still()||!r?.ok)throw Error('changed');original=currentMarks(r.marks,cat);diff.clear();msg.textContent='Отметки сохранены. Ученик увидит их в своём архиве.'}catch(e){if(still())msg.textContent=statusText(e)}finally{busy=false;if(still()){sync();paint()}}};
 send.onclick=async()=>{
  if(!still()||busy||!picks.size||!date(due.value)||due.value<day){if(still())msg.textContent='Срок домашней работы не может быть раньше дня урока.';return}
  const tasks=[...picks].sort().map(k=>{const [path,anchor]=k.split('#');return {path,anchor,n:cat[k][0],code:cat[k][1]}});
  let p;try{p={day,due:due.value,title:'ФИПИ · '+tasks.length+' '+word(tasks.length)+' ('+[...new Set(tasks.map(t=>'№'+(t.n===1?'1–5':t.n)))].join(', ')+')',url:location.origin+F.selectionURL(tasks),verifyOnly:uncertain}}catch(e){msg.textContent=statusText(e);return}
  if(!uncertain&&!confirm('Назначить '+tasks.length+' '+word(tasks.length)+' ученику «'+name+'» на '+fmt(day)+', до '+fmt(due.value)+'? Без отдельного сообщения в Telegram.'))return;
  busy=true;sync();paint();
  try{const r=await assign({F,A,owner,token,p,cat,allowed:still});if(!still())return;
   already=allAssigned(r.hw,cat,day,F);
   if(r.missing){if(confirm('Назначение пока не найдено. Разрешить повторную отправку вручную?'))uncertain=false;msg.textContent=uncertain?'Назначение ещё не подтверждено.':'Повтор разрешён. Проверь выбор и нажми «Назначить ДЗ».';return}
   if(r.overlap&&!r.already){for(const k of r.overlap)picks.delete(k);uncertain=false;msg.textContent='Некоторые задания уже назначены на этот день. Они исключены из черновика; оставшиеся можно назначить отдельно.';return}
   picks.clear();uncertain=false;msg.textContent=r.already?'Эта подборка уже назначена на выбранный день.':'ДЗ назначено. Ученик увидит красную метку в архиве и задание в кабинете.';
  }catch(e){if(still()){if(e?.message==='save_unknown')uncertain=true;msg.textContent=statusText(e)}}finally{busy=false;if(still()){sync();paint()}}
 };
 erase.onclick=()=>{if(!still()||busy||uncertain||!pending()||!confirm('Очистить несохранённые отметки и выбор домашней работы?'))return;diff.clear();picks.clear();sync();paint();msg.textContent='Черновик очищен.'};
 function leave(){if(!busy&&(persisted||!pending()||confirm('Не удалось сохранить черновик в этой вкладке. Закрыть?')))d.close()}
 close.onclick=leave;d.addEventListener('cancel',e=>{e.preventDefault();leave()});
 d.addEventListener('close',()=>{d.remove();ctx.closed()},{once:true});
 ctx.onEnd=()=>{if(d.open)d.close()};
 sync();
 (async()=>{try{
   cat=await catalog(F);if(!still())return;
   const r=await F.api({lessonJournal:'day',admin:token,target:owner,day});if(!still()||!r?.ok)throw Error('changed');
   original=currentMarks(r.marks,cat);already=allAssigned(ctx.hw,cat,day,F);
   const restored=restoreDraft(ctx.restore(),cat,original,already,day);diff=restored.diff;picks=restored.picks;uncertain=restored.uncertain;due.value=restored.due;
   pages=[...new Set(Object.keys(cat).map(k=>k.split('#')[0]))];for(const p of pages){const k=Object.keys(cat).find(k=>k.startsWith(p+'#')),v=cat[k];section.append(option(p,'№ '+(v[0]===1?'1–5':v[0])+(v[3]?' · '+v[3]:'')))}
   ready=true;sync();let back='';try{back=sessionStorage.getItem('lj-return-card-v1')||'';sessionStorage.removeItem('lj-return-card-v1')}catch{}
   const returnKey=cat[back]?back:Object.keys(cat).find(k=>k.split('#')[0]===back.split('#')[0]&&cat[k][1]===back.split('#')[1]?.toUpperCase());
   nav(restored.last||returnKey||Object.keys(cat).find(k=>cat[k][0]===6)||Object.keys(cat)[0]);
   msg.textContent=restored.skipped?'Некоторые старые отметки изменились или архив обновился: '+restored.skipped+'. Проверь карточки заново.':pending()?'Черновик восстановлен для этого ученика и дня.':'';
  }catch(e){if(still())msg.textContent=statusText(e)}})();
}
let mount=null;
function boot(){
 const F=window.LiliFipi,A=window.LmAuth;if(!F||!A||mount)return;
 const host=document.querySelector('.main-shell main')||document.querySelector('main')||document.querySelector('.main-shell .wrap')||document.body;
 css();document.body.classList.add('lj-direct-home');const st=n('style');st.textContent=".lj-direct-home [data-lj-teacher-nav]{display:none!important}.lj-direct-entry{display:grid;gap:10px;background:var(--card,rgba(238,224,200,.06));border:1px solid var(--line,#8b9b90);border-radius:16px;padding:12px 14px;margin:0 0 14px;color:var(--fg,#EEE0C8)}.lj-direct-entry p{margin:0}.lj-direct-entry h2{font-size:1.1rem;font-weight:700;line-height:1.3;margin:0;color:var(--fg,#EEE0C8)}.lj-direct-entry .direct-row{display:flex;flex-wrap:wrap;gap:8px;align-items:end}.lj-direct-entry label{display:grid;gap:3px;min-width:0}.lj-direct-entry input,.lj-direct-entry select,.lj-direct-entry button{font:inherit;min-height:44px;border:1px solid var(--line,#8b9b90);border-radius:9px;padding:7px 9px;max-width:100%;background:var(--bg,#16231a);color:var(--fg,#EEE0C8)}.lj-direct-entry button{cursor:pointer}.lj-direct-entry button:disabled{opacity:.55;cursor:default}.lj-direct-entry [role=status]{font-size:.92rem;color:var(--muted,#c9ab82);overflow-wrap:anywhere}.lj-direct-entry a{color:var(--lblue,#B6CBE3)}.lj-direct-entry select{max-width:min(100%,28rem);min-width:12rem}.lj-direct-entry [hidden]{display:none!important}@media(max-width:500px){.lj-direct-entry label,.lj-direct-entry input,.lj-direct-entry select,.lj-direct-entry button{width:100%;min-width:0}}";document.head.append(st);
 const box=n('section');box.className='lj-direct-entry';box.setAttribute('aria-label','Режим преподавателя');box.dataset.ljDirectEntry='';host.prepend(box);
 const title=n('h2','Режим преподавателя'),description=n('p','Выбери ученика, отметь разбор и назначь ДЗ прямо из архива.'),body=n('div'),msg=n('p');msg.setAttribute('role','status');box.append(title,description,body,msg);
 let verified='',fingerprint=null,shelf=null,rows=new Map(),epoch=0,activeContext=null,timer=0;
 const live=(t,g)=>box.isConnected&&teacherToken(t)&&A.teacherToken()===t&&epoch===g;
 const safeReset=(drop=false)=>{epoch++;verified='';rows.clear();shelf=null;fingerprint=null;if(activeContext){activeContext.onEnd?.();activeContext=null}if(drop)clearShelf();renderStart()};
 function renderStart(){body.replaceChildren();const row=n('div'),go=button('Режим преподавателя');row.className='direct-row';row.append(go);body.append(row);go.onclick=()=>{const t=A.teacherToken();if(teacherToken(t)){verify(t);return}renderLogin()};}
 function renderLogin(){body.replaceChildren();const form=n('form'),pw=n('input'),submit=button('Войти'),cancel=button('Отмена');form.className='direct-row';pw.type='password';pw.required=true;pw.autocomplete='current-password';submit.type='submit';cancel.onclick=()=>renderStart();form.append(label('Пароль преподавателя',pw),submit,cancel);body.append(form);form.onsubmit=async e=>{e.preventDefault();const secret=pw.value;pw.value='';if(!secret)return;submit.disabled=true;cancel.disabled=true;msg.textContent='Проверяю вход…';try{const r=await A.teacherLogin(secret,false);await verify(r.token)}catch(e){msg.textContent=statusText(e);submit.disabled=false;cancel.disabled=false}}}
 async function verify(t){
  if(!teacherToken(t)||A.teacherToken()!==t){renderLogin();return}
  const g=++epoch;body.replaceChildren();msg.textContent='Проверяю защищённый вход…';
  try{
   const r=await F.api({admin:t,op:'list'});if(!live(t,g))return;if(!Array.isArray(r.students))throw Error('auth_required');
   const fp=await sha('lj-direct-session|'+t);if(!live(t,g))return;const found=new Map();let i=0;
   for(const s of r.students){if(!s||s.active!==true||Number(s.cls)!==9||!codeOK(s.code))continue;const name=[String(s.name||'').slice(0,100),String(s.fname||'').slice(0,100)].filter(Boolean).join(' ').trim();if(!name)continue;const id=fp?await sha('lj-direct-owner|'+t+'|'+s.code):'p'+(++i);if(!live(t,g))return;if(!id||found.has(id))continue;found.set(id,{code:s.code,name});}
   if(!live(t,g))return;verified=t;fingerprint=fp;shelf=readShelf(fp);rows=found;renderRoster(g);msg.textContent=rows.size?'Выбери ученика 9 класса.':'Нет доступных учеников 9 класса.';
  }catch(e){if(!box.isConnected||epoch!==g)return;if(['auth_expired','auth_required'].includes(e?.message))clearShelf();verified='';rows.clear();shelf=null;renderStart();msg.textContent=statusText(e)}
 }
 function renderRoster(g){
  body.replaceChildren();const bar=n('div'),pick=n('select'),day=n('input'),open=button('Открыть задания'),exit=button('Выйти из режима учителя'),draftNote=n('p');draftNote.className='direct-draft-note';draftNote.setAttribute('aria-live','polite');bar.className='direct-row';pick.setAttribute('aria-label','Ученик');pick.append(option('','Выбери ученика'));for(const [id,r] of rows)pick.append(option(id,r.name));
  day.type='date';day.value=date(shelf?.current?.day)?shelf.current.day:today();if(rows.has(shelf?.current?.id))pick.value=shelf.current.id;
  bar.append(label('Ученик',pick),label('День урока (Самара)',day),open,exit);body.append(bar,draftNote);
  let loading=false;
  const rowKey=(id,d)=>id+'|'+d;
  function sync(){open.disabled=loading||!rows.has(pick.value)||!date(day.value);pick.disabled=day.disabled=exit.disabled=loading;const raw=shelf?.drafts?.[rowKey(pick.value,day.value)];draftNote.textContent=raw?'Есть черновик: '+(raw.diff?.length||0)+' отметок, '+(raw.picks?.length||0)+' заданий в ДЗ.'+(raw.uncertain?' Нужна проверка назначения.':''):'';}
  pick.onchange=day.onchange=()=>{if(shelf){shelf.current={id:pick.value,day:day.value};putShelf(shelf)}msg.textContent='';sync()};sync();
  exit.onclick=async()=>{if(loading)return;loading=true;sync();try{if(await A.logout('teacher')){safeReset(true);msg.textContent='Режим преподавателя закрыт.'}else msg.textContent='Не удалось завершить сеанс на сервере. Попробуй при наличии связи.'}finally{loading=false;sync()}};
  open.onclick=async()=>{
   if(!live(verified,g)||loading||!rows.has(pick.value)||!date(day.value))return;
   const id=pick.value,t=verified,dateSelected=day.value,r=rows.get(id),owner=r.code,key=rowKey(id,dateSelected);
   loading=true;sync();msg.textContent='Загружаю задания ученика…';
   try{const j=await F.api({admin:t,op:'get',t:owner});if(!live(t,g)||pick.value!==id||day.value!==dateSelected)throw Error('changed');const student=validateStudent(j.d,owner);
    shelf.current={id,day:dateSelected};putShelf(shelf);
    const ctx={F,A,token:t,owner,name:r.name,day:dateSelected,hw:student.hw,allowed:()=>live(t,g)&&activeContext===ctx&&pick.value===id&&day.value===dateSelected,restore:()=>shelf?.drafts?.[key],stash:data=>{if(!ctx.allowed()||!shelf)return false;if(data.diff.length||data.picks.length||data.uncertain)shelf.drafts[key]=data;else delete shelf.drafts[key];return putShelf(shelf)},closed:()=>{if(activeContext===ctx){activeContext=null;loading=false;msg.textContent='';sync()}}};
    activeContext=ctx;workspace(ctx);msg.textContent='';
   }catch(e){if(live(t,g)){msg.textContent=statusText(e);loading=false;sync()}}
  };
 }
 mount={box,reset:safeReset,dispose:()=>{epoch++;if(activeContext){activeContext.onEnd?.();activeContext=null}rows.clear();shelf=null;verified='';clearInterval(timer);box.remove();st.remove();document.body.classList.remove('lj-direct-home');mount=null}};
 renderStart();if(!teacherToken(A.teacherToken()))clearShelf();
 // A pupil tab may share a browser with a teacher tab. Never auto-reveal a roster
 // there; a deliberate teacher button and server session verification are required.
 if(teacherToken(A.teacherToken())&&!A.pupil?.()&&!F.candidate?.())verify(A.teacherToken());
 timer=setInterval(()=>{if(verified&&A.teacherToken()!==verified){safeReset(true);msg.textContent='Сеанс завершён.'}},15000);
}
function start(){if(window.LiliFipi&&window.LmAuth){boot();return}let tries=0;const timer=setInterval(()=>{if(window.LiliFipi&&window.LmAuth){clearInterval(timer);boot()}else if(++tries>=80)clearInterval(timer)},125)}
window.addEventListener('lili:session-ended',e=>{if(e.detail?.role==='teacher'){clearShelf();mount?.reset(true)}});
window.addEventListener('pagehide',()=>mount?.dispose());window.addEventListener('pageshow',e=>{if(e.persisted)start()});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
