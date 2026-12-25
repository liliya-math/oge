"use strict";
(()=>{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const elTasks=$("#tasks"), elResult=$("#result"), form=$("#send-form"), dialog=$("#submit-dialog");
const control=document.body.dataset.mode==="control", key=control?"lilimath-fraction-control-6-v1":"lilimath-batch-dec17-fraction-v1", endpoint="https://script.google.com/macros/s/AKfycbyJKYatO3xdOpYJ1WZzszbxqMnOWZ30lsfr5HH7Y23svvX6iqjNNbIUR-RCUeZ8pB15/exec";
let D=[], work=0, variant=0, all={}, bytes=false, variantTick="", sending=false;
const g6=control&&window.LiliGrade6Cabinet, cab=g6?g6.context():{preview:false,requested:false,info:null};
let cabAssignment=null,cabReady=false,cabConfirmed=false,cabName='';
const cabinetState=()=>cab.preview?'Предпросмотр: сдача отключена.':cab.requested?(cabConfirmed?'Работа сдана. Результат в кабинете.':cabReady?'Назначенная работа. Сдача в личный кабинет и очередь преподавателя.':'Проверяю назначение в кабинете…'):'';
const cabStatus=()=>{let node=$('#cab6-status');if(node)node.textContent=cabinetState()};
const clean=(v)=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rich=(v)=>clean(v).replace(/\[\[([^\/]+)\/([^\]]+)\]\]/g,(_,n,d)=>'<span class="frac" role="math" aria-label="'+n+' дробь '+d+'"><span>'+n+'</span><span>'+d+'</span></span>').replace(/\^(\d+)/g,'<sup>$1</sup>');
const btn=(a,t,cls="")=>'<button type="button" class="'+cls+'" data-action="'+a+'">'+t+'</button>';
try{all=JSON.parse(localStorage.getItem(key))||{};}catch{}
const stateKey=()=>(cab.requested&&cab.info?("cab:"+cab.info.code+":"+cab.info.id+":"):cab.preview?"preview:":"")+D[work].n+"-"+(variant+1);
const fresh=()=>({id:"frac-"+(globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2)),started:Date.now(),answers:{},sent:false,finished:false});
function page(){return all[stateKey()]||(all[stateKey()]=fresh());}
function save(){try{localStorage.setItem(key,JSON.stringify(all));}catch{bytes=true;}}
const qs=()=>D[work].variants[variant];
const st=i=>page().answers[i]||(page().answers[i]={v:[],show:0,tries:0,last:null,first:false});
function rat(x){
 let t=String(x??"").trim().replace(/−/g,"-").replace(/,/g,".").replace(/%$/,"").trim(), m;
 if(t.length>45)return null;
 if((m=t.match(/^(-?)(\d{1,15})\s+(\d{1,15})\s*\/\s*(\d{1,15})$/))){
  const d=BigInt(m[4]),n=BigInt(m[3]);return d&&n<d?[(m[1]?-1n:1n)*(BigInt(m[2])*d+n),d]:null;
 }
 if((m=t.match(/^(-?\d{1,18})\s*\/\s*(\d{1,18})$/)))return BigInt(m[2])?[BigInt(m[1]),BigInt(m[2])]:null;
 m=t.replace(/[\u00A0\u202F ](?=\d{3}(?:[\u00A0\u202F .]|$))/g,"").match(/^(-?)(\d{1,18})(?:\.(\d{1,18}))?$/);
 return m?[(m[1]?-1n:1n)*BigInt(m[2]+(m[3]||"")),10n**BigInt((m[3]||"").length)]:null;
}
const eq=(a,b)=>a&&b&&a[0]*b[1]===b[0]*a[1];
function grade(q,values){
 if(!values.some(v=>String(v||"").trim()))return "empty";
 if(q.kind==="sign")return /^[<>=]$/.test(String(values[0]).trim())?(String(values[0]).trim()===q.a[0]?"ok":"wrong"):"format";
 if(q.kind==="set"||q.kind==="fracset"){
  const parts=String(values[0]).trim().split(/\s*[;,]\s*/).filter(Boolean);
  if(!parts.length||parts.some(x=>!rat(x)))return "format";
  return parts.length===q.a.length&&q.a.every(x=>parts.filter(v=>q.kind==="fracset"?v.replace(/\s/g,"")===x:eq(rat(x),rat(v))).length===1)?"ok":"wrong";
 }
 if(q.a.some((_,i)=>!rat(values[i])))return "format";
 return q.a.every((a,i)=>eq(rat(a),rat(values[i])))?"ok":"wrong";
}
function feedback(x){
 if(x.last==="empty")return "Сначала введи ответ.";
 if(x.last==="format")return "Проверь формат. Для пары заполни оба поля. Список разделяй точкой с запятой.";
 if(x.last==="wrong")return "Пока неверно. Проверь первое действие или открой следующий шаг.";
 if(x.last==="ok")return x.first?"Верно с первой попытки, без разбора.":x.show?"Верно после разбора.":"Верно после повторной попытки.";
 return "";
}
const hint=q=>["set","fracset"].includes(q.kind)?"Список через точку с запятой, без повторов.":q.kind==="sign"?"Введи один знак: <, > или =.":"Подойдёт целое число, десятичная или обыкновенная дробь, смешанное число.";
function renderTask(i){
 const q=qs()[i],x=st(i),w=$("#card"+i);
 const inner='<h3 id="t'+i+'" data-focus tabindex="-1">№ '+clean(q.id)+'</h3><p class="expression">'+rich(q.q)+'</p>'+
 (q.kind==="pending"?'<p class="feedback">Нет точного исходного условия. Это задание не входит в итог.</p>':'<div class="fields">'+Array.from({length:q.kind==="pair"?2:1},(_,j)=>'<label>'+clean(q.labels?.[j]||(["set","fracset"].includes(q.kind)?"Список ответов":"Ответ"))+'<input autocomplete="off" type="text" maxlength="160" data-i="'+i+'" data-j="'+j+'" '+(control&&page().finished?"readonly":"")+' value="'+clean(x.v[j]||"")+'"></label>').join("")+'</div><p>'+clean(hint(q))+'</p>'+(control?"":btn("check:"+i,"Проверить","primary")))+
 (control?'':'<p class="feedback" aria-live="polite">'+clean(feedback(x))+'</p>')+
 (x.show?'<ol class="steps">'+q.steps.slice(0,x.show).map(t=>'<li>'+rich(t)+'</li>').join("")+'</ol>':'')+
 (control?"":x.show<q.steps.length?btn("help:"+i,x.show?"Показать следующий шаг":"Показать первый шаг"):(q.kind==="pending"?"":'<p class="answer"><strong>Ответ: </strong>'+q.a.map(a=>rich(a.replace(/^(-?)(\d+)\/(\d+)$/,"$1[[$2/$3]]"))).join(q.kind==="pair"?" / ":"; ")+'</p>'));
 w.innerHTML=inner;
}
function metrics(){
 const items=qs().map((q,i)=>({q,x:st(i)})).filter(({q})=>q.kind!=="pending");
 const count=fn=>items.filter(fn).length;
 return {items,total:items.length,tried:count(z=>z.x.tries>0),solved:count(z=>z.x.last==="ok"),first:count(z=>z.x.first),help:count(z=>z.x.show>0)};
}
function progress(){
 const m=metrics(),p=page();
 if(control){
  cabStatus();
  const entered=qs().filter((q,i)=>q.kind!=="pending"&&st(i).v.some(x=>String(x||"").trim())).length;
  $("#progress").textContent="Заполнено: "+entered+" из "+m.total+"."+(p.finished?" Работа завершена.":"")+(p.sent?" Уже отправлено.":"");
  for(const id of ["#summary","#summary-twin"])$(id).textContent=p.finished?"Мой итог":"Завершить работу";
  for(const id of ["#submit","#submit-twin"])$(id).disabled=!p.finished||!!p.sent||cab.preview||cab.requested&&(!cabReady||cabConfirmed);
  return;
 }
 $("#progress").textContent="Верно сейчас: "+m.solved+" из "+m.total+". Самостоятельно с первой попытки: "+m.first+"."+(p.sent?" Этот вариант уже отправлен.":"")+(bytes?" Браузер не сохраняет прогресс после закрытия.":"");
 for(const id of ["#submit","#submit-twin"])$(id).disabled=!!p.sent;
}
function summary(focus=true){
 const m=metrics();
 if(control){
  if(!page().finished)return;
  elResult.innerHTML='<h2>Мой итог</h2><p><strong>'+m.solved+' из '+m.total+'</strong> верно. Без ответа: '+(m.total-m.tried)+'.</p><p>Просмотр итога ничего не отправляет.</p>';
  elResult.hidden=false;if(focus){elResult.focus();elResult.scrollIntoView({block:"start"});}return;
 }
 elResult.innerHTML='<h2>Мой итог</h2><p><strong>'+m.solved+' из '+m.total+'</strong> верно. Самостоятельно с первой попытки: '+m.first+'. Разбор открывался в '+m.help+' заданиях.</p><ul>'+m.items.map(({q,x})=>'<li>№ '+clean(q.id)+': '+(x.last==="ok"?(x.first?"верно самостоятельно":x.show?"верно с разбором":"верно после повторной попытки"):x.tries?"ответ пока неверный":x.show?"разбор открыт, ответ не проверен":"не пробовал")+'</li>').join("")+'</ul><p>Просмотр итога ничего не отправляет.</p>';
 elResult.hidden=false;if(focus){elResult.focus();elResult.scrollIntoView({block:"start"});}
}
function render(){
 elResult.hidden=true;
 elTasks.innerHTML='<nav class="tasks-nav" aria-label="Задания">'+qs().map((q,i)=>'<a href="#t'+i+'">'+clean(q.id)+'</a>').join("")+'</nav>'+qs().map((_,i)=>'<article class="card" id="card'+i+'"></article>').join("");
 qs().forEach((_,i)=>renderTask(i));
 progress();
}
function changed(){
 let u=new URL(location.href);u.searchParams.set("kr",String(D[work].n));u.searchParams.set("v",String(variant+1));u.hash="";
 history.replaceState(null,"",u.pathname+u.search);render();
}
function showVariants(){
 $("#variant").innerHTML=D[work].variants.map((_,i)=>'<option value="'+i+'">Вариант '+(i+1)+'</option>').join("");
 $("#variant").value=String(variant);
}
function inputChanged(t){if(control&&page().finished)return;const i=+t.dataset.i,j=+t.dataset.j,x=st(i);if(x.v[j]!==t.value&&x.last!==null){x.last=null;const out=$("#card"+i+" .feedback");if(out)out.textContent="Ответ изменён. Проверь его ещё раз.";}x.v[j]=t.value;save();progress();if(!elResult.hidden)summary(false);}
elTasks.addEventListener("input",e=>{if(e.target.matches("[data-i]"))inputChanged(e.target);});
elTasks.addEventListener("keydown",e=>{if(!control&&e.key==="Enter"&&e.target.matches("[data-i]")){e.preventDefault();elTasks.querySelector('[data-action="check:'+e.target.dataset.i+'"]').click();}});
elTasks.addEventListener("click",e=>{
 const b=e.target.closest("[data-action]");if(!b)return;
 const [a,k]=b.dataset.action.split(":"),i=+k,q=qs()[i],x=st(i);
 if(a==="help")x.show=Math.min(q.steps.length,x.show+1);
 if(a==="check"){const mark=grade(q,x.v);if(mark==="ok"&&!x.tries&&!x.show)x.first=true;if(mark==="ok"||mark==="wrong")x.tries++;x.last=mark;}
 save();renderTask(i);progress();if(!elResult.hidden)summary(false);
 const out=$("#card"+i);(out.querySelector('[data-action="'+a+':'+i+'"]')||out.querySelector("h3")).focus({preventScroll:true});
});
$("#work").onchange=e=>{if(cab.requested)return;work=+e.target.value;variant=0;showVariants();changed();};
$("#variant").onchange=e=>{if(cab.requested)return;variant=+e.target.value;changed();};
function finishControl(){
 if(!control||page().finished){summary();return;}
 const filled=qs().filter((q,i)=>q.kind!=="pending"&&st(i).v.some(x=>String(x||"").trim())).length;
 if(!filled){$("#progress").textContent="Введи хотя бы один ответ перед завершением.";return;}
 const bad=qs().filter((q,i)=>q.kind!=="pending"&&grade(q,st(i).v)==="format").map(q=>q.id);
 if(bad.length){$("#progress").textContent="Проверь формат ответа в задании: "+bad.join(", ")+".";
  $("#progress").scrollIntoView({block:"nearest"});return;}
 $("#finish-note").textContent="Ответы зафиксируются. Пустых заданий: "+(metrics().total-filled)+". Преподавателю ничего не уйдёт, пока ты отдельно не нажмёшь «Сдать».";
 $("#finish-dialog").showModal();
}
$("#summary").onclick=$("#summary-twin").onclick=finishControl;
if(control)$("#finish-dialog").addEventListener("close",e=>{
 const d=e.currentTarget,ok=d.returnValue==="finish";d.returnValue="";if(!ok||page().finished)return;
 qs().forEach((q,i)=>{if(q.kind==="pending")return;const x=st(i),v=grade(q,x.v);x.last=v;x.tries=v==="empty"?0:1;x.first=v==="ok";});
 page().finished=true;save();render();summary();
});
$("#reset").onclick=()=>{if(cabConfirmed)return;$("#reset-dialog").showModal()};
$("#reset-dialog").addEventListener("close",e=>{const d=e.currentTarget;if(d.returnValue==="reset"){all[stateKey()]=fresh();save();render();$("#reset").focus();}d.returnValue="";});
$("#submit").onclick=$("#submit-twin").onclick=()=>{
 if(control&&!page().finished||cab.preview||cab.requested&&(!cabReady||cabConfirmed))return;
 const m=metrics();variantTick=stateKey();$("#partial").checked=false;
 $("#partial-label").hidden=m.tried===m.total||!m.tried;
 $("#submit-state").textContent=m.tried?"Проверено "+m.tried+" из "+m.total+" заданий. Отправка относится только к выбранному варианту.":"Сначала проверь ответ хотя бы в одном задании.";
 $("#send-button").disabled=!m.tried;$("#send-message").textContent="";if(cab.requested){$("#student").value=cabName;$("#student").readOnly=true;}dialog.showModal();
};
$("#cancel-send").onclick=()=>{if(!sending)dialog.close();};
dialog.addEventListener("cancel",e=>{if(sending)e.preventDefault();});
form.onsubmit=async e=>{
 e.preventDefault();if(sending||page().sent||(control&&!page().finished)||variantTick!==stateKey())return;
 const m=metrics(),name=$("#student").value.trim().replace(/\s+/g," "),p=page();
 if(!m.tried||m.tried<m.total&&!$("#partial").checked){$("#send-message").textContent="Подтверди частичную сдачу.";return;}
 if(!cab.requested&&!/^[\p{L}\d][\p{L}\p{M}\d .’'\-]{0,59}$/u.test(name)){$("#send-message").textContent="Введи имя или обозначение, по которому преподаватель тебя узнает.";return;}
 const status=m.tried<m.total?"частично":"завершено",head="Дроби · контрольная № "+D[work].n+" · вариант "+(variant+1);
 const report={
  sid:p.id,test:head,name,kind:control?"контрольная":"разбор",started:p.started,status,progress:m.tried+"/"+m.total,score:m.first,max:m.total,
  grade:Math.round(m.first/m.total*100)+"%",minutes:Math.max(0,Math.round((Date.now()-p.started)/60000)),
  bonus:"Верно всего "+m.solved+"; самостоятельно с первой попытки "+m.first+"; разбор открыт "+m.help,
  tasks:m.items.map(({q,x})=>q.id+(x.first?"+":x.tries||x.show?"~":"-")).join(" "),
  report:[head,control?"Самостоятельное прохождение, общий балл без шкалы отметок.":"Результат тренировки, не школьная отметка.","Верно "+m.solved+" из "+m.total+". С первой попытки без разбора "+m.first+".",
    ...m.items.map(({q,x})=>"№ "+q.id+": "+(x.last==="ok"?(x.first?"верно самостоятельно":x.show?"верно после разбора":"верно после повторной попытки"):x.tries?"неверно":x.show?"разбор без ответа":"не пробовал"))].join("\n")
 };
 sending=true;$("#send-button").disabled=true;$("#cancel-send").disabled=true;$("#send-message").textContent="Отправляю…";
 try{
  if(cab.requested){
   if(!cabReady||cabConfirmed||!cabAssignment)throw Error('assignment');
   const note=g6.report(D[work].n,variant+1,D[work].title,m.items);
   if(note.length>2000){$("#send-message").textContent="В отчёте больше 2000 символов. Сократи длинные ответы; черновик сохранён.";$("#send-button").disabled=false;return}
   await g6.submit(cab.info,cabAssignment.chosen,note);
   p.sent=true;cabConfirmed=true;cabReady=false;save();progress();summary(false);$("#send-message").textContent="Сдача подтверждена. Результат в личном кабинете и очереди «Проверить».";$("#reset").disabled=true;return;
  }
  const r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(report),signal:AbortSignal.timeout(15000),referrerPolicy:"no-referrer"});
  if(!r.ok||(await r.text()).trim().toLowerCase()!=="ok")throw Error("receipt");
  p.sent=true;save();progress();summary(false);$("#send-message").textContent="Результат принят таблицей преподавателя.";
 }catch{$("#send-message").textContent="Подтверждения нет. Итог остался на странице; можно повторить отправку.";$("#send-button").disabled=false;}
 finally{sending=false;$("#cancel-send").disabled=false;}
};
fetch("/assets/razbor-fractions-winter.json?v=2",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("data");return r.json();}).then(data=>{
 D=data;
 const u=new URL(location.href), wanted=D.findIndex(x=>String(x.n)===u.searchParams.get("kr"));
 work=Math.max(0,wanted);const v=Number(u.searchParams.get("v"))-1;variant=Number.isInteger(v)&&v>=0&&v<4?v:0;
 $("#work").innerHTML=D.map((t,i)=>'<option value="'+i+'">№ '+t.n+' · '+clean(t.title)+'</option>').join("");$("#work").value=String(work);
 showVariants();
 if(cab.requested){
  $("#work").disabled=$("#variant").disabled=true;
  if(!cab.info){$("#load-status").textContent="Не удалось определить назначение. Открой работу из личного кабинета.";return;}
  return g6.lookup(cab.info).then(f=>{
   cabAssignment=f;cabName=String(f.d.name||'Ученик').slice(0,60);
   const idx=D.findIndex(x=>+x.n===f.chosen.kr);if(idx<0||!D[idx].variants[f.chosen.v-1])throw Error('assignment');
   work=idx;variant=f.chosen.v-1;$("#work").value=String(work);showVariants();
   const here=new URL(location.href);here.searchParams.set('kr',String(D[work].n));here.searchParams.set('v',String(variant+1));history.replaceState(history.state,'',here.pathname+here.search+here.hash);
   cabConfirmed=g6.done(f.h);cabReady=!cabConfirmed;
   if(cabConfirmed){page().sent=true;page().finished=true;$("#reset").disabled=true;if(!Object.values(page().answers).some(x=>x.v?.some(v=>String(v).trim()))){$("#summary").disabled=$("#summary-twin").disabled=true;}}
   else if(page().sent||f.h.status==='revise'){page().sent=false;page().finished=false;save();}
   const link=$('a[href="/kabinet.html"]');if(link)link.href='/kabinet.html#'+encodeURIComponent(cab.info.code);
   $("#load-status").hidden=true;$("#panel").hidden=false;render();
  }).catch(()=>{$("#load-status").textContent="Не удалось подтвердить назначение. Открой работу из личного кабинета снова.";});
 }
 if(cab.preview){$("#work").disabled=$("#variant").disabled=true;$("#reset").disabled=false;}
 $("#load-status").hidden=true;$("#panel").hidden=false;render();
}).catch(()=>{$("#load-status").textContent="Не получилось открыть варианты. Проверь интернет и обнови страницу.";});
})();

