/* lili.math · permanent, display-only notation. All original text (including
 * slash notation) stays in the DOM for copying, accessibility, answer checks,
 * payloads and saved progress. This module changes no data or form values. */
(()=>{'use strict';
if(window.LiliMathNotation)return;
const version='1.1', C='lm-notation', source='lm-notation-source', view='lm-notation-view';
const skip='script,style,link,meta,template,svg,math,mjx-container,.MathJax,.MathJax_Display,.katex,.katex-display,.frac,.fraction,.mfrac,.vfrac,.lf,.lm-notation,pre,code,kbd,samp,textarea,input,select,option,[contenteditable]:not([contenteditable="false"]),[data-math-notation="off"],.no-math-notation,[role="progressbar"],.answer-blank,.fipi-label';
const ui='nav,.breadcrumb,.breadcrumbs,.brand,.eyebrow,.kick,.kicker,[role="navigation"],.progress,.progress-bar,.progress-text,.score,.scores,.counter,.task-counter,.step-counter,.badge,.chip,[id*="progress" i],[id*="counter" i],[id="score"],[id="stats"],.calendar,.assessment-cal-grid,.calendar-grid,.date,.due,.timer,.new-year-decoration';
const lesson=/математ|геометр|алгебр|числ|дроб|решени|уравнен|неравен|формул|вычисл|график|площад|функци|синус|косинус|теорем|катет|отрез|длин|угол|коэффициент|значени|координат|равно|делени|умнож|степен|корн|отношен|радиус|знаменател|числител|высот|скорост|вероятност/iu;
const algebra=/[=<>≤≥≠±√^²³⁴⁵⁶⁷⁸⁹₀-₉π∠]|[+−×·÷]/u;
const letters='A-Za-zΑ-Ωα-ωА-ЯЁа-яё';
const unit=/^(?:мм|см|дм|км|м|мкм|кг|мг|г|т|л|мл|ч|час|мин|с|сек|руб|коп|кВт|Вт|Дж|Н|Па|куб\.?м|м[²³]|см[²³]|дм[²³]|км[²³]|kW|W|km|cm|mm|m|s|h|kg|g|l)\s*\/\s*(?:ч|час|мин|с|сек|м|см|км|кг|г|л|м[²³]|ч[²³]|с[²³]|h|s|min|kg|m[²³]?)$/iu;
const vulgar={'½':['1','2'],'⅓':['1','3'],'⅔':['2','3'],'¼':['1','4'],'¾':['3','4'],'⅕':['1','5'],'⅖':['2','5'],'⅗':['3','5'],'⅘':['4','5'],'⅙':['1','6'],'⅚':['5','6'],'⅐':['1','7'],'⅛':['1','8'],'⅜':['3','8'],'⅝':['5','8'],'⅞':['7','8'],'⅑':['1','9'],'⅒':['1','10']};
const digit='[0-9]+(?:(?:[.,][0-9]+)|(?:[ \\u00A0\\u202F][0-9]{3}))*';
const sym='(?:[A-Za-zΑ-Ωα-ω]{1,4}|[А-ЯЁ]{1,3}|[ахусртквмно])';
const pow='(?:[²³⁰¹⁴⁵⁶⁷⁸⁹₀-₉′ⁿ⁻⁺\']+|\\^\\{?[-−]?[0-9]+\\}?|_[0-9]+)*';
const atomPattern='(?:'+digit+'(?:'+sym+')?|'+sym+')'+pow;
const atomLeft=new RegExp('(?:'+atomPattern+')$','u'), atomRight=new RegExp('^'+atomPattern,'u');
const funcLeft=/\b(?:sin|cos|tan|tg|ctg|cot|log|ln)\s*$/iu;
const funcRight=/^(?:sin|cos|tan|tg|ctg|cot|log|ln)\s*/iu;
const isLetter=c=>!!c&&new RegExp('['+letters+']','u').test(c);
const isWord=c=>!!c&&/[\p{L}\p{N}_]/u.test(c);
const ws=c=>c===' '||c==='\t'||c==='\u00A0'||c==='\u202F';
const rootChar=c=>c==='√'||c==='∛'||c==='∜';
const pwr=c=>!!c&&/[²³⁰¹⁴⁵⁶⁷⁸⁹₀-₉′ⁿ⁻⁺']/u.test(c);
const ltrim=(s,i)=>{while(i>0&&ws(s[i-1]))i--;return i};
const rtrim=(s,i)=>{while(i<s.length&&ws(s[i]))i++;return i};
function openFor(s,end,open='(',close=')'){
 let d=0;for(let i=end-1;i>=0&&end-i<=180;i--){if(s[i]===close)d++;else if(s[i]===open&&!--d)return i;}return -1;
}
function closeFor(s,start,open='(',close=')'){
 let d=0;for(let i=start;i<s.length&&i-start<=180;i++){if(s[i]===open)d++;else if(s[i]===close&&!--d)return i+1;}return -1;
}
const symbolicGroup=s=>s.length<=180&&!/[а-яё]{3,}/iu.test(s)&&!/[A-Za-z]{6,}/u.test(s)&&!/[;!?\n]/u.test(s)&&/[0-9a-zA-Zα-ωА-ЯЁ√π]/u.test(s);
function leftAtom(s,end,depth=0){
 if(depth>7)return -1;let e=end, j=e;while(j&&pwr(s[j-1]))j--;if(j!==e&&s[j-1]===')')e=j;
 let start=-1,group=false;
 if(s[e-1]===')'){start=openFor(s,e);group=true;}
 else if(s[e-1]===']'){start=openFor(s,e,'[',']');group=true;}
 else if(s[e-1]==='|'){start=s.lastIndexOf('|',e-2);group=true;}
 else {const m=atomLeft.exec(s.slice(Math.max(0,end-100),end));if(m)start=end-m[0].length;}
 if(start<0)return -1;
 if(group&&!symbolicGroup(s.slice(start,e)))return -1;
 if(isWord(s[start-1]))return -1;
 if(rootChar(s[start-1])){start--;const q=leftAtom(s,start,depth+1);if(q>=0&&/^[\dA-Za-zΑ-Ωα-ω]{1,7}$/u.test(s.slice(q,start)))start=q;}
 const f=funcLeft.exec(s.slice(Math.max(0,start-20),start));if(f)start-=f[0].length;
 // Adjacent factors in parenthesized products belong to the numerator.
 if(group){const q=leftAtom(s,start,depth+1);if(q>=0&&(s[start-1]===')'||s[start-1]===']'||/^[\dA-Za-zΑ-Ωα-ω]{1,6}$/.test(s.slice(q,start))))start=q;}
 return start;
}
function rightAtom(s,start,depth=0){
 if(depth>7)return -1;let b=start;if(s[b]==='+'||s[b]==='−'||s[b]==='-')b++;
 let end=-1,group=false;
 const fun=funcRight.exec(s.slice(b));if(fun){const x=rightAtom(s,b+fun[0].length,depth+1);if(x>=0)return x;}
 if(rootChar(s[b])){return rightAtom(s,b+1,depth+1);}
 if(s[b]==='('){end=closeFor(s,b);group=true;}
 else if(s[b]==='['){end=closeFor(s,b,'[',']');group=true;}
 else if(s[b]==='|'){const z=s.indexOf('|',b+1);end=z<0?-1:z+1;group=true;}
 else{const m=atomRight.exec(s.slice(b));if(m)end=b+m[0].length;}
 if(end<0)return -1;if(group&&!symbolicGroup(s.slice(b,end)))return -1;
 if(group)while(pwr(s[end]))end++;
 if(isWord(s[end]))return -1;
 if(s[end]==='('){const q=rightAtom(s,end,depth+1);if(q>=0)end=q;}
 return end;
}
const fileName=()=>location.pathname.split('/').pop()||'';
function ctxFor(el){
 const p=el.closest('p,li,td,th,h1,h2,h3,h4,figcaption,.formula,.math-expression,.qtext,.task,.card,.question,.problem,.step,.feedback,.answer-text')||el;
 const line=(p.textContent||'').trim().slice(0,800);
 const block=((p.closest('.task,.card,.question,.problem,.q,.step,.review')||p).textContent||'').trim().slice(0,1200);
 const page=fileName();
 return {line,block,page,title:document.title,ui:!!el.closest(ui),math:!!el.closest('.math-expression,.math-content,.formula,.qtext,.equation,.math,.math-formula,.fipi-formula,[data-math-notation="on"]')};
}
function excludedSpan(s,a,b,ctx){
 let raw=s.slice(a,b), left=s.slice(0,a), right=s.slice(b), around=s.slice(Math.max(0,a-65),Math.min(s.length,b+65)), context=ctx.line||s;
 if(unit.test(raw))return true;
 if(/^(?:ОГЭ|ЕГЭ|ВПР|ГИА|ФИПИ|МАТ|PDF|HTML|DOCX|PNG|SVG|ДЗ|КР|СР|МД|ИД|API)\s*\/\s*(?:ОГЭ|ЕГЭ|ВПР|ГИА|ФИПИ|МАТ|PDF|HTML|DOCX|PNG|SVG|ДЗ|КР|СР|МД|ИД|API)$/iu.test(raw))return true;
 if(ctx.ui&&!ctx.math)return true;
 if(/^(?:\d+\s*\/\s*\d+)$/u.test(raw)&&/^\s*\d+\s*\/\s*\d+\s*$/u.test(s)&&!ctx.math&&/(?:балл[аов]*|задани[йя]|выполнено|итог|прогресс|результат|осталось|решено|из \d+)\s*[:·]?\s*$/iu.test(context.slice(0,80)))return true;
 // URLs, paths, literal input examples and unambiguous dates / pagination.
 if(/https?:\/\/|www\.|(?:^|\s)\S+\.(?:html?|js|css|pdf|png|svg|jpg)\b/iu.test(around)&&/\S$/.test(left)&&/^\S/.test(right))return true;
 if(Array.from(s.matchAll(/(?<![\d/])\d{1,4}\/\d{1,2}\/\d{1,4}(?![\d/])/gu)).some(m=>m.index<b&&m.index+m[0].length>a)||/\/[\dA-Za-z]$/.test(left)||/^\/[\dA-Za-z]/.test(right))return true;
 if(/(?:^|\s)\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\s+(?:года?|г\.|срок|дата|янв|фев|мар|апр|мая|июн|июл|авг|сент|окт|ноя|дек)/iu.test(around))return true;
 if(/^(?:0\d|\d{4})\s*\/\s*0?\d{1,2}$/u.test(raw)&&/(?:дата|срок|месяц|календар|год|дедлайн)/iu.test(context))return true;
 if(/(?:запиш|введ|формат|набери|ответ|ввод|косую|косой|строку).{0,55}(?:через|как|в виде|например).{0,20}$/iu.test(left)&&/^(?:\d+\/\d+)/u.test(raw)&&/(?:ввод|пол[ея]|косую|косой|формат|бланк|набери|введ)/iu.test(context))return true;
 if(/(?:стр(?:аниц[аы])?\.?|вопрос|шаг|вариант|глава|часть|прогресс|выполнено|решено|готово|верно|балл[аов]*|сч[её]т|из|серия|ряд|номер)\s*[:№#]?\s*$/iu.test(left)&&/^\d+\s*\/\s*\d+$/u.test(raw)&&!lesson.test(context))return true;
 if(/^\s*25\/25\s*(?:[·|]|$)/u.test(s)&&!ctx.math&&/(?:lili\.math|домашняя работа|огэ|урок|контрольная|математика)/iu.test(context+' '+ctx.title))return true;
 if(/^\s*\d+\/\d+\s*(?:[·|]|$)/u.test(s)&&!ctx.math&&/(?:lili\.math|всего|прогресс|уроков|заданий|балл|готово|выполнено)/iu.test(context+' '+ctx.block.slice(0,120)))return true;
 if(/^\d{3}\s*\/\s*\d{2}$/u.test(raw)&&(/shiny|практическ.*задач|автомобил|шины|шина|шин\b|маркировка|типоразмер/iu.test(ctx.page+' '+ctx.title+' '+context)||/^\s*[RrРр]\s*\d{2}/u.test(right)))return true;
 // Two words, or a slash joining labels, must not become algebraic notation.
 if(/^[A-ZА-ЯЁ]\s*\/\s*[A-ZА-ЯЁ]$/u.test(raw)&&!algebra.test(context)&&!ctx.math)return true;
 if(!/\d|√|π|[()|²³₀-₉]/u.test(raw)&&!ctx.math&&!lesson.test(context+' '+ctx.title)&&!algebra.test(context))return true;
 return false;
}
function mode(s,a,b,ctx,num,den){
 const raw=s.slice(a,b), current=ctx.line||s, left=s.slice(0,a);
 if(ctx.math&&/дробь|числител|знаменател/iu.test(current))return 'fraction';
 const whole = /^[-−+]?\d+$/u.test(num)&&/^[-−+]?\d+$/u.test(den);
 const decimal=/^[-−+]?\d+(?:[.,]\d+)?$/u.test(num)&&/^[-−+]?\d+(?:[.,]\d+)?$/u.test(den);
 const explicit=/(?:выполн(?:и|ите)|вычисли(?:те)?|найди(?:те)?|тренируй|посчитай|запиши)\s+(?:обычное )?(?:деление|частное)|(?:таблица деления|столбиком|деление с остатком|деление натуральных|деление десятичных|письменное деление)/iu.test(current+' '+ctx.title);
 // A whole-number division before the study of fractions, or explicitly named division, is an action, not a fractional number.
 const grade5Early=/^\/(?:itogovye-5\/)(?:s(?:0[1-9]|1\d|20)|k0[1-7])\.html$/.test(location.pathname);
 if(decimal&&!/дроб[ьи]|числител|знаменател|смешанн/iu.test(current)&& (explicit||grade5Early&&whole) )return 'division';
 if(/(?:отношение|относятся|соотношение)\s*[:=]?\s*$/iu.test(left)&&!/[()]/u.test(raw))return 'division';
 return 'fraction';
}
/** Return nonoverlapping typographic tokens, retaining exact original spans. */
function tokens(s,ctx={line:s,block:s,page:'',title:'',math:true,ui:false},depth=0){
 if(depth>9||!/[\/⁄÷½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒]/u.test(s))return [];
 if(/\\(?:\(|\)|\[|\]|frac|dfrac|tfrac|begin|end)|\$[^$]*\$/u.test(s))return [];
 const out=[];
 for(let i=0;i<s.length;i++){
  const char=s[i];if(vulgar[char]){if(!ctx.ui)out.push({a:i,b:i+1,num:vulgar[char][0],den:vulgar[char][1],kind:'fraction'});continue;}
  if(char==='÷'){if(!ctx.ui)out.push({a:i,b:i+1,kind:'divisionSign'});continue;}
  if(char!=='/'&&char!=='⁄'||i===0||i===s.length-1)continue;
  if(s[i-1]==='/'||s[i+1]==='/'||s[i-1]===':'||s[i-1]==='\\')continue;
  const l=ltrim(s,i),r=rtrim(s,i+1),a=leftAtom(s,l),b=rightAtom(s,r);
  if(a<0||b<0)continue;
  // A slash chain is ambiguous unless a nested operand explicitly groups it.
  if(s[ltrim(s,a)-1]==='/'||s[rtrim(s,b)]==='/')continue;
  const num=s.slice(a,l),den=s.slice(r,b);
  if(!num||!den||excludedSpan(s,a,b,ctx))continue;
  out.push({a,b,num,den,kind:mode(s,a,b,ctx,num,den)});
 }
 // Prefer a fully grouped outer fraction over its explicitly nested operands.
 return out.filter((t,i)=>!out.some((x,j)=>j!==i&&x.a<=t.a&&x.b>=t.b&&(x.a<t.a||x.b>t.b))).sort((a,b)=>a.a-b.a).filter((t,i,arr)=>!i||arr[i-1].b<=t.a);
}
// Empty text spans with CSS attr content never pollute .textContent.
function part(text,ctx,depth=0){
 const frag=document.createDocumentFragment();
 if(depth>10){frag.append(glyph(text));return frag;}
 const ts=tokens(text,{...ctx,math:true,ui:false},depth+1);let prev=0;
 for(const t of ts){frag.append(glyphs(text.slice(prev,t.a)));frag.append(presentation(t,ctx,depth+1));prev=t.b;}
 frag.append(glyphs(text.slice(prev)));return frag;
}
function glyph(s){const e=document.createElement('span');e.className='lm-notation-glyph';e.dataset.lmText=s;return e;}
function glyphs(s){
 const f=document.createDocumentFragment();if(!s)return f;
 // Preserve an existing radical's vinculum when the fraction spans a root.
 let from=0;for(let i=0;i<s.length;i++)if(rootChar(s[i])){
  const end=rightAtom(s,i+1);if(end<0||end> s.length)continue;
  if(i>from)f.append(glyph(s.slice(from,i)));const rt=document.createElement('span');rt.className='lm-notation-radical';rt.append(glyph(s[i]));const x=document.createElement('span');x.className='lm-notation-radicand';x.append(glyph(s.slice(i+1,end)));rt.append(x);f.append(rt);from=end;i=end-1;
 }
 if(from<s.length)f.append(glyph(s.slice(from)));return f;
}
function presentation(t,ctx,depth=0){
 const e=document.createElement('span');
 if(t.kind==='divisionSign'){e.className='lm-notation-division';e.append(glyph(':'));return e;}
 if(t.kind==='division'){e.className='lm-notation-division';e.append(part(t.num,ctx,depth),glyph(' : '),part(t.den,ctx,depth));return e;}
 e.className='lm-notation-frac';const n=document.createElement('span'),d=document.createElement('span');n.className='lm-notation-num';d.className='lm-notation-den';
 n.append(part(t.num,ctx,depth));d.append(part(t.den,ctx,depth));e.append(n,d);return e;
}
function wrapper(t,original,ctx,clone){
 const w=document.createElement('span');w.className=C;w.setAttribute('role','math');w.setAttribute('aria-label',original);w.dataset.notation=t.kind;
 const h=document.createElement('span');h.className=source;h.setAttribute('aria-hidden','true');if(clone)h.append(clone);else h.textContent=original;
 const v=document.createElement('span');v.className=view;v.setAttribute('aria-hidden','true');v.append(presentation(t,ctx));w.append(h,v);return w;
}
function processText(n){
 if(n.nodeType!==3||!n.parentElement||n.parentElement.closest(skip)||!/[\/⁄÷½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒]/u.test(n.data))return 0;
 const ctx=ctxFor(n.parentElement),s=n.data,ts=tokens(s,ctx);if(!ts.length)return 0;
 const f=document.createDocumentFragment();let p=0;for(const t of ts){f.append(s.slice(p,t.a));f.append(wrapper(t,s.slice(t.a,t.b),ctx));p=t.b;}f.append(s.slice(p));n.replaceWith(f);return ts.length;
}
const supers={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻','−':'⁻','+':'⁺'};
const subs={'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉','-':'₋','−':'₋','+':'₊'};
const inline='span.root,span.sqrt,span.radical,sup,sub';
// Some older solutions place a radical or superscript in a separate inline DOM node. Only combine these inert inline elements, never an input or control.
function crossRuns(el){
 if(!el||el.closest(skip)||!el.querySelector(':scope > '+inline.split(',').join(',:scope > ')))return 0;
 let runs=[],run=[];for(const n of el.childNodes){if(n.nodeType===3||(n.nodeType===1&&n.matches(inline)&&!n.querySelector('button,input,textarea,a,[contenteditable]'))){run.push(n);}else{if(run.length)runs.push(run);run=[];}}if(run.length)runs.push(run);
 let count=0;const ctx=ctxFor(el);
 for(const nodes of runs){if(!nodes.some(n=>n.nodeType===1)||nodes.length<2)continue;
  const map=[],pieces=[];let s='';for(const node of nodes){const texts=node.nodeType===3?[node]:Array.from((()=>{const w=document.createTreeWalker(node,NodeFilter.SHOW_TEXT),xs=[];for(let t=w.nextNode();t;t=w.nextNode())xs.push(t);return xs;})());
   for(const n of texts){let str=n.data;const up=n.parentElement?.closest('sup'),down=n.parentElement?.closest('sub');if(up||down)str=Array.from(str,c=>(up?supers:subs)[c]||c).join('');map.push({n,a:s.length,b:s.length+str.length});pieces.push(str);s+=str;}
  }
  if(!s.includes('/')&&!s.includes('⁄'))continue;
  const ts=tokens(s,ctx).filter(t=>map.some(m=>m.n.parentElement!==el&&m.a<t.b&&m.b>t.a));
  for(const t of ts.reverse()){
   const m1=map.find(m=>m.a<=t.a&&t.a<m.b),m2=map.find(m=>m.a<t.b&&t.b<=m.b);if(!m1||!m2||!m1.n.isConnected||!m2.n.isConnected)continue;
   // Treat complete inline elements as range boundaries, so they are extracted intact.
   const startEl=m1.n.parentElement?.closest(inline),endEl=m2.n.parentElement?.closest(inline),r=document.createRange();
   if(startEl&&startEl.parentElement===el&&t.a===m1.a&&m1.n===firstText(startEl))r.setStartBefore(startEl);else r.setStart(m1.n,t.a-m1.a);
   if(endEl&&endEl.parentElement===el&&t.b===m2.b&&m2.n===lastText(endEl))r.setEndAfter(endEl);else r.setEnd(m2.n,t.b-m2.a);
   const original=r.toString(),cl=r.extractContents();r.insertNode(wrapper(t,original,ctx,cl));count++;
  }
 }
 return count;
}
function firstText(el){return document.createTreeWalker(el,NodeFilter.SHOW_TEXT).nextNode();}
function lastText(el){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let r;for(let n=w.nextNode();n;n=w.nextNode())r=n;return r;}
// SVG labels need a separate renderer: never insert HTML spans into <text>.
// Only plain mathematical labels with a fixed anchor, in audited educational
// diagrams, are eligible. The source <text> and all graph geometry are retained.
const SVG_NS='http://www.w3.org/2000/svg', XHTML_NS='http://www.w3.org/1999/xhtml';
const svgPage=/^(?:bank-fipi\/n\d+|uroki-8-ploshchadi-\d+|planimetriya-spravochnik|materialy-drob|materialy-9-klass|z15-(?:ploshchad|sin-cos-tg-)|z23-trapeciya-|razbory\/t-677\.html)/u;
function svgEligible(n){return n?.nodeType===1&&n.matches('svg,svg text')&&!n.closest('.lm-svg-notation-foreign')&&svgPage.test(location.pathname.replace(/^\//,''));}
function svgScan(root){
 if(!svgPage.test(location.pathname.replace(/^\//,'')))return 0;
 const labels=root.nodeType===1&&root.matches('svg text')?[root]:Array.from(root.querySelectorAll?.('svg text')||[]);let count=0;
 for(const t of labels){
  const raw=t.textContent||'';
  if(!raw||raw.length>130||!/[\/⁄÷½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒]/u.test(raw)||t.childElementCount||t.matches('[transform],[rotate],[dx],[dy],[textLength],[id]')||t.closest('svg[data-math-notation="off"],.lm-svg-notation-foreign')||!t.hasAttribute('x')||!t.hasAttribute('y'))continue;
  if(t.dataset.lmSvgSource===raw)continue;
  const x=Number(t.getAttribute('x')),y=Number(t.getAttribute('y'));if(!Number.isFinite(x)||!Number.isFinite(y))continue;
  const ctx={line:raw,block:raw,title:document.title,page:fileName(),math:true,ui:false},ts=tokens(raw,ctx);if(!ts.length)continue;
  const cs=getComputedStyle(t),fs=parseFloat(cs.fontSize);if(!Number.isFinite(fs)||fs<9||fs>38)continue;
  // Never change tire designations, units, or content that includes a link.
  const anchor=cs.textAnchor||t.getAttribute('text-anchor')||'start';let actual=0;try{actual=t.getComputedTextLength()}catch{}
  // Native measured text width is an upper bound for most stacked labels.
  let width=Math.max(actual,raw.length*fs*.62)+fs*.6,height=fs*2.6;
  const base=cs.dominantBaseline||t.getAttribute('dominant-baseline')||'auto';let yy=(/central|middle|hanging/.test(base)?y:y-fs*.38)-height/2;
  let xx=anchor==='middle'?x-width/2:anchor==='end'?x-width:x;
  const svg=t.ownerSVGElement,vb=svg?.viewBox?.baseVal;
  // For direct children, keep the entire label in the SVG viewport. Group-local
  // coordinates can have their own transform and are not clamped to the outer viewBox.
  if(vb?.width&&vb?.height&&t.parentNode===svg){xx=Math.max(vb.x,Math.min(xx,vb.x+vb.width-width));yy=Math.max(vb.y,Math.min(yy,vb.y+vb.height-height));}
  // If width exceeds a very small drawing, the unchanged source is safer.
  if(vb?.width&&width>vb.width*.95)continue;
  const f=document.createElementNS(SVG_NS,'foreignObject');f.setAttribute('class','lm-svg-notation-foreign');f.setAttribute('x',String(xx));f.setAttribute('y',String(yy));f.setAttribute('width',String(width));f.setAttribute('height',String(height));f.setAttribute('aria-label',raw);f.setAttribute('role','math');f.style.pointerEvents='none';f.style.overflow='visible';for(const k of ['data-s','data-e'])if(t.hasAttribute(k))f.setAttribute(k,t.getAttribute(k));if(t.style.display)f.style.display=t.style.display;
  const div=document.createElementNS(XHTML_NS,'div');div.className='lm-svg-notation-line';Object.assign(div.style,{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:anchor==='middle'?'center':anchor==='end'?'flex-end':'flex-start',fontSize:fs+'px',fontFamily:cs.fontFamily,fontWeight:cs.fontWeight,fontStyle:cs.fontStyle,lineHeight:'1.05',color:cs.fill&&cs.fill!=='none'?cs.fill:cs.color,whiteSpace:'nowrap',overflow:'visible',margin:'0',padding:'0',pointerEvents:'none'});
  const halo=cs.stroke,stroke=parseFloat(cs.strokeWidth);if(halo&&halo!=='none'&&stroke>0){const d=Math.min(2,stroke/2);div.style.textShadow=`${d}px 0 ${halo},${-d}px 0 ${halo},0 ${d}px ${halo},0 ${-d}px ${halo}`;}
  const content=document.createElementNS(XHTML_NS,'span');content.className=C;content.style.whiteSpace='nowrap';content.append(part(raw,ctx));div.append(content);f.append(div);
  if(t.nextElementSibling?.classList.contains('lm-svg-notation-foreign'))t.nextElementSibling.remove();
  t.after(f);t.dataset.lmSvgSource=raw;t.style.setProperty('visibility','hidden','important');count+=ts.length;
 }
 return count;
}
const style=`
.lm-notation{display:inline-block!important;position:relative!important;vertical-align:middle!important;white-space:normal!important;max-width:100%;line-height:1.1;box-sizing:border-box;font-variant-numeric:lining-nums tabular-nums}
.lm-notation-source{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;clip-path:inset(50%)!important;white-space:nowrap!important;margin:-1px!important;padding:0!important;border:0!important;pointer-events:none!important}
.lm-notation-view{display:inline-block!important;max-width:100%;vertical-align:middle;line-height:1.1;font-family:inherit;font-size:inherit;color:inherit}
.lm-notation .lm-notation-frac{display:inline-grid!important;grid-template-rows:auto auto!important;vertical-align:middle!important;text-align:center!important;line-height:1.05!important;min-width:.8em!important;max-width:100%;font-size:1em!important;font-weight:inherit;color:inherit;white-space:nowrap!important;box-sizing:border-box}
.lm-notation .lm-notation-frac>.lm-notation-num,.lm-notation .lm-notation-frac>.lm-notation-den{display:block!important;text-align:center!important;min-width:0!important;padding:.10em .18em!important;margin:0!important;line-height:1.1!important;font-family:inherit!important;font-size:inherit!important;font-weight:inherit!important;box-sizing:border-box;white-space:nowrap!important}
.lm-notation .lm-notation-frac>.lm-notation-num{border-bottom:1.35px solid currentColor!important}.lm-notation .lm-notation-frac>.lm-notation-den{border:0!important}
.lm-notation .lm-notation-frac .lm-notation-frac{font-size:.94em!important}
.lm-notation .lm-notation-glyph::before{content:attr(data-lm-text);white-space:pre-wrap}.lm-notation-glyph{display:inline!important;font-family:inherit!important;color:inherit!important}
.lm-notation .lm-notation-division{display:inline!important;white-space:nowrap!important}
.lm-notation .lm-notation-radical{display:inline-flex!important;align-items:stretch!important;line-height:1.1!important;vertical-align:middle!important}.lm-notation .lm-notation-radicand{display:inline!important;border-top:1px solid currentColor!important;padding:0 .06em!important}
@media print{.lm-notation{break-inside:avoid}.lm-notation .lm-notation-frac>.lm-notation-num{border-bottom:1px solid currentColor!important}}
`;
let ob=null,pending=new Set(),scheduled=false,busy=false,renders=0,totalMs=0,passes=0;
function installStyle(){if(document.getElementById('lm-notation-style'))return;const e=document.createElement('style');e.id='lm-notation-style';e.textContent=style;document.head.append(e);}
function scan(root){
 if(!root?.isConnected)return 0;
 if(svgEligible(root))return svgScan(root);
 if(root.nodeType===1&&root.closest(skip))return 0;
 if(root.nodeType===3)return processText(root);
 let count=svgScan(root);const candidates=[];
 if(root.nodeType===1&&root.querySelector(':scope > '+inline.split(',').join(',:scope > ')))candidates.push(root);
 for(const el of root.querySelectorAll(inline)){const p=el.parentElement;if(p&&!p.closest(skip)&&!candidates.includes(p))candidates.push(p);}
 for(const p of candidates)count+=crossRuns(p);
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement?.closest(skip)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});const nodes=[];for(let n=walk.nextNode();n;n=walk.nextNode())if(/[\/⁄÷½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒]/u.test(n.data))nodes.push(n);
 for(const n of nodes)if(n.isConnected)count+=processText(n);return count;
}
function connect(){if(ob&&document.body)ob.observe(document.body,{subtree:true,childList:true,characterData:true});}
function flush(){scheduled=false;if(busy||!pending.size)return;busy=true;ob?.disconnect();const started=performance.now();const roots=[...pending].filter(n=>n.isConnected);pending.clear();
 // Discard nested mutation roots: changing math never creates recursive work.
 const top=roots.filter(n=>!roots.some(x=>x!==n&&x.nodeType===1&&x.contains(n)));for(const r of top)try{renders+=scan(r);}catch(e){console.warn('Notation: skipped ambiguous inline markup',e)}
 passes++;totalMs+=performance.now()-started;busy=false;connect();}
function enqueue(n){if(!n||(!svgEligible(n)&&(n.nodeType===1&&n.closest(skip)||n.nodeType===3&&n.parentElement?.closest(skip))))return;pending.add(n);if(!scheduled){scheduled=true;setTimeout(flush,0);}}
function start(){installStyle();if(!document.body)return;
 ob=new MutationObserver(records=>{for(const r of records){if(r.type==='characterData'){enqueue(r.target.parentElement||r.target);continue;}for(const n of r.addedNodes){if(n.nodeType===3){enqueue(n.parentElement||n);}else if(n.nodeType===1)enqueue(n);}}});pending.add(document.body);flush();}
window.LiliMathNotation={version,tokens,refresh:el=>enqueue(el||document.body),stats:()=>({renders,passes,totalMs:Math.round(totalMs)})};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
