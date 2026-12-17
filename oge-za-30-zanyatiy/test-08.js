"use strict";
(()=>{
const $=(s,r=document)=>r.querySelector(s), C=JSON.parse($("#quiz-data").textContent), Q=C.q, total=Q.length;
const KEY="lili-oge8-timed-theory-v1", LIMIT=20*60*1000;
const ENDPOINT="https://script.google.com/macros/s/AKfycbyJKYatO3xdOpYJ1WZzszbxqMnOWZ30lsfr5HH7Y23svvX6iqjNNbIUR-RCUeZ8pB15/exec";
const blank=()=>({i:0,a:Array(total).fill(null),started:0,ended:0,expired:false,sid:"",finished:false,sent:"",name:""});
let st=blank(),busy=false,back=null,warned=0;
const valid=x=>Number.isInteger(x)&&x>=0&&x<4;
try{
 const r=JSON.parse(localStorage.getItem(KEY));
 if(r&&Array.isArray(r.a)&&r.a.length===total){
  st.a=r.a.map(x=>valid(x)?x:null);
  st.i=Number.isInteger(r.i)&&r.i>=0&&r.i<total?r.i:0;
  st.started=Number.isFinite(r.started)&&r.started>0?r.started:0;
  st.sid=typeof r.sid==="string"&&/^[a-zA-Z0-9-]{8,70}$/.test(r.sid)?r.sid:"";
  st.finished=r.finished===true&&st.started>0;
  st.expired=st.finished&&r.expired===true;
  st.ended=st.finished&&Number.isFinite(r.ended)?Math.min(r.ended,st.started+LIMIT):0;
  st.sent=st.finished&&["Сдано","Сдано частично"].includes(r.sent)?r.sent:"";
  st.name=typeof r.name==="string"?r.name.slice(0,60):"";
 }
}catch{$("#save-warning").hidden=false;}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch{$("#save-warning").hidden=false;}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function rich(s){return esc(s).replace(/\[\[([^/[\]]+)\/([^/[\]]+)\]\]/g,(_,a,b)=>'<span class="frac"><span>'+a+'</span><span>'+b+'</span></span>');}
function act(){
 if(!st.started)st.started=Date.now();
 if(!st.sid)st.sid=globalThis.crypto?.randomUUID?.()||"oge8-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,12);
}
function tally(){
 const marks=Q.map((q,i)=>!valid(st.a[i])?"empty":st.a[i]===q.a?"right":"wrong");
 const count=k=>marks.filter(v=>v===k).length;
 return {marks,right:count("right"),wrong:count("wrong"),empty:count("empty")};
}
const heading=$("#test-title"), picker=$("#picker"), question=$("#question"), result=$("#result-box"), progress=$("#progress");
const finish=$("#finish-dialog"), reset=$("#reset-dialog"), send=$("#send-dialog");
function focus(e,scroll=false){e?.focus({preventScroll:true});if(scroll)e?.scrollIntoView({block:"start"});}
function go(i){
 if(!canAnswer())return;
 st.i=i; save();
 render();
 focus($("#question-head"),true);
}
function render(){
 const m=tally();
 $("#start-screen").hidden=!!st.started;
 $("#test").hidden=!st.started;
 $("#active-tools").hidden=!st.started||st.finished;
 $("#test-title").hidden=st.finished;
 progress.textContent=st.finished?(st.expired?"Время вышло. Ответы зафиксированы.":"Попытка завершена."):"Ответы: "+(total-m.empty)+" из "+total+"."; $("#quiz-progress").value=total-m.empty; $("#quiz-progress").hidden=st.finished;
 $("#quiz-panel").hidden=st.finished;
 result.hidden=!st.finished;
 if(!st.started)return;
 if(st.finished){renderResult(m);return;}
 const q=Q[st.i];
 picker.innerHTML=Q.map((v,i)=>'<button type="button" data-i="'+i+'"'+(i===st.i?' aria-current="step"':'')+(valid(st.a[i])?' data-answered':'')+' aria-label="Вопрос '+(i+1)+(valid(st.a[i])?', ответ выбран':'')+'">'+(i+1)+'</button>').join("");
 question.innerHTML='<p class="eyebrow">'+esc(C.g[q.group])+' · '+(st.i+1)+' из '+total+'</p><fieldset><legend id="question-head" tabindex="-1">'+rich(q.q)+'</legend>'+q.o.map((s,i)=>'<label class="option"><input type="radio" name="answer" value="'+i+'"'+(st.a[st.i]===i?' checked':'')+'><span>'+rich(s)+'</span></label>').join("")+'</fieldset>';
 $("#prev").disabled=st.i===0;
 $("#next").disabled=st.i===total-1;
 $("#finish").disabled=false;
}
picker.onclick=e=>{const b=e.target.closest("[data-i]");if(b)go(Number(b.dataset.i));};
question.onchange=e=>{
 if(!e.target.matches('input[type="radio"]')||!canAnswer())return;
 const n=Number(e.target.value);
 if(!valid(n))return;
 act();st.a[st.i]=n;save();
 const b=picker.querySelector("[data-i='"+st.i+"']");
 b.dataset.answered="";b.setAttribute("aria-label","Вопрос "+(st.i+1)+", ответ выбран");
 const m=tally();
 progress.textContent="Ответы: "+(total-m.empty)+" из "+total+"."; $("#quiz-progress").value=total-m.empty;
 $("#finish").disabled=false;
};
$("#prev").onclick=()=>go(Math.max(0,st.i-1));
$("#next").onclick=()=>go(Math.min(total-1,st.i+1));
function complete(expired,moveFocus=true){
 if(!st.started||st.finished)return;
 st.finished=true;st.expired=expired;st.ended=Math.min(Date.now(),st.started+LIMIT);save();
 if(finish.open)finish.close("expired");
 if(reset.open)reset.close("expired");
 render();
 if(moveFocus)focus($("#result-title"),true);
}
function tick(moveFocus=true){
 if(!st.started||st.finished)return false;
 const left=st.started+LIMIT-Date.now();
 const s=Math.max(0,Math.min(LIMIT/1000,Math.ceil(left/1000)));
 $("#remaining").textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
 const timers=$("#active-tools");
 timers.toggleAttribute("data-urgent",s<=60);
 const threshold=s<=60?2:s<=300?1:0;
 if(s&&threshold>warned){
  warned=threshold;
  $("#time-announcement").textContent=threshold===2?"Осталась минута или меньше.":"Осталось пять минут или меньше.";
 }
 if(left<=0){complete(true,moveFocus);return false;}
 return true;
}
function canAnswer(){return !!st.started&&!st.finished&&tick();}
$("#start").onclick=()=>{
 if(st.started)return;
 act();save();render();tick();focus(heading,true);
};
$("#finish").onclick=()=>{
 if(!canAnswer())return;
 const m=tally();
 $("#finish-msg").textContent=m.empty?"Без ответа: "+m.empty+". После завершения эту попытку менять нельзя.":"Ответы даны на все вопросы. После завершения эту попытку менять нельзя.";
 finish.returnValue="";finish.showModal();
};
finish.onclose=()=>{if(finish.returnValue==="finish"&&canAnswer())complete(false);};
function openReset(){if(!busy){reset.returnValue="";reset.showModal();}}
$("#reset").onclick=openReset;
reset.onclose=()=>{
 if(reset.returnValue!=="reset"||busy)return;
 st=blank();warned=0;save();$("#time-announcement").textContent="";$("#send-status").textContent="";render();focus($("#start"),true);
};
window.addEventListener("pageshow",()=>tick());
document.addEventListener("visibilitychange",()=>{if(!document.hidden)tick();});
window.addEventListener("focus",()=>tick());
window.setInterval(()=>tick(),250);
const labels={right:"Верно",wrong:"Неверно",empty:"Без ответа"};
function renderResult(m){
 const misses=id=>Q.reduce((n,q,i)=>n+(q.group===id&&m.marks[i]!=="right"?1:0),0); const sections=Object.entries(C.g).sort((a,b)=>misses(b[0])-misses(a[0])).map(([id,title])=>{
  const ix=Q.map((q,i)=>q.group===id?i:-1).filter(i=>i>=0);
  const hits=ix.filter(i=>m.marks[i]==="right").length;
  return '<li><a href="teoriya-08.html#'+esc(id)+'">'+esc(title)+'</a> <b class="topic-score'+(hits===ix.length?' complete':'')+'">'+hits+' из '+ix.length+'</b></li>';
 }).join("");
 const review=Q.map((q,i)=>'<li><b>№ '+(i+1)+'. '+rich(q.q)+'</b><p class="'+(m.marks[i]==="right"?"good":"worse")+'">'+labels[m.marks[i]]+
 (m.marks[i]!=="empty"?'. Твой ответ: '+rich(q.o[st.a[i]]):"")+'</p><p><b>Правильный ответ:</b> '+rich(q.o[q.a])+'</p><p>'+rich(q.why)+'</p></li>').join("");
 const secs=Math.max(0,Math.floor((st.ended-st.started)/1000));
 const duration=Math.floor(secs/60)+" мин "+secs%60+" с";
 const prompt=m.right===total?"Все правила применены верно. Можно перейти к практике.":"Посмотри, в каких темах потерялись баллы. Название ведёт к нужному правилу.";
 result.innerHTML='<h3 id="result-title" tabindex="-1">Мой итог</h3><div class="result-count"><span><strong>'+m.right+' / '+total+'</strong> верно</span><span>'+m.wrong+' неверно</span><span>'+m.empty+' без ответа</span></div><p>Время работы: <b>'+duration+'</b> из 20 мин.</p><p>'+prompt+'</p><ul class="topic-scores">'+sections+'</ul><details><summary>Посмотреть ответы и разбор</summary><ol class="review-list">'+review+'</ol></details><div class="actions">'+
 (st.sent?'<strong class="good">'+st.sent+' преподавателю</strong>':m.empty===total?'':'<button type="button" class="primary" id="send-btn">Сдать преподавателю</button>')+
 '<a class="button" href="/oge-8-stepeni-korni-trenazher.html">Потренировать степени и корни</a><button type="button" id="reset-result">Начать заново</button></div>';
 $("#send-btn")?.addEventListener("click",openSend);
 $("#reset-result").onclick=openReset;
}
function openSend(){
 if(busy||!st.finished||st.sent)return;
 const m=tally();
 $("#send-desc").textContent="Преподаватель получит балл и итог по вопросам. Заполнено "+(total-m.empty)+" из "+total+".";
 $("#student").value=st.name;
 $("#partial-label").hidden=!m.empty;
 $("#partial").required=!!m.empty;
 $("#partial").checked=false;
 $("#send-feedback").textContent="";
 back=$("#send-btn");send.showModal();focus($("#send-cancel"));
}
$("#send-cancel").onclick=()=>{if(!busy)send.close();};
send.addEventListener("cancel",e=>{if(busy)e.preventDefault();});
send.addEventListener("close",()=>{const el=back;back=null;if(el?.isConnected)focus(el);});
$("#send-form").onsubmit=async e=>{
 e.preventDefault();const m=tally();
 if(busy||!st.finished||st.sent||m.empty===total||(m.empty&&!$("#partial").checked))return;
 const name=$("#student").value.trim().replace(/\s+/g," ");
 if(!/^[\p{L}\d][\p{L}\p{M}\d .’'\-]{0,59}$/u.test(name)){
  $("#send-feedback").textContent="Укажи имя или обозначение, по которому преподаватель тебя узнает.";focus($("#student"));return;
 }
 act();st.name=name;save();busy=true;
 const setBusy=v=>{for(const selector of ["#send-cancel","#send-yes","#student","#partial"])$(selector).disabled=v;};
 setBusy(true);$("#send-feedback").textContent="Отправляю…";
 const status=m.empty?"Сдано частично":"Сдано";
 const payload={sid:st.sid,test:"ОГЭ № 8 · Преобразование выражений · тест на время",name,kind:"тест по теории",started:st.started,status,progress:(total-m.empty)+"/"+total,score:m.right,max:total,grade:Math.round(100*m.right/total)+"%",minutes:Math.max(0,Math.round((st.ended-st.started)/60000)),bonus:(st.expired?"Время вышло. ":"")+ "Верно: "+m.right+"; неверно: "+m.wrong+"; без ответа: "+m.empty,
 tasks:m.marks.map((s,i)=>(i+1)+({right:"+",wrong:"~",empty:"-"}[s])).join(" "),report:["Статус: "+status+".",st.expired?"Завершено по таймеру.":"Завершено учеником.",...m.marks.map((v,i)=>"№ "+(i+1)+" · "+C.g[Q[i].group]+": "+labels[v])].join("\n")};
 try{
  const response=await fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000),referrerPolicy:"no-referrer"});
  if(!response.ok||(await response.text()).trim().toLowerCase()!=="ok")throw new Error("not confirmed");
  st.sent=status;save();send.close();render();$("#send-status").textContent="Отправка подтверждена: "+status.toLowerCase()+".";focus($("#result-title"),true);
 }catch{$("#send-feedback").textContent="Подтверждение не получено. Итог сохранён здесь. Можно повторить отправку.";}
 finally{busy=false;setBusy(false);}
};
render();
tick(false);
})();
