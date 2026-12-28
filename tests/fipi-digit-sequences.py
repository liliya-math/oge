"""Offline Chromium smoke test. Run from repo: python tests/fipi-digit-sequences.py.
Requires Python Playwright, lxml, and Chromium. No requests or attempts leave the test."""
import os
from pathlib import Path
from urllib.parse import urlsplit
from lxml import html
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
base="https://lili-test.invalid"
groups={}
for p in sorted((root/"bank-fipi").glob("n01-05*.html")):
    page=html.fromstring(p.read_text(encoding="utf-8"))
    for form in page.xpath('//form[@data-answer-kind="digits"]'):
        card=form.xpath('ancestor::article[1]')[0]
        assert "последовательность" in card.text_content().lower()
        groups.setdefault(p.name,[]).append((card.get("id"),form.get("data-key")))
assert sum(map(len,groups.values()))==19
with sync_playwright() as pw:
    import shutil
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM") or shutil.which("chromium"),headless=True)
    p=browser.new_page()
    def route(r):
        u=urlsplit(r.request.url); path=root/u.path.lstrip("/")
        if u.netloc!="lili-test.invalid" or r.request.method!="GET":
            return r.abort()
        if u.path=="/assets/fipi-sync.js":
            return r.fulfill(content_type="text/javascript",body="window.testAttempts=[]; window.LiliFipi={connect:async()=>({connected:true}),record:(p,e,a)=>testAttempts.push([e,a])};")
        if path.is_file() and path.suffix in (".js",".html") and path.parent==root/"bank-fipi":
            return r.fulfill(path=str(path),content_type=("text/javascript" if path.suffix==".js" else "text/html")+";charset=utf-8")
        return r.fulfill(status=200,body="")
    p.route("**/*",route)
    for name,targets in groups.items():
        p.goto(base+"/bank-fipi/"+name)
        p.wait_for_function("Array.isArray(window.testAttempts)")
        for anchor,key in targets:
            p.evaluate("(a)=>{location.hash=a}",anchor)
            card=p.locator('[id="'+anchor+'"]'); form=card.locator('form.answer'); inp=form.locator('input[type=text]')
            assert form.locator('.fipi-blank-minus').count()==0
            bad="0"*len(key)
            for value,status,recorded in [("0"+key,"Впиши",False),("+"+key,"Впиши",False),(key+",0","Впиши",False),(key[:1]+" "+key[1:],"Впиши",False),(bad,"Пока неверно",True),(key,"Верно.",True)]:
                n=p.evaluate("testAttempts.length")
                inp.fill(value); form.locator("button[type=submit]").click()
                assert card.locator(".status").inner_text().startswith(status),(name,anchor,value)
                log=p.evaluate("testAttempts")
                assert len(log)==n+int(recorded),(anchor,value,log)
                if recorded: assert log[-1]==["attempt",value]
    # A numeric sibling must keep the familiar minus control and decimal acceptance.
    name,targets=next(iter(groups.items())); p.goto(base+"/bank-fipi/"+name)
    form=p.locator('form.answer:not([data-answer-kind])').first
    card=form.locator('xpath=ancestor::section[1]'); p.evaluate('(a)=>location.hash=a',card.get_attribute('id'))
    assert form.locator('.fipi-blank-minus').count()==1
    val=form.get_attribute('data-key').replace('.',','); form.locator('input[type=text]').fill(val)
    form.locator('button[type=submit]').click()
    assert card.locator(".status").inner_text()=="Верно."
    browser.close()
print("19 digit-sequence cards: 114 cases + 1 numeric sibling passed (no external I/O)")
