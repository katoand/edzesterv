"""A terv táblázataiból (terv.md) előállítja a src/plan.ts adatfájlt."""
import re,json,os
here=os.path.dirname(os.path.abspath(__file__))
t=open(here+'/terv.md').read()
def sec(a,b): return t.split(a,1)[1].split(b,1)[0]
def rows(s): return [[c.strip() for c in l.strip().strip('|').split('|')] for l in s.splitlines() if l.startswith('|')][2:]
num=lambda s: float(s.replace(',','.'))
DAYS=['Hétfő','Kedd','Szerda','Csütörtök','Péntek','Szombat','Vasárnap']
menu=[[] for _ in DAYS]
for d,m,x,k,p,c,f in rows(sec('## Mintaétrend','### Cserelista')):
    n,desc=x.split(': ',1)
    menu[DAYS.index(d)].append(dict(slot=m.replace(' (2×)',''),double='(2×)' in m,name=n,desc=desc[0].upper()+desc[1:],kcal=int(k),p=num(p),c=num(c),f=num(f)))
ex={}
for k,a,b in(('A','### „A” nap','### „B” nap'),('B','### „B” nap','**Ülő munka')):
    ex[k]=[]
    for i,n,e,h,s,r,alt in rows(sec(a,b)):
        sets,reps=s.split(' × '); lo,hi=map(int,re.findall(r'\d+',reps)[:2])
        side=reps.split('/')[1] if '/' in reps else ''
        r=[int(z) for z in r.split('–')]
        ex[k].append(dict(id=i,name=n,early=e,late=h,alt=alt,lo=lo,hi=hi,side=side,rest=r[0],restMax=r[-1],fixed2=sets=='2'))
def steps(s): return [x.strip(' .') for x in s.replace('\n',' ').split('→')]
warm=steps(re.search(r'\*\*Bemelegítés[^*]*\*\*(.*)',t)[1]); cool=steps(re.search(r'\*\*Levezetés[^*]*\*\*(.*)',t)[1])
shop=[]
for l in sec('### Heti bevásárlólista','## Mérések').splitlines():
    m=re.match(r'- \*\*(.*?):\*\* (.*)',l)
    if m: shop.append(dict(cat=m[1],items=[x.strip() for x in m[2].split(';')]))
li=lambda s:[l[2:] for l in s.splitlines() if l.startswith('- ')]
out=dict(MENU=menu,EXERCISES=ex,WARMUP=warm,COOLDOWN=cool,SHOPPING=shop,LABS=li(sec('## Vizsgálatok','---')),REGEN=li(sec('## Regeneráció és biztonság','## Vizsg')),
 RULES=[re.sub(r'^\d\. ','',l) for l in sec('## Alapszabályok','## Szakaszok').splitlines() if l[:1].isdigit()])
types={'MENU':'Meal[][]','EXERCISES':"Record<'A' | 'B', Exercise[]>",'SHOPPING':'{ cat: string; items: string[] }[]'}
s='''// Generált fájl: scripts/gen.py készíti a scripts/terv.md alapján.
export interface Meal { slot: string; double: boolean; name: string; desc: string; kcal: number; p: number; c: number; f: number }
export interface Exercise { id: string; name: string; early: string; late: string; alt: string; lo: number; hi: number; side: string; rest: number; restMax: number; fixed2: boolean; setsText?: string }
'''
for k,v in out.items(): s+=f'export const {k}: {types.get(k,"string[]")} = {json.dumps(v,ensure_ascii=False,indent=1)}\n'
open(here+'/../src/plan.ts','w').write(s)
print([len(m) for m in menu],[len(v) for v in ex.values()],warm,cool,[len(x["items"]) for x in shop],len(out['LABS']),len(out['REGEN']),len(out['RULES']))
