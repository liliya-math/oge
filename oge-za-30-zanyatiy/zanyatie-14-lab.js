(()=>{
 const panel=document.querySelector('#panel');if(!panel)return;
 let state={angle:100,other:false};
 const node=()=>document.querySelector('#angles');
 const mount=()=>{
  const target=node();if(!target||target.querySelector('.arc-lab'))return;
  const e=document.createElement('section');
  e.className='arc-lab';e.innerHTML=`
   <style>.arc-lab{border:1px solid var(--edge);background:#26382d;border-radius:12px;padding:12px;margin:16px 0;min-width:0}.arc-lab h4,.arc-lab p{margin-block:5px 10px}.arc-lab label{display:block;margin:10px 0}.arc-lab input[type=range]{width:100%;accent-color:var(--accent);min-height:36px}.arc-lab input[type=checkbox]{accent-color:var(--accent);width:18px;height:18px;vertical-align:middle}.arc-lab output{font-weight:bold}.arc-lab svg{display:block;width:min(100%,390px);height:auto;margin:8px auto}.arc-lab .measure{color:#ffdc9b}</style>
   <p class="eyebrow">Интерактивная схема · пояснение</p><h4>Какую дугу видит вписанный угол?</h4>
   <p>Поменяй величину меньшей дуги AC. Затем перенеси вершину B на другую сторону хорды и сравни углы.</p>
   <label for="arc-lab-range">Меньшая дуга AC: <output for="arc-lab-range"></output></label>
   <input type="range" min="40" max="160" step="10" id="arc-lab-range" value="${state.angle}">
   <label><input id="arc-lab-other" type="checkbox" ${state.other?'checked':''}> Перенести B на меньшую дугу</label>
   <svg viewBox="0 0 360 224" role="img"></svg><p class="measure" aria-live="polite"></p>
   <p>Вписанный угол опирается на дугу, на которой <strong>нет</strong> его вершины. Вторая дуга дополняет первую до 360°.</p>`;
  target.appendChild(e);
  const a=e.querySelector('input[type=range]'),b=e.querySelector('input[type=checkbox]'),svg=e.querySelector('svg');
  const render=()=>{
   const q=state.angle=+a.value,flip=state.other=b.checked,m=flip?360-q:q;
   const pt=(d,r=82)=>[180+r*Math.cos(d*Math.PI/180),112+r*Math.sin(d*Math.PI/180)],start=90-q/2,end=90+q/2,A=pt(start),C=pt(end),B=pt(flip?90:-90),O=[180,112];
   const p=(u)=>u.map(n=>n.toFixed(2)).join(' ');
   const txt=(label,u)=>`<text x="${u[0]}" y="${u[1]+4}" fill="#f3f0da" font-size="15" font-weight="700" text-anchor="middle">${label}</text>`;
   svg.setAttribute('aria-label',`Выделенная дуга AC без B — ${m} градусов. Вписанный угол ABC — ${m/2} градусов.`);
   svg.innerHTML=`<circle cx="180" cy="112" r="82" fill="#192920" stroke="#a5bba2" stroke-width="2"/><path d="M${p(A)} A82 82 0 ${flip?'1 0':'0 1'} ${p(C)}" fill="none" stroke="#ffce82" stroke-width="5"/><path d="M${p(A)} L${p(O)} L${p(C)}" stroke="#8ab6ad" stroke-width="2" fill="none" stroke-dasharray="4 4"/><path d="M${p(A)} L${p(B)} L${p(C)}" fill="none" stroke="#e9ebd9" stroke-width="2.5"/>${[A,B,C,O].map(v=>`<circle cx="${v[0]}" cy="${v[1]}" r="3" fill="#f6e5c1"/>`).join('')}${txt('A',pt(start,100))}${txt('C',pt(end,100))}${txt('B',pt(flip?90:-90,105))}${txt('O',[180,100])}`;
   e.querySelector('output').value=q+'°';e.querySelector('.measure').textContent=`Выделенная дуга AC: ${m}°. Угол ABC: ${m}° : 2 = ${m/2}°.`;
  };
  a.addEventListener('input',render);b.addEventListener('change',render);render();
 };
 mount();
 new MutationObserver(mount).observe(panel,{childList:true});
})();
