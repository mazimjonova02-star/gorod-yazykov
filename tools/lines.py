import sys,json,time;sys.path.insert(0,'/tmp/k')
from tts import *
R='/home/user/gorod-yazykov/';L=json.load(open(R+sys.argv[1]));mf=R+'docs/audio/manifest.json';M=json.load(open(mf))
V={'radio':'bm_george','farmer':'am_fenrir','hero':'af_heart','spanish':'ef_dora','kid':'af_bella','boy':'bf_emma',**json.loads(sys.argv[2] if len(sys.argv)>2 else '{}')}
for k,(who,t,*_) in L.items():
    if k in M and '--all' not in sys.argv: continue
    es=V[who][0]=='e'; P={'kid':1.17,'boy':1.13}.get(who,1); a,r=wav(t.replace('fuera!','fway-ra!').replace('gracias','grah-see-ahs') if k in('f7','k8') else t,V[who],.8/P,'es' if es else 'en-gb' if V[who][0]=='b' else 'en-us'); r=int(r*P); mp3(R+'docs/audio/'+k+'.mp3',a,r); M[k]=int(time.time()); print(k,round(len(a)/r,1),end=' ')
json.dump(M,open(mf,'w'))
