"use strict";
(()=>{
const $=(s,r=document)=>r.querySelector(s), C=JSON.parse($("#quiz-data").textContent), Q=C.q, total=Q.length;
const KEY="lili-oge6-theory-quiz-v1";
const ENDPOINT="https://script.google.com/macros/s/AKfycbyJKYatO3xdOpYJ1WZzszbxqMnOWZ30lsfr5HH7Y23svvX6iqjNNbIUR-RCUeZ8pB15/exec";
const blank=()=>({i:0,a:Array(total).fill(null),started:0,sid:"",finished:false,sent:"",name:""});
let st=blank(),busy=false,back=null;
const valid=x=>Number.isInteger(x)&&x>=0&&x<3;
try{
 const r=JSON.parse(localStorage.getItem(KEY));
 if(r&&Array.isArray(r.a)&&r.a.length===total){
  st.a=r.a.map(x=>valid(x)?x:null);
  st.i=Number.isInteger(r.i)&&r.i>=0&&r.i<total?r.i:0;
  st.started=Number.isFinite(r.started)&&r.started>0?r.started:0;
  st.sid=typeof r.sid==="string"&&/^[a-zA-Z0-9-]{8,70}$/.test(r.sid)?r.sid:"";
  st.finished=r.finished===true&&st.a.some(valid);
  st.sent=st.finished&&["Сдано","Сдано частично"].includes(r.sent)?r.sent:"";
  st.name=typeof r.name==="string"?r.name.slice(0,60):"";
 }
}catch{$("#save-warning").hidden=false;}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch{$("#save-warning").hidden=false;}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function rich(s){return esc(s).replace(/\[\[([^/[\]]+)\/([^/[\]]+)\]\]/g,(_,a,b)=>'<span class="frac"><span>'+a+'</span><span>'+b+'</span></span>');}
function act(){
 if(!st.started)st.started=Date.now();
 if(!st.sid)st.sid=globalThis.crypto?.randomUUID?.()||"oge6-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,12);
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
 st.i=i; save();
 render();
 focus($("#question-head"),true);
}
function render(){
 const m=tally();
 progress.textContent=st.finished?"Попытка завершена.":"Ответы: "+(total-m.empty)+" из "+total+"."; $("#quiz-progress").value=total-m.empty; $("#quiz-progress").hidden=st.finished;
 $("#quiz-panel").hidden=st.finished;
 result.hidden=!st.finished;
 if(st.finished){renderResult(m);return;}
 const q=Q[st.i];
 picker.innerHTML=Q.map((v,i)=>'<button type="button" data-i="'+i+'"'+(i===st.i?' aria-current="step"':'')+(valid(st.a[i])?' data-answered':'')+' aria-label="Вопрос '+(i+1)+(valid(st.a[i])?', ответ выбран':'')+'">'+(i+1)+'</button>').join("");
 question.innerHTML='<p class="eyebrow">'+esc(C.g[q.group])+' · '+(st.i+1)+' из '+total+'</p><fieldset><legend id="question-head" tabindex="-1">'+rich(q.q)+'</legend>'+q.o.map((s,i)=>'<label class="option"><input type="radio" name="answer" value="'+i+'"'+(st.a[st.i]===i?' checked':'')+'><span>'+rich(s)+'</span></label>').join("")+'</fieldset>';
 $("#prev").disabled=st.i===0;
 $("#next").disabled=st.i===total-1;
 $("#finish").disabled=m.empty===total;
}
picker.onclick=e=>{const b=e.target.closest("[data-i]");if(b)go(Number(b.dataset.i));};
question.onchange=e=>{
 if(!e.target.matches('input[type="radio"]'))return;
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
$("#start").onclick=()=>focus(st.finished?$("#result-title"):heading,true);
$("#finish").onclick=()=>{
 const m=tally();if(m.empty===total||st.finished)return;
 $("#finish-msg").textContent=m.empty?"Без ответа: "+m.empty+". После завершения эту попытку менять нельзя.":"Ответы даны на все вопросы. После завершения эту попытку менять нельзя.";
 finish.returnValue="";finish.showModal();
};
finish.onclose=()=>{
 if(finish.returnValue==="finish"&&!st.finished&&st.a.some(valid)){
  st.finished=true;save();render();focus($("#result-title"),true);
 }
};
$("#reset").onclick=()=>{if(!busy){reset.returnValue="";reset.showModal();}};
reset.onclose=()=>{
 if(reset.returnValue!=="reset"||busy)return;
 st=blank();save();$("#send-status").textContent="";render();focus(heading,true);
};
const labels={right:"Верно",wrong:"Неверно",empty:"Без ответа"};
function renderResult(m){
 const misses=id=>Q.reduce((n,q,i)=>n+(q.group===id&&m.marks[i]!=="right"?1:0),0); const sections=Object.entries(C.g).sort((a,b)=>misses(b[0])-misses(a[0])).map(([id,title])=>{
  const ix=Q.map((q,i)=>q.group===id?i:-1).filter(i=>i>=0);
  const hits=ix.filter(i=>m.marks[i]==="right").length;
  return '<li><a href="#'+esc(id)+'">'+esc(title)+'</a> <b class="topic-score'+(hits===ix.length?' complete':'')+'">'+hits+' из '+ix.length+'</b></li>';
 }).join("");
 const review=Q.map((q,i)=>'<li><b>№ '+(i+1)+'. '+rich(q.q)+'</b><p class="'+(m.marks[i]==="right"?"good":"worse")+'">'+labels[m.marks[i]]+
 (m.marks[i]!=="empty"?'. Твой ответ: '+rich(q.o[st.a[i]]):"")+'</p><p><b>Правильный ответ:</b> '+rich(q.o[q.a])+'</p><p>'+rich(q.why)+'</p></li>').join("");
 const prompt=m.right===total?"Все правила применены верно. Можно перейти к практике.":"Посмотри, в каких темах потерялись баллы. Название ведёт к нужному правилу.";
 result.innerHTML='<h3 id="result-title" tabindex="-1">Мой итог</h3><div class="result-count"><span><strong>'+m.right+' / '+total+'</strong> верно</span><span>'+m.wrong+' неверно</span><span>'+m.empty+' без ответа</span></div><p>'+prompt+'</p><ul class="topic-scores">'+sections+'</ul><details><summary>Посмотреть ответы и разбор</summary><ol class="review-list">'+review+'</ol></details><div class="actions">'+
 (st.sent?'<strong class="good">'+st.sent+' преподавателю</strong>':'<button type="button" class="primary" id="send-btn">Сдать преподавателю</button>')+
 '<a class="button" href="zanyatie-05.html">К практическим заданиям</a></div>';
 $("#send-btn")?.addEventListener("click",openSend);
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
 const payload={sid:st.sid,test:"ОГЭ № 6 · Вычисления с дробями · тест по теории",name,kind:"тест по теории",started:st.started,status,progress:(total-m.empty)+"/"+total,score:m.right,max:total,grade:Math.round(100*m.right/total)+"%",minutes:Math.max(0,Math.round((Date.now()-st.started)/60000)),bonus:"Верно: "+m.right+"; неверно: "+m.wrong+"; без ответа: "+m.empty,
 tasks:m.marks.map((s,i)=>(i+1)+({right:"+",wrong:"~",empty:"-"}[s])).join(" "),report:["Статус: "+status+".",...m.marks.map((v,i)=>"№ "+(i+1)+" · "+C.g[Q[i].group]+": "+labels[v])].join("\n")};
 try{
  const response=await fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000),referrerPolicy:"no-referrer"});
  if(!response.ok||(await response.text()).trim().toLowerCase()!=="ok")throw new Error("not confirmed");
  st.sent=status;save();send.close();render();$("#send-status").textContent="Отправка подтверждена: "+status.toLowerCase()+".";focus($("#result-title"),true);
 }catch{$("#send-feedback").textContent="Подтверждение не получено. Итог сохранён здесь. Можно повторить отправку.";}
 finally{busy=false;setBusy(false);}
};
render();
})();
