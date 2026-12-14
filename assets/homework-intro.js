// The original engine owns its forms, attempt keys and submission. Keep the lesson outside its mount point.
(()=>{
 const script=document.currentScript;
 const id=script.dataset.lesson;
 const lib=path=>new URL(path,script.src).href;
 const mobile=document.createElement('style');
 mobile.textContent='@media screen and (max-width:760px){body .wrap,body #app,body main,body .card,body .hero,body .wrap>*{min-width:0;max-width:100%;overflow-wrap:anywhere}body .wrap :is(h1,h2,.kick,.lead,.way,.pill,.lvc){white-space:normal;min-width:0;overflow-wrap:anywhere}body .wrap :is(button,input){max-width:100%;min-width:0;min-height:44px}body .wrap .stack,body .wrap .hero{grid-template-columns:minmax(0,1fr)}body .wrap .hero>*,body .wrap .stack>*{min-width:0}body .wrap .tals{grid-template-columns:repeat(auto-fit,minmax(min(126px,100%),1fr))}body .wrap .startrow{flex-wrap:wrap}body .wrap :is(.row,.irow){flex-wrap:wrap}}';
 const formulas=document.createElement('link');
 formulas.rel='stylesheet';
 formulas.href=lib('homework-legacy-math.css');
 document.head.append(formulas,mobile);
 const host=document.createElement('aside');
 host.setAttribute('aria-label','Разбор перед работой');
 host.style.cssText='max-width:760px;margin:12px auto;padding:0 12px;box-sizing:border-box;position:relative';
 const shadow=host.attachShadow({mode:'open'});
 const note=script.dataset.exam==='long'?'В работе с развёрнутым ответом запиши все переходы, укажи ограничения и обоснуй вывод.':'';
 const [goal,problem,first,last,error]=hwLessons.get(id);
 shadow.innerHTML='<link rel="stylesheet" href="'+lib('homework.css')+'"><style>:host{display:block;color:#f3ece2;font:16px/1.55 -apple-system,system-ui,sans-serif}*{box-sizing:border-box}details{padding:10px 16px;background:#1b2b28;border-radius:16px}summary{cursor:pointer;font-weight:600;color:#f5dc6a}summary:focus-visible{outline:2px solid #f2905e}@media print{:host{display:none}}</style><details id="workspace" open><summary>Что ты научишься делать · '+Homework.fmt(goal)+'</summary><div class="unit law">'+Homework.explain(hwLessons.get(id))+'</div><section class="unit example"><h3>Пример по шагам</h3><p>'+Homework.fmt(problem)+'</p><p>'+Homework.fmt(first)+'</p><p>'+Homework.fmt(last)+'</p></section><section class="unit error"><h3>Частая ошибка</h3>'+Homework.fmt(error)+'</section>'+Homework.check(hwLessons.get(id))+note+'</details>';
 if(['8A-120','8A-127','eq1','eq3','8A-501','bi2','bi3'].includes(id)||location.pathname.endsWith('/dz-9-drobnye-uravneniya-4.html')){
  const guide=document.createElement('script');
  guide.src=lib('quadratic-guide.js?v=1');
  guide.onload=()=>shadow.querySelector('summary').insertAdjacentHTML('afterend',window.quadraticGuide(id));
  document.head.append(guide);
 }
 document.body.prepend(host);
})();
