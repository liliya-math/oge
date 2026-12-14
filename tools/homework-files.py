from pathlib import Path
import re,json,urllib.parse
from collections import Counter
files={Path(x['file'].split('?')[0]) for x in json.load(open('catalog.json'))['items'] if x['type']=='dz' and '.html' in x['file']}|set(Path().glob('*dz*.html'))|set(Path().glob('domash*.html'))|set(Path('drobi-5-dz').glob('*.html'))|{Path(x+'.html') for x in 'math-5 math-6 geometry-7 algebra-7 algebra-8 oge-daily drob-6 kvadrat-8 homework-notes'.split()}
bad=[];n=0
for f in sorted(files):
 for ref in re.findall(r'<(?:link|script|img|a)\b[^>]*?\s(?:src|href)="([^"]+)"',f.read_text()):
  if ref.startswith(('data:','#','mailto:','javascript:')) or any(x in ref for x in "$+'{}"):continue
  url=urllib.parse.urlparse(ref)
  if url.netloc and url.netloc!='lilimath.ru':continue
  p=(Path() if url.path.startswith('/') else f.parent)/urllib.parse.unquote(url.path.lstrip('/'))
  n+=1
  if not p.exists():bad.append((str(f),str(p)))
print(len(files),n,len(bad),Counter(x[1] for x in bad).most_common(10))
assert not bad,bad
