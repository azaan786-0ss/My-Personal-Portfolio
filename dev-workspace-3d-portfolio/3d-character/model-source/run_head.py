from head import *
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d
import time;t0=time.time()
parts=[]
def P(name,v,f,n,col,mat,morph=None,rough=None,bone='Head',uv=None): parts.append(dict(name=name,v=v,f=f,n=n,col=np.broadcast_to(col,(len(v),3)).copy(),mat=mat,morph=morph or {},bone=bone,uv=uv))
# ---------- head: dense front, lighter back
v,f=grid_mesh(headsdf,(-.135,-.16,1.37),(.135,.14,1.76),.0023)
def dens(v):
    x,y,z=v.T;return ((y<-.045)&(z>1.485)&(z<1.645)&(np.abs(x)<.068))|((np.abs(x)>.076)&(z>1.525)&(z<1.61))
hi=dens(v);fh=hi[f].any(1)
import fast_simplification as fs
def split_simpl(v,f,mask,t1,t2):
    # simplify both regions while freezing the seam: done by weighting through vertex merge
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    me=bpy.data.meshes.new('h');me.from_pydata(v.tolist(),[],f.tolist());o=bpy.data.objects.new('h',me);bpy.context.collection.objects.link(o)
    g=o.vertex_groups.new(name='k');idx=np.where(~mask)[0].tolist();g.add(idx,1.,'REPLACE');g.add(np.where(mask)[0].tolist(),t2,'REPLACE')
    m=o.modifiers.new('d','DECIMATE');m.ratio=t1;m.vertex_group='k';m.vertex_group_factor=4.
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles()
    V=np.zeros(len(e.vertices)*3);e.vertices.foreach_get('co',V);T=np.zeros(len(e.loop_triangles)*3,int);e.loop_triangles.foreach_get('vertices',T)
    return V.reshape(-1,3),T.reshape(-1,3)
print('mc',len(f),time.time()-t0)
v,f=split_simpl(v,f,hi,.165,.10)
n=normals(headsdf,v);f=fix_wind(v,f,n)
print('head tris',len(f),time.time()-t0)
raw=v.copy();mo=Mouth(raw);v0=mo.pose()
skin=srgb('#eda57c');red=srgb('#dd6f55');dark=srgb('#5a1f1e')
x,y,z=raw.T;ax=np.abs(x)
def mix(a,b,t): return a*(1-t[:,None])+b*t[:,None]
c=np.broadcast_to(skin,(len(v),3)).copy()
c=mix(c,red,.62*np.exp(-(x/.017)**2-((z-1.568)/.014)**2)*(y<-.112))          # nose
c=mix(c,red,.34*np.exp(-((ax-.050)/.019)**2-((z-1.560)/.016)**2)*(y<-.06))     # cheeks
c=mix(c,red,.60*ss(.082,.100,ax)*(z<1.62)*(z>1.52))                         # ears
s=z-zm(x);inn=np.clip(1-mo.t/.0035,0,1)*(ax<MW*1.02)*(y<-.075)
c=mix(c,srgb('#c96a5a'),.55*np.exp(-(mo.t/.0055)**2)*(ax<MW*.95)*(y<-.09))
c=mix(c,dark,(.75*np.exp(-(mo.t/.0011)**2)*(ax<MW*1.03)*(y<-.09)))
cavm=(y>-.107)&(np.abs(x)<.036)&(z>1.515)&(z<1.560)&(y<-.05)&(ell([x,y,z],(0,-.088,MZ-.005),(.034,.026,.020))<.0015)
c[cavm]=srgb('#4a1518')
# keep the cavity from poking out when the mouth is shut
P('Head',v0,f,n,c,'Skin',{**morphs(v0,mo)})
# ---------- eyes
from PIL import Image,ImageDraw,ImageFilter
S=1024;im=Image.new('RGB',(S,S),(247,243,244));d=ImageDraw.Draw(im);C=S/2
def disc(r,col,cx=0,cy=0): R=r*C;d.ellipse([C+cx*C-R,C+cy*C-R,C+cx*C+R,C+cy*C+R],fill=col)
IR=.455
disc(IR*1.03,(30,14,14));disc(IR*.96,(66,33,24))
for k in range(60):
    r=IR*(.95-.40*k/60);t=k/60;disc(r,(int(78+46*t),int(40+26*t),int(28+14*t)),0,.0)
import random;random.seed(2)
disc(IR*.64,(12,8,11))
im=im.filter(ImageFilter.GaussianBlur(3));d=ImageDraw.Draw(im)
em=Image.new('RGB',(S,S),(0,0,0));de=ImageDraw.Draw(em)
for dd,w in((d,(255,255,255)),(de,(235,235,240))):
    for r,cx,cy in((.115,-.17,-.20),(.050,.16,.17)):
        R=r*C;dd.ellipse([C+cx*C-R,C+cy*C-R,C+cx*C+R,C+cy*C+R],fill=w)
im=im.filter(ImageFilter.GaussianBlur(1.2));em=em.filter(ImageFilter.GaussianBlur(1.2))
im.resize((512,512),3).save('eye.png');em.resize((512,512),3).save('eye_em.png')
def eyeball(side):
    nr,ns=20,40;v=[(0,-1,0)];uv=[(.5,.5)]
    for i in range(1,nr+1):
        a=np.pi*.62*i/nr
        for j in range(ns):
            b=2*np.pi*j/ns;q=(np.sin(a)*np.cos(b),-np.cos(a),np.sin(a)*np.sin(b));v.append(q)
            r=np.sin(min(a,np.pi/2))*.5;uv.append((.5+r*np.cos(b),.5+r*np.sin(b)))
    f=[]
    for j in range(ns): f.append((0,1+j,1+(j+1)%ns))
    for i in range(nr-1):
        for j in range(ns):
            a=1+i*ns+j;b=1+i*ns+(j+1)%ns;f+=[(a,a+ns,b+ns),(a,b+ns,b)]
    v=np.array(v);n=v.copy();f=fix_wind(v,np.array(f),n);return v*ER+np.array([side*EX,EYE_Y,EZ]),f,n,np.array(uv)
for s,nm in((1,'Left'),(-1,'Right')):
    ev,ef,en,eu=eyeball(s);P('Eye'+nm,ev,ef,en,np.ones(3),'Eye',bone=nm+'Eye',uv=eu)
# ---------- lash line following the upper lid
for s,nm in((1,'Left'),(-1,'Right')):
    u=np.linspace(-1.0,1.10,34);lx=u*.0232
    zz=zu(np.clip(lx,-.0234,.0234))+np.where(u>1,(u-1)*-.0,0)+.0006
    X=s*(EX+lx);dx,dz=lx,zz;fr=np.sqrt(np.maximum((ER+.0026)**2-dx**2-dz**2,0))
    path=np.stack([X,EYE_Y-fr,EZ+zz],1)
    T=np.gradient(path,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)
    N=path-np.array([s*EX,EYE_Y,EZ]);N/=np.linalg.norm(N,axis=1,keepdims=True);U=np.cross(T,N)
    a=np.linspace(0,2*np.pi,9)[:-1];prof=np.stack([np.cos(a),np.sin(a)],1)
    w=.0017*np.sin(np.pi*np.clip((u+1.05)/2.18,0,1))**.35*(.80+.40*(u+1)/2)
    lv,lf=tube(path,U,N,prof,w,w*.8);K8=len(prof);mm={}
    inp=path.copy();inp[:,2]+=.0004
    for k_,d_ in morphs(inp).items():
        if 'eye' not in k_:continue
        tgt=inp+d_
        if 'Blink' in k_: # ride just in front of the closed lids
            e_=tgt-np.array([s*EX,EYE_Y,EZ]);r_=np.linalg.norm(e_,axis=1,keepdims=True);tgt=np.where(np.abs(d_).max()>1e-4,np.array([s*EX,EYE_Y,EZ])+e_/r_*np.maximum(r_,ER+.0050)+np.array([0,0,-.0006]),tgt)
        if 'Blink' in k_ and np.abs(d_).max()>1e-4: # sit on the real closed-lid surface, wherever the skin is further forward
            hv=v0+parts[0]['morph'][k_];hv=hv[(hv[:,1]<-.085)&(np.abs(hv[:,2]-EZ)<.03)];kt=cKDTree(hv[:,[0,2]])
            fr_=np.array([hv[i_,1].min() if len(i_) else 0. for i_ in kt.query_ball_point(tgt[:,[0,2]],.0028)])
            tgt[:,1]=gaussian_filter1d(np.minimum(tgt[:,1],fr_-.0003),1.5)
        dd=tgt-inp;mm[k_]=np.vstack([np.repeat(dd,K8,0),dd[:1],dd[-1:]])
    P('Lash'+nm,lv,lf,vnormals(lv,lf),srgb('#1d1014'),'Dark',mm)
# ---------- brows: SDF slab hugging the forehead
bz=I([.012,.030,.045,.064],[1.6400,1.6430,1.6430,1.6350]);bt=I([.008,.014,.030,.046,.060,.0655],[.0055,.0078,.0078,.0064,.0032,.0006])
def browsdf(p):
    x,y,z=p;ax=np.abs(x)
    d2=np.maximum(np.abs(z-bz(ax))-bt(ax),np.maximum(.0105-ax,ax-.0655))
    dy=headsdf_nohole(p)
    return smax(d2,np.abs(dy)-.0042,.0030)
def headsdf_nohole(p):
    x,y,z=p;ax=np.abs(x);q=[ax,y,z];d=base(p)
    d=smin(d,ell(q,(.030,-.103,1.6345),(.030,.0095,.0085)),.014)
    return smin(d,L(ax-EX,y-EYE_Y,z-EZ)-(ER+.0030),.010)
bv,bf,bn=solid(browsdf,(-.075,-.14,1.62),(.075,-.05,1.665),.0014,2200)
P('Brows',bv,bf,bn,srgb('#241417'),'Hair',brow_morph(bv))
# ---------- teeth + tongue
def teeth(p):
    x,y,z=p;r=L(x/1.26,(y+.070)*1.0);d=np.maximum(np.abs(r-.0310)-.0022,np.abs(z-(MZ+.0030-.8*x*x*0))-.0044)
    return np.maximum(d-.0008,y+.077)
tv,tf,tn=solid(teeth,(-.048,-.115,1.525),(.048,-.06,1.552),.0012,1100);P('Teeth',tv,tf,tn,srgb('#fbf6f2'),'Teeth')
def tongue(p): return ell(p,(0,-.083,MZ-.0190),(.0195,.0175,.0070))
gv,gf,gn=solid(tongue,(-.03,-.11,1.505),(.03,-.05,1.535),.0016,500)
tm=np.zeros_like(gv);tm[:,2]=-.0035;P('Tongue',gv,gf,gn,srgb('#d4615f'),'Skin',{'jawOpen':tm})
# ---------- glasses
GX,GZ,GY=.0370,1.6000,-.1380
def gy(x): return GY+.9*np.maximum(np.abs(x)-.012,0)**2*3.2      # wrap
def rr(x,z):  # rounded-rect lens outline distance, bottom rounder & narrower
    lx=np.abs(x)-GX;lz=z-GZ
    hw=.0290+.0026*np.clip(lz/.023,-1,1);hh=.0232
    r=np.where(lz>0,.0165,.0205);qx=np.abs(lx)-hw+r;qz=np.abs(lz)-hh+r
    return L(np.maximum(qx,0),np.maximum(qz,0))+np.minimum(np.maximum(qx,qz),0)-r
def frame(p):
    x,y,z=p;ax=np.abs(x);d=rr(x,z);yy=y-gy(x)
    top=ss(-.004,.018,z-GZ);w=.0016+.0009*top
    rim=smax(np.abs(d-.0010)-w,np.abs(yy)-.0026,.0016)
    br=smax(np.abs(z-(GZ+.0095+.0030*np.cos(np.clip(ax/.012,0,1)*np.pi/2)))-.0030,np.maximum(np.abs(yy+.0008)-.0029,ax-.0095),.0018)
    lug=smax(np.abs(z-(GZ+.0150))-.0044,np.maximum(np.abs(yy-.0005)-.0028,np.maximum(.064-ax,ax-.0735)),.002)
    a=(.0725,-.127,GZ+.0150);b=(.0880,-.022,GZ+.0075);c=(.0925,.008,GZ-.0120);q=[ax,y,z]
    def arm(a,b,h0,h1):
        t=capt(q,a,b);e=[q[i]-a[i]-t*(b[i]-a[i]) for i in range(3)]
        return smax(np.abs(e[2])-(h0+(h1-h0)*t),L(e[0],e[1])-.0021,.0016)
    d=np.minimum(br,lug);d=smin(d,arm(a,b,.0043,.0030),.002);return smin(d,arm(b,c,.0034,.0028),.002)
fv,ff,fn=solid(frame,(-.10,-.155,1.565),(.10,.02,1.64),.00125,3600)
def rimtube(s):
    a=np.linspace(0,2*np.pi,72,endpoint=False);lo=np.zeros(72);hi=np.full(72,.05)
    for _ in range(40):
        m=(lo+hi)/2;q=rr(GX+m*np.cos(a),GZ+m*np.sin(a))<.0010;lo=np.where(q,m,lo);hi=np.where(q,hi,m)
    X=GX+lo*np.cos(a);Z=GZ+lo*np.sin(a);path=np.stack([s*X,gy(X),Z],1);T=np.roll(path,-1,0)-np.roll(path,1,0);T/=np.linalg.norm(T,axis=1,keepdims=True)
    N=np.tile([0,1.,0],(72,1));N-=(N*T).sum(1,keepdims=True)*T;N/=np.linalg.norm(N,axis=1,keepdims=True);U=np.cross(T,N)
    b=np.linspace(0,2*np.pi,12,endpoint=False);pr=np.stack([np.sign(np.cos(b))*np.abs(np.cos(b))**.6,np.sign(np.sin(b))*np.abs(np.sin(b))**.6],1)
    top=ss(-.004,.018,Z-GZ);return tube(path,U,N,pr,.0017+.0010*top,np.full(72,.0027),closed=True)
for s in(1,-1):
    rv,rf=rimtube(s);ff=np.vstack([ff,rf+len(fv)]);fv=np.vstack([fv,rv]);fn=np.vstack([fn,vnormals(rv,rf)])
P('Glasses',fv,ff,fn,srgb('#3a3a55'),'Frame')
def lens(s):
    k=40;a=np.linspace(0,2*np.pi,k,endpoint=False);pts=[]
    for t in a:
        lo,hi=0,.05
        for _ in range(30):
            m=(lo+hi)/2
            if rr(np.array(GX+m*np.cos(t)),np.array(GZ+m*np.sin(t)))<0:lo=m
            else:hi=m
        pts.append((lo*np.cos(t),lo*np.sin(t)))
    pts=np.array(pts);V=[(s*GX,gy(GX)-.0014,GZ)];F=[]
    for i,r in enumerate((.35,.7,1.)):
        for q in pts*r: X=GX+q[0];V.append((s*X,gy(X)-.0014*(1-r*r),GZ+q[1]))
    for j in range(k):F.append((0,1+j,1+(j+1)%k))
    for i in range(2):
        for j in range(k):a_=1+i*k+j;b_=1+i*k+(j+1)%k;F+=[(a_,a_+k,b_+k),(a_,b_+k,b_)]
    V=np.array(V);F=np.array(F);n=vnormals(V,F)
    if n[0,1]>0:F=F[:,::-1];n=-n
    return V,F,n
for s,nm in((1,'Left'),(-1,'Right')):
    a,b,c_=lens(s);P('Lens'+nm,a,b,c_,np.ones(3),'Lens')
pickle.dump(parts,open('p_head.pkl','wb'));print({p['name']:len(p['f']) for p in parts},time.time()-t0)
