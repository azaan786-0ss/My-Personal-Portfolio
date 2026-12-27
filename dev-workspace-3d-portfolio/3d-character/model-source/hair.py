from sd import *
from head import base,ell
import pickle,time
t0=time.time()
C=np.array([0,.000,1.662])
def Rd(d): # shell radius along unit dir (...,3)
    rx,ry=.137,.143;rz=np.where(d[...,2]>0,.136,.160)
    ry=np.where(d[...,1]<0,.146,.146)
    q=np.sqrt((d[...,0]/rx)**2+(d[...,1]/ry)**2+(d[...,2]/rz)**2);r=1/q
    # pull in toward the nape
    low=ss(-.25,-.95,d[...,2]);return r*(1-.10*low)
def sph(az,el,l=1.):
    a,e=np.radians(az),np.radians(el);d=np.stack([np.sin(a)*np.cos(e),-np.cos(a)*np.cos(e),np.sin(e)],-1)
    return C+d*(Rd(d)*np.asarray(l))[...,None]
def scr(px,py,l): # neutral-expression crop pixel -> point on the front of the shell
    x=(px-265)*.000947;z=1.80-(py-22)*.000947
    lo,hi=0.,.25
    for _ in range(40): # march y so that point sits on the shell scaled by l
        m=(lo+hi)/2;p=np.array([x,-m,z])-C;r=np.linalg.norm(p)
        if r<Rd(p/r)*l:lo=m
        else:hi=m
    return np.array([x,-lo,z])
V=[];F=[];COL=[];off=0
K=18
def section(gro,K):
    a=np.linspace(0,2*np.pi,K,endpoint=False);c,s=np.cos(a),np.sin(a)
    x=np.sign(c)*np.abs(c)**.85;y=np.where(s>0,np.abs(s)**.9*1.,-np.abs(s)*.55)
    y=y-gro*np.where(s>.2,.5+.5*np.cos(x*11),0)
    return np.stack([x,y],1)
deep=srgb('#241318');dk=srgb('#33201f');br=srgb('#5b3828');hl=srgb('#91603f')
rng=np.random.default_rng(7)
def lock(P,w,th,brown=0.,n=22,root=.45,peak=.45,twist=0.,gro=.16,tipw=.03,K=16):
    global off
    P=np.array(P);path=bez(P,n);t=np.linspace(0,1,n)
    T=np.gradient(path,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)
    O=path-C;O/=np.linalg.norm(O,axis=1,keepdims=True)
    N=O-(O*T).sum(1,keepdims=True)*T
    # tips that point outward make O parallel to T: fall back on transported frame
    ln=np.linalg.norm(N,axis=1);N/=np.maximum(ln,1e-6)[:,None]
    for i in range(1,n):
        pv=N[i-1]-(N[i-1]@T[i])*T[i];pv/=np.linalg.norm(pv);b=np.clip((ln[i]-.25)/.4,0,1)*.7+.05;q=N[i]*b+pv*(1-b);q-=(q@T[i])*T[i];N[i]=q/np.linalg.norm(q)
    U=np.cross(T,N);tw=np.radians(twist)*(t-.3)
    U,N=U*np.cos(tw)[:,None]+N*np.sin(tw)[:,None],N*np.cos(tw)[:,None]-U*np.sin(tw)[:,None]
    pr=np.where(t<peak,root+(1-root)*np.sin(np.clip(t/peak,0,1)*np.pi/2),tipw+(1-tipw)*np.cos(np.clip((t-peak)/(1-peak),0,1)*np.pi/2)**.8)
    prof=section(gro,K);v,f=tube(path,U,N,prof,w*pr,th*pr**.85)
    s=np.repeat(t,K);s=np.r_[s,0,1];across=np.r_[np.tile(prof[:,0],n),0,0]
    m=brown*np.sin(np.pi*np.clip(s*.95+.06,0,1))**.8
    c=deep*(1-ss(0,.35,s))[:,None]+dk*ss(0,.35,s)[:,None]
    c=c*(1-m[:,None])+br*m[:,None]
    h=(m*np.exp(-((across-.1)/.45)**2)*.55)[:,None];c=c*(1-h)+hl*h
    c=c*(1-.34*np.cos(across*11)**2)[:,None]*(1+rng.uniform(-.10,.10))
    V.append(v);F.append(f+off);COL.append(c);off+=len(v)
S=scr
# --- quiff: fan of big S-curves growing from the hairline (pixel coords on the neutral head)
lock([S(262,163,.79),S(222,146,.96),S(186,112,1.05),S(200,66,1.06),S(248,44,1.05),S(292,52,1.07),S(306,72,1.09)],.0215,.0165,.85,26,.42,.42)
lock([S(270,165,.79),S(240,140,1.00),S(228,104,1.10),S(258,72,1.11),S(306,64,1.09),S(338,82,1.12),S(340,104,1.13)],.0205,.0165,1.,26,.42,.42)
lock([S(278,165,.79),S(262,138,1.03),S(268,106,1.13),S(306,86,1.13),S(350,92,1.11),S(374,118,1.13),S(370,140,1.12)],.0200,.0160,1.,26,.42,.42)
lock([S(288,164,.80),S(284,142,1.02),S(306,120,1.11),S(344,116,1.10),S(374,138,1.09),S(384,170,1.08),S(372,192,1.08)],.0185,.0155,.95,26,.45,.42)
lock([S(300,164,.80),S(306,150,.98),S(332,142,1.04),S(358,152,1.03),S(368,182,1.02),S(358,206,1.02)],.0165,.0140,.75,22,.5,.42)
# left sweep (viewer left)
lock([S(254,163,.80),S(214,158,.98),S(176,142,1.06),S(152,112,1.07),S(152,84,1.10),S(166,66,1.14)],.0195,.0155,.55,24,.45,.42)
lock([S(240,162,.80),S(204,168,.95),S(164,164,1.03),S(130,142,1.06),S(112,112,1.09),S(112,92,1.14)],.0190,.0150,.70,24,.5,.45)
lock([S(222,166,.80),S(190,180,.92),S(154,182,1.0),S(122,166,1.04),S(100,140,1.08),S(94,120,1.13)],.0175,.0140,.35,22,.5,.45)
lock([S(204,172,.80),S(180,194,.90),S(150,200,.98),S(120,190,1.02),S(98,172,1.07),S(88,156,1.12)],.0160,.0130,.2,22,.5,.45)
# crown: long locks tucked under the quiff, flowing back over the top
def top(x,y,l):
    d=np.array([x,y,0.]);lo,hi=0.,.3
    for _ in range(40):
        m=(lo+hi)/2;p=np.array([x,y,m]);q=np.linalg.norm(p)
        if q<Rd(p/q)*l:lo=m
        else:hi=m
    return C+np.array([x,y,lo])
for y0,y1,n,xm,w,b in((-.112,.000,9,.100,.0170,.40),(-.070,.045,10,.118,.0170,.32),(-.025,.070,9,.112,.0170,.22)):
    for j in range(n):
        x0=-xm+2*xm*(j+rng.uniform(-.15,.15))/(n-1);sw=.016*np.sin(j*1.9+y0*40)+.010
        pts=[]
        for t,l in((0,.90),(.25,1.01),(.55,1.045),(.8,1.04),(1.,1.06)):
            y=y0+(y1-y0)*t;x=x0*(1+.05*t)+sw*np.sin(np.pi*t*1.15);R=.128;q=np.hypot(x,y)
            if q>R:x,y=x*R/q,y*R/q
            pts.append(top(x,y,l))
        lock(pts,w*rng.uniform(.93,1.07),.0135,b+.08*rng.random(),16,.5,.45,rng.uniform(-8,8),K=12)
# rows of overlapping locks: sides sweep back with flicked tips, the back falls down in staggered shingles
rows=[(66,9,.0190,46),(50,12,.0185,46),(35,14,.0180,46),(20,15,.0172,44),(5,16,.0165,42),(-10,15,.0155,38),(-23,13,.0140,32),(-35,11,.0120,24)]
for ri,(el,n,w,ln) in enumerate(rows):
    lo,hi=(62,298) if el>-10 else ((86,274) if el>-22 else (108,252))
    if el>60: lo,hi=95,265
    elif el>45: lo,hi=70,290
    for j in range(n+1-ri%2):
        az=lo+(hi-lo)*(j+(.5 if ri%2 else 0))/n+rng.uniform(-2.5,2.5)
        e=el+rng.uniform(-3,3);back=ss(100,150,min(az,360-az));sg=np.sign(180-az)
        # side: backwards & slightly down; back: down with a gentle alternating sway
        dr=np.array([sg*(1-back)*.95+back*(.16*sg+rng.uniform(-.13,.13)),-(.40+.60*back)]);dr/=np.linalg.norm(dr)
        k=1/max(np.cos(np.radians(e-ln*.25)),.42);L0=ln*rng.uniform(.95,1.12);cv=(-1)**j*rng.uniform(2,6);flick=(.045+.05*rng.random())*(1-back*.8)
        pts=[]
        for t,l in((0,.90),(.28,.995),(.55,1.035),(.8,1.035+flick*.25),(1.,1.015+flick)):
            pts.append(sph(az+(dr[0]*L0*t*k+cv*k*.6*np.sin(np.pi*t*1.2)),max(e+dr[1]*L0*t+9*max(t-.6,0)/.4*(1-back),-72),l*(1-.015*(ri>5))-.004*rng.random()))
        lock(pts,w*rng.uniform(.95,1.08),.0130,.10+.12*rng.random(),14,.62,.45,rng.uniform(-6,6),K=11)
# --- undercap: scalp-hugging volume incl. sideburns and nape
def region(p):
    x,y,z=p;ax=np.abs(x)
    front=1.672+.10*ss(.045,.085,ax)*0-(ax>.0)*.012*ss(.035,.075,ax)
    line=np.where(y<-.062,front,0)
    zmin=np.interp(y,[-.075,-.066,-.050,-.034,-.030,-.004,.018,.035,.07,.14],[1.664,1.625,1.575,1.590,1.605,1.606,1.585,1.520,1.492,1.490])
    zmin=np.where(y<-.075,front,zmin);return zmin-z
def capv(p):
    d=[p[i]-C[i] for i in range(3)];r=np.maximum(L(*d),1e-6);u=np.stack([q/r for q in d],-1)
    shell=(r-Rd(u)*(.93))*.9
    b=base(p);thick=.0045+.05*ss(1.60,1.68,p[2])+.022*ss(-.02,.06,p[1])
    return smax(np.maximum(shell,b-thick),region(p)*.8,.006)
cv,cf,cn=solid(capv,(-.16,-.17,1.46),(.16,.17,1.82),.003,3500)
cc=np.broadcast_to(srgb('#231316'),(len(cv),3))
v=np.concatenate(V);f=np.concatenate(F);c=np.concatenate(COL)
P=[dict(name='Hair',v=v,f=f,n=vnormals(v,f),col=c,mat='Hair',morph={},bone='Head',uv=None),dict(name='HairCap',v=cv,f=cf,n=cn,col=cc.copy(),mat='Hair',morph={},bone='Head',uv=None)]
pickle.dump(P,open('p_hair.pkl','wb'));print(len(f),len(cf),time.time()-t0)
