from playwright.sync_api import sync_playwright
import os
from pathlib import Path
w=sync_playwright().start()
b=w.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--allow-file-access-from-files'])
p=b.new_page(viewport={'width':320,'height':750})
exceptions=[]
p.on('pageerror',lambda e:exceptions.append(str(e)))
p.route('https://**',lambda r:r.abort())
def load(f,query=''):
 p.goto(Path(f+'.html').resolve().as_uri()+'?'+query)


for f in 'math-5 geometry-7 oge-daily algebra-8 kvadrat-8 algebra-7 math-6 drob-6'.split():
 load(f,'level=basic')
 print(f,p.locator('form').count(),flush=True)
 assert p.locator('form').count()==10, (f,exceptions)
 for width in [320,390,768,1440]:
  p.set_viewport_size(dict(width=width,height=820))
  vals=p.evaluate('''() => {
   let keys=typeof names!=='undefined'?Object.keys(names):typeof algebra8!=='undefined'?Object.keys(algebra8):[''];
   const issues=[];
   for(let key of keys){
    let id=({'math-5':'5','math-6':'6','geometry-7':'7G','algebra-7':'7A','oge-daily':'OGE','algebra-8':'8A'})[location.pathname.split('/').pop().split('.')[0]];
    const info=typeof names!=='undefined'?[five(),six(),geo(),seven(),oge()].find(x=>x)?.bank[key]:null;
    function five(){return id==='5'&&fiveMath}
    function six(){return id==='6'&&sixMath}
    function geo(){return id==='7G'&&geoMath}
    function seven(){return id==='7A'&&sevenMath}
    function oge(){return id==='OGE'&&ogeBank}
    if(key)document.querySelector('h1').textContent=info?names[key]:algebra8[key][0];
    for(let d=0;d<6;d++)for(let l=0;l<3;l++){
     if(info||id==='8A'){
      const make=(d,l)=>info?[five(),six(),geo(),seven(),oge()].find(x=>x).card(key,d,l):Function('topic','rule8','return ('+card8.toString()+')('+d+','+l+')')(+key,algebra8[key][1]);
      const tasks=Homework.revise(id+'-'+key,d,l,make(d,l),make);
      Homework.render(main,id+'-'+key,info?info.rule:algebra8[key][1],titles[d],d,tasks,tasks.map(()=>({tries:1})),5,null,()=>{});
     }else show(d,null,l);
     main.querySelectorAll('details').forEach(el=>el.open=true);
     if(main.querySelector('legend')?.textContent.includes('<br>'))throw Error(key);
     if(main.querySelector('legend .math-display,.choice .math-display'))throw Error('Разрыв вопроса или варианта '+key);
     if(document.documentElement.scrollWidth>innerWidth+1||main.scrollWidth>main.clientWidth+1||main.querySelectorAll('form').length!==10){
      let el=[...document.querySelectorAll('body *')].find(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2&&x.children.length<3);
      issues.push([key,d,l,document.documentElement.scrollWidth,main.scrollWidth,main.clientWidth,el?.outerHTML.slice(0,120)]);
     }
    }
   }return issues;
  }''')
  print(width,len(vals),vals[:1],flush=True)
  assert not vals and not exceptions, (f,width,vals[:1],exceptions)
load('homework-notes','topic=6-500&level=basic&day=1')
for width in (320,390,768,1440):
 p.set_viewport_size(dict(width=width,height=820))
 print(width,p.evaluate("""()=>{
 let count=0;
 for(const id of oralPrompts.keys())for(let d=0;d<6;d++)for(let l=0;l<3;l++){
 const day=writtenDay(id,l,d);
 document.querySelector('h1').textContent=day.name;
 document.querySelector('#workspace').innerHTML=Homework.lesson(id,day.rule,'День '+(d+1)+' из 6',d)+listX(day.checks)+listX(day.practice);
 function listX(items){return '<ol>'+items.map(x=>'<li><p>'+Homework.fmt(x,false)+'</p></li>').join('')+'</ol>'}
 if(document.documentElement.scrollWidth>innerWidth+1)throw Error(id);
 count++}
 return count}"""),flush=True)

b.close()
w.stop()
