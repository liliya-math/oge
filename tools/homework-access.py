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


p.set_default_timeout(2500)
for f,t in [('math-5','101'),('geometry-7','109'),('oge-daily','08-2')]:
 load(f,'topic='+t+'&level=advanced')
 for width in [320,390,768,1440]:
  p.set_viewport_size(dict(width=width,height=820))
  for zoom in [100,150,200]:
   r=p.evaluate("""(zoom)=>{
    document.documentElement.style.fontSize=zoom+'%';
    document.querySelectorAll('details').forEach(x=>x.open=true);
    let issue=[...document.querySelectorAll('#workspace .choice,#workspace .frac,#workspace legend,#workspace button,summary,.page-heading,.route-progress')].filter(e=>e.clientWidth>0&&e.scrollWidth-e.clientWidth>2);
    return [document.documentElement.scrollWidth,...issue.slice(0,2).map(e=>[e.className,e.textContent.slice(0,25),e.scrollWidth-e.clientWidth])];
   }""",zoom)
   assert r[0]<=width+1 and len(r)==1,(f,width,zoom,r)
 assert p.locator('#workspace .math-expression').count() > 0
 assert p.locator('#workspace wbr').count() == 0
 assert p.evaluate("""() => Homework.fmt('Скорость в км/ч и площадь в см².') ===
   'Скорость в км/ч и площадь в см².'""")

 assert p.evaluate("""() => [...document.querySelectorAll('#workspace .math-expression')].every(line => {
   const style = getComputedStyle(line);
   const content = line.querySelector('.math-content');
   const expectedDisplay = line.classList.contains('math-display') ? 'block' : 'inline-block';
   return style.display === expectedDisplay && style.whiteSpace === 'nowrap' &&
     style.textAlign === 'center' && content && parseFloat(style.fontSize) >= 1.18 *
       parseFloat(getComputedStyle(line.parentElement).fontSize);
 })""")
 p.evaluate("document.documentElement.style.fontSize='100%'")
 p.locator('form').first.locator('input').first.focus()
 p.keyboard.press('ArrowDown');p.keyboard.press('Tab');p.keyboard.press('Enter')
 assert p.locator('form').first.locator('output').inner_text()

# The reported gap was question 3 of the first basic OGE algebra card.
load('oge-daily','topic=08-2&level=basic&day=1&edition=3')
question=p.locator('#workspace form').nth(2)
assert 'Как исправить запись?' in question.locator('legend').inner_text()
for width in [320,390,768,1440]:
 p.set_viewport_size(dict(width=width,height=820))
 assert question.locator('legend .math-expression').count()==3
 assert question.locator('.math-display').count()==0
 assert question.locator('.choice .math-expression').all_text_contents()==['24 + 28','24 · 28']
 assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
 if width==1440:
  assert question.locator('.choice').evaluate_all("""choices =>
    Math.max(...choices.map(choice => choice.getBoundingClientRect().height)) -
    Math.min(...choices.map(choice => choice.getBoundingClientRect().height)) < 14""")
assert p.evaluate("Homework.fmt('24 + 28 = 52').includes('math-display')")
assert p.evaluate("""() => {
 const node=document.createElement('span');
 node.innerHTML=Homework.fmt('Замени на «24 + 28».',false);
 return node.querySelector('.math-expression').textContent==='«24 + 28».' &&
   !node.querySelector('.math-display');
}""")

p.unroute_all()
from urllib.parse import urlparse
def local(r):
 u=urlparse(r.request.url)
 path=Path(u.path[1:])
 if u.hostname=='lilimath.ru' and path.is_file():r.fulfill(path=path)
 else:r.abort()
p.route('**/*',local)
files=[str(f) for f in [*Path().glob('*dz*.html'),*Path().glob('drobi-5-dz/day*.html'),*Path().glob('domash*.html')] if 'homework-intro.js' in f.read_text()]
issues=[]
for name in files:
 p.goto('https://lilimath.ru/'+name,wait_until='load')
 for width in [320,390,768,1440]:
  p.set_viewport_size(dict(width=width,height=820))
  result=p.evaluate("""()=>{const r=document.querySelector('aside[aria-label="Разбор перед работой"]')?.shadowRoot||document;const el=r.querySelector('.example');return [document.documentElement.scrollWidth,el?.textContent.length||0,[...document.querySelectorAll('body *')].find(x=>x.offsetWidth>innerWidth+5)?.className]}""")
  if result[0]>width+1 or result[1]<10:issues.append([name,width,result]);print(issues[-1],flush=True)
p.goto('https://lilimath.ru/dz-8-kvadratny-koren-1.html')
p.locator('#name').fill('Локальная проверка')
p.get_by_role('button',name='Начать',exact=True).click()
legacy_formula=p.locator('#app .katex').first
legacy_formula.wait_for()
assert legacy_formula.evaluate("(e) => getComputedStyle(e).display === 'inline-block'")
for width in [320,390,768,1440]:
 p.set_viewport_size(dict(width=width,height=820))
 assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),width

for name in ['dz-9-drobnye-uravneniya-4-start.html','dz-9-drobnye-uravneniya-naizust.html']:
 p.goto('https://lilimath.ru/'+name)
 for width in [320,390,768,1440]:
  p.set_viewport_size(dict(width=width,height=820))
  assert p.evaluate("""() => document.documentElement.scrollWidth <= innerWidth+1 &&
   [...document.querySelectorAll('.formula')].every(node =>
    getComputedStyle(node).whiteSpace==='nowrap' && getComputedStyle(node).textAlign==='center')"""),(name,width)

p.route('https://script.google.com/**',lambda r:r.fulfill(json={
 'title':'Локальная проверка', 'tasks':[{'n':'1','lv':'1','q':
 '<p>Упрости <span class="frac"><span>24x + 28x</span><span>x</span></span> при x = −2.</p>'
 '<div class="formula">(24x + 28x) : x = 52</div>'}]
}))
p.goto('https://lilimath.ru/dz.html?w=layout-fixture&lili_student=demo')
p.locator('#app .q .formula').wait_for()
for width in [320,390,768,1440]:
 p.set_viewport_size(dict(width=width,height=820))
 assert p.evaluate("""() => document.documentElement.scrollWidth <= innerWidth+1 &&
  getComputedStyle(document.querySelector('.q .frac')).display === 'inline-flex' &&
  getComputedStyle(document.querySelector('.q .formula')).whiteSpace === 'nowrap'"""),width

assert not issues,issues[:3]
assert not exceptions,exceptions[:3]
print('Standalone worksheets',len(files))
b.close()
w.stop()
