"""Local-only browser checks. Set CHROMIUM to an installed executable. Requires Python Playwright."""
import os,pathlib,json,mimetypes,urllib.parse as u
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1];import shutil
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),headless=True)
 c=b.new_context(service_workers='block',viewport={'width':390,'height':844},is_mobile=True,has_touch=True);pg=c.new_page();errors=[];submits=[]
 pg.on('pageerror',lambda e:errors.append(e.message))
 bridge="""window.mockWrites=0;window.LiliFipi={record:()=>mockWrites++,connect:async o=>{let p=location.pathname;let multi=p.endsWith('n07.html');let c=o.cards[multi?1:0];o.restore([{path:p,anchor:c.id,state:'correct',at:Date.now(),answer:multi?'2':'−0,62'}]);window.mockCard=c;return{connected:true}}};"""
 def rt(r):
  uri=u.urlsplit(r.request.url);p=root/u.unquote(uri.path.lstrip('/'))
  if uri.netloc!='test.invalid' or r.request.method!='GET' or p.suffix in ['.mp3','.mp4','.webm','.ogg','.wav']:return r.abort()
  if uri.path=='/assets/fipi-sync.js':return r.fulfill(content_type='text/javascript',body=bridge)
  if p.is_file():return r.fulfill(path=str(p),content_type=(mimetypes.guess_type(p)[0] or 'application/octet-stream')+(';charset=utf-8' if p.suffix in ['.html','.js','.css'] else ''))
  return r.abort()
 c.route('**/*',rt)
 pg.goto('https://test.invalid/znaki-s-nulya.html');pg.locator('.lcard:not(:disabled)').first.click();assert pg.locator('#app').inner_text().strip();assert not errors
 print('PASS signs trainer lesson opens')
 for f,ans in [('n07.html','2'),('n06.html','−0,62')]:
  pg.goto('https://test.invalid/bank-fipi/'+f);pg.wait_for_function('!!window.mockCard')
  assert pg.evaluate("mockCard.querySelector('.fipi-blank-cells').textContent")==ans
  if f=='n07.html':assert pg.evaluate("mockCard.querySelector('input[type=radio]:checked').dataset.choice")=='2'
  assert pg.evaluate('mockWrites')==0
  pg.once('dialog',lambda q:q.accept());pg.locator('[data-reset]').click();assert pg.evaluate("mockCard.querySelector('input[type=text]').value")=='' and pg.evaluate("mockCard.querySelector('.fipi-blank-cells').textContent")==''
  if f=='n07.html':assert pg.evaluate("!mockCard.querySelector('input[type=radio]:checked')&&mockCard.querySelector('input[type=radio]').value==='1'")
  assert pg.evaluate('mockWrites')==0
  print('PASS restored visible cells; reset preserves choice values, no new submission:',f)
 pg.goto('https://test.invalid/y-k-na-x.html');pg.wait_for_function("window.Chart && Chart.getChart('chartExplorer')")
 for sel in ['#btn-oge22','#btn-compare','#btn-solver','#btn-explorer']:
  if pg.locator(sel).count():pg.locator(sel).click()
 assert pg.evaluate("document.querySelectorAll('canvas').length===4")
 assert pg.evaluate("getComputedStyle(document.querySelector('.hidden')).display==='none'");assert not errors,errors[:3]
 print('PASS offline hyperbola and tabs; bundled styles and graphs')
 for f in ['probnik-oge-1.html','diagnostika-1-4-klass.html']:
  pg.goto('https://test.invalid/'+f);assert pg.locator('#result-privacy').is_visible() and pg.locator('#nm').get_attribute('aria-describedby')=='result-privacy'
 print('PASS both homepage CTAs: explanation visible before starting')
 b.close()
