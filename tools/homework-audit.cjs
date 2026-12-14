const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8');
const map=read('karta.html'),ctx=vm.createContext({URL,URLSearchParams,PROGCOL:{},document:{querySelector:()=>({})},location:{search:''},top:{}});
ctx.window=ctx;
const run=s=>vm.runInContext(s,ctx);
for(const s of ['math6','math5','algebra7','geometry7','oge-bank','algebra8'])run(read(s+'.js'));
run(read('assets/homework-written.js')+map.slice(map.indexOf('function geoItem('),map.indexOf('function seriesControls'))+map.slice(map.indexOf('const programTopics='),map.indexOf('function draw(){const id=getId'))+map.match(/const ROUTE_FILES=.*?;/)[0]);
const routes=run('ROUTE_FILES'),list=[],stats={};
for(const [k,file] of Object.entries(routes)){
 if(k==='ERR')continue;
 ctx.route=JSON.parse(read(file));ctx.k=k;
 run('completeProgram(route,k);enrich(route,k)');
 stats[k]={};
 for(const lesson of ctx.route.lessons){
  const {id,title}=lesson;const draft=ctx.homeworkDraft(lesson,0,'');
  const url=draft?.lines.split('\n')[0].split(' | ')[1];
  const type=url?.includes('homework-notes')?'text':url?'auto':draft?'text':'noSeries';
  stats[k][type]=(stats[k][type]||0)+1;
  list.push([k,id,title,type,url||'',lesson.deep?'углубление':lesson.review?'повторение':'']);
 }
}
console.log(stats);
const dz=JSON.parse(read('catalog.json')).items.filter(x=>x.type==='dz');
assert(dz.every(x=>fs.existsSync(x.file.split('?')[0])));
console.log('catalog',dz.length);
if(process.argv[2])fs.writeFileSync(process.argv[2],'\ufeff'+[['Раздел','ID','Тема','Тип','Ссылка','Метка'],...list,...dz.map(x=>[x.class,'',x.title,fs.existsSync(x.file.split('?')[0])?'catalog':'missing',x.file,''])].map(row=>row.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(';')).join('\n'));
run(read('assets/homework.js'));
const flow=require('../assets/lili-lesson-flow.js');
run(read('assets/homework-lessons.js'));
for(const [id,p] of ctx.hwLessons){
 assert([p.why,p.ask,p.answer].every(x=>x?.trim()),'Неполная теория '+id);
}
const cabinet=read('kabinet.html');
run(cabinet.slice(cabinet.indexOf('function geoSeries('),cabinet.indexOf("document.addEventListener('click',e=>{",cabinet.indexOf('function autoCardDay('))));
ctx.BASE='https://lilimath.ru/';
let routesChecked=0,notes=0;
for(const [,id,title,type] of list){
 if(type==='noSeries')continue;
 assert(run('hwLessons.has('+JSON.stringify(id)+')'),id);
 for(let l=0;l<3;l++){
  const draft=ctx.homeworkDraft({id,title},l,'');
  assert(draft.rule.trim()&&draft.lines.length<=5000&&draft.rule.length<=500,id);
  const spoken=new Set();
  const cards=flow.dailyCards({due:'2026-12-14',count:6,text:draft.lines,theory:draft.rule});
  assert.equal(new Set(cards.map(x=>x.due)).size,6);
  assert.equal(new Set(cards.map(x=>x.url)).size,6);
  cards.forEach((card,d)=>{
   const u=new URL(card.url);
   assert(fs.existsSync(u.pathname.slice(1)),id);
   assert.equal(u.searchParams.get('level'),['basic','medium','advanced'][l],id);
   assert.equal(u.searchParams.get('day'),String(d+1),id);
   if(type==='text'){
    const day=ctx.writtenDay(id,l,d);
    assert.equal(day.practice.length,5);assert.equal(day.checks.length,5);
    for(const text of day.checks){
     const key=text.replace(/\d+/g,'#');
     assert(text&&!spoken.has(key),id+' '+text);
     spoken.add(key);
    }
    assert(!/undefined|NaN|[@#^]/.test(day.practice.join(' ')),id);
    notes++;
   }else{
    assert.equal(u.searchParams.get('edition'),'3');
    assert.equal(ctx.autoCardDay(card),d+1,id);
    routesChecked++;
   }
  });
 }
}
console.log({routesChecked,notes});
const errors=[],dupes=[],seen=new Set();
// Reference calculations use the displayed inputs, without reading the bank key.
function independent(id,raw){
 const q=raw.replace(/<svg[\s\S]*?<\/svg>/g,'');
 const [a,b,c]=q.match(/\d+/g)?.map(Number)||[];
 if(id==='5-101'){
  if(q.startsWith('Реши оба')){
   const [,x,y]=q.split(/<br>[АБ]\. /);
   const v=independent(id,x),w=independent(id,y);
   return q.includes('сумму')?v+w:Math.abs(v-w);
  }
  if(q.startsWith('Следующее'))return a+1;
  if(q.startsWith('Число перед'))return a-1;
  if(q.includes('полных десятков'))return Number(String(a).slice(0,-1));
  if(q.includes('сотен'))return Number(String(a).at(-3));
  if(q.startsWith('Запиши число'))return Number(String(a)+'0'+b+c);
 }
 if(id==='7G-109'){
  if(q.startsWith('∠AOC'))return a;
  if(q.startsWith('Сумма двух'))return a/2;
  if(q.startsWith('Сумма трёх'))return 360-a;
  if(q.startsWith('Угол, смежный'))return 180-a;
  if(q.startsWith('При пересечении'))return a+a;
  if(q.startsWith('Вертикальные углы'))return (c-b)/a;
 }
 if(id==='OGE-08-2'){
  if(q.startsWith('При каком'))return c/b;
  if(q.startsWith('Вычисли'))return (c*c-a)/(c-b);
  if(q.startsWith('Найди значение'))return (c*c-a)/(c*c-b*c);
  if(q.startsWith('Найди ('))return (a*(-c)+b*(-c))/(-c);
  if(q.startsWith('При x'))return b/a*(a/c);
  if(q.startsWith('Реши'))return a/c-b;
 }
 throw Error(q);
}
let total=0,solved=0,roundtrip=0;
for(const [,id,,type,url] of list){
 if(type!=='auto')continue;
 const u=new URL(url),page=u.pathname.slice(1),html=read(page);
 const src=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
 ctx.location.search=u.search;ctx.id=id;
 const cards=run('(()=>{'+src.slice(0,src.indexOf('function show('))+';return (d,l)=>Homework.revise(id,d,l,'+src.match(/const sourceTasks=(.*);/)[1].replace(',legacy','')+','+src.match(/sourceTasks,(\w+)\)/)[1]+')})()');
 for(let l=0;l<3;l++)for(let d=0;d<6;d++){
 const rows=cards(d,l);total++;
 if(process.env.HW_ITEMS)fs.appendFileSync(process.env.HW_ITEMS,JSON.stringify([id,d,l,rows.slice(5).map(([q,a])=>[q.replace(/<svg.*?<\/svg>/g,""),a])])+"\n");
 if(rows.length!==10)errors.push([id,d,l,'length']);
 rows.forEach(([q,a,h,o],i)=>{
 if(!q||!h||!Number.isFinite(a)||!!o!==(i<5)||o&&(!o[a]||new Set(o).size!==o.length)||/undefined|NaN/.test(q))errors.push([id,d,l,i,q.slice(-70),a,o]);
 if(i>=5){
  if(['5-101','7G-109','OGE-08-2'].includes(id)){
   const value=independent(id,q);
   assert(Math.abs(value-a)<1e-8,JSON.stringify([q,value,a]));solved++;
  }
  if(/^(5-|6-|7G-)/.test(id)&&id!=='6-115'){
   const [n,b]=ctx.sixMath.rational(a);
   const input=b===1?String(n):n+'/'+b;
   assert(input.length<=14&&ctx.sixMath.grade(input,a,true)===true,id+' '+input);
  }else if(!/^-?\d+(\.\d+)?$/.test(String(a))||String(a).length>14){
   errors.push([id,d,l,q.slice(-66),a,'ввод']);
  }
  roundtrip++;return;
 }
 const key=[id,l,q.replace(/<svg.*?<\/svg>/g,'').replace(/\d+/g,'#')].join(':');
 if(seen.has(key))dupes.push([id,d,l,i]);seen.add(key)
 })
 }
}
console.log({total,solved,roundtrip,errors:errors.length,repeatedPatterns:dupes.length});
if(dupes.length)throw Error('Повтор вопроса '+JSON.stringify(dupes.slice(0,5)));
if(errors.length){console.log(errors.slice(0,3));process.exitCode=1}
