/* TEST candidate: only protected reference POST; no raw Drive links or data in storage/DOM attributes. */
(function(g){
 'use strict';
 if(g.LiliPrivateAttachments)return;
 const REF=/^lmasset:v1:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
 const EXT={'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
 const MAX=5*1024*1024, MAX64=4*Math.ceil(MAX/3), states=new Map();
 const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
 function legacyURL(h){const u=String(h?.solutionUrl||'');if(h?.solutionAccess&&h.solutionAccess!=='legacy')return '';try{const x=new URL(u);return ['https:','http:'].includes(x.protocol)&&!x.username&&!x.password?x.href:'';}catch{return '';}}
 function protectedRef(h){return h?.solutionAccess==='protected'&&REF.test(h.solutionRef||'')?h.solutionRef:'';}
 function has(h){return !!(protectedRef(h)||legacyURL(h));}
 function html(h,role,preview=false){
   if(protectedRef(h)){
     if(preview||!['teacher','pupil'].includes(role)||!Number.isSafeInteger(Number(h.id))||Number(h.id)<2)return '<p class="note">Файл доступен после входа в личный кабинет.</p>';
     return '<div class="focus-actions" data-pvbox data-row="'+Number(h.id)+'" data-ref="'+esc(protectedRef(h))+'" data-role="'+role+'"><button class="chip" type="button" data-pvprepare>Подготовить файл решения</button><a class="chip" data-pvdownload hidden rel="noopener noreferrer">Скачать решение</a><span class="note" role="status" aria-live="polite" data-pvstatus></span></div>';
   }
   const old=legacyURL(h);
   if(old)return '<a href="'+esc(old)+'" target="_blank" rel="noopener noreferrer">Открыть ранее прикреплённый файл →</a><p class="note">Старая ссылка. Закрытая выдача на неё пока не распространяется.</p>';
   if(h?.solutionAccess==='protected'||h?.solutionAccess==='unavailable'||h?.solutionAccess==='legacy'&&h.solutionUrl)return '<p class="note">Файл сейчас недоступен. Обнови кабинет.</p>';
   return '';
 }
 function identity(role){const a=role==='teacher'?g.LmAuth?.teacher():g.LmAuth?.pupil();if(!a||!a.token||!Number.isFinite(a.exp)||a.exp<=Date.now())return null;return{token:a.token,scope:role==='pupil'?a.code:''};}
 function same(a,b){return a&&b&&a.token===b.token&&a.scope===b.scope;}
 function clearURL(s){if(s.url){g.URL.revokeObjectURL(s.url);s.url=null;}if(s.timer){clearTimeout(s.timer);s.timer=null;}s.auth=null;s.link.hidden=true;s.link.removeAttribute('href');s.link.removeAttribute('download');}
 function dispose(box,keep=false){const s=states.get(box);if(!s)return;s.seq++;if(s.abort)s.abort.abort();s.abort=null;clearURL(s);s.button.disabled=false;if(keep){s.status.textContent='Обнови кабинет после входа.';}else states.delete(box);}
 function disposeAll(){for(const box of states.keys())dispose(box,true);}
 function bind(root=document){
   if(!root?.querySelectorAll)return;
   root.querySelectorAll('[data-pvbox]').forEach(box=>{
     if(states.has(box))return;
     const button=box.querySelector('[data-pvprepare]'),link=box.querySelector('[data-pvdownload]'),status=box.querySelector('[data-pvstatus]');
     if(!button||!link||!status)return;
     const s={button,link,status,seq:0,url:null,auth:null,abort:null,timer:null};states.set(box,s);
     const role=box.dataset.role,ref=box.dataset.ref,row=Number(box.dataset.row);
     button.addEventListener('click',async()=>{
       const auth=identity(role);if(!auth){dispose(box,true);status.textContent='Сначала войди в свой кабинет.';return;}
       if(!REF.test(ref)||!Number.isSafeInteger(row)||row<2){dispose(box,true);return;}
       const seq=++s.seq;if(s.abort)s.abort.abort();clearURL(s);const ctrl=new AbortController();s.abort=ctrl;
       const timeout=setTimeout(()=>ctrl.abort(),45000);button.disabled=true;status.textContent='Подготавливаю файл…';
       try{
         // Avoid LmAuth.fetch response.clone().json() duplicating a 7 MB payload on phone.
         // Session only in POST body; no cache, no referrer, standard Apps Script redirect.
         const r=await g.fetch(g.LmAuth.API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({attachmentRead:1,token:auth.token,scope:auth.scope,row,ref}),cache:'no-store',referrerPolicy:'no-referrer',signal:ctrl.signal});
         if(!r.ok)throw Error('unavailable');
         const text=await r.text();if(text.length>MAX64+1024)throw Error('unavailable');
         const j=JSON.parse(text);
         if(!box.isConnected||seq!==s.seq||!same(auth,identity(role)))return;
         if(!j?.ok||!Object.prototype.hasOwnProperty.call(EXT,j.mime)||!Number.isInteger(j.bytes)||j.bytes<1||j.bytes>MAX||typeof j.data!=='string'||j.data.length!==4*Math.ceil(j.bytes/3)||! /^[A-Za-z0-9+/]*={0,2}$/.test(j.data))throw Error('unavailable');
         const raw=atob(j.data);if(raw.length!==j.bytes)throw Error('unavailable');const bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
         if(!box.isConnected||seq!==s.seq||!same(auth,identity(role)))return;
         s.url=URL.createObjectURL(new Blob([bytes],{type:j.mime}));s.auth=auth;link.href=s.url;link.download='reshenie.'+EXT[j.mime];link.hidden=false;status.textContent='Файл готов. Нажми «Скачать решение».';
         s.timer=setTimeout(()=>{if(states.has(box)&&seq===s.seq){clearURL(s);status.textContent='Срок скачивания истёк. Подготовь файл снова.';}},90000);
       }catch(_){if(box.isConnected&&seq===s.seq){clearURL(s);status.textContent='Не удалось открыть файл. Проверь вход и обнови кабинет.';}}
       finally{clearTimeout(timeout);if(seq===s.seq){button.disabled=false;s.abort=null;}}
     });
     link.addEventListener('click',e=>{if(!s.url||!same(s.auth,identity(role))){e.preventDefault();dispose(box,true);}});
   });
 }
 // Dialog close/rerender, logout, cross-tab session revocation, page exit; no stale local URL.
 const obs=new MutationObserver(()=>{for(const box of states.keys())if(!box.isConnected||box.closest('dialog')&&!box.closest('dialog').open)dispose(box);});
 function setup(){if(document.documentElement)obs.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
 g.addEventListener('lili:session-ended',disposeAll);g.addEventListener('hashchange',disposeAll);g.addEventListener('pagehide',disposeAll);
 g.LiliPrivateAttachments={html,has,bind,disposeAll};
})(window);
