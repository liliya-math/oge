"""One-time cache version bump. Does not alter any existing content except this tag."""
from pathlib import Path
import re, argparse, json, hashlib, subprocess
parser=argparse.ArgumentParser();parser.add_argument('--dry-run',action='store_true');args=parser.parse_args();root=Path.cwd()
OLD=b'<script defer src="/assets/math-notation.js?v=1" data-lili-math-notation="1"></script>'
NEW=b'<script defer src="/assets/math-notation.js?v=2" data-lili-math-notation="1"></script>'
SKIP={'vhod-uchenika.html','bank-fipi/moy-oge.html','tests/board-window-fixture.html'}
files=subprocess.check_output(['git','ls-files','-z','*.html']).split(b'\0');changed=[];skips=[]
for raw in files:
 if not raw:continue
 name=raw.decode('utf8');p=root/name
 if name in SKIP or name.startswith('tests/'):
  skips.append(name);continue
 if not p.is_file():raise SystemExit('Missing tracked HTML: '+name)
 s=p.read_bytes()
 if s.count(NEW)>1:raise SystemExit('Duplicate v2 script: '+name)
 if NEW in s:continue
 if OLD in s:
  if s.count(OLD)!=1:raise SystemExit('Duplicate v1 script: '+name)
  t=s.replace(OLD,NEW,1)
  assert t.replace(NEW,OLD,1)==s
 else:
  h=re.search(rb'</head\s*>',s,re.I)
  if h:at=h.start();insert=NEW+b'\n'
  else:
   h=re.search(rb'</body\s*>',s,re.I);at=h.start() if h else len(s);insert=b'\n'+NEW+b'\n'
  t=s[:at]+insert+s[at:];assert t[:at]+t[at+len(insert):]==s
 assert t.count(NEW)==1 and s!=t
 if not args.dry_run:p.write_bytes(t)
 changed.append(name)
if len(changed)<850:raise SystemExit(f'Unexpectedly low page count {len(changed)}')
print(json.dumps({'html':len(changed),'skipped':skips,'sha256_path_list':hashlib.sha256('\n'.join(sorted(changed)).encode()).hexdigest()},ensure_ascii=False))
if not args.dry_run:
 subprocess.run(['git','add','--',*changed],check=True)
