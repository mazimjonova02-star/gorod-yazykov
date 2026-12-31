# add.py N  : строки /tmp/lv/N.txt -> src/linesN.json, подключение в main.js, levels.js, index.html (цвета ролей)
import sys,json,re
N=sys.argv[1];R='/home/user/gorod-yazykov/';L={}
for l in open(f'/tmp/lv/{N}.txt'):
    l=l.strip()
    if not l or l[0]=='#': continue
    a=[x.strip() for x in l.split('|')]; assert len(a)==4,l; k=N+'_'+a[0]; assert k not in L,k; L[k]=a[1:]
json.dump(L,open(R+f'src/lines{N}.json','w'),ensure_ascii=False,indent=0)
m=json.load(open(f'/tmp/lv/{N}.meta.json'))
p=R+'src/main.js';s=open(p).read()
if f'level{N}.js' not in s:
    s=s.replace('//NEWIMPORTS',f"//NEWIMPORTS\nimport J{N} from './lines{N}.json';\nimport {{createLevel{N}}} from './level{N}.js';").replace('/*NEWL*/',f'/*NEWL*/...J{N},')
s=re.sub(rf"\n {N}:\{{make:createLevel{N}.*",'',s)
s=s.replace('/*NEWLV*/',f"/*NEWLV*/\n {N}:{{make:createLevel{N},keys:{json.dumps(m['keys'],ensure_ascii=False)},bloom:{m.get('bloom',.16)},expo:{m.get('expo',1.03)},title:{json.dumps(m['title'],ensure_ascii=False)},words:{json.dumps(m['end'],ensure_ascii=False)}}},",1)
open(p,'w').write(s)
p=R+'src/levels.js';s=open(p).read()
W=[[w[0],w[1],N+'_'+w[2]] for w in m['words']]
for w in W: assert w[2] in L,w
e=dict(n=int(N),name=m['name'],place=m['place'],lat=m['lat'],lon=m['lon'],r=m.get('r',7),c=m.get('c',[m['lon'],m['lat']]),fact=m['fact'],words=W)
j=' '+json.dumps(e,ensure_ascii=False)+','
o=s.split('\n'); i=[k for k,x in enumerate(o) if x.startswith(f' {{"n": {N},')]
if i: o[i[0]]=j
else: o.insert(max(k for k,x in enumerate(o) if x.strip()=='];'),j)
s='\n'.join(o); open(p,'w').write(s)
p=R+'docs/index.html';s=open(p).read()
for r,c in m.get('colors',{}).items():
    if f'.{r} #en' not in s: s=s.replace('.guide #en{color:#cfe6ff}',f'.guide #en{{color:#cfe6ff}}.{r} #en{{color:{c}}}')
open(p,'w').write(s); print(N,len(L),'lines'); 
for w in {v[0] for v in L.values()}: print(w,end=' ')
