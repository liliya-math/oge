/* Existing grade-6 control works: explicit assigned cabinet context only. */
(()=>{'use strict';
const API='https://script.google.com/macros/s/AKfycbwg68-wqapNubGW4BuTEB_ri38yu41uV8hoQPOhluE84y4ZSRfZ9-sFl--uwv7T7AA_xA/exec',ROOT='https://lilimath.ru',path='/kontrolnye-po-drobyam-6.html';
const validCode=x=>/^[A-Za-z0-9_-]{5,90}$/.test(x||'')&&x!=='demo',validId=x=>/^\d{1,15}$/.test(x||'');
function link(raw){try{const u=new URL(raw,ROOT);const kr=+u.searchParams.get('kr'),v=+u.searchParams.get('v');return u.origin===ROOT&&u.pathname===path&&Number.isInteger(kr)&&kr>=2&&kr<=6&&Number.isInteger(v)&&v>=1&&v<=4?{kr,v}:null}catch{return null}}
const done=h=>h&&(['submitted','checked','done'].includes(h.status)||h.done===true&&h.status!=='revise');
async function rpc(method,obj){const u=new URL(API),opts={method,cache:'no-store',signal:AbortSignal.timeout(18000),referrerPolicy:'no-referrer'};if(method==='GET')for(const [k,v] of Object.entries(obj))u.searchParams.set(k,v);else{opts.headers={'Content-Type':'text/plain;charset=utf-8'};opts.body=JSON.stringify(obj)}const r=await LmAuth.fetch(u,opts);if(!r.ok)throw Error('net');const j=await r.json();if(j.error)throw Error(j.error);return j}
function context(){
 const u=new URL(location.href),preview=u.searchParams.get('preview')==='1'||u.searchParams.has('lili_preview'),explicit=u.searchParams.has('lili_student')||u.searchParams.has('lili_hw'),old=history.state?.liliGrade6Context,entry=explicit?{code:u.searchParams.get('lili_student'),id:u.searchParams.get('lili_hw'),title:u.searchParams.get('lili_task')||''}:old;
 const requested=!preview&&(explicit||!!old);const info=requested&&validCode(entry?.code)&&validId(entry?.id)?{code:entry.code,id:entry.id,title:entry.title||''}:null;
 if(explicit){for(const k of ['lili_student','lili_hw','lili_resume','lili_task'])u.searchParams.delete(k);history.replaceState({...history.state,liliGrade6Context:info||{invalid:true}},'',u.pathname+u.search+u.hash)}
 if(preview&&old)history.replaceState({...history.state,liliGrade6Context:null},'');
 return {preview,requested,info};
}
async function lookup(info){
 if(!info)throw Error('assignment');const d=await rpc('GET',{t:info.code});
 const h=(d.hw||[]).find(q=>String(q.id)===info.id),chosen=link(h?.url||h?.file);if(d.workflow!==1||!h||!chosen||typeof h.t!=='string'||info.title&&h.t!==info.title)throw Error('assignment');
 info.title=h.t;try{history.replaceState({...history.state,liliGrade6Context:info},'')}catch{}return {d,h,chosen};
}
async function submit(info,choice,note){const f=await lookup(info);if(f.chosen.kr!==choice.kr||f.chosen.v!==choice.v)throw Error('variant');if(done(f.h))return {already:true,hw:f.h};const j=await rpc('POST',{t:info.code,id:f.h.id,text:f.h.t,revision:f.h.revision||'',workflow:true,status:'submitted',note});if(!j.ok||j.hw?.status!=='submitted'||j.hw.studentNote!==note||!j.hw.revision||String(j.hw.id??f.h.id)!==String(f.h.id))throw Error('receipt');return j}
function rat(x){
 let t=String(x??'').trim().replace(/−/g,'-').replace(/,/g,'.').replace(/%$/,'').trim(),m;if(t.length>45)return null;
 if((m=t.match(/^(-?)(\d{1,15})\s+(\d{1,15})\s*\/\s*(\d{1,15})$/))){const d=BigInt(m[4]),n=BigInt(m[3]);return d&&n<d?[(m[1]?-1n:1n)*(BigInt(m[2])*d+n),d]:null}
 if((m=t.match(/^(-?\d{1,18})\s*\/\s*(\d{1,18})$/)))return BigInt(m[2])?[BigInt(m[1]),BigInt(m[2])]:null;
 m=t.replace(/[\u00A0\u202F ](?=\d{3}(?:[\u00A0\u202F .]|$))/g,'').match(/^(-?)(\d{1,18})(?:\.(\d{1,18}))?$/);
 return m?[(m[1]?-1n:1n)*BigInt(m[2]+(m[3]||'')),10n**BigInt((m[3]||'').length)]:null
}
const eq=(a,b)=>a&&b&&a[0]*b[1]===b[0]*a[1];
function grade(q,values){if(!values.some(v=>String(v||'').trim()))return 'blank';if(q.kind==='sign')return String(values[0]).trim()===q.a[0]?'ok':'wrong';
 if(q.kind==='set'||q.kind==='fracset'){const parts=String(values[0]).trim().split(/\s*[;,]\s*/).filter(Boolean);if(!parts.length||parts.some(x=>!rat(x)))return 'wrong';return parts.length===q.a.length&&q.a.every(x=>parts.filter(v=>q.kind==='fracset'?v.replace(/\s/g,'')===x:eq(rat(x),rat(v))).length===1)?'ok':'wrong'}
 return q.a.every((a,i)=>eq(rat(a),rat(values[i])))?'ok':'wrong';
}
function report(kr,v,title,items){const info='6 класс · К-'+kr+' · вариант '+v+' · '+title;let marks=items.map(({q,x})=>({id:q.id,values:Array.from({length:q.kind==='pair'?2:1},(_,i)=>String(x.v[i]||'').trim()),status:x.last==='ok'?'верно':x.last==='empty'||!x.v.some(t=>String(t||'').trim())?'без ответа':'неверно'}));const blanks=marks.filter(x=>x.status==='без ответа').length,ok=marks.filter(x=>x.status==='верно').length;
 return [info,blanks?'Частичная сдача':'Полная сдача','Автопроверка: '+ok+' из '+marks.length+'; без ответа: '+blanks+'.',...marks.map(x=>'№ '+x.id+': '+x.status+(x.status==='без ответа'?'':' — '+JSON.stringify(x.values)))].join('\n');
}
const isWork=h=>!!(h&&link(h.url||h.file)&&['submitted','checked','revise'].includes(String(h.status||''))&&String(h.studentNote||'').startsWith('6 класс · К-'));
let book=null;
function plain(t){return String(t??'').replace(/\[\[([^\]]+)\]\]/g,'$1')}
async function review(h){if(!isWork(h))throw Error('grade5_not_work');const choice=link(h.url||h.file),note=String(h.studentNote),n=note.split(/\r?\n/);if(!n[0].startsWith('6 класс · К-'+choice.kr+' · вариант '+choice.v+' · '))throw Error('grade5_report_format');
 if(!book){const r=await fetch('/assets/razbor-fractions-winter.json?v=2',{cache:'no-cache',signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('net');book=await r.json()}
 const w=book.find(x=>+x.n===choice.kr),qs=w?.variants?.[choice.v-1]?.filter(q=>q.kind!=='pending');if(!Array.isArray(qs)||n.length!==qs.length+3)throw Error('grade5_report_format');
 const tasks=qs.map((q,i)=>{
  const re=n[i+3].match(/^№ (.+?): (верно|неверно|без ответа)(?: — (.+))?$/);if(!re||re[1]!==String(q.id))throw Error('grade5_report_format');let a=[];
  if(re[2]==='без ответа'){if(re[3])throw Error('grade5_report_format')}
  else{try{a=JSON.parse(re[3])}catch{throw Error('grade5_report_format')}if(!Array.isArray(a)||a.length!==(q.kind==='pair'?2:1)||a.some(x=>typeof x!=='string'))throw Error('grade5_report_format')}
  const status=grade(q,a);return {n:i+1,number:String(q.id),status,condition:plain(q.q),given:a.join('; '),correct:q.a.join('; '),example:(q.steps||[]).map(plain).join('\n'),criterion:''};
 });
 return {ok:true,grade5Review:1,work:'grade6-'+choice.kr,variant:'V'+choice.v,title:h.t,partial:tasks.some(q=>q.status==='blank'),tasks};
}
window.LiliGrade6Cabinet={context,lookup,submit,done,link,isWork,report,review};
})();
