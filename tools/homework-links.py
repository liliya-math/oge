"""Install one shared lesson component in older standalone homework templates."""
from pathlib import Path
import re
topics={
 'dz-8-bikvadratnye-':['8A-501','bi2','bi3'],
 'dz-8-kvadratny-koren-':['root','mod','OGE-08-3','rad'],
 'dz-9-drobnye-uravneniya-':['eq1','8A-127','eq3','rat'],
 'dz-9-sinus-kosinus-':['cos','sin','sineArea'],
 'dz-odnochlen-na-mnogochlen-7-den-':['6-142','7A-113','7A-110','7A-112','7A-113','7A-116'],
 'dz-slozhenie-vychitanie-racionalnyh-vyrazheniy-8-den-':['7A-123','rat','7A-122','rat','7A-123','rat'],
 'drobi-5-dz/day-':['5-119','5-121','5-123','6-108','6-109','6-111']
}
single={
 'domashnee-zadanie-chisla-vyrazheniya':'5-113','domashnee-zadanie-trapeciya':'8G-501',
 'dz-8-trapeciya-2':'8G-501','dz-9-chisla-na-pryamoj-2':'6-130','dz-9-slozhenie-vychitanie-drobey-2':'6-111',
 'dz-9-umnozhenie-delenie-drobey-1':'6-120','dz-chisla-s-raznymi-znakami':'6-136','dz-delimost-chisel-2':'6-103',
 'dz-desyatichnye-drobi':'5-128','dz-koren-1':'root','z20-drobno-ratsionalnye-dz':'eq3',
 'z6-umn-del-dvuznach-dz':'5-110','z7-koord-pryamaya-dz':'6-130',
 'z10-veroyatnost-dz':'OGE-10-1','z14-progressii-dz':'OGE-14-1','z20-kvadratnye-dz':'8A-120','z20-neravenstva-dz':'OGE-13-3',
 'z20-sistemy-dz':'7A-129','z21-dvizhenie-dz':'5-514','z21-procenty-dz':'6-122','z21-smesi-dz':'mix',
 'z22-funkcij-dz':'graph','z22-grafiki-dz':'graph','z23-trapeciya-dz':'8G-501','z6-drobi-dz':'6-111',
 'z6-obyknovennye-dz':'6-120','z8-korni-dz':'OGE-08-3','z8-stepeni-dz':'8A-146'
}
for prefix,ids in topics.items():
 for i,id in enumerate(ids,1): single[prefix+str(i)]=id
for name,id in single.items():
 path=Path(name+'.html')
 html=path.read_text()
 base=('../' if '/' in name else '')+'assets/'
 mode='long' if name.startswith('z2') else 'short'
 tags=''.join(f'<script defer src="{base}{s}.js"></script>' for s in ('homework-lessons','homework'))
 tags+=f'<script defer src="{base}homework-intro.js" data-lesson="{id}" data-exam="{mode}"></script>'
 html=re.sub(r'<script defer src="(?:\.\./)?assets/homework-lessons.js".*?data-exam="\w+"></script>','',html)
 if '</head>' in html:html=html.replace('</head>',tags+'</head>',1)
 else:html=html.replace('</title>','</title>'+tags,1)
 if 'name="viewport"' not in html:html='<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+html
 assert html.count('homework-intro.js')==1,path
 path.write_text(html)
print(len(single),'standalone worksheets')
