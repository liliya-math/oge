'use strict';
/* Isolated synthetic protocol prototype; no real API, records, or network. */
function makePrototype(){
 const copy=x=>JSON.parse(JSON.stringify(x));
 const safeId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{8,100}$/.test(x);
 const colors=new Set(['#203b45','#2b3d2b','#42678f','#8a5d10','#a34f1e']);
 const sessions=new Map([
 ['teacher-test',{actor:'teacher-a',role:'teacher',active:true}],
 ['pupil-test-a',{actor:'pupil-a',role:'pupil',active:true}],
 ['pupil-test-b',{actor:'pupil-b',role:'pupil',active:true}],
 ['teacher-test-b',{actor:'teacher-b',role:'teacher',active:true}],
 ['pupil-expired',{actor:'pupil-a',role:'pupil',active:false}],
 ]);
 const lessons=new Map([['lesson-test-a',{teacher:'teacher-a',pupil:'pupil-a'}],['lesson-test-b',{teacher:'teacher-a',pupil:'pupil-b'}]]);
 const rooms=new Map(), roomForLesson=new Map();
 let counter=0;
 function identity(token){const s=sessions.get(token);if(!s?.active)throw Error('auth_required');return s}
 function member(token,room){const s=identity(token);if(!room||!(s.role==='teacher'&&s.actor===room.teacher||s.role==='pupil'&&s.actor===room.pupil))throw Error('access_denied');return s}
 function open(token,lessonId){
  const who=identity(token),lesson=lessons.get(lessonId);
  if(who.role!=='teacher'||!lesson||lesson.teacher!==who.actor)throw Error('access_denied');
  const existing=roomForLesson.get(lessonId);if(existing)return existing;
  const id='room-test-'+(++counter);
  rooms.set(id,{id,lessonId,...lesson,closed:false,pages:['sheet-first'],events:[],byId:new Map(),chain:Promise.resolve()});
  roomForLesson.set(lessonId,id);return id;
 }
 function list(token){
  const who=identity(token);
  return [...rooms.values()].filter(r=>r[who.role]===who.actor).map(r=>({room:r.id,lessonId:r.lessonId,closed:r.closed}));
 }
 function norm(e,who,trial){
  if(!e||!safeId(e.id)||!['stroke','visibility','page'].includes(e.type))throw Error('bad_op');
  // Caller-supplied actor/role aren’t used. Canonical events get server actor.
  if(e.type==='stroke'){
   if(!trial.pages.includes(e.page)||!['p','e','l','a','o'].includes(e.t)||!colors.has(e.c)||
     !Array.isArray(e.p)||e.p.length<2||e.p.length>4096||e.p.length%2||
     (['l','a','o'].includes(e.t)&&e.p.length!==4)||
     !e.p.every((n,i)=>Number.isFinite(n)&&n>=0&&n<=(i%2?1560:960)))throw Error('bad_stroke');
   return {id:e.id,type:e.type,page:e.page,t:e.t,c:e.c,p:e.p.slice()};
  }
  if(e.type==='visibility'){
   if(!safeId(e.target)||typeof e.visible!=='boolean')throw Error('bad_visibility');
   const target=trial.byId.get(e.target);
   if(!target||target.actor!==who.actor||target.type!=='stroke')throw Error('access_denied');
   return {id:e.id,type:e.type,target:e.target,visible:e.visible};
  }
  if(who.role!=='teacher')throw Error('access_denied');
  if(!safeId(e.page)||!trial.pages.includes(e.page)&&trial.pages.length>=100)throw Error('bad_page');
  return {id:e.id,type:e.type,page:e.page};
 }
 function assertBatch(batch){
  if(!Array.isArray(batch)||batch.length>24||JSON.stringify(batch).length>120000)throw Error('batch_too_large');
 }
 function sync(token,id,after,batch=[],limit=200){
  const room=rooms.get(id);member(token,room);
  if(!Number.isSafeInteger(after)||after<0||!Number.isSafeInteger(limit)||limit<1||limit>200)throw Error('bad_cursor');
  assertBatch(batch);
  const process=()=>{
   const who=member(token,room);if(after>room.events.length)throw Error('bad_cursor');
   if(room.closed&&batch.length)throw Error('room_closed');
   // Synthetic lock scope is per room; production use brief authenticated transaction under supported lock.
   const trial={pages:[...room.pages],events:[...room.events],byId:new Map(room.byId)};
   const ack=[];
   for(const e of batch){
    const normalized=norm(e,who,trial);
    const previous=trial.byId.get(normalized.id);
    if(previous){
     const {seq,actor,role,...payload}=previous;
     if(actor!==who.actor||JSON.stringify(payload)!==JSON.stringify(normalized))throw Error('id_collision');
     ack.push(normalized.id);continue;
    }
    if(normalized.type==='page'){
     if(trial.pages.includes(normalized.page))throw Error('page_exists');
     trial.pages.push(normalized.page);
    }
    const canonical={...normalized,actor:who.actor,role:who.role,seq:trial.events.length+1};
    trial.events.push(canonical);trial.byId.set(canonical.id,canonical);ack.push(canonical.id);
   }
   // Commit as one transaction. Validation failures don't partially apply a batch.
   room.pages=trial.pages;room.events=trial.events;room.byId=trial.byId;
   const events=room.events.slice(after,after+limit),next=events.length?events[events.length-1].seq:after;
   return copy({room:id,ok:true,ack,events,next,more:next<room.events.length,closed:room.closed});
  };
  const task=room.chain.then(process);room.chain=task.catch(()=>{});return task;
 }
 function close(token,id){
  const room=rooms.get(id),who=member(token,room);
  if(who.role!=='teacher')throw Error('access_denied');
  const task=room.chain.then(()=>{member(token,room);room.closed=true;return true});room.chain=task.catch(()=>{});return task;
 }
 // Fake browser outbox; independently scoped to the verified owner + room.
 const storage=new Map();
 function client(token,id){
  const who=identity(token),sk=who.actor+'|'+id;
  let cache=storage.get(sk)||{seq:0,pending:[],events:[]};cache=copy(cache);
  let online=true,dropNextAck=false,serial=0;
  const persist=()=>storage.set(sk,copy(cache));
  const makeId=()=>who.actor+'-op-'+(++counter)+'-'+(++serial);
  function stage(e){
   if(!sessions.get(token)?.active)throw Error('auth_required');
   const op={...e,id:e.id||makeId()};cache.pending.push(copy(op));persist();return op.id;
  }
  function draw(page,p,t='p',c='#203b45'){return stage({type:'stroke',page,t,c,p})}
  function visibility(target,visible){return stage({type:'visibility',target,visible})}
  function page(id){return stage({type:'page',page:id})}
  let inFlight;
  async function flush(limit=200){
   if(!online)throw Error('offline');
   if(inFlight)return inFlight;
   inFlight=(async()=>{
    do{
     const batch=cache.pending.slice(0,24),response=await sync(token,id,cache.seq,batch,limit);
     if(dropNextAck){dropNextAck=false;throw Error('lost_response')}
     if(!sessions.get(token)?.active)throw Error('auth_required');
     if(response.room!==id)throw Error('wrong_room');
     const expected=new Set(batch.map(e=>e.id));
     for(const e of response.events){
      if(e.seq!==cache.seq+1)throw Error('cursor_gap');
      cache.events.push(e);cache.seq=e.seq;
     }
     const ack=new Set(response.ack.filter(x=>expected.has(x)));
     cache.pending=cache.pending.filter(e=>!ack.has(e.id));persist();
     if(!response.more&&!cache.pending.length)return;
    }while(true);
   })();
   try{return await inFlight}finally{inFlight=null}
  }
  function visible(){
   const m=new Map(),order=[];
   for(const e of cache.events){
    if(e.type==='stroke'){m.set(e.id,{...e,visible:true});order.push(e.id)}
    else if(e.type==='visibility'&&m.has(e.target))m.get(e.target).visible=e.visible;
   }
   // Render canonical server order, with pending own ops optimistically at end.
   for(const e of cache.pending){if(e.type==='stroke'){if(!m.has(e.id)){m.set(e.id,{...e,actor:who.actor,role:who.role,visible:true});order.push(e.id)}}else if(e.type==='visibility'&&m.has(e.target))m.get(e.target).visible=e.visible}
   // Renderer in actual canvas will replay t=e in the same actor layer only.
   return order.map(i=>m.get(i)).filter(x=>x.visible).map(({id,actor,role,page,t,p,c})=>({id,actor,role,page,t,p,c}));
  }
  return {draw,stage,visibility,page,flush,visible,pending:()=>copy(cache.pending),seq:()=>cache.seq,setOnline:x=>online=x,loseNextAck:()=>dropNextAck=true};
 }
 return {open,list,sync,close,client,rooms,sessions,storage};
}

/* Loopback-only test server. Never deploy this file to a public host. */
const http=require('node:http');
const {randomUUID}=require('node:crypto');
async function startLocal(port=0){
 const sys=makePrototype(),room=sys.open('teacher-test','lesson-test-a'),otherRoom=sys.open('teacher-test','lesson-test-b'),run=randomUUID();
 const html="<!doctype html><html lang=\"ru\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\"><title>ТЕСТ · Совместный лист</title><style>\n*{box-sizing:border-box}body{margin:0;background:#16231a;color:#eee0c8;font:16px/1.45 system-ui;padding:12px}main{max-width:880px;margin:auto}h1{font-size:clamp(22px,6vw,34px);margin:8px 0}.test{color:#1f281e;background:#e2b04a;border-radius:20px;padding:4px 9px;font-weight:700;font-size:12px}button{border:1px solid #778773;border-radius:9px;background:#354638;color:#eee0c8;padding:8px 12px;font:inherit;min-height:44px}button:disabled{opacity:.5}.controls{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:10px 0}.sheet{height:min(67vh,680px);overflow:auto;background:#fff8e9;border-radius:12px;overscroll-behavior:contain}.paper{position:relative;width:min(100%,720px);aspect-ratio:960/1560;background:#fff8e9;background-image:linear-gradient(to right,#c6d3cb 1px,transparent 1px),linear-gradient(to bottom,#c6d3cb 1px,transparent 1px);background-size:2.5% 1.5384615%}canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}.caption{font-size:13px;color:#c0ccbd}.status{min-height:40px;padding:6px 0}label{min-height:44px;display:inline-flex;align-items:center;gap:6px}.ink{font-weight:700}.teacher{color:#d6e0d1}.pupil{color:#b6cbe3}\n</style></head><body><main><span class=\"test\">ТЕСТ · Только синтетика</span><h1>Совместный лист</h1><p id=\"role\"></p><p class=\"caption\">Открой две вкладки преподавателя и ученика. Рисуй пальцем, стилусом или мышью. Синий — ученик, тёмный — преподаватель. Данные находятся только на локальном тестовом сервере.</p><div class=\"controls\"><button id=\"undo\">Отменить моё</button><button id=\"redo\">Вернуть моё</button><label><input id=\"offline\" type=\"checkbox\"> Имитировать офлайн</label></div><div class=\"sheet\"><div class=\"paper\"><canvas id=\"ink\" width=\"960\" height=\"1560\" aria-label=\"Общий лист в клетку\"></canvas></div></div><div class=\"status\" id=\"status\" aria-live=\"polite\"></div><p class=\"caption\"><a style=\"color:#e2b04a\" href=\"/teacher\">Тест учителя</a> · <a style=\"color:#b6cbe3\" href=\"/pupil\">Тест ученика</a></p></main>\n<script>/* __TEST_CONFIG__ */\n(()=>{'use strict';\nconst cfg=window.TEST_CONFIG, role=cfg.role,$=id=>document.getElementById(id);\n$('role').textContent=role==='teacher'?'Роль: преподаватель':'Роль: ученик';\nconst canvas=$('ink'),ctx=canvas.getContext('2d'),layers={teacher:document.createElement('canvas'),pupil:document.createElement('canvas')};for(const l of Object.values(layers)){l.width=960;l.height=1560}\nconst S=960,H=1560,room=cfg.room,scope='lili-paper-mock:'+cfg.run+':'+role+':'+room+':',ownColor=role==='teacher'?'#203b45':'#42678f';\nlet sent=[],confirmed=[],seq=0,active=null,pointer=null,working=false,waiters=new Map(),redo=[];\nconst safe=(v)=>{try{return JSON.parse(v)}catch{return null}};\nfunction pending(){let m=new Map();try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(scope)){const x=safe(localStorage.getItem(k));if(x?.id)m.set(x.id,x)}}}catch{}for(const x of sent)m.set(x.id,x);return [...m.values()]}\nfunction stage(op){const item={...op,id:role+'-'+(crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2))};sent.push(item);try{localStorage.setItem(scope+item.id,JSON.stringify(item))}catch{}paint();poll();return item.id}\nfunction point(e){const r=canvas.getBoundingClientRect();return [Math.max(0,Math.min(S,(e.clientX-r.left)*S/r.width)),Math.max(0,Math.min(H,(e.clientY-r.top)*H/r.height))].map(x=>Math.round(x*10)/10)}\nfunction draw(g,a){const p=a.p;if(!p?.length)return;g.strokeStyle=a.c;g.fillStyle=a.c;g.lineWidth=3.4;g.lineJoin=g.lineCap='round';g.beginPath();if(p.length===2){g.arc(p[0],p[1],1.7,0,Math.PI*2);g.fill();return}g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}\nfunction records(){\n const m=new Map(),order=[];\n const process=e=>{if(e.type==='stroke'&&!m.has(e.id)){m.set(e.id,{...e,visible:true});order.push(e.id)}else if(e.type==='visibility'&&m.has(e.target))m.get(e.target).visible=e.visible};\n confirmed.forEach(process);for(const e of [...waiters.values(),...pending()])process({...e,role});\n return order.map(i=>m.get(i))\n}\nfunction paint(){\n const rows=records();for(const l of Object.values(layers))l.getContext('2d').clearRect(0,0,S,H);for(const x of rows)if(x.visible&&x.page==='sheet-first')draw(layers[x.role].getContext('2d'),x);\n if(active?.length)draw(layers[role].getContext('2d'),{c:ownColor,p:active});ctx.clearRect(0,0,S,H);ctx.drawImage(layers.pupil,0,0);ctx.drawImage(layers.teacher,0,0);\n $('undo').disabled=!rows.some(x=>x.role===role&&x.visible);$('redo').disabled=!redo.length;\n}\nfunction finish(){if(!active)return;const p=active;active=null;pointer=null;redo=[];if(p.length)stage({type:'stroke',page:'sheet-first',t:'p',c:ownColor,p});else paint()}\ncanvas.onpointerdown=e=>{if(pointer!==null||!e.isPrimary||e.button!==0)return;e.preventDefault();pointer=e.pointerId;active=point(e);try{canvas.setPointerCapture(pointer)}catch{}paint()};\ncanvas.onpointermove=e=>{if(e.pointerId!==pointer||!active)return;e.preventDefault();for(const x of [...(e.getCoalescedEvents?.()||[]),e]){if(active.length>=4096)break;const p=point(x);if(p[0]!==active[active.length-2]||p[1]!==active[active.length-1])active.push(...p)}paint()};\ncanvas.onpointerup=e=>{if(e.pointerId===pointer)finish()};canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===pointer)finish()};\n$('undo').onclick=()=>{const x=records().filter(x=>x.role===role&&x.visible).at(-1);if(x){redo.push(x.id);stage({type:'visibility',target:x.id,visible:false})}};\n$('redo').onclick=()=>{const id=redo.pop();if(id)stage({type:'visibility',target:id,visible:true})};\nfunction status(v){$('status').textContent=v+' · в очереди '+pending().length+' · получено операций '+seq}\nasync function poll(){\n if(working)return;\n if($('offline').checked){status('Имитирован офлайн. Черновики в браузере');return}\n working=true;\n try{\n  const batch=pending().slice(0,24),r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:cfg.token,room,after:seq,batch})}),j=await r.json();\n  if(!j.ok||j.room!==room)throw Error(j.error||'invalid response');\n  for(const e of j.events){if(e.seq!==seq+1)throw Error('cursor gap');confirmed.push(e);seq=e.seq;waiters.delete(e.id)}\n  const ids=new Set(j.ack.filter(id=>batch.some(e=>e.id===id)));\n  for(const x of batch)if(ids.has(x.id)){if(!confirmed.some(e=>e.id===x.id))waiters.set(x.id,x);try{localStorage.removeItem(scope+x.id)}catch{}}\n  sent=sent.filter(e=>!ids.has(e.id));paint();status(j.closed?'Урок закрыт':'Синхронизация подтверждена');\n }catch(e){status('Связь или проверка доступа: '+e.message+'; черновики не удалены')}\n finally{working=false}\n}\n$('offline').onchange=poll;window.addEventListener('online',poll);document.addEventListener('visibilitychange',()=>{if(document.hidden)finish();else poll()});window.addEventListener('pagehide',finish);setInterval(()=>{if(!document.hidden)poll()},1500);paint();poll();\n})();\n</script></body></html>";
 let endpoint;
 const reply=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))};
 const server=http.createServer(async(req,res)=>{
  if(req.headers.host!==endpoint.replace('http://',''))return reply(res,403,{ok:false,error:'loopback_only'});
  const path=new URL(req.url,endpoint).pathname;
  if(req.method==='GET'&&(path==='/'||path==='/teacher'||path==='/pupil')){
   const role=path==='/pupil'?'pupil':'teacher',token=role==='teacher'?'teacher-test':'pupil-test-a';
   const page=html.replace('/* __TEST_CONFIG__ */','window.TEST_CONFIG='+JSON.stringify({run,role,room,token})+';');
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src data:; base-uri 'none'; frame-ancestors 'none'"});return res.end(page);
  }
  if(req.method!=='POST'||path!=='/api')return reply(res,404,{ok:false,error:'not_found'});
  if(req.headers.origin!==endpoint)return reply(res,403,{ok:false,error:'origin_denied'});
  try{
   let body='';for await(const chunk of req){body+=chunk.toString('utf8');if(body.length>140000){reply(res,413,{ok:false,error:'too_large'});return}}
   const q=JSON.parse(body),data=await sys.sync(q.token,q.room,q.after,q.batch,q.limit||200);reply(res,200,data);
  }catch(e){reply(res,['access_denied','auth_required','origin_denied'].includes(e.message)?403:400,{ok:false,error:e.message})}
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',()=>{endpoint='http://127.0.0.1:'+server.address().port;resolve()})});
 return {server,sys,room,otherRoom,endpoint};
}
async function networkSelfTest(){
 const test=await startLocal(),u=test.endpoint;let passed=0;
 const assert=(name,ok)=>{if(!ok)throw Error(name);console.log('PASS',name);passed++};
 async function send(token,room,after,batch,limit){const r=await fetch(u+'/api',{method:'POST',headers:{'Content-Type':'application/json','Origin':u},body:JSON.stringify({token,room,after,batch,limit})});return {status:r.status,...await r.json()}}
 try{
  const t=await fetch(u+'/teacher'),p=await fetch(u+'/pupil');
  assert('two independent UI routes',t.status===200&&p.status===200&&(await t.text()).includes('teacher-test')&&(await p.text()).includes('pupil-test-a'));
  const sa={id:'teacher-http-1',type:'stroke',page:'sheet-first',t:'p',c:'#203b45',p:[10,20,30,40]},sb={id:'pupil-http-1',type:'stroke',page:'sheet-first',t:'p',c:'#42678f',p:[40,30,20,10]};
  const [a,b]=await Promise.all([send('teacher-test',test.room,0,[sa]),send('pupil-test-a',test.room,0,[sb])]);
  assert('concurrent HTTP writes confirmed',a.ok&&b.ok&&a.ack[0]===sa.id&&b.ack[0]===sb.id);
  const [r1,r2]=await Promise.all([send('teacher-test',test.room,0,[]),send('pupil-test-a',test.room,0,[])]);
  assert('identical ordered HTTP event history',r1.events.length===2&&JSON.stringify(r1.events)===JSON.stringify(r2.events));
  await send('pupil-test-a',test.room,0,[sb]);const d=await send('teacher-test',test.room,0,[]);
  assert('idempotent HTTP retry',d.events.length===2);
  const foreign=await send('pupil-test-b',test.room,0,[]);
  assert('foreign pupil HTTP 403',foreign.status===403&&foreign.error==='access_denied');
  const foreignUndo=await send('pupil-test-a',test.room,0,[{id:'pupil-http-undo',type:'visibility',target:sa.id,visible:false}]);
  assert('foreign stroke undo HTTP 403',foreignUndo.status===403);
  const noOrigin=await fetch(u+'/api',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
  assert('cross-origin guard',noOrigin.status===403);
  console.log(passed+' HTTP checks passed. Synthetic loopback only.');
 }finally{await new Promise(r=>test.server.close(r))}
}
if(require.main===module){
 if(process.argv.includes('--test'))networkSelfTest().catch(e=>{console.error(e.message);process.exitCode=1});
 else startLocal(8766).then(s=>console.log('SYNTHETIC TEST ONLY: '+s.endpoint+'/teacher and '+s.endpoint+'/pupil')).catch(e=>{console.error(e.message);process.exitCode=1});
}
module.exports={makePrototype,startLocal,networkSelfTest};
