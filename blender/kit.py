# Общие инструменты для моделей: кольца, трубки, шары, коробки, слияние форм.
import bpy, math, os, sys
from mathutils import Vector
OUT=sys.argv[sys.argv.index('--')+1]; MM={}
def mat(n,c,r=.8,m=0,e=0):
    if n in MM: return MM[n]
    M=bpy.data.materials.new(n); M.use_nodes=True; b=M.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m
    if e: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=e
    MM[n]=M; return M
def obj(vs,fs,m,smooth=True,sub=0):
    me=bpy.data.meshes.new('m'); me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new('o',me); bpy.context.scene.collection.objects.link(o); me.materials.append(m)
    for p in me.polygons: p.use_smooth=smooth
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    return o
def rings(R,m,n=20,sub=0,cap=True):
    # R: список (центр, ось X, ось Y) для каждого кольца
    vs=[];fs=[]
    for c,ax,ay in R:
        for i in range(n): a=2*math.pi*i/n; vs.append(tuple(Vector(c)+Vector(ax)*math.cos(a)+Vector(ay)*math.sin(a)))
    for j in range(len(R)-1):
        for i in range(n): k=(i+1)%n; fs.append((j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i))
    if cap: fs+=[tuple(range(n))[::-1],tuple(range((len(R)-1)*n,len(R)*n))]
    return obj(vs,fs,m,True,sub)
def loft(prof,m,n=24,cap=True): return rings([((x,y,z),(rx,0,0),(0,ry,0)) for z,rx,ry,x,y in prof],m,n,0,cap)
def limb(pts,m,n=14,flat=1):
    # pts: (точка, радиус), сглаживание Catmull-Rom
    P=[Vector(p) for p,_ in pts]; r=[q for _,q in pts]; C=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for k in range(5): t=k/5; C.append((.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3),r[i]+(r[i+1]-r[i])*(t*t*(3-2*t))))
    C.append((P[-1],r[-1])); R=[]
    def fr(i):
        d=(C[min(i+1,len(C)-1)][0]-C[max(i-1,0)][0]).normalized(); x=Vector((1,0,0)) if abs(d.x)<.9 else Vector((0,0,1)); y=d.cross(x).normalized(); return y.cross(d).normalized(),y,d
    def cap(i,s):
        x,y,d=fr(i); c,q=C[i]; o=[]
        for a in(80,55,28): a=math.radians(a); o.append((c+d*s*q*math.sin(a),x*q*math.cos(a),y*q*math.cos(a)*flat))
        return o
    R+=cap(0,-1)
    for i,(c,q) in enumerate(C): x,y,d=fr(i); R.append((c,x*q,y*q*flat))
    R+=cap(len(C)-1,1)[::-1]; return rings(R,m,n)
def ball(l,s,m,seg=20,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=max(6,seg//2),radius=1,location=l,rotation=rot); o=bpy.context.object; o.scale=s if isinstance(s,tuple) else (s,)*3; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=True
    return o
def box(l,s,m,bev=.008,r=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=l,rotation=r); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(m); 
    if bev>.02: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2
    elif bev>.009: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=1
    return o
def part(name,obs,pivot):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o=bpy.context.object
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); bpy.context.scene.cursor.location=pivot; bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); o.name=name
def fuse(obs,m,vox=.011,it=6):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o=bpy.context.object; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=vox; r.use_smooth_shade=True; s=o.modifiers.new('s','SMOOTH'); s.iterations=it; s.factor=.5; d=o.modifiers.new('d','DECIMATE'); d.ratio=.22
    bpy.ops.object.convert(target='MESH'); o=bpy.context.object; o.data.materials.clear(); o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=True; p.material_index=0
    return o
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True); MM.clear()
def save(n):
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,n+'.glb'),export_format='GLB',export_apply=True,export_yup=True,export_texcoords=False)
    print(n,sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'))
