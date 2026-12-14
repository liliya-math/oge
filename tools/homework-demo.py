from playwright.sync_api import sync_playwright
import os,json
from pathlib import Path
w=sync_playwright().start()
b=w.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--allow-file-access-from-files'])
p=b.new_page(viewport={'width':320,'height':750})
p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
def local(r):
 from urllib.parse import urlparse
 u=urlparse(r.request.url)
 path=Path(u.path[1:])
 if u.hostname=='lilimath.ru' and path.name=='karta.html':
  # Expose only the local draft generator. No teacher credentials or network.
  html=path.read_text().split('gate().then(go)')[0]+'window.draft=homeworkDraft;})();</script></body></html>'
  return r.fulfill(body=html,content_type='text/html; charset=utf-8')
 if u.hostname=='lilimath.ru' and path.name=='kabinet.html':return r.fulfill(body=path.read_text().replace('start();','start(); Object.assign(window,{CODE,D,S,pupilCalendar,render,wfExtra});'),content_type='text/html; charset=utf-8')
 if u.hostname=='lilimath.ru' and path.is_file():r.fulfill(path=path)
 else:r.abort()
p.route('**/*',local)
p.set_default_timeout(3000)
p.set_viewport_size(dict(width=1440,height=900))
p.goto('https://lilimath.ru/karta.html')
url=p.evaluate('''()=>{const draft=window.draft({id:'5-101',title:'Натуральные числа'},0,'');
 const due=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Samara'}).format(Date.now());
 const cards=LiliLessonFlow.dailyCards({due,count:6,text:draft.lines,theory:draft.rule});
 return cards[0].url}''')
p.goto('https://lilimath.ru/kabinet.html#demo')
print(p.evaluate('''()=>[CODE,D?.demo,S.mode,typeof pupilCalendar]'''))
p.evaluate("""url=>{delete D._errorAllHw;D.hw=[{id:9123,t:'Натуральные числа',url,status:'new',due:new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Samara'}).format(Date.now())}];S.mode='kid';S.calendarCollapsed=false;render()}""",url)
def card():
 print(p.evaluate('D.hw.map(h=>h.id)'),p.locator('.pupil-week-task').count(),p.locator('.pupil-week-task').first.is_visible())
 p.locator('.pupil-week-task:has([data-hwopen="9123"]) summary').first.click()
 p.locator('.pupil-week-task [data-hwopen="9123"]').first.click()

 fr=p.frame_locator('dialog iframe')
 fr.locator('form').first.wait_for()
 return fr
fr=card()
def answer(i,j):
 form=fr.locator('form').nth(i)
 if i<5:form.locator('label').nth(j).click()
 else:form.locator('input').fill(str(j))
 form.locator('button').click()
keys=p.frames[-1].evaluate("Homework.revise('5-101',0,0,card8(0,0),card8).map(x=>x[1])")
answer(0,(keys[0]+1)%3);answer(0,keys[0])
print(p.evaluate('D.hw[0].studentNote'))
p.locator('dialog>button').first.click()
assert p.evaluate("D.hw[0].status==='solving'")
assert p.evaluate("Object.keys(localStorage).some(k=>k.startsWith('math5-v1:')&&JSON.parse(localStorage[k])[0].tries===2)")
# Remove only test browser cache, then restore from the mock cabinet's snapshot.
p.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('math5-v1:')).forEach(k=>localStorage.removeItem(k))")
fr=card()
assert fr.locator('output').first.inner_text()=='Верно!'
for i,j in enumerate(keys[1:],1):answer(i,j)
fr.locator('#send').click()
print(p.evaluate('wfExtra(D.hw[0],true).slice(0,500)'))
assert p.evaluate("D.hw[0].status==='submitted'&&D.hw[0].studentNote.includes('Ошибок 1')")

assert p.evaluate("wfExtra(D.hw[0],true).includes('На проверке')")
p.goto('https://lilimath.ru/math-5.html?topic=101&day=1&level=basic')
p.locator('form').first.locator('input').first.focus()
p.keyboard.press('ArrowDown')
p.keyboard.press('Tab')
p.keyboard.press('Enter')
assert p.locator('output').first.inner_text()
assert p.locator('#send').is_hidden()
p.goto('https://lilimath.ru/math-5.html?topic=101&day=1&level=basic&lili_hw=8')
assert 'мелков' in p.locator('legend').first.inner_text()
print('Preview, edition 2 and local demo submission passed')
b.close()
w.stop()
