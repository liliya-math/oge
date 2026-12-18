(()=>{
'use strict';
const ink='#294135', red='#a34e28', blue='#245687', paper='#fff3dc', soft='#768175';
const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,k)=>a.map(v=>v*k), dot=(a,b)=>a[0]*b[0]+a[1]*b[1], len=a=>Math.hypot(...a), unit=a=>mul(a,1/len(a));
const point=(O,r,deg)=>add(O,mul([Math.cos(deg*Math.PI/180),Math.sin(deg*Math.PI/180)],r));
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0], intersect=(a,b,c,d)=>add(a,mul(sub(b,a),cross(sub(c,a),sub(d,c))/cross(sub(b,a),sub(d,c))));
const foot=(p,a,b)=>add(a,mul(sub(b,a),dot(sub(p,a),sub(b,a))/dot(sub(b,a),sub(b,a))));
const pp=p=>p.map(x=>+x.toFixed(2)).join(' ');
const esc=s=>s.replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
function make(id){
 let s='',text='',alt='';
 const path=(p,c=ink,w=2,dash='')=>s+=`<path d="${p}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash?` stroke-dasharray="${dash}"`:''}/>`;
 const line=(u,v,c,w,dash)=>path(`M${pp(u)}L${pp(v)}`,c,w,dash);
 const poly=(ps,c)=>path('M'+ps.map(pp).join('L')+'Z',c);
 const circle=(O,r,c=ink)=>s+=`<circle cx="${O[0]}" cy="${O[1]}" r="${r}" fill="none" stroke="${c}" stroke-width="2"/>`;
 const label=(p,k,dx=0,dy=-9,c=ink)=>text+=`<text x="${p[0]+dx}" y="${p[1]+dy}" fill="${c}">${esc(k)}</text>`;
 const mark=(p,k,dx,dy,c=ink)=>{s+=`<circle cx="${p[0]}" cy="${p[1]}" r="3.1" fill="${c}"/>`;if(k)label(p,k,dx,dy,c);};
 const square=(O,A,B,c=red,l=11)=>{let u=mul(unit(sub(A,O)),l),v=mul(unit(sub(B,O)),l);path(`M${pp(add(O,u))}L${pp(add(add(O,u),v))}L${pp(add(O,v))}`,c,1.5);};
 const tick=(a,b,c)=>{const u=unit(sub(b,a)), v=[u[1],-u[0]], p=mul(add(a,b),.5);line(add(p,mul(v,6)),sub(p,mul(v,6)),c,1.75);};
 const arc=(O,a,b,r,c,w=1.6)=>{const f=p=>Math.atan2(p[1]-O[1],p[0]-O[0]);const A=f(a),d=(f(b)-A+5*Math.PI)%(2*Math.PI)-Math.PI;const endpoint=t=>add(O,mul([Math.cos(t),Math.sin(t)],r));path(`M${pp(endpoint(A))}A${r} ${r} 0 0 ${d>0?1:0} ${pp(endpoint(A+d))}`,c,w);};
 const sec=(O,r,A,deg)=>{const u=point([0,0],1,deg),v=sub(A,O),b=dot(v,u),d=Math.sqrt(b*b-dot(v,v)+r*r);return [add(A,mul(u,-b-d)),add(A,mul(u,-b+d)),u];};
 switch(id){
 case 'circle':{
  const O=[173,111],r=75,p=d=>point(O,r,d),M=p(228),C=p(48),B=p(294),K=p(184),T=p(76);
  circle(O,r);line(M,C,ink);line(O,B,red);line(K,T,blue);
  mark(M,'M',-8,-10);mark(C,'C',10,16);mark(B,'B',9,-9,red);mark(K,'K',-13,5,blue);mark(T,'T',-9,16,blue);mark(O,'O',13,-3);
  alt='Центр O, радиус OB, диаметр MC и хорда KT.';break;
 }
 case 'angles':{
  const O=[173,106],r=74,p=d=>point(O,r,d),A=p(111),B=p(207),C=p(38);
  circle(O,r);arc(O,C,A,r,red,4);line(O,A,red);line(O,C,red);line(B,A,blue);line(B,C,blue);
  arc(O,C,A,24,red);arc(B,C,A,25,blue);
  mark(O,'O',0,-11);mark(A,'A',-6,17);mark(B,'B',-13,1);mark(C,'C',10,14);
  alt='Центральный угол AOC и вписанный угол ABC опираются на одну дугу AC.';break;
 }
 case 'chords':{
  const O=[172,108],r=74,p=d=>point(O,r,d),A=p(237),B=p(3),C=p(174),D=p(318),K=intersect(A,B,C,D);
  circle(O,r);line(A,B,red);line(C,D,blue);
  mark(A,'A',-8,-9,red);mark(B,'B',13,5,red);mark(C,'C',-13,4,blue);mark(D,'D',12,-8,blue);mark(K,'K',3,-11);mark(O);
  alt='Хорды AB и CD пересекаются в точке K.';break;
 }
 case 'line0':case 'line1':case 'line2':{
  const mode=+id.at(-1), O=[172,88],r=61,Y=O[1]+(mode===0?94:mode===1?61:43), H=[172,Y],R=point(O,r,43);
  circle(O,r);line([54,Y],[290,Y],ink);line(O,H,blue);line(O,R,red);square(H,O,[290,Y]);
  label(mul(add(O,R),.5),'r',13,-5,red);label(mul(add(H,O),.5),'d',-15,4,blue);mark(O,'O',-1,-11);mark(H);
  if(mode===2){const delta=Math.sqrt(r*r-(Y-O[1])**2);const A=[O[0]-delta,Y], B=[O[0]+delta,Y];line(O,A,soft,1.4);mark(A,'A',-7,18);mark(B,'B',7,18);}
  alt=mode===2?'Расстояние d меньше r: две общие точки A и B.':mode===1?'Расстояние d равно r: одна общая точка.':'Расстояние d больше r: общих точек нет.';break;
 }
 case 'tangent':case 'tangent2':{
  const O=[209,106],r=64,A=[75,106],delta=Math.acos(r/(O[0]-A[0]))*180/Math.PI,B=point(O,r,180+delta),C=point(O,r,180-delta);
  circle(O,r);for(const [P,k,dy] of [[B,'B',-9],[C,'C',16]]){line(A,add(P,mul(unit(sub(P,A)),41)),blue);tick(A,P,red);if(id==='tangent'){line(O,P,red);square(P,O,A,red,10);}mark(P,k,-10,dy,blue);}
  mark(A,'A',-12,9);if(id==='tangent')mark(O,'O',11,4);
  alt=id==='tangent'?'AB и AC касаются окружности; радиусы OB и OC перпендикулярны касательным.':'Отрезки касательных AB и AC, проведённые из одной точки, равны.';break;
 }
 case 'power1':{
  const O=[209,119],r=61,B=[209,58],A=[65,58],[C,D,u]=sec(O,r,A,29);
  circle(O,r);line(A,[283,58],red);line(A,add(D,mul(u,24)),blue);
  mark(A,'A',-13,4);mark(B,'B',0,-10,red);mark(C,'C',-10,15,blue);mark(D,'D',-1,18,blue);
  alt='AB — касательная. Секущая из A пересекает окружность сначала в C, затем в D.';break;
 }
 case 'power2':{
  const O=[202,115],r=68,A=[50,62],[B,C,u]=sec(O,r,A,12),[D,E,v]=sec(O,r,A,36);
  circle(O,r);line(A,add(C,mul(u,25)),blue);line(A,add(E,mul(v,25)),red);
  mark(A,'A',-12,-6);mark(B,'B',0,-11,blue);mark(C,'C',6,-11,blue);mark(D,'D',-10,16,red);mark(E,'E',3,17,red);
  alt='Первая секущая из A проходит через B и C, вторая — через D и E.';break;
 }
 case 'incircle':{
  const A=[67,173],B=[120,49],C=[285,173],a=len(sub(B,C)),b=len(sub(A,C)),c=len(sub(A,B)),O=mul(add(add(mul(A,a),mul(B,b)),mul(C,c)),1/(a+b+c)),P=foot(O,A,C);
  poly([A,B,C]);circle(O,len(sub(O,P)),blue);
  [A,B,C].forEach(V=>line(O,V,soft,1.1,'4 4'));
  [[A,B],[B,C],[C,A]].forEach(([X,Y])=>{const F=foot(O,X,Y);line(O,F,red,1.25);mark(F,null,0,0,red);});mark(O);
  alt='Вписанная окружность касается всех трёх сторон. Три биссектрисы пересекаются в её центре.';break;
 }
 case 'circumscribed':case 'acute':case 'right':case 'obtuse':{
  const O=[172,105],r=73,p=d=>point(O,r,d), right=id==='right', obtuse=id==='obtuse', generic=id==='circumscribed';
  const [A,B,C]=(right?[144,90,270]:obtuse?[152,266,205]:[126,40,266]).map(p);
  circle(O,r,blue);poly([A,B,C]);
  if(generic){[[A,B],[B,C],[C,A]].slice(0,2).forEach(([X,Y])=>{const mid=mul(add(X,Y),.5);line(add(O,mul(sub(O,mid),.21)),add(mid,mul(sub(mid,O),.19)),red,1.3,'4 3');square(mid,O,X,red,8);});mark(O);}
  else{mark(A,'A',-10,12);mark(B,'B',right?0:8,right?18:obtuse?-10:14);mark(C,'C',obtuse?-13:0,-10);mark(O,'O',13,8);if(right)square(A,B,C);}
  alt=generic?'Описанная окружность проходит через три вершины треугольника. Серединные перпендикуляры пересекаются в её центре.':right?'В прямоугольном треугольнике центр O — середина гипотенузы BC.':obtuse?'В тупоугольном треугольнике центр описанной окружности O находится вне треугольника.':'В остроугольном треугольнике центр описанной окружности O находится внутри треугольника.';break;
 }
 default:return '';
 }
 return `<svg viewBox="0 0 344 215" role="img" aria-label="${esc(alt)}" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="342" height="213" rx="9" fill="${paper}"/>${s}<g font-family="system-ui,sans-serif" font-weight="700" font-size="16" text-anchor="middle" paint-order="stroke" stroke="${paper}" stroke-width="2.8" stroke-linejoin="round">${text}</g></svg>`;
}
window.CircleTheory={make};
})();

(()=>{
 const rad=x=>x*Math.PI/180;
 const p=(O,r,d)=>[O[0]+r*Math.cos(rad(d)),O[1]+r*Math.sin(rad(d))];
 const n=x=>Math.round(x*100)/100;
 const xy=P=>P.map(n).join(' ');
 const pal={ink:'#294238',blue:'#24648a',gold:'#ae541b',moss:'#427552',edge:'#e5d6b7',paper:'#fff4dc'};
 const marks=(A,O,B,s=12)=>{const dir=P=>{const h=Math.hypot(P[0]-O[0],P[1]-O[1]);return [(P[0]-O[0])*s/h,(P[1]-O[1])*s/h];};const a=dir(A),b=dir(B);return [a,[a[0]+b[0],a[1]+b[1]],b].map(k=>[k[0]+O[0],k[1]+O[1]]);};
 const between=(A,B)=>[(A[0]+B[0])/2,(A[1]+B[1])/2];
 function make(id,t={}){
  const k=+id.replace('ex','');if(k<1||k>8)return '';
  let body='',labs=[],W=360,H=260;
  const shape=(d,c=pal.ink,w=2.1,extra='')=>{body+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;};
  const line=(A,B,c,w,extra)=>shape('M '+xy(A)+' L '+xy(B),c,w,extra);
  const poly=(ps,c,w,close)=>shape('M '+ps.map(xy).join(' L ')+(close?' Z':''),c,w);
  const label=(P,s,dx=0,dy=0,c=pal.ink)=>labs.push(`<text x="${n(P[0]+dx)}" y="${n(P[1]+dy)}" fill="${c}">${s}</text>`);
  const vl=(P,s,O,d=16,c=pal.ink,dot=true)=>{let q=Math.hypot(P[0]-O[0],P[1]-O[1]);label(P,s,(P[0]-O[0])*d/q,(P[1]-O[1])*d/q,c);if(dot)point(P,c);};
  const point=(P,c=pal.ink)=>{body+=`<circle cx="${n(P[0])}" cy="${n(P[1])}" r="2.9" fill="${c}"/>`;};
  const circ=(O,r)=>{body+=`<circle cx="${O[0]}" cy="${O[1]}" r="${r}" fill="none" stroke="${pal.ink}" stroke-width="2.4"/>`;};
  const arc=(O,r,d1,d2,c=pal.gold,w=2.5)=>{const span=((d2-d1)%360+360)%360;shape(`M ${xy(p(O,r,d1))} A ${r} ${r} 0 ${span>180?1:0} 1 ${xy(p(O,r,d2))}`,c,w);};
  const right=(A,O,B)=>poly(marks(A,O,B),pal.gold,1.8);
  const angle=(o,a,b,d=19,c=pal.gold)=>{const arg=P=>Math.atan2(P[1]-o[1],P[0]-o[0])*180/Math.PI;const x=arg(a),y=arg(b);if((y-x+360)%360<180)arc(o,d,x,y,c);else arc(o,d,y,x,c);};
  const angles=[...(t.task||'').matchAll(/(\d+)°/g)].map(v=>+v[1]);
  if(k===1){
   const O=[180,130],R=89,g=angles[0]||128,alpha=(180-g)/2,A=p(O,R,180+alpha),B=p(O,R,180-alpha),C=p(O,R,alpha),D=p(O,R,-alpha);
   circ(O,R);line(A,C,pal.blue);line(B,D,pal.moss);line(A,D,pal.blue);angle(O,B,C,25,pal.moss);angle(D,B,A,28);vl(A,'A',O);vl(B,'B',O);vl(C,'C',O);vl(D,'D',O);point(O);label(O,'O',0,-14);
  }else if(k===2){
   const O=[180,130],R=89,A=p(O,R,180),B=p(O,R,0);
   const m=(t.task||'').match(/AC\s*=\s*(\d+),\s*BC\s*=\s*(\d+)/),a=m?+m[1]:16,b=m?+m[2]:30;const C=[O[0]+R*(a*a-b*b)/(a*a+b*b),O[1]-R*2*a*b/(a*a+b*b)];
   circ(O,R);line(A,B,pal.blue,2.4);poly([A,C,B],pal.moss,2.1);right(A,C,B);vl(A,'A',O);vl(B,'B',O);vl(C,'C',O);point(O);label(O,'O',0,17);
  }else if(k===3){
   const O=[180,130],R=89,A=p(O,R,180),B=p(O,R,0),D=p(O,R,180+2*(angles[0]||23)),C=p(O,R,108);
   circ(O,R);line(A,B,pal.moss);poly([D,B,C,D],pal.blue,2.1);angle(B,D,A,27,pal.moss);angle(C,D,B,20);vl(A,'A',O);vl(B,'B',O);vl(C,'C',O);vl(D,'D',O);point(O);
  }else if(k===4){
   const O=[155,130],R=89,g=angles[0]||38,M=p(O,R,-g/2),P=p(O,R,g/2);
   circ(O,R);arc(O,R-0.1,-g/2,g/2,pal.gold,3.8);poly([M,O,P],pal.blue,2.2);angle(O,M,P,28);point(O);label(O,'K',-17,0);vl(M,'M',O,16);vl(P,'P',O,16);if(t.name)label(O,g+'°',55,0,pal.gold);
  }else if(k===5){
   const O=[227,130],g=angles[0]||56,a=(180-g)/2,R=Math.min(82,184*Math.cos(rad(a))),A=p(O,R,180+a),C=p(O,R,180-a),B=[O[0]-R/Math.cos(rad(a)),O[1]];
   circ(O,R);poly([A,B,C],pal.blue,2.7);poly([A,O,C],pal.moss,2.3);right(B,A,O);right(B,C,O);angle(O,A,C,22);vl(A,'A',O,16);vl(C,'C',O,16);vl(B,'B',O,15);point(O);label(O,'O',16,0);
  }else if(k===6){
   const O=[134,130],g=angles[0]||41,R=79,A=p(O,R,g),B=p(O,R,-g),C=[O[0]+R/Math.cos(rad(g)),O[1]];
   circ(O,R);poly([A,C,B],pal.blue,2.7);poly([A,O,B],pal.moss,2.1);line(A,B,pal.ink,1.8);right(C,A,O);right(C,B,O);angle(O,A,B,21);vl(A,'A',O,18);vl(B,'B',O,18);vl(C,'C',O,18);point(O);label(O,'O',-15,0);
  }else if(k===7){
   const O=[180,130],R=89,a=angles[0]||110,b=angles[1]||69,da=174,dd=da-2*(a-b),dc=dd-2*b,db=(dc+da-360)/2,A=p(O,R,da),B=p(O,R,db),C=p(O,R,dc),D=p(O,R,dd);
   circ(O,R);poly([A,B,C,D],pal.ink,2.2,true);line(A,C,pal.moss,2.1);line(B,D,pal.blue,2.1);for(const [P,s] of [[A,'A'],[B,'B'],[C,'C'],[D,'D']])vl(P,s,O,16);
  }else {
   const O=[179,131],R=60,aa=[-106,-22,65,161];
   const corners=aa.map((x,i)=>{let y=aa[i+1]??aa[0]+360;return p(O,R/Math.cos(rad((y-x)/2)),(x+y)/2);});
   circ(O,R);poly(corners,pal.blue,2.7,true);aa.forEach(x=>point(p(O,R,x),pal.gold));['P','M','K','N'].forEach((s,i)=>vl(corners[i],s,O,15,pal.ink,false));
  }
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="${W-2}" height="${H-2}" rx="7" fill="${pal.paper}" stroke="${pal.edge}"/>${body}<g font-family="system-ui,sans-serif" font-weight="700" font-size="16" text-anchor="middle" dominant-baseline="central" paint-order="stroke" stroke="${pal.paper}" stroke-width="3.3" stroke-linejoin="round">${labs.join('')}</g></svg>`;
 }
 window.CircleExamples={make};
})();
