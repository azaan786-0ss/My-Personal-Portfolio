import numpy as np
from scipy.interpolate import PchipInterpolator
from skimage.measure import marching_cubes
def L(*a): return np.sqrt(sum(x*x for x in a))
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def capt(p,a,b):
    a=np.array(a,float);b=np.array(b,float);d=b-a
    return np.clip(((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1]+(p[2]-a[2])*d[2])/(d@d),0,1)
def cap(p,a,b,ra,rb):
    t=capt(p,a,b)
    return L(*[p[i]-a[i]-t*(b[i]-a[i]) for i in range(3)])-(ra+(rb-ra)*t)
def ell(p,c,r,R=None):
    q=[p[i]-c[i] for i in range(3)]
    if R is not None: q=[R[0,i]*q[0]+R[1,i]*q[1]+R[2,i]*q[2] for i in range(3)]
    k0=L(*[q[i]/r[i] for i in range(3)]); k1=L(*[q[i]/r[i]**2 for i in range(3)])
    return k0*(k0-1)/np.maximum(k1,1e-9)
def I(xs,ys):
    f=PchipInterpolator(xs,ys,extrapolate=False); xs=np.array(xs);ys=np.array(ys)
    return lambda x: f(np.clip(x,xs[0],xs[-1]))
def rot(axis,deg):
    a=np.radians(deg);c,s=np.cos(a),np.sin(a);i={'x':0,'y':1,'z':2}[axis]
    R=np.eye(3);j,k=(i+1)%3,(i+2)%3;R[j,j]=c;R[k,k]=c;R[j,k]=-s;R[k,j]=s;return R
def grid_mesh(f,lo,hi,h,B=8):
    lo=np.array(lo,float);n=np.ceil((np.array(hi)-lo)/h/B).astype(int)*B
    c=[lo[i]+(np.arange(n[i]//B)+.5)*B*h for i in range(3)]
    G=np.meshgrid(*c,indexing='ij');v=f([g.ravel() for g in G]).reshape(G[0].shape)
    V=np.repeat(np.repeat(np.repeat(v,B,0),B,1),B,2)
    near=np.argwhere(np.abs(v)<B*h*1.9)
    off=np.stack(np.meshgrid(*[np.arange(B)]*3,indexing='ij'),-1).reshape(-1,3)
    for s in range(0,len(near),1500):
        idx=(near[s:s+1500,None]*B+off).reshape(-1,3)
        V[idx[:,0],idx[:,1],idx[:,2]]=f([lo[i]+idx[:,i]*h for i in range(3)])
    v,fc,_,_=marching_cubes(V.astype(np.float32),0,spacing=(h,)*3)
    return v.astype(float)+lo,fc[:,::-1].copy()
def normals(f,v,e=4e-4):
    p=[v[:,i] for i in range(3)];g=[]
    for i in range(3):
        a=list(p);b=list(p);a[i]=p[i]+e;b[i]=p[i]-e;g.append(f(a)-f(b))
    g=np.stack(g,1);return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-12)
def fix_wind(v,f,n):
    fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    if (fn*n[f].mean(1)).sum()<0: f=f[:,::-1].copy()
    return f
def simplify(v,f,target):
    import fast_simplification as fs
    if len(f)<=target: return v,f
    a,b=fs.simplify(v.astype(np.float32),f.astype(np.int32),1-target/len(f),agg=3)
    return a.astype(float),b.astype(int)
def compact(v,f,keep):
    m=keep[f].all(1);f=f[m];u,inv=np.unique(f,return_inverse=True);return v[u],inv.reshape(-1,3),u
def solid(f,lo,hi,h,target,keep=None):
    v,fc=grid_mesh(f,lo,hi,h)
    if keep is not None: v,fc,_=compact(v,fc,keep(v))
    v,fc=simplify(v,fc,target);n=normals(f,v);return v,fix_wind(v,fc,n),n
def srgb(h):
    h=h.lstrip('#');c=np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])
    return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def vnormals(v,f):
    fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);n=np.zeros_like(v)
    for i in range(3): np.add.at(n,f[:,i],fn)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
def tube(path,U,N,prof,wu,wn,closed=False,caps=True):
    """sweep 2D profile (k,2) along path (m,3); U,N frames (m,3); wu,wn half sizes (m,)"""
    m,k=len(path),len(prof)
    v=(path[:,None]+U[:,None]*(prof[None,:,:1]*np.reshape(wu,(-1,1,1)))+N[:,None]*(prof[None,:,1:]*np.reshape(wn,(-1,1,1)))).reshape(-1,3)
    fs=[]
    for i in range(m if closed else m-1):
        i2=(i+1)%m;a=i*k+np.arange(k);b=i*k+(np.arange(k)+1)%k;c=i2*k+np.arange(k);d=i2*k+(np.arange(k)+1)%k
        fs+=[np.stack([a,b,d],1),np.stack([a,d,c],1)]
    if caps and not closed:
        for e,o in((0,1),(m-1,-1)):
            v=np.vstack([v,path[e]]);ci=len(v)-1;a=e*k+np.arange(k);b=e*k+(np.arange(k)+1)%k
            fs.append(np.stack([a,np.full(k,ci),b][::1] if o==1 else [b,np.full(k,ci),a],1))
    f=np.concatenate(fs)
    # outward winding by signed volume
    if np.einsum('ij,ij->i',v[f[:,0]]-v.mean(0),np.cross(v[f[:,1]]-v.mean(0),v[f[:,2]]-v.mean(0))).sum()<0:f=f[:,::-1]
    return v,f.copy()
def bez(P,n):
    """Catmull-Rom through points"""
    from scipy.interpolate import CubicSpline
    P=np.array(P,float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[:,:3],axis=0),axis=1)**.7)]
    return CubicSpline(d/d[-1],P)(np.linspace(0,1,n))
