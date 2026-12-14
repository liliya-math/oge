import ast,operator,subprocess,re,json
from fractions import Fraction
def calc(text):
    text=text.replace(' ','').replace('·','*').replace('−','-').replace(':','/').replace(',','.')
    if not re.fullmatch(r'[0-9.()+*/-]+',text):return
    def ev(t):
        if isinstance(t,ast.Constant):return Fraction(str(t.value))
        if isinstance(t,ast.UnaryOp):return -ev(t.operand)
        return {ast.Pow:operator.pow,ast.Add:operator.add,ast.Sub:operator.sub,ast.Mult:operator.mul,ast.Div:operator.truediv}[type(t.op)](ev(t.left),ev(t.right))
    return ev(ast.parse(text,mode='eval').body)
script="""global.window=global;require('./oge-bank.js');
for(const id in ogeBank.bank)for(let l=0;l<3;l++)for(let d=0;d<6;d++) console.log(JSON.stringify([id,d,l,ogeBank.card(id,d,l)]));"""
p=subprocess.run(['node','-e',script],capture_output=True,check=True,text=True)
counts=[0,0]
for line in p.stdout.splitlines():
    id,d,l,tasks=json.loads(line)
    for i,(q,key,h,*opts) in enumerate(tasks):
        if opts:
            a=[calc(x) for x in opts[0]]
            if None in a:continue
            assert len(set(a))==len(a),(id,d,l,i,opts)
            counts[0]+=1
        elif h.startswith('Проверь выражение: '):
            val=calc(h.split(': ',1)[1][:-1])
            if val is None:continue
            assert abs(val-key)<=(0.005001 if 'округлив до сотых' in q else .00000051),(id,d,l,i,val,key)
            counts[1]+=1
print(counts)

# Read actual rendered problems from the route audit, separately from bank hints.
import math,sys

def evaluate(expr,x=2,y=3,blank=0):
    expr=expr.replace("□","("+str(blank)+")").replace('−','-')
    expr=re.sub(r'(\d+) (\d+/\d+)',r'(\1+\2)',expr)
    expr=re.sub(r'(?<![\d.])(\d+/\d+)(?![\d.])',r'(\1)',expr)
    expr=re.sub(r'(?<=[\dxy²³)])\s*(?=[(xy])','*',expr)
    expr=expr.replace('x',f'({x})').replace('y',f'({y})').replace('²','**2').replace('³','**3')
    return calc(expr)

def check(q,key):
    if q.startswith('Реши оба задания'):return
    q=q.strip().rstrip('.?')
    match=re.fullmatch(r'(?:Вычисли |Запиши десятичной дробью )?([−()\d ,·:×/+²³-]+)(?: при x = (−?\d+))?',q)
    if match and not re.search(r'\d \d+(?![\d/])',q):
        return evaluate(match[1].replace('×','·'))
    match=re.fullmatch(r'(?:Вычисли|Найди значение) ([xy−()\d ,·:×/+²³-]+) при x = (−?\d+)(?:, y = (−?\d+))?',q)
    if match:return evaluate(match[1],int(match[2].replace('−','-')),int((match[3] or '3').replace('−','-')))
    match=re.fullmatch(r'(?:Реши |Найди x: |Найди x, если |При каком x верно |Найди делитель x, если |Восстанови [^:□]+: |Найди знаменатель: )([x□y−()\d ,·:/+²³-]+) = ([x□y−()\d ,·:/+²³-]+)',q)
    if match and ('□' in q or 'x' in q and 'y' not in q):
        for x,y in [(2,3),(5,7),(-1,4)] if '□' in q else [(key,3)]:
            a,b=(evaluate(s,x,y,key) for s in match.groups())
            if a is None or b is None:return
            if abs(a-b)>0.00001:return 'неверное равенство'
        return key
    if re.fullmatch('x \\+ y = \\d+, x − y = \\d+. Найди [xy]',q):
        a,b=map(int,re.findall(r'\d+',q))
        return (a+b if q.endswith('x') else a-b)/2
    if re.fullmatch(r'Найди наименьший общий знаменатель 1/\d+(, 1/\d+)? и 1/\d+',q):
        return math.lcm(*map(int,re.findall(r'/(\d+)',q)))
    if re.fullmatch(r'Сколько чисел от \d+ до \d+ включительно (делятся на |кратны )\d+(, но не (на )?\d+)?',q):
        a,b,c,*e=map(int,re.findall(r'\d+',q))
        return sum(i%c==0 and (not e or i%e[0]!=0) for i in range(a,b+1))
    if re.fullmatch(r'Остаток от деления \d+ на \d+',q):
        a,b=map(int,re.findall(r'\d+',q))
        return a%b
    if q.startswith('Тариф А:') and q.endswith('по более дешёвому тарифу'):
        a,b,c,d=map(int,re.findall(r'\d+',q))
        return min(a+b*d,c*d)
    if re.fullmatch('Боковая сторона [0-9]+, основание [0-9]+. Найди (периметр|высоту к основанию|площадь равнобедренного треугольника)',q):
        a,b=map(int,re.findall(r'\d+',q))
        if 'периметр' in q:return 2*a+b
        return math.sqrt(a*a-b*b/4)*(b/2 if 'площадь' in q else 1)

if len(sys.argv)>1:
    done=0
    problems=[]
    for line in open(sys.argv[1]):
        id,d,l,t=json.loads(line)
        if id in ['5-101','7G-109','OGE-08-2']:continue
        for q,a in t:
            try:val=check(q,a)
            except Exception as e:val=repr(e)
            if val is None:continue
            if isinstance(val,str) or abs(float(val)-a)>0.000001:problems.append((id,d,l,q,a,str(val)))
            done+=1
    print(done,len(problems),problems[:12])
    assert not problems
