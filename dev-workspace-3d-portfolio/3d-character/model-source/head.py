from sd import *
import pickle,sys
# ---- face layout (metres, Z up, facing -Y) ----
EX,EZ,ER=.0370,1.604,.0285
EYE_Y=-.0800
MZ,MW=1.5385,.0320
wx=I([1.46,1.480,1.492,1.505,1.53,1.56,1.60,1.65,1.70,1.74],[.040,.0490,.0550,.0612,.0703,.0757,.0780,.0800,.079,.066])
yf=I([1.46,1.485,1.51,1.54,1.57,1.60,1.63,1.66,1.70,1.74],[-.111,-.1165,-.1165,-.1155,-.1115,-.1085,-.1135,-.1125,-.104,-.085])
YC=-.02;PW=2.35
def zu(x): # upper lid edge offset from eye centre, x = local (outer positive)
    u=np.clip(x/.0235,-1,1);return .0148*np.maximum(1-np.abs(u)**2.3,0)**.62+.0016*u
def zl(x):
    u=np.clip(x/.0235,-1,1);return -.0142*np.maximum(1-np.abs(u)**2.4,0)**.62+.0016*u
def g(x,w=MW): return np.maximum(1-(x/w)**2,0)**.8
def zm(x,w=MW,c=.0042): return MZ+c*np.minimum((x/w)**2,1.6)
HU,HL=.004,.014
def base(p):
    x,y,z=p;ax=np.abs(x)
    w=wx(z);d=np.where(y<YC,YC-yf(z),.085)
    q=((ax/w)**PW+(np.abs(y-YC)/d)**PW+1e-12)**(1/PW)
    face=(q-1)*np.minimum(w,.08)
    face=np.maximum(face,z-1.70)
    jaw=(1.4590+.40*(y+.115)+13.0*x*x-z)/1.077
    face=smax(face,jaw,.034)
    cran=ell(p,(0,.008,1.645),(.0865,.112,.097))
    d=smin(face,cran,.03)
    return d
def ear(p):
    q=[np.abs(p[0]),p[1],p[2]]
    R=rot('z',-28)@rot('y',10)          # splay out and lean
    c=(.0935,-.006,1.566)
    o=ell(q,c,(.0125,.0275,.0360),R)
    loc=[q[i]-c[i] for i in range(3)];l=[R[0,i]*loc[0]+R[1,i]*loc[1]+R[2,i]*loc[2] for i in range(3)]
    bowl=ell(l,(.0135,-.003,.003),(.0125,.0170,.0245))
    o=smax(o,-bowl,.006)
    anti=ell(l,(.0045,.004,-.002),(.006,.0085,.0135));o=smin(o,anti,.006)
    return smax(o,-ell(l,(.012,-.007,-.004),(.010,.0075,.009)),.005)
def headsdf(p):
    x,y,z=p;ax=np.abs(x);q=[ax,y,z]
    d=base(p)
    d=smin(d,ell(q,(.038,-.082,1.562),(.027,.020,.024)),.050)       # cheeks
    d=smin(d,ell(q,(.030,-.103,1.6345),(.030,.0095,.0085)),.014)     # brow ridge
    d=smin(d,ell(p,(0,-.104,1.4930),(.0220,.0150,.0150)),.028)      # chin
    d=smin(d,cap(p,(0,-.1080,1.612),(0,-.1335,1.5715),.0062,.0100),.013) # nose
    d=smin(d,ell(p,(0,-.1350,1.5700),(.0112,.0108,.0098)),.006)
    d=smin(d,ell(q,(.0100,-.1235,1.5655),(.0074,.0098,.0070)),.006)
    d=smax(d,-ell(q,(.0056,-.1300,1.5592),(.0036,.0052,.0030)),.003)  # nostrils
    d=smin(d,ear(p),.010)
    d=smin(d,cap(p,(0,.018,1.38),(0,.002,1.535),.0505,.0505),.018)
    e=L(ax-EX,y-EYE_Y,z-EZ)
    d=smin(d,e-(ER+.0030),.010)                                     # lid bulge
    # lips
    s=z-zm(x)
    lip=np.exp(-((s-HU*g(x)-.004)/.0045)**2)*.0016+np.exp(-((s+HL*g(x)+.005)/.0055)**2)*.0024
    d=d-np.where(y<-.06,lip*g(x,.030),0)
    d=d+np.where(y<-.06,.0018*np.exp(-((ax-.036)/.005)**2-((z-1.543)/.007)**2),0) # corner dimple
    # mouth aperture
    ap=np.maximum(s-HU*g(x),-HL*g(x)-s)*.85
    ap=np.maximum(ap,ax-MW)
    cav=ell(p,(0,-.088,MZ-.005),(.034,.026,.020))
    d=smax(d,-smax(ap,np.maximum(y+.080,-.2-y),.002),.0032)
    d=smax(d,-cav,.002)
    # eye aperture
    lx=ax-EX
    ea=np.maximum((z-EZ)-zu(lx),zl(lx)-(z-EZ))*.8
    ea=np.maximum(ea,np.abs(lx)-.0235)
    d=smax(d,-np.maximum(ea,y+.085),.0022)
    d=np.maximum(d,-(e-(ER+.0004)))
    return np.maximum(d,1.385-z)
def yface(x,z):
    w=wx(z);return YC-(YC-yf(z))*np.maximum(1-np.minimum(np.abs(x)/w,.985)**PW,1e-4)**(1/PW)
def fall(t,Lh): return np.exp(-(t/Lh)**2*1.0)
class Mouth:
    """re-poses the modelled (half-open) mouth with new aperture parameters"""
    def __init__(s,v):
        x,y,z=v.T;s.v=v;s.x=x
        q=z-zm(x);gg=g(x);top=HU*gg;bot=-HL*gg
        s.side=np.where(q>(top+bot)/2,1,-1);s.inside=(q<top)&(q>bot)
        s.t=np.where(s.side>0,np.maximum(q-top,0),np.maximum(bot-q,0))
        s.m=ss(-.050,-.085,y)*(z<1.60)
    def pose(s,hu=0,hl=0,c=.0042,w=1.,up=0.,pw=.8,jaw=0.,fwd=0.):
        x=s.x;near=np.exp(-(s.t/.022)**2)
        xs=x*(1+(w-1)*near*np.exp(-(np.maximum(np.abs(x)-MW,0)/.016)**2))
        gg=np.maximum(1-(x/MW)**2,0)**pw
        cz=(c-.0042)*np.minimum((x/MW)**2,1.35)*np.exp(-(np.maximum(np.abs(x)-MW*1.05,0)/.017)**2)
        Lu,Ll=.013,.030
        base_z=zm(x)+(cz+up)*np.exp(-(s.t/.026)**2)
        z=np.where(s.side>0,base_z+s.t+hu*gg*fall(s.t,Lu),
                   base_z-s.t-hl*gg*fall(s.t,Ll)-jaw*ss(0,.022,s.t)*ss(.075,.03,np.abs(x)))
        z0=np.where(s.side>0,zm(x)+s.t,zm(x)-s.t)
        out=np.stack([xs,s.v[:,1]+np.clip(yface(xs,np.clip(z,1.482,1.72))-yface(x,np.clip(z0,1.482,1.72)),-.012,.012)*near*(s.v[:,1]<-.07)-fwd*near*gg,z],1)
        return s.v+(out-s.v)*s.m[:,None]
def lids(v,close_u,close_l,side):
    """shift lids of eye on side (+1/-1). close_u 0..1 moves upper lid to the closed line, negative opens wider"""
    x,y,z=v.T;lx=side*x-EX;dz=z-EZ
    U=zu(lx);Lw=zl(lx);line=-.0085*np.maximum(1-(lx/.0235)**2,0)**.7+.0015*np.clip(lx/.0235,-1,1)
    mask=ss(-.055,-.078,y)*np.exp(-(np.maximum(np.abs(lx)-.0235,0)/.006)**2)*(side*x>.004)
    up=dz>(U+Lw)/2
    t=np.where(up,np.maximum(dz-U,0),np.maximum(Lw-dz,0))
    f=np.exp(-(t/.0135)**2)
    ndz=np.where(up,dz-close_u*(U-line)*f,dz+close_l*(line-Lw)*f)
    nv=v.copy();nv[:,2]=z+(ndz-dz)*mask
    dx,dzz=nv[:,0]-side*EX,nv[:,2]-EZ;r=ER+.0024
    fr=np.sqrt(np.maximum(r*r-dx*dx-dzz*dzz,0));ys=EYE_Y-fr
    ed=np.exp(-(t/.010)**2)
    ny=np.where((fr>0)&(mask>.02)&(y<EYE_Y+.004),np.minimum(nv[:,1],ys+(1-ed)*0),nv[:,1])
    # original offset of the vertex from the lid sphere is kept so rims stay thick
    nv[:,1]=y+(ny-y)*np.clip(mask*1.5,0,1)*min(1,abs(close_u)*3+abs(close_l)*3)
    if close_u>=1: # upper lid overlaps the lower one so no sliver shows
        o=np.exp(-(t/.004)**2)*up*mask;nv[:,2]-=.0017*o;nv[:,1]-=.0008*o
    return nv
SHAPES={}
def morphs(v,mouth=None):
    """v: neutral vertices. returns dict name->displacement"""
    M={}
    if mouth is not None:
        b=mouth.pose()
        def add(n,**k): M[n]=mouth.pose(**k)-b
        add('jawOpen',hu=.0035,hl=.0215,jaw=.011)
        add('mouthFunnel',hu=.0050,hl=.0100,w=.70,fwd=.002,pw=.55,c=.001)
        add('mouthPucker',w=.66,fwd=.004,c=.001)
        sm=mouth.pose(c=.0125,w=1.17,up=-.0008)-b
        x=mouth.x
        ck=np.exp(-((np.abs(x)-.045)/.016)**2-((mouth.v[:,2]-1.562)/.015)**2)*mouth.m
        sm[:,1]-=ck*.0035;sm[:,2]+=ck*.0025
        fr=mouth.pose(c=-.0035,w=.97)-b
        for n,d in(('mouthSmile',sm),('mouthFrown',fr)):
            M[n+'Left']=d*ss(-.008,.008,x)[:,None];M[n+'Right']=d*ss(.008,-.008,x)[:,None]
    for n,s in(('Left',1),('Right',-1)):
        M['eyeBlink'+n]=lids(v,1.02,1.0,s)-v
        M['eyeSquint'+n]=lids(v,.30,.42,s)-v
        M['eyeWide'+n]=lids(v,-.13,-.06,s)-v
    return M
def brow_morph(v):
    x,y,z=v.T;M={};ax=np.abs(x);inn=ss(.050,.018,ax);out=ss(.025,.055,ax)
    def D(dz,dx=0):
        d=np.zeros_like(v);d[:,2]=dz;d[:,0]=dx
        nz=np.clip(z+dz,1.48,1.72);d[:,1]=yface(x+dx,nz)-yface(x,z);return d
    M['browInnerUp']=D(.0085*inn)
    for n,s in(('Left',1),('Right',-1)):
        m=(s*x>0)
        M['browDown'+n]=D((-.0070*inn-.0018)*m,-s*.0028*inn*m)
        M['browOuterUp'+n]=D((.0080*(.45+.55*out))*m)
    return M
