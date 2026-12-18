(()=>{
'use strict';
const basic={A:[62,166],B:[113,41],C:[285,166]}, iso={A:[72,166],B:[173,38],C:[274,166]}, right={A:[281,162],B:[79,41],C:[79,162]};
const E=t=>String(t).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const mul=(p,k)=>p.map(v=>v*k), add=(p,q)=>p.map((v,i)=>v+q[i]), sub=(p,q)=>add(p,mul(q,-1)), len=p=>Math.hypot(...p), mix=(p,q,t=.5)=>add(p,mul(sub(q,p),t)), dot=(p,q)=>p[0]*q[0]+p[1]*q[1];
const normalize=(p)=>mul(p,1/len(p)), foot=(p,a,b)=>add(a,mul(sub(b,a),dot(sub(p,a),sub(b,a))/dot(sub(b,a),sub(b,a))));
const bis=(p,a,b)=>mix(a,b,len(sub(p,a))/(len(sub(p,a))+len(sub(p,b))));
function cross(p,q){return p[0]*q[1]-p[1]*q[0];}
const meet=(a,b,c,d)=>add(a,mul(sub(b,a),cross(sub(c,a),sub(d,c))/cross(sub(b,a),sub(d,c))));
const curve=(a,b,ang)=>[a[0]+b*Math.cos(ang),a[1]+b*Math.sin(ang)];
function make(id){
 const w=350,h=205;
 let s='', labels=[];
 const path=(p,c='#24362c',th=2)=>{s+=`<path d="${p}" fill="none" stroke="${c}" stroke-width="${th}" stroke-linecap="round" stroke-linejoin="round"/>`;};
 const xy=p=>p.map(x=>+x.toFixed(2)).join(' ');
 const ln=(a,b,c,t)=>path('M'+xy(a)+'L'+xy(b),c,t);
 const poly=(ar)=>path('M'+ar.map(xy).join('L')+'Z');
 const pnt=(a)=>{s+=`<circle cx="${a[0]}" cy="${a[1]}" r="3.9" fill="#24362c" stroke="#fff3dc" stroke-width="1"/>`};
 const lab=(p,t,dx=0,dy=0)=>labels.push([p[0]+dx,p[1]+dy,t]);
 const hash=(a,b,n=1)=>{const u=normalize(sub(b,a)),v=[-u[1],u[0]];for(let j=0;j<n;j++){let p=add(mix(a,b),mul(u,(j-(n-1)/2)*5));ln(add(p,mul(v,-5)),add(p,mul(v,5)),'#24362c',1.5);}};
 const ang=(o,a,b,n=1,rr=19)=>{let x=Math.atan2(a[1]-o[1],a[0]-o[0]),y=Math.atan2(b[1]-o[1],b[0]-o[0]),z=(y-x+Math.PI*3)%(Math.PI*2)-Math.PI;
 for(let j=0;j<n;j++){const r=rr+j*5;path(`M${xy(curve(o,r,x))}A${r} ${r} 0 0 ${z>0?1:0} ${xy(curve(o,r,x+z))}`,'#a24518',1.45);}};
 const rect=(o,a,b)=>{const u=mul(normalize(sub(a,o)),12),v=mul(normalize(sub(b,o)),12);path('M'+xy(add(o,u))+'L'+xy(add(add(o,u),v))+'L'+xy(add(o,v)),'#a24518',1.55);};
 let caption="";
 if(['basic','medians','bisectors','heights','midline','angles'].includes(id)){
  const {A,B,C}=basic;poly([A,B,C]);lab(A,'A',-13,15);lab(B,'B',-4,-11);lab(C,'C',13,15);
  if(id==='basic')caption='Вершины A, B, C соединены тремя сторонами.';
  if(id==='medians'||id==='bisectors'||id==='heights'){
    [[A,B,C],[B,A,C],[C,A,B]].forEach(([p,a,b],i)=>{
      const q=id==='medians'?mix(a,b):id==='heights'?foot(p,a,b):bis(p,a,b);ln(p,q,'#185b82',1.8);
      if(id==='medians'){hash(a,q,i+1);hash(q,b,i+1);}
      if(id==='heights')rect(q,b,p);
      if(id==='bisectors'){ang(p,a,q,i+1);ang(p,q,b,i+1);}
    });caption={medians:'Три медианы соединяют вершины с серединами противоположных сторон.',bisectors:'Три биссектрисы делят углы пополам.',heights:'Три высоты перпендикулярны прямым противоположных сторон.'}[id];
  }
  if(id==='midline'){const m=mix(A,B),n=mix(B,C);ln(m,n,'#185b82',2.4);hash(A,m);hash(m,B);hash(B,n,2);hash(n,C,2);caption='Средняя линия соединяет середины AB и BC и параллельна AC.';}
  if(id==='angles'){ang(A,B,C);ang(B,A,C,2);ang(C,B,A,3);caption='Три угла треугольника, при вершинах A, B и C.';}
 }else if(['iso','iso-height','iso-base-angles','iso-bisector','iso-altitude','iso-median','equi','exterior'].includes(id)){
  const {A,B,C}=id==='equi'?{...iso,B:[173,166-101*Math.sqrt(3)*.74],A:[98,166],C:[248,166]}:id==='exterior'?{A:[62,163],B:[121,51],C:[202,163]}:iso;
  poly([A,B,C]);if(id!=='exterior'){hash(A,B);hash(B,C);if(id==='equi')hash(A,C);lab(A,'A',-13,14);lab(B,'B',0,-12);lab(C,'C',14,14);}
  if(id==='iso-base-angles'){ang(A,B,C,1,25);ang(C,A,B,1,25);}
  if(['iso-height','iso-bisector','iso-altitude','iso-median'].includes(id)){const m=mix(A,C);ln(B,m,'#185b82',2);rect(m,C,B);ang(B,A,m,id==='iso-bisector'?2:1,31);ang(B,m,C,id==='iso-bisector'?2:1,31);hash(A,m,1);hash(m,C,1);lab(m,id==='iso-median'?'L':'M',0,17);}
  if(id==='exterior'){const d=[303,C[1]];ln(C,d);ang(A,B,C,3);ang(B,A,C,2);ang(C,d,B,1,25);lab([A[0]+38,A[1]-13],'1');lab([B[0]+1,B[1]+40],'2');lab([C[0]+40,C[1]-16],'3');}
  caption={'iso-base-angles':'Дуги у A и C отмечают равные углы при основании.','iso-bisector':'BM — биссектриса; она также перпендикулярна основанию и делит его пополам.','iso-altitude':'BM — высота; она также делит основание и угол при B пополам.','iso-median':'BL — медиана; AL = LC, BL перпендикулярна AC и делит угол B пополам.',iso:'Боковые стороны AB и BC равны. AC — основание.', 'iso-height':'BM — одновременно высота, медиана и биссектриса.',equi:'Засечками отмечены три равные стороны.',exterior:'Угол 3 — внешний. Он равен сумме углов 1 и 2.'}[id];
 }else if(['right','right45','legs','trig','projection','special30','special45'].includes(id)){
  const {A,B,C}=id==='right45'||id==='special45'?{A:[233,162],B:[94,23],C:[94,162]}:id==='special30'?{A:[234,163],B:[153,163-81*Math.sqrt(3)],C:[153,163]}:right;
  poly([A,B,C]);rect(C,A,B);
  if(id==='right45'||id==='special45'){ang(A,B,C,1,37);ang(B,A,C,1,37);lab(A,'45°',-54,-18);lab(B,'45°',18,54);}
  if(id==='special30'){ang(B,A,C,2,37);ang(A,B,C,1,35);lab(B,'30°',16,61);lab(A,'60°',-44,-25);lab(mix(B,C),'√3',-24,0);lab(mix(A,C),'1',0,24);lab(mix(A,B),'2',17,0);}
  if(id==='special45'){lab(mix(B,C),'1',-18,0);lab(mix(A,C),'1',0,19);lab(mix(A,B),'√2',27,0);}
  if(id==='projection'){ln([38,162],[312,162],'#24362c',1);lab(B,'A',-14,-9);lab(C,'H',0,21);lab(A,'K',0,21);}
  if(id==='trig'||id==='legs'){lab(A,'A',14,15);lab(B,'B',-12,-9);lab(C,'C',-15,15);if(id==='trig'){lab(mix(B,C),'a',-18,0);lab(mix(A,C),'b',0,22);lab(mix(A,B),'c',17,-17);}}
  caption={right:'Квадратом отмечен прямой угол.',right45:'В равнобедренном прямоугольном треугольнике два угла по 45°.',legs:'AC и BC — катеты, AB — гипотенуза.',trig:'При угле A противоположный катет a, прилежащий b, гипотенуза c.',projection:'AK — наклонная, AH — перпендикуляр, HK — проекция.',special30:'Треугольник 30°, 60°, 90° со сторонами 1, √3 и 2.',special45:'Треугольник 45°, 45°, 90° со сторонами 1, 1 и √2.'}[id];
 }else if(id==='ex1'||id==='ex2'){
  const span=140*Math.tan(31*Math.PI/180),M=id==='ex1'?[48,167]:[172-span,167],N=id==='ex1'?[296,167]:[172+span,167];
  const K=id==='ex1'?[72,31]:[172,27];poly([M,K,N]);lab(M,'M',-15,13);lab(N,'N',15,13);lab(K,'K',0,-12);
  const a=bis(M,K,N),v=id==='ex1'?foot(N,M,K):bis(N,M,K),o=meet(M,a,N,v);ln(M,a,'#185b82',2);ln(N,v,'#a24518',2);pnt(o);lab(a,id==='ex1'?'D':'E',15,-3);lab(v,id==='ex1'?'H':'T',-14,-4);lab(o,id==='ex1'?'O':'P',0,-10);
  if(id==='ex1'){rect(v,M,N);ang(M,a,N,1,39);ang(M,K,a,1,39);lab([109,157],'40°',0,-5);caption='Угол NMD равен 40°, MD — биссектриса, а NH — высота. Они пересекаются в O.';}
  else{ang(K,M,N,2,24);ang(M,K,a,2,27);ang(M,a,N,2,27);ang(N,M,v,1,23);ang(N,v,K,1,23);lab([K[0],76],'62°',0,0);caption='Угол K равен 62°. Биссектрисы ME и NT пересекаются в P.';}
 }
 return `<figure class="geo-figure"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${E(caption)}"><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="7" fill="#fff3dc"/>${s}<g fill="#20362b" font-size="16" font-family="system-ui,sans-serif" font-weight="700" text-anchor="middle" paint-order="stroke" stroke="#fff3dc" stroke-width="2">${labels.map(([x,y,k])=>`<text x="${x}" y="${y}">${E(k)}</text>`).join('')}</g></svg><figcaption>${E(caption)}</figcaption></figure>`;
}
window.TriFigures={make};
})();
