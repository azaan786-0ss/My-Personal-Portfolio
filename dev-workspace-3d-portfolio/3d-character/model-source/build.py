import bpy,pickle,numpy as np,sys,time,math
from mathutils import Matrix,Quaternion,Vector
from sd import *
from rig import J
from pose import CLIPS,ORDER,PAR,Pose
t0=time.time();FPS=30
parts=[]
for k in('head','hair','jacket','lapel','knit','pants','shoe','hand'):parts+=pickle.load(open(f'p_{k}.pkl','rb'))
G={p['name']:p for p in parts}
# ---- ambient occlusion baked to vertex colours
import trimesh;from trimesh.ray.ray_pyembree import RayMeshIntersector
occ=[p for p in parts if not p['name'].startswith('Lens')]
V=np.concatenate([p['v'] for p in occ]);o=np.cumsum([0]+[len(p['v']) for p in occ]);F=np.concatenate([p['f']+a for p,a in zip(occ,o)])
V=np.vstack([V,[[-3,-3,0],[3,-3,0],[3,3,0],[-3,3,0]]]);q=len(V)-4;F=np.vstack([F,[[q,q+1,q+2],[q,q+2,q+3]]])
RI=RayMeshIntersector(trimesh.Trimesh(V,F,process=False));rng=np.random.default_rng(1);NR=96
i=np.arange(NR)+.5;ph=np.pi*(1+5**.5)*i;ct=np.sqrt(1-i/NR);st=np.sqrt(i/NR);dirs=np.stack([np.cos(ph)*st,np.sin(ph)*st,ct],1)
def ao(p,maxd):
    n=p['n'];v=p['v']+n*.0012;a=np.where(np.abs(n[:,:1])<.7,[[1.,0,0]],[[0,1.,0]]);t=np.cross(n,a);t/=np.linalg.norm(t,axis=1,keepdims=True);b=np.cross(n,t);oc=np.zeros(len(v))
    for d in dirs:
        w=t*d[0]+b*d[1]+n*d[2];h,ri,_=RI.intersects_location(v,w,multiple_hits=False)
        if len(ri):oc[ri]+=np.clip(1-np.linalg.norm(h-v[ri],axis=1)/maxd,0,1)
    return 1-oc/NR
for p in parts:
    if p['mat'] in('Lens','Eye'):continue
    a=ao(p,.16 if p['mat']!='Hair' else .07);
    if p['name']=='Head':
        inner=(p['v'][:,1]>-.09)&(np.abs(p['v'][:,0])<.036)&(np.abs(p['v'][:,2]-1.535)<.025);a=np.where(inner,np.maximum(a,.5),a)
    a=np.clip(a*1.08,0,1)[:,None]
    if p['mat']=='Teeth':a=np.maximum(a,.88)
    e=np.array([.62,1.0,1.1]) if p['mat'] in('Skin','Teeth') else np.array([1.1]*3) if p['mat']=='Hair' else np.array([.95,1.,.9])
    p['col']=p['col']*(.10+.90*a**e)
print('ao',round(time.time()-t0,1))
# ---- scene
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.fps=FPS
def tex(fn):im=bpy.data.images.load(__import__('os').path.abspath(fn));im.pack();return im
M={}
def mat(n,rough,metal=0,sheen=None,coat=0,alpha=None,color=None,eye=False,vc=True):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];L_=m.node_tree.links
    b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if eye:
        for f,i in(('eye.png','Base Color'),('eye_em.png','Emission Color')):
            t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=tex(f);L_.new(t.outputs['Color'],b.inputs[i])
        b.inputs['Emission Strength'].default_value=1.
    elif vc:
        a=m.node_tree.nodes.new('ShaderNodeVertexColor');a.layer_name='Color';L_.new(a.outputs['Color'],b.inputs['Base Color'])
    if color:b.inputs['Base Color'].default_value=(*color,1)
    if alpha:b.inputs['Alpha'].default_value=alpha;m.surface_render_method='BLENDED';m.use_backface_culling=False
    else:m.use_backface_culling=True
    if sheen:b.inputs['Specular IOR Level'].default_value=.22
    if sheen:b.inputs['Sheen Weight'].default_value=sheen[0];b.inputs['Sheen Roughness'].default_value=.5;b.inputs['Sheen Tint'].default_value=(*sheen[1],1)
    if coat:b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.06
    M[n]=m
mat('Skin',.50);mat('Hair',.55);mat('Eye',.22,coat=.35,eye=True);mat('Dark',.5);mat('Teeth',.25);mat('Frame',.33);mat('Lens',.04,alpha=.10,color=(.30,.25,.75),vc=False)
mat('Suit',.80,sheen=(.03,(.40,.34,.62)));mat('Pants',.85,sheen=(.03,(.40,.34,.62)));mat('Knit',.9,sheen=(.06,(.8,.76,.95)));mat('Shoe',.55);mat('Sole',.6);mat('Watch',.32)
ad=bpy.data.armatures.new('Rig');arm=bpy.data.objects.new('Armature',ad);sc.collection.objects.link(arm);bpy.context.view_layer.objects.active=arm;bpy.ops.object.mode_set(mode='EDIT')
kids={k:[c for c in J if J[c][1]==k] for k in J}
main={'Hips':'Spine','Spine2':'Neck','Head':None,'LeftHand':'LeftHandMiddle1','RightHand':'RightHandMiddle1'}
for k in ORDER:
    b=ad.edit_bones.new(k);h=J[k][0];b.head=h;c=main.get(k,kids[k][0] if kids[k] else None)
    if c:t=J[c][0]
    elif k=='Head':t=h+[0,0,.20]
    elif 'Eye' in k:t=h+[0,-.04,0]
    elif 'Toe' in k:t=h+[.012 if k[0]=='L' else -.012,-.06,0]
    else:t=h+(h-J[J[k][1]][0])*.8
    b.tail=t
    if J[k][1]:b.parent=ad.edit_bones[J[k][1]]
bpy.ops.object.mode_set(mode='OBJECT')
RE=J['LeftEye']
def mesh(name,ps,material):
    v=np.concatenate([p['v'] for p in ps]);o=np.cumsum([0]+[len(p['v']) for p in ps]);f=np.concatenate([p['f']+a for p,a in zip(ps,o)]);n=np.concatenate([p['n'] for p in ps]);c=np.concatenate([p['col'] for p in ps])
    bad=(f[:,0]==f[:,1])|(f[:,1]==f[:,2])|(f[:,0]==f[:,2]);f=f[~bad]
    me=bpy.data.meshes.new(name);me.from_pydata(v.tolist(),[],f.tolist());me.validate();assert len(me.vertices)==len(v);ob=bpy.data.objects.new(name,me);sc.collection.objects.link(ob);me.materials.append(M[material])
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool));me.normals_split_custom_set_from_vertices(n.tolist())
    if material not in('Eye','Lens'):
        a=me.color_attributes.new('Color','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[np.clip(c,0,1),np.ones(len(c))].astype(np.float32).ravel());me.color_attributes.active_color=a
    if ps[0]['uv'] is not None:
        uv=np.concatenate([p['uv'] for p in ps]);l=me.uv_layers.new(name='UVMap');li=np.zeros(len(me.loops),int);me.loops.foreach_get('vertex_index',li);l.data.foreach_set('uv',uv[li].astype(np.float32).ravel())
    # weights: max 4 influences
    W={}
    for p,a in zip(ps,o):
        w=p.get('w')
        if w is None:
            if p['name']=='Head':
                z=p['v'][:,2]+.35*np.clip(-(p['v'][:,1]+.03),0,.1);k=ss(1.545,1.475,z);w={'Neck':k,'Head':1-k}
            else:w={p['bone']:np.ones(len(p['v']))}
        for b,x in w.items():W.setdefault(b,np.zeros(len(v)))[a:a+len(p['v'])]+=x
    names=list(W);X=np.stack([W[b] for b in names],1)
    if len(names)>4:X[X<np.sort(X,1)[:,-4][:,None]]=0
    X=np.nan_to_num(X);X[X<.004]=0;z0=X.sum(1)<1e-6
    if z0.any():print('unweighted',name,z0.sum(),v[z0][:2]);X[z0,0]=1
    X/=X.sum(1,keepdims=True)
    for j,b in enumerate(names):
        vg=ob.vertex_groups.new(name=b);x=np.round(X[:,j],3)
        for val in np.unique(x[x>0]):vg.add(np.where(x==val)[0].tolist(),float(val),'REPLACE')
    mk=sorted({k for p in ps for k in p['morph']})
    if mk:
        ob.shape_key_add(name='Basis',from_mix=False)
        for k in mk:
            d=np.concatenate([p['morph'].get(k,np.zeros_like(p['v'])) for p in ps])
            if np.abs(d).max()<1e-5:continue
            s=ob.shape_key_add(name=k,from_mix=False);s.data.foreach_set('co',(v+d).astype(np.float32).ravel());s.value=0
    ob.parent=arm;m=ob.modifiers.new('Armature','ARMATURE');m.object=arm;return ob
g=lambda *n:[G[x] for x in n]
mesh('Face',g('Head'),'Skin');mesh('Brows',g('Brows'),'Hair');mesh('Lashes',g('LashLeft','LashRight'),'Dark');mesh('Tongue',g('Tongue'),'Skin');mesh('Teeth',g('Teeth'),'Teeth')
mesh('Eyes',g('EyeLeft','EyeRight'),'Eye');mesh('HairLocks',g('Hair','HairCap'),'Hair');mesh('GlassesFrame',g('Glasses'),'Frame');mesh('GlassesLenses',g('LensLeft','LensRight'),'Lens')
mesh('Blazer',g('Jacket','Lapels','Pockets'),'Suit');mesh('Turtleneck',g('Sweater','Collar'),'Knit');mesh('Trousers',g('Trousers'),'Pants')
mesh('Sneakers',g('ShoeLeft','ShoeRight','SoleLeft','SoleRight','LacesLeft','LacesRight'),'Shoe');mesh('Hands',g('HandLeft','HandRight','Ankles'),'Skin');mesh('Watch',g('WatchBand','WatchCase','WatchScreen','Button'),'Watch')
# ---- props for the Coding pose
def box(name,c,s,r,color,rough,rotx=0,metal=0,em=None,parent=None):
    import bmesh
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=s,verts=bm.verts);bmesh.ops.bevel(bm,geom=bm.edges[:]+bm.verts[:],offset=r,segments=3,affect='EDGES',profile=.5)
    bmesh.ops.transform(bm,matrix=Matrix.Translation(c)@Matrix.Rotation(rotx,4,'X'),verts=bm.verts);me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();ob=bpy.data.objects.new(name,me);sc.collection.objects.link(ob);me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    k=f'P{color}{rough}{em}'
    if k not in M:mat(k,rough,metal,color=tuple(srgb(color)),vc=False);M[k].name='Prop'+color[1:]
    if em:
        b=M[k].node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=(*srgb(em),1);b.inputs['Emission Strength'].default_value=1.6
    me.materials.append(M[k]);ob.parent=parent;return ob
lap=bpy.data.objects.new('Laptop',None);desk=bpy.data.objects.new('Desk',None)
for e in(lap,desk):sc.collection.objects.link(e)
DZ=1.005
box('DeskTop',(0,-.42,DZ-.016),(.94,.46,.030),.010,'#2a2540',.5,parent=desk)
for s in(-1,1):box('DeskLeg',(s*.40,-.42,DZ/2-.02),(.045,.045,DZ-.05),.010,'#1d1930',.5,parent=desk);box('DeskFoot',(s*.40,-.42,.014),(.060,.42,.028),.010,'#1d1930',.5,parent=desk)
box('LaptopBase',(0,-.390,DZ+.008),(.330,.230,.014),.006,'#8a86a8',.35,metal=.3,parent=lap);box('LaptopKeys',(0,-.375,DZ+.0152),(.290,.110,.002),.0009,'#1c1a2a',.6,parent=lap)
a=math.radians(-17);hy,hz_=-.507,DZ+.012;c=lambda h,o=0.:(0,hy+math.sin(a)*h+o*math.cos(a),hz_+math.cos(a)*h+o*math.sin(-a)*-1)
box('LaptopLid',c(.108),(.330,.009,.216),.0040,'#8a86a8',.35,rotx=-a*-1*-1 if False else -a,metal=.3,parent=lap)
box('LaptopScreen',c(.110,.0050),(.306,.0012,.190),.0004,'#141225',.3,rotx=-a,em='#4b3fa8',parent=lap)
for s in(-1,1): # neutral </> style chevron mark
    for q_ in(-1,1):
        o_=box('LaptopMark',(0,0,0),(.0240,.0016,.0052),.0007,'#cfc4ff',.4,em='#a58bff',parent=lap)
        o_.data.transform(Matrix.Translation(c(.112,-.0052))@Matrix.Rotation(-a,4,'X')@Matrix.Translation((s*.026,0,q_*.0070))@Matrix.Rotation(s*q_*math.radians(38),4,'Y'))
# ---- animation
rest={b.name:np.array(b.matrix_local.to_3x3()) for b in ad.bones}
for pb in arm.pose.bones:pb.rotation_mode='QUATERNION'
arm.animation_data_create()
for name,(fn,dur) in CLIPS.items():
    act=bpy.data.actions.new(name);arm.animation_data.action=act
    if hasattr(arm.animation_data,'action_slot') and arm.animation_data.action_slot is None:
        arm.animation_data.action_slot=act.slots.new(id_type='OBJECT',name='Armature')
    n=int(round(dur*FPS));step=2 if name!='Walking' else 1;prev={}
    for f in list(range(0,n,step))+[n]:
        p=fn((f/n)%1.);p.fk()
        for k in ORDER:
            pb=arm.pose.bones[k];R=rest[k].T@p.D[k]@rest[k];q=Quaternion(Matrix(R.tolist()).to_quaternion())
            if k in prev and q.dot(prev[k])<0:q.negate()
            prev[k]=q;pb.rotation_quaternion=q;pb.keyframe_insert('rotation_quaternion',frame=f)
        hb=arm.pose.bones['Hips'];hb.location=Vector((rest['Hips'].T@p.hip).tolist());hb.keyframe_insert('location',frame=f)
    act.use_fake_user=True
print('anim',round(time.time()-t0,1))
arm.animation_data.action=bpy.data.actions['Idle'];sc.frame_end=120
out=sys.argv[1] if len(sys.argv)>1 else 'view/char_raw.glb'
bpy.ops.wm.save_as_mainfile(filepath=__import__('os').path.abspath('character.blend'))
bpy.ops.export_scene.gltf(filepath=__import__('os').path.abspath(out),export_format='GLB',export_yup=True,export_animations=True,export_animation_mode='ACTIONS',export_morph=True,export_morph_normal=True,export_skins=True,export_vertex_color='MATERIAL',export_influence_nb=4,export_optimize_animation_size=True,export_force_sampling=True,export_apply=False,export_rest_position_armature=True)
print('done',round(time.time()-t0,1),sum(len(p['f']) for p in parts))
