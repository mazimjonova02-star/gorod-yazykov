# Ферма уровня 1. Запуск: blender -b -P farm.py -- <папка моделей>
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
import random; from mathutils import noise
R=random.Random(4)
def tint(n,c,k): return [mat(f'{n}{i}',tuple(max(0,v*(1+(i-(k-1)/2)*.17)) for v in c),.85) for i in range(k)]
def blob(l,s,m,amp=.18,sub=3,f=1.6):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1,location=(0,0,0)); o=bpy.context.object; o.data.materials.append(m); off=Vector((R.random()*50,R.random()*50,0))
    for v in o.data.vertices: v.co*=1+amp*noise.noise(v.co*f+off)+amp*.5*noise.noise(v.co*f*2.7+off)
    for v in o.data.vertices: v.co=Vector((v.co.x*s[0],v.co.y*s[1],v.co.z*s[2]))+Vector(l)
    for p in o.data.polygons: p.use_smooth=True
    return o
def plank(l,s,m,r=(0,0,0),b=.012): return box(l,s,m,b,r)
def lantern(x,y,z,k=1,hang=False):
    B=mat('iron',(.12,.07,.035),.5,.4); G=mat('flame',(1,.58,.2),.5,0,3); q=lambda zz,r:(z+zz*k,r*k,r*k,x,y)
    o=[loft([q(0,.1),q(.015,.115),q(.05,.115),q(.065,.08)],B,18),loft([q(.07,.066),q(.1,.082),q(.24,.082),q(.27,.06)],G,18),loft([q(.27,.1),q(.29,.1),q(.33,.055),q(.36,.045),q(.375,.02)],B,18),limb([((x+.09*k*math.cos(t),y,z+(.3+.17*math.sin(t))*k),.008*k) for t in[math.pi*i/8 for i in range(9)]],B,6)]
    return o+[limb([((x+.088*k*math.cos(t),y+.088*k*math.sin(t),z+.05*k),.007*k),((x+.088*k*math.cos(t),y+.088*k*math.sin(t),z+.28*k),.007*k)],B,6) for t in(.78,2.36,3.93,5.5)]
def leaf(p,d,L,w,m,vs,fs,ms,mi):
    d=Vector(d).normalized(); s=d.cross(Vector((R.uniform(-.4,.4),R.uniform(-.4,.4),1))).normalized(); u=s.cross(d); b=len(vs); P=Vector(p)
    vs+=[tuple(P),tuple(P+d*L*.35+s*w+u*w*.35),tuple(P+d*L*.35-s*w+u*w*.35),tuple(P+d*L*.4),tuple(P+d*L*.75+s*w*.75-u*L*.08),tuple(P+d*L*.75-s*w*.75-u*L*.08),tuple(P+d*L-u*L*.22)]
    fs+=[(b,b+3,b+1),(b,b+2,b+3),(b+3,b+4,b+1),(b+3,b+2,b+5),(b+3,b+6,b+4),(b+3,b+5,b+6)]; ms+=[mi]*6
def leaves(pts,mats):
    vs,fs,ms=[],[],[]
    for p,d,L,w,mi in pts: leaf(p,d,L,w,None,vs,fs,ms,mi)
    o=obj(vs,fs,mats[0],True)
    for m in mats[1:]: o.data.materials.append(m)
    for f,i in zip(o.data.polygons,ms): f.material_index=i
    return o
# большое дерево у дороги
reset(); BA=mat('bark',(.2,.105,.055),.95); BD=mat('barkd',(.12,.06,.032),.95); LF=[mat('lf0',(.32,.36,.07)),mat('lf1',(.2,.29,.06)),mat('lf2',(.48,.42,.08))]
tr=[limb([((0,0,-.2),.85),((.02,0,.6),.55),((.1,.02,2.2),.44),((.05,0,3.6),.42)],BA,22)]
for a in range(7): t=a*.9+.2; tr.append(limb([((math.cos(t)*1.25,math.sin(t)*1.25,-.1),.1),((math.cos(t)*.7,math.sin(t)*.7,.18),.2),((math.cos(t)*.36,math.sin(t)*.36,1.0),.2),((math.cos(t+.2)*.27,math.sin(t+.2)*.27,2.6),.13)],BA if a%2 else BD,9))
tips=[]
def branch(p,d,L,r,n):
    q=Vector(p);pts=[(tuple(q),r)];d=Vector(d).normalized()
    for i in range(4): d=(d+Vector((R.uniform(-.25,.25),R.uniform(-.25,.25),R.uniform(-.05,.22)))).normalized(); q=q+d*L/4; pts.append((tuple(q),r*(1-.2*(i+1))))
    tr.append(limb(pts,BA,9 if n>1 else 6))
    if n==0:
        for k in range(4): tips.append(Vector(pts[k+1][0]))
        return
    for i in range(3 if n>1 else 3): a=R.uniform(0,6.28); s=d.orthogonal().normalized(); s.rotate(__import__('mathutils').Quaternion(d,a)); branch(pts[2+min(i,2)][0],d*.7+s*.8+Vector((0,0,.1)),L*.62,r*.5,n-1)
for d in((1,-.3,.75),(-1,.2,.8),(.2,1,.9),(.5,.6,1.2),(-.4,-.9,.9),(.9,-1,.55)): branch((.05,0,3.3),d,3.4,.26,2)
part('trunk',tr,(0,0,0)); L=[]
for t in tips:
    for k in range(9): v=Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,.7))); L.append((t+v*.28,v+Vector((0,0,-.25)),R.uniform(.26,.42),R.uniform(.07,.11),R.choice((0,0,1,1,2))))
part('leaves',[leaves(L,LF)],(0,0,0)); save('bigtree')
# круглые деревья вдали
reset(); LT=[mat('lt%d'%i,c,.95) for i,c in enumerate(((.075,.15,.06),(.1,.19,.07),(.055,.115,.055)))]; BA=mat('bark',(.17,.09,.05),.95)
o=[limb([((0,0,-.2),.3),((.05,0,.8),.2),((0,.05,2.1),.17),((.05,0,3),.12)],BA,12)]+[limb([((0,0,1.7),.12),((x*.6,y*.6,2.5),.09),((x,y,3.1),.05)],BA,8) for x,y in((1,.2),(-.9,.4),(.1,-1))]
for x,y,z,s in((0,0,3.9,1.35),(1.15,.2,3.3,1.0),(-1.1,.35,3.4,1.05),(.15,-1.05,3.4,.95),(.2,1.05,3.5,.95),(.55,-.4,4.5,.85),(-.5,.1,4.4,.9)): o.append(blob((x,y,z),(s,s,s*.78),R.choice(LT),.3,3,2.1))
part('tree',o,(0,0,0)); save('tree')
# камень
reset(); part('rock',[blob((0,0,.22),(.75,.58,.45),mat('rk',(.33,.32,.33),.95),.22,3,1.1)],(0,0,0)); save('rock')
# трава и цветы
reset(); G=[mat('g0',(.09,.17,.05)),mat('g1',(.13,.22,.06)),mat('g2',(.2,.27,.08))]; vs,fs,ms=[],[],[]
for i in range(16):
    a=R.uniform(0,6.28);r=R.uniform(0,.2);x,y=math.cos(a)*r,math.sin(a)*r;h=R.uniform(.18,.4);b=R.uniform(.05,.16);w=.013;c,s=math.cos(a),math.sin(a);n=len(vs)
    vs+=[(x-s*w,y+c*w,0),(x+s*w,y-c*w,0),(x+c*b*.35-s*w*.8,y+s*b*.35+c*w*.8,h*.6),(x+c*b*.35+s*w*.8,y+s*b*.35-c*w*.8,h*.6),(x+c*b,y+s*b,h)];fs+=[(n,n+1,n+3,n+2),(n+2,n+3,n+4)];ms+=[R.randrange(3)]*2
o=obj(vs,fs,G[0])
for m in G[1:]: o.data.materials.append(m)
for f,i in zip(o.data.polygons,ms): f.material_index=i
part('grass',[o],(0,0,0)); save('grass')
def flower(n,pet,mid,np):
    reset(); P=mat('pet',pet,.7); M=mat('mid',mid,.7); S=mat('st',(.12,.2,.06)); o=[]
    for x,y,h,k in((0,0,.34,1),(.16,.07,.25,.8),(-.12,.12,.21,.72)):
        o+=[limb([((x,y,0),.008),((x+.01,y-.02,h*.6),.007),((x,y-.035,h),.006)],S,5),ball((x,y-.045,h+.008),(.024*k,.024*k,.017*k),M,6)]
        pt=[]
        for i in range(np): a=6.283*i/np; pt.append(((x,y-.045,h),(math.cos(a),math.sin(a),.35),.1*k,.03*k,0))
        o.append(leaves(pt,[P]))
    part(n,o,(0,0,0)); save(n)
flower('flowerw',(.85,.78,.72),(.8,.45,.08),6); flower('flowery',(.85,.55,.12),(.5,.2,.04),7); flower('flowerv',(.42,.33,.68),(.8,.6,.2),5)
# фонарь, столб, ящик
reset(); part('lantern',lantern(0,0,0,1.25),(0,0,0)); save('lantern')
reset(); W=tint('w',(.27,.14,.065),3)
o=[plank((0,0,1.55),(.17,.17,3.3),W[1],b=.03),plank((.42,0,2.95),(1.15,.13,.13),W[0],b=.025),plank((.3,0,2.68),(.62,.08,.08),W[2],(0,-.78,0),.02),plank((0,0,.1),(.3,.3,.2),W[0],b=.03)]+lantern(.85,0,2.32,1.25)+[limb([((.85,0,2.88),.008),((.85,0,2.86),.008)],mat('iron',(.12,.07,.035),.5,.4),6)]
part('post',o,(0,0,0)); save('post')
reset(); W=tint('c',(.36,.15,.075),3); o=[]
for s in(-1,1):
    for i in range(3): z=.11+i*.2; o+=[plank((0,s*.36,z),(.98,.04,.185),W[(i+s)%3]),plank((s*.49,0,z),(.04,.7,.185),W[(i+1+s)%3])]
    o+=[plank((s*.45,s2*.385,.31),(.1,.04,.62),W[0]) for s2 in(-1,1)]
o+=[plank((-.375+i*.25,0,.63),(.24,.8,.04),W[i%3]) for i in range(4)]; part('crate',o,(0,0,0)); save('crate')
# забор
reset(); W=tint('f',(.25,.135,.07),3); o=[plank((0,0,.62),(.17,.17,1.35),W[0],(0,.02,0),.035)]
for z,k in((.42,1),(.86,2)): o.append(plank((1.5,-.02,z),(3.1,.075,.17),W[k],(R.uniform(-.05,.05),R.uniform(-.025,.025),0),.025))
part('fence',o,(0,0,0)); save('fence')
# пшеница: стебли с листьями и колосья
reset(); S=mat('ws',(.62,.36,.09)); E=mat('we',(.92,.55,.15)); E2=mat('we2',(.8,.44,.1)); o=[]; L=[]
for i in range(9):
    x,y=R.gauss(0,.17),R.gauss(0,.17);H=R.uniform(.8,1.12);a,c=R.uniform(-.13,.13),R.uniform(-.13,.13); vsz=6
    o.append(rings([((x+a*t*t,y+c*t*t,H*t),(.011,0,0),(0,.011,0)) for t in(0,.5,1)],S,3,0,False))
    o.append(rings([((x+a*(1+k*.35),y+c*(1+k*.35),H+k*.27),(q,0,0),(0,q,0)) for k,q in((0,.012),(.25,.036),(.6,.032),(1,.006))],R.choice((E,E,E2)),5,0,False))
    for k in range(2): an=R.uniform(0,6.28); L.append(((x+a*.2,y+c*.2,H*R.uniform(.3,.6)),(math.cos(an),math.sin(an),.75),R.uniform(.3,.46),.022,k))
o.append(leaves(L,[S,E2])); part('wheat',o,(0,0,0)); save('wheat')
# дом
reset(); WL=tint('wl',(.56,.36,.19),4); RF=tint('rf',(.2,.115,.085),5); DK=tint('dk',(.24,.125,.06),3); TR=mat('trim',(.5,.31,.16)); WG=mat('win',(1,.56,.2),.5,0,2.4); ST=tint('stn',(.3,.27,.25),3); h=[]
W2,D2,HH=3.0,2.3,2.5; cy=.6
for i in range(12):
    z=.52+i*HH/12+.1
    for s in(-1,1): h+=[plank((0,cy+s*D2,z),(W2*2,.12,HH/12-.012),R.choice(WL),b=.015),plank((s*W2,cy,z),(.12,D2*2,HH/12-.012),R.choice(WL),b=.015)]
h.append(box((0,cy,1.7),(W2*2-.12,D2*2-.12,2.4),DK[0],.01)); rise=2.25; zt=.52+HH
for i in range(10):
    z=zt+.1+i*rise/10; w=D2*(1-(i+.5)*1/10.4)
    for s in(-1,1): h.append(plank((s*W2,cy,z),(.12,w*2,rise/10-.01),R.choice(WL),b=.012))
an=math.atan2(rise,D2); SL=math.hypot(rise,D2)+.55
for s in(-1,1):
    h.append(box((0,cy+s*(D2/2+.18),zt+rise/2-.16),(W2*2+.6,SL,.07),DK[0],.01,(-s*an,0,0)))
    for r in range(11):
        t=(r+.5)/11; y=cy+s*(D2+.42)*(1-t); z=zt-.36+(rise+.4)*t; n=17
        for k in range(n): h.append(box((-W2-.3+(k+.5+(r%2)*.25)*(W2*2+.6)/n,y,z+.02+R.uniform(0,.02)),((W2*2+.6)/n-.015,SL/11+.09,.05),R.choice(RF),.004,(-s*(an-.07),0,R.uniform(-.02,.02))))
h.append(box((0,cy,zt+rise+.07),(W2*2+.66,.2,.12),RF[1],.03))
for i in range(26): h.append(blob((-W2-.05+R.random()*(W2*2+.1),cy-D2-.02,.24+R.uniform(0,.15)),(.26,.16,.17),R.choice(ST),.2,1))
for i in range(16): h.append(blob((W2*R.choice((-1,1)),cy-D2+R.random()*D2*2,.27),(.16,.27,.18),R.choice(ST),.2,1))
fy=cy-D2 # веранда
h.append(box((0,fy-.85,.4),(W2*2+.1,1.7,.14),DK[1],.02)); h+=[plank((-W2+.2+i*.4,fy-.85,.48),(.385,1.72,.04),DK[i%3],b=.008) for i in range(15)]
h.append(box((0,fy-.88,2.92),(W2*2+.4,2.0,.07),DK[0],.01,(.24,0,0)))
for r in range(5):
    for k in range(17): h.append(box((-W2-.18+(k+.5)*(W2*2+.36)/17,fy-1.72+r*.4,2.76+r*.095),((W2*2+.36)/17-.015,.46,.045),R.choice(RF),.004,(.2,0,0)))
for x in(-2.85,-.95,.95,2.85): h.append(plank((x,fy-1.58,1.58),(.14,.14,2.25),TR,b=.025))
for a,b in((-2.85,-.95),(.95,2.85)):
    h+=[plank(((a+b)/2,fy-1.58,z),(b-a,.07,.08),TR,b=.015) for z in(.72,1.22)]+[plank((a+(k+1)*(b-a)/8,fy-1.58,.97),(.05,.05,.46),TR,b=.008) for k in range(7)]
for i in range(3): h.append(plank((0,fy-1.85-i*.28,.38-i*.13),(1.6,.32,.12),DK[i],b=.02))
h+=[box((0,fy-.07,1.42),(1.0,.1,1.8),mat('door',(.3,.1,.045)),.02),ball((.36,fy-.15,1.4),.045,mat('br',(.8,.5,.15),.3,1),10)]+[plank((s*.56,fy-.08,1.45),(.12,.14,1.95),TR) for s in(-1,1)]+[plank((0,fy-.08,2.45),(1.3,.14,.13),TR)]
def window(x,y,z,w,hh,ax=0):
    r=(0,0,0) if not ax else (0,0,math.pi/2); f=lambda dx,dz,sx,sz,d,m:box((x+(dx if not ax else 0)+(0 if not ax else d*ax),y+(-d if not ax else dx),z+dz),(sx,.06,sz),m,.01,r)
    return [f(0,0,w,hh,.04,WG),f(0,0,.05,hh,.08,TR),f(0,0,w,.05,.08,TR)]+[f(s*(w/2+.04),0,.1,hh+.18,.08,TR) for s in(-1,1)]+[f(0,s*(hh/2+.04),w+.18,.1,.09,TR) for s in(-1,1)]
for x in(-1.9,1.9): h+=window(x,fy-.06,1.65,.95,1.0)
for s in(-1,1): h+=window(s*(W2+.06),cy,1.7,.9,.95,s)+window(s*(W2+.06),cy,3.65,.6,.6,s)
# слуховое окно и труба
h+=[box((0,fy+1.0,zt+.95),(1.2,1.5,.95),WL[1],.02)]+window(0,fy+.24,zt+.95,.55,.55)+[box((s*.36,fy+.85,zt+1.62),(.95,1.75,.08),RF[2],.02,(0,s*.62,0)) for s in(-1,1)]
for i in range(9): h.append(plank((1.75,cy+.75,zt+.9+i*.21),(.62+(.12 if i==8 else 0),.62+(.12 if i==8 else 0),.2),mat('brk%d'%(i%2),(.3-.05*(i%2),.12,.07)),b=.02))
for x in(-2.6,-1.6,1.5,2.7): h.append(blob((x,fy-2.05,.3),(.5,.36,.4),mat('bush',(.09,.17,.055)),.35,3,2.4))
part('house',h,(0,0,0)); save('house')
# грузовик
reset(); O=mat('ol',(.12,.2,.075),.45); OD=mat('old',(.075,.13,.05),.5); TI=mat('ti',(.03,.026,.024),.9); GL=mat('gl',(.12,.17,.2),.15); CH=mat('ch',(.35,.33,.3),.35,.7); LT=mat('hl',(1,.8,.5),.3,0,1); W=tint('tw',(.27,.15,.08),3); t=[]
def shell(prof,x,m,b=.05): # профиль сбоку (y,z), вытянутый по ширине
    n=len(prof); vs=[(-x,)+p for p in prof]+[(x,)+p for p in prof]; fs=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]; o=obj(vs,fs,m,True); b_=o.modifiers.new('b','BEVEL'); b_.width=b; b_.segments=3; b_.angle_limit=.5; return o
t+=[shell([(-.35,.78),(-1.38,.78),(-1.38,1.28),(-1.22,1.88),(-1.08,2.0),(-.48,2.0),(-.35,1.9)],.68,O,.09),shell([(-1.3,.8),(-2.2,.8),(-2.26,1.0),(-2.2,1.25),(-1.95,1.36),(-1.3,1.42)],.46,O,.11),box((0,.3,.68),(.8,3.8,.14),OD,.02)]
t+=[box((0,-1.315,1.57),(1.12,.04,.42),GL,.02,(-.26,0,0)),box((0,-.335,1.6),(.9,.03,.34),GL,.03),box((0,-2.24,1.06),(.6,.05,.34),OD,.03),box((0,-2.36,.72),(1.5,.1,.13),CH,.04)]+[box((-.24+i*.08,-2.27,1.06),(.022,.03,.3),CH,.006) for i in range(7)]
for s in(-1,1):
    t+=[box((s*.685,-.8,1.58),(.03,.52,.36),GL,.03),box((s*.695,-.8,1.12),(.02,.62,.5),O,.02),box((s*.715,-.6,1.24),(.03,.12,.025),CH,.006),limb([((s*.72,-1.2,1.45),.012),((s*.86,-1.24,1.5),.012)],CH,6),box((s*.88,-1.24,1.56),(.13,.04,.18),OD,.02)]
    t.append(limb([((s*.66,-2.3,.72),.09),((s*.67,-2.15,.98),.13),((s*.67,-1.75,1.08),.15),((s*.67,-1.35,.95),.13),((s*.67,-1.1,.62),.08)],O,12,1.3))
    t.append(limb([((s*.7,.72,.74),.05),((s*.7,1.1,.96),.07),((s*.7,1.5,.74),.05)],O,10,1.6))
    for y in(-1.72,1.12): t+=[rings([((s*(.6+d),y,.43),(0,r,0),(0,0,r)) for d,r in((0,.3),(.02,.41),(.05,.43),(.19,.43),(.22,.41),(.24,.3))],TI,30),rings([((s*(.8+d),y,.43),(0,r,0),(0,0,r)) for d,r in((0,.26),(.035,.25),(.04,.12),(.075,.1))],OD,24)]
    for i in range(3): t.append(plank((s*.79,.98,1.02+i*.19),(.05,2.35,.18),W[i],b=.014))
    t+=[plank((s*.82,y,1.18),(.05,.09,.62),OD,b=.012) for y in(0,.98,1.98)]
t+=[plank((-.68+i*.228,.98,.86),(.22,2.4,.06),W[i%3],b=.01) for i in range(7)]+[plank((0,-.18,1.02+i*.19),(1.55,.05,.18),W[(i+1)%3],b=.014) for i in range(3)]
part('truck',t,(0,0,0)); part('lights',[loft([(0,.12,.12,0,0),(.05,.13,.13,0,0),(.09,.08,.08,0,0)],LT,18) for _ in(0,)],(0,0,0)); L=bpy.data.objects['lights']; me=L.data; vs=[v.co.copy() for v in me.vertices]; fs=[tuple(p.vertices) for p in me.polygons]; bpy.data.objects.remove(L)
o=[]
for s in(-1,1): o.append(obj([(s*.66+v.x,-2.3-v.z,1.12+v.y) for v in vs],fs,LT))
part('lights',o,(0,0,0)); save('truck')
