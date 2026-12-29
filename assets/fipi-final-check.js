/* lili.math | exact final-answer checking, Part 2. Shared pure ES source.
 * No eval or approximate equality. Bounds fail closed. Browser: FipiFinalCheck; Apps Script: same code in a .gs file.
 */
var FipiFinalCheck=(()=>{
 'use strict';
 const MAX_LEN=360,MAX_TOKENS=100,MAX_COEFF=1e12,MAX_RAD=1e7,MAX_TERMS=16;
 const bad=()=>{throw Error('format')};
 const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const r=a%b;a=b;b=r}return a||1};
 const int=x=>{if(!Number.isSafeInteger(x))bad();return x};
 function rat(n,d=1){int(n);int(d);if(!d)bad();if(d<0){n=-n;d=-d}const g=gcd(n,d);n/=g;d/=g;if(Math.abs(n)>MAX_COEFF||d>MAX_COEFF)bad();return [n,d]}
 const negR=a=>[-a[0],a[1]];
 function addR(a,b){const g=gcd(a[1],b[1]);return rat(int(int(a[0]*(b[1]/g))+int(b[0]*(a[1]/g))),int(a[1]*(b[1]/g)))}
 function mulR(a,b){const g=gcd(a[0],b[1]),h=gcd(b[0],a[1]);return rat(int((a[0]/g)*(b[0]/h)),int((a[1]/h)*(b[1]/g)))}
 function divR(a,b){if(!b[0])bad();return mulR(a,rat(b[1],b[0]))}
 const num=r=>r[0]===0?new Map():new Map([[1,r]]);
 function addTerm(out,d,r){if(!Number.isSafeInteger(d)||d<1||d>MAX_RAD)bad();const z=out.has(d)?addR(out.get(d),r):r;if(z[0])out.set(d,z);else out.delete(d);if(out.size>MAX_TERMS)bad()}
 function add(a,b){const out=new Map(a);for(const [d,r] of b)addTerm(out,d,r);return out}
 function neg(a){return new Map([...a].map(([d,r])=>[d,negR(r)]))}
 function mul(a,b){const out=new Map();for(const [d,r] of a)for(const [e,s] of b){const g=gcd(d,e),z=(d/g)*(e/g);addTerm(out,z,mulR(mulR(r,s),rat(g)))}return out}
 function rational(a){if(!a.size)return [0,1];if(a.size===1&&a.has(1))return a.get(1);bad()}
 function div(a,b){if(!b.size)bad();if(b.size===1){const [d,r]=[...b][0];return mul(a,new Map([[d,divR([1,1],mulR(r,rat(d)))]]))}
  if(b.size!==2)bad();const [[d,r],[e,s]]=[...b];const conj=new Map([[d,r],[e,negR(s)]]),den=rational(mul(b,conj));if(!den[0])bad();return mul(mul(a,conj),num(divR([1,1],den)))}
 const sig=a=>[...a].sort((a,b)=>a[0]-b[0]).map(([d,r])=>d+':'+r[0]+'/'+r[1]).join('|')||'0';
 function squarefree(n){int(n);if(n<1||n>MAX_RAD)bad();let f=1,d=1;for(let p=2;p*p<=n;p+=(p===2?1:2)){let c=0;while(n%p===0){n/=p;c++}if(c){f*=p**Math.floor(c/2);if(c%2)d*=p}}if(n>1)d*=n;return [f,d]}
 function sqrt(a){const [n,d]=rational(a);if(n<0)bad();if(n===0)return num([0,1]);const z=int(n*d);const [f,k]=squarefree(z);return new Map([[k,rat(f,d)]])}
 function power(a,b){const [n,d]=rational(b);if(d!==1||n<0||n>6||!n&&!a.size)bad();let v=num([1,1]);for(let j=0;j<n;j++)v=mul(v,a);return v}
 function numericToken(s){const m=/^(\d*)(?:[.,](\d+))?$/.exec(s);if(!m||!m[1]&&!m[2])bad();const whole=m[1]||'0',frac=m[2]||'';if(whole.length+frac.length>13||frac.length>10)bad();return rat(Number(whole+frac),10**frac.length)}
 const superior={"⁰":"0","¹":"1","²":"2","³":"3","⁴":"4","⁵":"5","⁶":"6","⁷":"7","⁸":"8","⁹":"9"};
 function norm(s){return s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,x=>'^'+[...x].map(c=>superior[c]).join('')).normalize('NFKC').replace(/\u2044/g,'/')}
 function clean(s){if(typeof s!=='string'||s.length>MAX_LEN)bad();return norm(s).replace(/\u2212|\u2013|\u2014/g,'-').replace(/[\u00d7\u22c5\u00b7]/g,'*').replace(/[\u00f7:]/g,'/').replace(/\u221a/g,'sqrt').replace(/\u00a0/g,' ').trim()}
 function scalar(raw){let s=clean(raw);
  // Mixed fraction, with a real separating space (not an arbitrary implicit product).
  const mixed=/^([+-]?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
  if(mixed){const w=numericToken(mixed[2]),n=numericToken(mixed[3]),d=numericToken(mixed[4]);if(!d[0]||n[0]>=d[0])bad();let r=addR(w,divR(n,d));if(mixed[1]==='-')r=negR(r);return num(r)}
  const ts=[];let i=0;
  while(i<s.length){if(/\s/.test(s[i])){i++;continue}const hit=/^(?:\d+(?:[.,]\d+)?|[.,]\d+|sqrt|[()+\-*\/^])/i.exec(s.slice(i));if(!hit)bad();ts.push(hit[0].toLowerCase());i+=hit[0].length;if(ts.length>MAX_TOKENS)bad()}
  if(!ts.length)bad();let p=0,depth=0;const isNum=t=>typeof t==='string'&&/^(?:\d|[.,]\d)/.test(t);
  function enter(){if(++depth>20)bad()}function leave(){depth--}
  function prim(){const t=ts[p++];if(isNum(t))return num(numericToken(t));if(t==='('){enter();const x=expr();if(ts[p++]!==')')bad();leave();return x}
   if(t==='sqrt'){enter();let v;if(ts[p]==='('){p++;v=expr();if(ts[p++]!==')')bad()}else{if(!isNum(ts[p]))bad();v=num(numericToken(ts[p++]));}leave();return sqrt(v)}bad()}
  function expo(){let x=prim();if(ts[p]==='^'){p++;if(!isNum(ts[p]))bad();x=power(x,num(numericToken(ts[p++])))}return x}
  function unary(){let sign=1;while(ts[p]==='+'||ts[p]==='-'){if(ts[p++]==='-')sign=-sign}const x=expo();return sign<0?neg(x):x}
  function product(){let x=unary();while(p<ts.length){const t=ts[p];if(t==='*'||t==='/'){p++;const y=unary();x=t==='*'?mul(x,y):div(x,y)}else if(t==='sqrt'||t==='('){x=mul(x,expo())}else break}return x}
  function expr(){let x=product();while(ts[p]==='+'||ts[p]==='-'){const t=ts[p++],y=product();x=add(x,t==='+'?y:neg(y))}return x}
  const res=expr();if(p!==ts.length)bad();return res
 }
 // Different exact algebraic values are never declared equal by floating point.
 function cmp(a,b){if(a==='-inf'||b==='+inf')return a===b?0:-1;if(a==='+inf'||b==='-inf')return a===b?0:1;
  if(sig(a)===sig(b))return 0;let v=0,scale=1;for(const [d,r] of a){const y=r[0]/r[1]*Math.sqrt(d);v+=y;scale+=Math.abs(y)}for(const [d,r] of b){const y=r[0]/r[1]*Math.sqrt(d);v-=y;scale+=Math.abs(y)}
  if(!Number.isFinite(v)||Math.abs(v)<=scale*2e-12)bad();return v<0?-1:1
 }
 function bound(s){const raw=String(s).trim(),key=raw.replace(/\u2212|\u2013/g,'-').replace(/\s+/g,'').toLowerCase();if(/^-(?:\u221e|inf(?:inity)?)$/.test(key))return '-inf';if(/^\+?(?:\u221e|inf(?:inity)?)$/.test(key))return '+inf';return scalar(raw)}
 const varLetters='[xmхм]';
 const variableRegex=key=>{const v=String(key?.variable||key?.var||'').toLowerCase().replace('х','x').replace('м','m');return v==='x'?'[xх]':v==='m'?'[mм]':varLetters};
 function stripVariable(s,key,sign=true){const re=new RegExp('^\\s*'+variableRegex(key)+'(?:\\s*[1-9])?\\s*'+(sign?'(?:=|∈)':'∈')+'\\s*','i');return s.replace(re,'')}
 const empty=s=>/^(?:∅|\{\s*\}|нет (?:решений|корней)|(?:решений|корней) нет|пустое множество)$/i.test(s.trim());
 const reals=s=>/^(?:r|ℝ|все (?:действительные )?числа|любое (?:действительное )?число)$/i.test(s.trim());
 // Semicolon is the list separator; comma is the Russian decimal mark.
 function rootValues(raw,key,unit){if(typeof raw!=='string'||raw.length>MAX_LEN)bad();let s=stripVariable(norm(raw).trim(),key);if(empty(s))return [];
  if(s.startsWith('{')&&s.endsWith('}'))s=s.slice(1,-1).trim();
  if(!s)bad();const vals=s.split(/\s*(?:;|(?:\bили\b)|\u222a)\s*/i); // explicit Cyrillic alternative handled below as well
  const parts=vals.flatMap(x=>x.split(/\s+или\s+/i));if(parts.length>30||parts.some(x=>!x.trim()))bad();
  return [...new Set(parts.map(x=>sig(scalar(stripVariable(stripUnit(x,unit||key.unit),key)))))].sort()
 }
 function pairValues(raw){
  if(typeof raw!=='string'||raw.length>MAX_LEN)bad();let s=norm(raw).trim();if(empty(s))return [];
  if(s[0]==='{'&&s.endsWith('}'))s=s.slice(1,-1).trim();
  let pos=0,out=[];while(pos<s.length){if(s[pos]!=='(')bad();let depth=1,j=pos+1;
   for(;j<s.length&&depth;j++){if(s[j]==='(')depth++;else if(s[j]===')')depth--;if(depth>20)bad()}
   if(depth)bad();const each=s.slice(pos+1,j-1).split(';');if(each.length!==2||each.some(x=>!x.trim()))bad();
   out.push(JSON.stringify(each.map(x=>sig(scalar(x)))));if(out.length>30)bad();pos=j;if(pos===s.length)break;
   const sep=/^(?:\s*;\s*|\s+или\s+|\s+)/i.exec(s.slice(pos));if(!sep)bad();pos+=sep[0].length;if(pos===s.length)bad();
  }
  if(!out.length||new Set(out).size!==out.length)bad();return out.sort();
 }
 function keyPairs(k){if(!Array.isArray(k.values)||k.values.length>30)bad();const arr=k.values.map(p=>{if(!Array.isArray(p)||p.length!==2)bad();return JSON.stringify(p.map(x=>sig(scalar(String(x)))))});if(new Set(arr).size!==arr.length)bad();return arr.sort()}
 function checkedInterval(lo,hi,lc,rc){if(lo==='+inf'||hi==='-inf'||lo==='-inf'&&lc||hi==='+inf'&&rc)bad();const d=cmp(lo,hi);if(d>0||d===0&&!(lc&&rc))bad();return {lo,hi,lc,rc}}
 function union(xs){const sorted=[...xs].sort((a,b)=>cmp(a.lo,b.lo)||Number(b.lc)-Number(a.lc));const out=[];for(const x of sorted){const y=out[out.length-1];if(!y){out.push({...x});continue}const d=cmp(x.lo,y.hi);
   if(d<0||d===0&&(x.lc||y.rc)){const z=cmp(x.hi,y.hi);if(z>0){y.hi=x.hi;y.rc=x.rc}else if(z===0)y.rc=y.rc||x.rc;if(cmp(x.lo,y.lo)===0)y.lc=y.lc||x.lc}else out.push({...x})}return out}
 const intervalSig=xs=>JSON.stringify(union(xs).map(x=>[typeof x.lo==='string'?x.lo:sig(x.lo),typeof x.hi==='string'?x.hi:sig(x.hi),x.lc,x.rc]));
 function inequality(s,key){s=s.replace(/\u2264/g,'<=').replace(/\u2265/g,'>=').replace(/\u2212/g,'-');const split=s.split(/\s*(<=|>=|<|>|=)\s*/);const v=new RegExp('^'+variableRegex(key)+'$','i'),isV=x=>v.test(x.trim());
  if(split.length===3){const [a,op,b]=split;if(isV(a)===isV(b))bad();let sign=op,t=isV(a)?b:a;if(isV(b))sign=({'<':'>','<=':'>=','>':'<','>=':'<=','=':'='})[op];const z=bound(t);if(typeof z==='string')bad();if(sign==='=')return checkedInterval(z,z,true,true);return sign.startsWith('<')?checkedInterval('-inf',z,false,sign==='<='):checkedInterval(z,'+inf',sign==='>=',false);}
  if(split.length===5&&isV(split[2])&&!isV(split[0])&&!isV(split[4])){const [a,op,,op2,b]=split,A=bound(a),B=bound(b);if(op.startsWith('<')&&op2.startsWith('<'))return checkedInterval(A,B,op==='<=',op2==='<=');if(op.startsWith('>')&&op2.startsWith('>'))return checkedInterval(B,A,op2==='>=',op==='>=')}bad()
 }
 function intervalValues(raw,key){if(typeof raw!=='string'||raw.length>MAX_LEN)bad();let s=stripVariable(norm(raw).trim(),key,false).trim();if(empty(s))return [];if(reals(s))return [checkedInterval('-inf','+inf',false,false)];
  const tokens=s.split(/\s*(?:\u222a|[uU]|\s+или\s+)\s*/i);if(tokens.length>30||tokens.some(x=>!x.trim()))bad();const out=[];
  for(let t of tokens){t=t.trim();if(t[0]==='{'&&t.endsWith('}')){const roots=t.slice(1,-1).split(';');if(roots.some(x=>!x.trim()))bad();for(const a of roots){const z=bound(a);if(typeof z==='string')bad();out.push(checkedInterval(z,z,true,true))}continue}
   if((t.startsWith('[')||t.startsWith('('))&&(t.endsWith(']')||t.endsWith(')'))&&t.includes(';')){const parts=t.slice(1,-1).split(';');if(parts.length!==2)bad();out.push(checkedInterval(bound(parts[0]),bound(parts[1]),t[0]==='[',t.at(-1)===']'));continue}
   if(/[<>=\u2264\u2265]/.test(t)){out.push(inequality(t,key));continue}
   const z=bound(t);if(typeof z==='string')bad();out.push(checkedInterval(z,z,true,true))
  }return out
 }
 function keyIntervals(v){if(!Array.isArray(v)||v.length>30)bad();return v.map(x=>{if(!x||typeof x.lc!=='boolean'||typeof x.rc!=='boolean')bad();return checkedInterval(bound(x.lo),bound(x.hi),x.lc,x.rc)})}
 // Unit suffix can be omitted because the control names the required unit; only an exact supplied suffix is accepted.
 const unitNorm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'').replace(/\u2212/g,'-').replace(/\.$/,'');
 function stripUnit(s,unit){if(typeof s!=='string')bad();if(!unit)return s.trim();const u=unitNorm(unit),raw=s.trim(),normalized=unitNorm(raw);if(!u)return raw;
  // Match the original suffix with whitespace ignored; do not strip unrelated units or arithmetic text.
  if(normalized.endsWith(u)){for(let i=1;i<raw.length;i++)if(unitNorm(raw.slice(i))===u)return raw.slice(0,i).trim()}
  return raw
 }
 function scalarKeyValue(key){if(typeof key.value!=='string'&&typeof key.value!=='number')bad();return scalar(String(key.value))}
 function scalarVerdict(key,raw,unit){const actual=scalar(stripVariable(stripUnit(raw,unit||key.unit),key)),expected=scalarKeyValue(key);if(key.kind==='num')rational(expected);return sig(actual)===sig(expected)}
 function partsVerdict(key,raw){if(typeof raw!=='string'||raw.length>1800||!Array.isArray(key.parts)||!key.parts.length||key.parts.length>8)bad();
  let fields=raw.replace(/\r\n?/g,'\n').split('\n');if(fields.length===1&&key.parts.every(x=>['num','expr'].includes(x?.key?.kind)))fields=raw.split(';');
  if(fields.length!==key.parts.length||fields.some(x=>!x.trim()))bad();
  let same=true;for(let i=0;i<fields.length;i++){const part=key.parts[i];let value=fields[i].trim();const label=String(part?.label||'').trim();if(label&&(value.startsWith(label+' =')||value.startsWith(label+'=')||value.startsWith(label+':')))value=value.slice(label.length).replace(/^\s*[:=]\s*/,'');
   if(!equal(part.key,value,part.unit))same=false;}return same
 }
 function equal(k,raw,unit){if(!k||typeof raw!=='string'||!raw.trim())bad();if(k.kind==='num'||k.kind==='expr')return scalarVerdict(k,raw,unit);
  if(k.kind==='roots'){if(!Array.isArray(k.values)||k.values.length>30)bad();const expected=[...new Set(k.values.map(x=>sig(scalar(String(x)))))].sort();return JSON.stringify(rootValues(raw,k,unit))===JSON.stringify(expected)}
  if(k.kind==='pairs')return JSON.stringify(pairValues(raw))===JSON.stringify(keyPairs(k));
  if(k.kind==='intervals')return intervalSig(intervalValues(raw,k))===intervalSig(keyIntervals(k.values));
  if(k.kind==='parts')return partsVerdict(k,raw);
  bad()
 }
 function validKey(k){try{if(!k)return false;if(k.kind==='manual')return true;if(k.kind==='num'){rational(scalarKeyValue(k));return true}if(k.kind==='expr'){scalarKeyValue(k);return true}if(k.kind==='roots'){if(!Array.isArray(k.values)||k.values.length>30)return false;k.values.forEach(x=>scalar(String(x)));return true}if(k.kind==='pairs'){keyPairs(k);return true}if(k.kind==='intervals'){intervalSig(keyIntervals(k.values));return true}if(k.kind==='parts'){return Array.isArray(k.parts)&&k.parts.length>0&&k.parts.length<=8&&k.parts.every(p=>p&&typeof p.label==='string'&&p.key?.kind!=='manual'&&p.key?.kind!=='parts'&&validKey(p.key))}return false}catch{return false}}
 function verdict(k,raw){if(!validKey(k)||k.kind==='manual')return 'manual';try{return equal(k,raw)?'correct':'wrong'}catch{return 'format'}}
 return Object.freeze({verdict,validKey});
})();
