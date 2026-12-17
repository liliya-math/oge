"use strict";
(()=>{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
function rational(raw){
 const s=String(raw??"").trim().replace(/−/g,"-").replace(/,/g,".");
 if(s.length>35)return null;
 let m=s.match(/^(-?)(\d{1,12})\s+(\d{1,12})\s*\/\s*(\d{1,12})$/);
 if(m){const q=BigInt(m[4]);return q&&! (BigInt(m[3])>=q)?[(m[1]?-1n:1n)*(BigInt(m[2])*q+BigInt(m[3])),q]:null;}
 m=s.match(/^(-?\d{1,14})\s*\/\s*(\d{1,14})$/);
 if(m){const q=BigInt(m[2]);return q?[BigInt(m[1]),q]:null;}
 m=s.replace(/[\u00A0\u202F ](?=\d{3}(?:[\u00A0\u202F .]|$))/g,"").match(/^(-?)(\d{1,14})(?:\.(\d{1,14}))?$/);
 if(!m)return null;
 const n=BigInt(m[2]+(m[3]||""));
 return [m[1]?-n:n,10n**BigInt((m[3]||"").length)];
}
const eq=(a,b)=>a&&b&&a[0]*b[1]===b[0]*a[1];
const gcd=(a,b)=>b?gcd(b,a%b):(a<0n?-a:a);
function metric(raw,wanted,reduced=false){
 if(!String(raw??"").trim())return "empty";
 const a=rational(raw),b=rational(wanted);
 if(!a)return "format";
 if(!eq(a,b))return "wrong";
 if(reduced&&(!String(raw).includes("/")||gcd(a[0],a[1])!==1n))return "reduce";
 return "right";
}
const train=$("#day05-practice");
if(train){
 const data=JSON.parse(train.textContent);
 const localKey="lili-oge30-day05-study-v1";
 let saved={};try{saved=JSON.parse(localStorage.getItem(localKey))||{};}catch{}
 $$("[data-train]").forEach(el=>{
  const i=el.dataset.train;el.value=saved[i]||"";
  el.oninput=()=>{saved[i]=el.value;try{localStorage.setItem(localKey,JSON.stringify(saved));}catch{}};
  el.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();$('[data-train-check="'+i+'"]').click();}};
 });
 $$("[data-train-check]").forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.trainCheck), q=data[i], el=$('[data-train="'+i+'"]');
  const g=metric(el.value,q[1],i===1);
  b.closest("article").querySelector(".feedback").textContent=({empty:"Сначала введи ответ.",format:"Не удалось прочитать ответ. Напиши число или дробь.",wrong:"Пока неверно. "+q[2],reduce:"Значение верное. Сократи дробь до конца.",right:"Верно. "+q[2]})[g];
 });
 return;
}
const form=$("#homework");
if(!form)return;
const K=JSON.parse($("#day05-keys").textContent);
const ctx=$("#context"), result=$("#result-box"), submit=$("#submit"), submit2=$("#submit-bottom"), dialog=$("#confirm");
const endpoint="https://script.google.com/macros/s/AKfycbwg68-wqapNubGW4BuTEB_ri38yu41uV8hoQPOhluE84y4ZSRfZ9-sFl--uwv7T7AA_xA/exec";
const url=new URL(location.href), student=url.searchParams.get("lili_student"), cardId=url.searchParams.get("lili_hw");
const storagePair="lili-oge30-d05-assigned-context-v1";
let pair=null, assignment=null, busy=false, state={}, finalSnapshot=null;
function safePair(t,id){return /^[A-Za-z0-9_-]{5,90}$/.test(t||"")&&t!=="demo"&&/^\d{1,20}$/.test(id||"");}
if(student!==null||cardId!==null){
 if(safePair(student,cardId))pair={t:student,id:cardId};
 try{if(pair)sessionStorage.setItem(storagePair,JSON.stringify(pair));else sessionStorage.removeItem(storagePair);}catch{}
 for(const k of ["lili_student","lili_hw","lili_resume"])url.searchParams.delete(k);
 history.replaceState(null,"",url.pathname+url.search+url.hash);
}else{try{const p=JSON.parse(sessionStorage.getItem(storagePair));if(p&&safePair(p.t,p.id))pair=p;}catch{}}
const saveKey=pair?"lili-oge30-d05-"+pair.id:"lili-oge30-d05-public-v1";
const storage=pair?sessionStorage:localStorage;
try{state=JSON.parse(storage.getItem(saveKey))||{};if(pair&&state.owner!==pair.t)state={};}catch{}
function save(){
 const a=Object.fromEntries(new FormData(form).entries());
 try{storage.setItem(saveKey,JSON.stringify({owner:pair?.t||"",answers:a}));}catch{}
}
for(const el of $$('input',form)){
 const v=state.answers?.[el.name];if(typeof v!=="string")continue;
 if(el.type==="radio")el.checked=el.value===v;else el.value=v;
}
form.addEventListener("input",save);
form.addEventListener("submit",e=>e.preventDefault());
for(const el of $$('input[type=text]',form))el.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();}});
const status=(s)=>{ctx.textContent=s;};
const canSend=(v)=>{submit.disabled=!v;submit2.disabled=!v;};
function getStats(){
 if(finalSnapshot)return finalSnapshot;
 const a=new FormData(form);
 const t=K.t.map((x,i)=>a.has("q"+(i+1))?(String(x)===a.get("q"+(i+1))?"right":"wrong"):"empty");
 const p=K.p.map((x,i)=>metric(a.get("p"+(i+1)),x,i===2));
 const count=x=>x.filter(s=>s==="right").length;
 const un=t.concat(p).filter(x=>x==="empty").length, invalid=p.filter(x=>x==="format").length;
 return {t,p,rt:count(t),rp:count(p),un,invalid,total:t.length+p.length};
}
const labels={right:"Верно",wrong:"Неверно",empty:"Не пробовал",format:"Непонятная запись",reduce:"Значение верное, нужно сократить"};
function paintResult(d,focus=true){
 result.hidden=false;result.replaceChildren();
 const h=document.createElement("h2");h.textContent="Мой итог";result.append(h);
 for(const [name,marks,num] of [["Теория",d.t,d.rt],["Практика",d.p,d.rp]]){
  const block=document.createElement("details"), summary=document.createElement("summary");summary.textContent=name+": "+num+" из "+marks.length;block.append(summary);
  const list=document.createElement("ol");for(const m of marks){const li=document.createElement("li");li.textContent=labels[m];list.append(li);}block.append(list);result.append(block);
 }
 const n=document.createElement("p");n.textContent=d.un?"Без ответа: "+d.un+".":"Все задания заполнены.";result.append(n);
 if(focus){result.focus();result.scrollIntoView({block:"start"});}
}
$("#result").onclick=$("#result-bottom").onclick=()=>{if(assignment&&already(assignment)&&!finalSnapshot){ctx.scrollIntoView({block:"nearest"});return;}paintResult(getStats());};
const lock=()=>{for(const el of $$("input",form))el.disabled=true;canSend(false);};
function matchWork(d){
 const h=Array.isArray(d?.hw)?d.hw.find(x=>String(x.id)===pair.id):null;
 if(!h||d.workflow!==1||typeof h.t!=="string")return null;
 try{const u=new URL(h.url||h.file,location.origin);return u.origin===location.origin&&u.pathname===url.pathname?h:null;}catch{return null;}
}
async function call(method,payload){
 const u=new URL(endpoint);
 const options={cache:"no-store",method,signal:AbortSignal.timeout(12000),referrerPolicy:"no-referrer"};
 if(method==="GET")u.searchParams.set("t",pair.t);
 if(method==="POST"){options.headers={"Content-Type":"text/plain;charset=utf-8"};options.body=JSON.stringify(payload);}
 const r=await fetch(u,options);
 if(!r.ok)throw Error("http");
 const v=await r.json();if(v.error)throw Error("remote");
 return v;
}
async function lookup(){return matchWork(await call("GET"));}
const already=(h)=>["submitted","checked","done"].includes(h.status)||h.done&&h.status!=="revise";
function confirmed(h){
 assignment=h;
 lock();result.hidden=true;result.replaceChildren();
 status(h.status==="checked"?"Преподаватель проверил работу. Итог и комментарий в личном кабинете.":"Работа уже сдана. Подтверждённый итог доступен в карточке домашней работы в кабинете.");
 $("footer").textContent="Повторно отправлять ничего не нужно. Чтобы открыть сохранённый результат, вернись в кабинет.";
}
if(pair){
 lookup().then(h=>{
  if(!h){status("Не нашла назначение на эту страницу. Открой домашнюю работу заново из личного кабинета.");return;}
  if(already(h)){confirmed(h);return;}
  assignment=h;
  status("Работа открыта из кабинета. Итог сам по себе ничего не отправляет.");
  canSend(true);
 }).catch(()=>status("Не получилось проверить назначение. Ответы остаются здесь; попробуй обновить страницу."));
}else status("Открыт обычный просмотр. Для сдачи открой назначенную работу из личного кабинета.");
function prep(){
 if(!assignment||busy||already(assignment))return;
 const d=getStats();
 if(d.total===d.un||d.invalid){paintResult(d);status(d.invalid?"Исправь непонятную запись в практической части и повтори сдачу.":"Ответь хотя бы на один вопрос перед сдачей.");return;}
 $("#confirm-note").textContent="Теория: "+d.rt+" из "+d.t.length+". Практика: "+d.rp+" из "+d.p.length+"."+(d.un?" Без ответа: "+d.un+".":" После сдачи ответы этой попытки зафиксируются.");
 $("#partial-label").hidden=!d.un;
 $("#confirm-partial").checked=false;
 $("#confirm-send").disabled=!!d.un;
 dialog.showModal();
}
submit.onclick=submit2.onclick=prep;
$("#confirm-partial").onchange=e=>{$("#confirm-send").disabled=!e.target.checked;};
function noteFor(d){
 const codes={right:"+",wrong:"−",empty:"нет",reduce:"сокр."};
 const list=x=>x.map((s,i)=>(i+1)+" "+codes[s]).join("; ");
 return "ОГЭ за 30 занятий · занятие 5 · "+(d.un?"частичная сдача":"полная сдача")+
 "\nТеория: "+d.rt+"/"+d.t.length+". Практика: "+d.rp+"/"+d.p.length+". Без ответа: "+d.un+"."+
 "\nТеория: "+list(d.t)+"\nПрактика: "+list(d.p)+"\n+ верно; − неверно; «нет» не пробовал; «сокр.» значение верное, требуется сокращение.";
}
dialog.addEventListener("close",async()=>{
 const v=dialog.returnValue;dialog.returnValue="";
 if(v!=="send"||busy||!assignment)return;
 const d=getStats();if(d.invalid||d.un===d.total||d.un&&!$("#confirm-partial").checked)return;
 const note=noteFor(d);
 busy=true;canSend(false);status("Сохраняю работу в кабинете…");
 try{
  const fresh=await lookup();if(!fresh)throw Error("assignment");
  if(already(fresh)){confirmed(fresh);return;}
  const j=await call("POST",{t:pair.t,id:fresh.id,text:fresh.t,revision:fresh.revision||"",workflow:true,status:"submitted",note});
  const h=j?.hw;
  if(!j.ok||String(h?.id)!==pair.id||h.status!=="submitted")throw Error("receipt");
  assignment=h;finalSnapshot=d;lock();paintResult(d,false);
  status("Сдано. Результат сохранён в твоей карточке и появился у преподавателя в очереди «Проверить».");
  ctx.scrollIntoView({block:"nearest"});
 }catch(e){status("Подтверждение сдачи не получено. Черновик сохранён в этой вкладке. Попробуй снова: сначала проверю, не сохранилась ли работа.");canSend(true);}
 finally{busy=false;}
});
})();

