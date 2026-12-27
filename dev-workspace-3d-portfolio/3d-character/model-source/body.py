from sd import *
from rig import *
import pickle,sys,time
t0=time.time()
def P(name,v,f,n,col,mat,w): return dict(name=name,v=v,f=f,n=n,col=np.broadcast_to(col,(len(v),3)).copy(),mat=mat,morph={},w=w,uv=None)
def loft(p,wx,yfr,yb,pw=2.5):
    x,y,z=p;a=wx(z);f=yfr(z);b=yb(z);c=(f+b)/2;d=(b-f)/2
    q=((np.abs(x)/a)**pw+(np.abs(y-c)/d)**pw+1e-12)**(1/pw);return (q-1)*np.minimum(a,d)*1.05
zs=[.86,.885,.93,.98,1.05,1.12,1.20,1.28,1.34,1.40]
jw=I(zs,[.180,.179,.173,.163,.151,.149,.155,.164,.166,.150]);jf=I(zs,[-.128,-.127,-.125,-.122,-.120,-.122,-.126,-.125,-.1165,-.099]);jb=I(zs,[.134,.132,.126,.115,.105,.107,.117,.124,.119,.095])
A=lambda q:(np.abs(q[0]),q[1],q[2])
def torso(p,o=0.):
    q=A(p);d=loft(p,jw,jf,jb);d=smax(d,p[2]-1.392,.06)
    d=smin(d,cap(q,(0,.012,1.385),(.150,.009,1.3635),.074,.0585),.050)
    d=smin(d,cap(p,(0,.016,1.40),(0,.012,1.452),.088,.0745),.040);return d-o
def armd(p,o=0.):
    q=A(p);t1=capt(q,S,E_);t2=capt(q,E_,W)
    u=cap(q,S,E_,.0625,.0535);l=cap(q,E_,W,.0535,.0440);d=smin(u,l,.012)
    s=L(q[0]-S[0],q[1]-S[1],q[2]-S[2]);h=q[0]*.70711-q[2]*.70711
    # soft sleeve folds around the elbow and above the cuff
    a=((q[0]-S[0])-(q[2]-S[2]))*.70711;ph=(q[0]+q[2])*30+q[1]*26
    fr=.5-.5*np.tanh(q[1]/.03);d=d-.0024*np.exp(-((a-.245)/.040)**2)*np.sin(a*105+ph*1.5)*(.25+.75*fr)-.0014*np.exp(-((a-.415)/.030)**2)*np.sin(a*150-ph*1.6)
    return d-o
def body(p,o=0.): return smin(torso(p,o),armd(p,o),.030)
op=I([.86,.885,.905,.93,.979,1.045,1.137,1.283,1.40,1.47],[.190,.172,.152,.136,.113,.087,.063,.058,.060,.062])
axis_a=((q:=S*0)+S)
def along(p): q=A(p);return ((q[0]-S[0])-(q[2]-S[2]))*.70711
CUFF=.250+.232-.030
def neckhole(p): return L(p[0],p[1]-.006)-.060
def jacket(p):
    x,y,z=p;d=body(p)
    ax=np.abs(x);front=np.maximum(ax-op(z),y-.0)              # opening
    d=smax(d,-front,.0045)
    d=smax(d,(.888+.010*ss(0,.13,y))-z,.005)                   # hem
    d=smax(d,z-(1.462+.32*(y-.02)),.006)                        # neck line, lower at the front
    arm=along(p)-CUFF
    return smax(d,np.where(ax>.30,arm,-1.),.005)
def sweater(p,o=-.0105): return torso(p,o)
def pseg(px,pz,poly):
    """signed distance to a 2D polygon"""
    d=np.full(np.shape(px),1e9);s=np.ones(np.shape(px));n=len(poly);j=n-1
    for i in range(n):
        ex,ez=poly[j][0]-poly[i][0],poly[j][1]-poly[i][1];wx_,wz=px-poly[i][0],pz-poly[i][1]
        t=np.clip((wx_*ex+wz*ez)/(ex*ex+ez*ez),0,1);d=np.minimum(d,(wx_-ex*t)**2+(wz-ez*t)**2)
        c1=pz>=poly[i][1];c2=pz<poly[j][1];c3=ex*wz>ez*wx_
        s=np.where((c1&c2&c3)|(~c1&~c2&~c3),-s,s);j=i
    return s*np.sqrt(d)
LAP=[(.0600,1.095),(.0400,1.20),(.0400,1.50),(.1000,1.50),(.1120,1.4120),(.1060,1.3800),(.1330,1.3840),(.1310,1.345),(.1140,1.24),(.0880,1.150),(.0690,1.098)]
def lapel(p):
    x,y,z=p;ax=np.abs(x);s=body(p)
    pf=np.maximum(pseg(ax,z,LAP),y-.012)
    pf=smax(pf,op(z)-.0045-ax,.003)
    pb=np.maximum(L(x,y-.012,(z-1.455)*1.6)-.1160,-(y+.012))
    reg=np.minimum(pf,pb)
    d=smax(s-.0062,reg*.9,.0035)
    d=np.maximum(d,-s-.012);d=smax(d,z-(1.470+.32*(y-.02)),.005)
    return d
def groove(p): # notch line between collar and lapel
    return 0
# ---- weights
def tors_w(z):
    e=[1.0,1.085,1.195,1.415];h=[.05,.06,.07,.02];n=['Hips','Spine','Spine1','Spine2','Neck'];c=[np.ones_like(z)]+[ss(a-b,a+b,z) for a,b in zip(e,h)]+[np.zeros_like(z)]
    return {n[i]:c[i]-c[i+1] for i in range(5)}
def upper_w(v,neck=False):
    p=[v[:,i] for i in range(3)];z=v[:,2];w=tors_w(z if neck else np.minimum(z,1.39));side=np.where(v[:,0]>0,1,-1)
    dt=torso(p);da=armd(p);a=along(p);wa=ss(-.030,.050,dt-da)*ss(-.055,.045,a)
    q=A(p);sh=ss(.075,.150,q[0])*ss(1.27,1.35,z)*(1-wa)*.75
    fo=ss(.250-.042,.250+.042,a);ha=ss(CUFF+.015,CUFF+.055,a)
    out={k:x*(1-wa)*(1-sh) for k,x in w.items()}
    for s,nm in((1,'Left'),(-1,'Right')):
        m=(side==s);out[nm+'Shoulder']=sh*(1-wa)*m if False else sh*m;out[nm+'Arm']=wa*(1-fo)*m;out[nm+'ForeArm']=wa*fo*(1-ha)*m;out[nm+'Hand']=wa*fo*ha*m
    return out
HIPJ,KNEE,ANK=J['LeftUpLeg'][0],J['LeftLeg'][0],J['LeftFoot'][0]
hz=[.74,.80,.87,.93,.99,1.03];hw=I(hz,[.140,.158,.168,.162,.151,.148]);hf=I(hz,[-.070,-.086,-.102,-.108,-.107,-.105]);hb=I(hz,[.075,.098,.117,.114,.102,.098])
def legd(p):
    q=A(p);up=cap(q,HIPJ+[-.002,.002,.0],KNEE,.0905,.0650);lo=cap(q,KNEE,ANK+[0,0,.0],.0655,.0525);d=smin(up,lo,.02)
    z=p[2];ph=q[0]*24+p[1]*22
    fr=.5-.5*np.tanh((p[1]-.0)/.03);d=d-.0022*np.exp(-((z-.515)/.045)**2)*np.sin(z*95+ph*1.9)*(.25+.75*fr)-.0026*np.exp(-((z-.180)/.040)**2)*np.sin(z*120-ph*2.2)*(.4+.6*(1-fr))
    return d
def pants(p):
    x,y,z=p;ax=np.abs(x);h=loft(p,hw,hf,hb,2.5);h=smax(h,.790-z,.05);d=smin(h,legd(p),.055)
    d=smax(d,.0055*0+.0045-ax-np.maximum(z-.800,0)*1.0,.008)          # inseam gap
    d=d-.0018*ss(.955,.958,z)*ss(.990,.987,z)                        # waistband
    d=d+.0016*np.exp(-(x/.0028)**2)*(y<0)*ss(.83,.86,z)*ss(.957,.95,z)   # fly
    # slanted pocket seam
    return smax(smax(d,z-.995,.004),.118+.10*np.clip(y,-.03,.05)-z,.005)
def pants_w(v):
    x,y,z=v.T;ax=np.abs(x);out={};h=ss(.80,.915,z+.35*(ax-.09)*(ax>.09)*0);kn=ss(.545,.445,z)
    s=ss(-.020,.020,x)
    out['Hips']=h
    for sg,nm in((s,'Left'),(1-s,'Right')):
        out[nm+'UpLeg']=(1-h)*(1-kn)*sg;out[nm+'Leg']=(1-h)*kn*sg
    return out
# ---- shoes (local u forward, w lateral)
TO=np.radians(11);FC=np.array([.129,.020,0])
def shl(p):
    q=A(p);dx,dy=q[0]-FC[0],q[1]-FC[1];fx,fy=np.sin(TO),-np.cos(TO);return dx*fx+dy*fy,dx*(-fy)+dy*fx,p[2]  # u forward, w outward
hwf=I([-.082,-.078,-.062,-.030,.03,.10,.155,.190,.208,.214],[.004,.019,.036,.0435,.0440,.0545,.0530,.0390,.0190,.004])
Hf=I([-.082,-.05,-.01,.04,.075,.115,.165,.20,.214],[.098,.112,.110,.103,.092,.076,.0655,.054,.044])
def foot2d(u,w,o=0.): 
    c=np.clip(u,-.080,.212);return L(np.maximum(np.abs(w-.004*ss(.05,.15,u))-hwf(c)-o,-1e3)*1.,0)*np.sign(np.abs(w-.004*ss(.05,.15,u))-hwf(c)-o)*.75
def sole(p):
    u,w,z=shl(p);sp=.012*ss(.13,.22,u)**2
    e=np.maximum(foot2d(u,w,.0025),np.maximum(u-.216,-.084-u))
    d=smax(e,np.maximum(z-.034-sp*.7,sp-z),.007)
    return d+.0014*np.exp(-((z-.0215-sp)/.0022)**2)
def shoe(p):
    u,w,z=shl(p);H=Hf(np.clip(u,-.082,.214));hw_=np.maximum(hwf(np.clip(u,-.082,.214)),.004)
    q=((np.abs(w-.004*ss(.05,.15,u))/hw_)**2.3+(np.maximum(z-.018,0)/(H-.018))**2.6+1e-9)**(1/2.45)
    d=(q-1)*np.minimum(hw_,.05)*.8
    d=smax(d,np.maximum(u-.2125,-.0805-u),.010);d=np.maximum(d,.016-z)
    tong=np.maximum(np.abs(w)-.022,np.maximum(.030-u,u-.122));                                  # raised lace panel
    d=d-.0030*ss(.004,-.004,tong)
    d=d-.0016*ss(-.050,-.054,u)*ss(.060,.066,z)                                               # heel tab
    d=d+.0016*np.exp(-((u-.138-3.*w*w)/.0022)**2)                                              # toe cap seam
    hole=L((u+.012)/1.20,w)-.0355;hole=np.maximum(hole,.075-z)
    return smax(d,-hole,.005)
def laces(p):
    u,w,z=shl(p);d=np.full(np.shape(u),1.)
    for uu in(.050,.068,.086,.104):
        zz=Hf(np.array(uu))+.0045;d=np.minimum(d,L(u-uu-.10*np.abs(w),z-(zz-14.*w*w))-.0036)
    return smax(d,np.abs(w)-.0235,.003)
def feet_w(v):
    q=[v[:,i] for i in range(3)];u=shl(q)[0];t=ss(.085,.135,u);o={}
    for s,nm in((1,'Left'),(-1,'Right')):m=(v[:,0]*s>0);o[nm+'Foot']=(1-t)*m;o[nm+'ToeBase']=t*m
    return o
def ankle(p):
    q=A(p);return np.maximum(cap(q,ANK+[0,0,-.05],ANK+[-.004,-.004,.10],.0335,.0360),.06-p[2])
# ---- turtleneck collar
TL=np.radians(17)
def ncoord(p):
    x,y,z=p;yy=y-.010;zz=z-1.430;h=zz*np.cos(TL)+(-yy)*-np.sin(TL)*-1*-1 if False else zz*np.cos(TL)-yy*np.sin(TL);r=L(x*1.0,(yy*np.cos(TL)+zz*np.sin(TL))/1.02);return r,h
def collar(p):
    r,h=ncoord(p);a=np.arctan2(p[0],-p[1]);wob=.0006*np.sin(a*3+.6)
    outer=smax(np.abs(r-.0610-.0020*np.sin(h*60))-.0075,np.maximum(h-.050-wob,-.026+wob-h),.0068)
    inner=smax(np.abs(r-.0585)-.0050,np.maximum(h-.03,-.040-h),.004)
    return outer
# ---- hands (left only, mirrored)
R_=np.stack([HX,HY,HZ])
def hloc(p):
    q=[p[i]-W[i] for i in range(3)];return [R_[i,0]*q[0]+R_[i,1]*q[1]+R_[i,2]*q[2] for i in range(3)]
def hand(p):
    l=hloc(p);x,y,z=l
    tx=np.clip(x/.09,0,1);hw_=.0285+.0095*ss(0,.7,tx);th=.0155-.0030*tx
    d=(( (np.abs(y+.0005)/hw_)**2.6+(np.abs(z-.001)/th)**2.6+1e-9)**(1/2.6)-1)*.0135
    d=smax(d,np.maximum(x-.089+6.5*(y-.006)**2,-.012-x),.012)
    d=smin(d,ell(l,(.034,.021,.0075),(.030,.0170,.0125)),.010)      # thumb muscle
    d=smin(d,ell(l,(.048,-.024,.0060),(.034,.0125,.0110)),.010)
    d=smin(d,cap(l,(-.075,0,0),(.012,0,0),.0275,.0255),.016)          # wrist
    fi=np.full(np.shape(x),1.)
    for n,(pts,rs) in SEG.items():
        k=len(pts)-1;fd=np.full(np.shape(x),1.);
        for i in range(k):
            ra=rs[0]+(rs[1]-rs[0])*i/k;rb=rs[0]+(rs[1]-rs[0])*(i+1)/k;fd=np.minimum(fd,cap(p,pts[i],pts[i+1]if i<k-1 else pts[i+1]-(pts[i+1]-pts[i])/np.linalg.norm(pts[i+1]-pts[i])*rb*.8,ra,rb))
        fi=np.minimum(fi,fd) if n!='Thumb' else fi
        if n=='Thumb':thumb=fd
    d=smin(d,fi,.0045);return smin(d,thumb,.009)
def hand_w(v):
    p=[v[:,i] for i in range(3)];l=hloc(p);w={};D={};
    bones=[];ds=[]
    for n,(pts,rs) in SEG.items():
        for i in range(3):bones.append(f'LeftHand{n}{i+1}');ds.append(cap(p,pts[i],pts[i+1],rs[0],rs[1]))
    ds=np.stack(ds,1);fing=np.arange(len(bones))//3;best=np.argmin(ds,1);fb=fing[best];names=list(SEG)
    W_=np.zeros((len(v),len(bones)+1))
    for fi,n in enumerate(names):
        pts=np.array(SEG[n][0]);m=fb==fi
        # continuous position along the finger chain
        a=[]
        seg=np.linalg.norm(np.diff(pts,axis=0),axis=1);cum=np.r_[0,np.cumsum(seg)]
        dirs=np.diff(pts,axis=0)/seg[:,None];s=np.zeros(m.sum());q=v[m];bd=np.full(m.sum(),9.)
        for i in range(3):
            t=np.clip(((q-pts[i])@dirs[i]),-.03 if i==0 else 0,seg[i] if i<2 else 9);dd=np.linalg.norm(q-pts[i]-t[:,None]*dirs[i],axis=1);u=dd<bd;s[u]=(cum[i]+t)[u];bd=np.minimum(bd,dd)
        b=.0075 if n!='Thumb' else .010;c0=ss(-b*1.4,b*.9,s);c1=ss(cum[1]-b,cum[1]+b,s);c2=ss(cum[2]-b,cum[2]+b,s)
        if n=='Thumb':c0=ss(-.012,.016,s)*ss(.012,.030,l[1][m])
        idx=np.where(m)[0];W_[idx,3*fi]=c0*(1-c1);W_[idx,3*fi+1]=c0*c1*(1-c2);W_[idx,3*fi+2]=c0*c1*c2;W_[idx,-1]=1-c0
    fo=ss(.004,-.024,l[0]);o={b:W_[:,i] for i,b in enumerate(bones)};o['LeftHand']=W_[:,-1]*(1-fo);o['LeftForeArm']=W_[:,-1]*fo
    return o
def mirror(p,nm):
    q=dict(p);q['name']=nm;q['v']=p['v']*[-1,1,1];q['n']=p['n']*[-1,1,1];q['f']=p['f'][:,::-1].copy();q['col']=p['col'].copy();q['w']={('Right'+k[4:] if k.startswith('Left') else 'Left'+k[5:] if k.startswith('Right') else k):x for k,x in p['w'].items()};return q
SUIT=srgb('#1f1b26');PNT=srgb('#1b1820');KN=srgb('#b9b2c8');SK=srgb('#eda57c')
def g_jacket():
    v,f,n=solid(jacket,(-.60,-.17,.86),(.60,.17,1.50),.0030,18000,keep=lambda v:(torso([v[:,i] for i in range(3)])>-.022)|(np.abs(v[:,0])>.17))
    return [P('Jacket',v,f,n,SUIT,'Suit',upper_w(v))]
def g_lapel():
    v,f,n=solid(lapel,(-.15,-.16,1.08),(.15,.14,1.50),.0021,7500,keep=lambda v:body([v[:,i] for i in range(3)])>-.0045)
    o=[P('Lapels',v,f,n,SUIT*1.06,'Suit',upper_w(v))]
    def flap(p):
        ax=np.abs(p[0]);b=body(p);l=(p[2]-(1.012-.16*(ax-.14)));e=smax(np.abs(ax-.141)-.0230,np.abs(l)-.0115,.004)
        return np.maximum(smax(b-.0034,e+.0,.0026),-b-.006)
    v,f,n=solid(flap,(-.18,-.14,.985),(.18,.04,1.04),.0016,1500,keep=lambda v:(body([v[:,i] for i in range(3)])>-.003)&(v[:,1]<0));o.append(P('Pockets',v,f,n,SUIT*1.04,'Suit',upper_w(v)))
    def button(p):
        X=-.0985;q=[p[0]-X,p[1],p[2]-1.045];b=body(p);r=L(q[0],q[2]);d=smax(r-.0088,np.abs(b-.002)-.0030,.0016);d=smax(d,-(np.maximum(np.abs(r-.0050)-.0010,-(b-.0035))),.0006)
        return d
    v,f,n=solid(button,(-.115,-.14,1.03),(-.082,-.08,1.06),.0009,900);o.append(P('Button',v,f,n,srgb('#1c1822'),'Watch',upper_w(v)));return o
def g_knit():
    def sw(p):
        d=smax(sweater(p),np.maximum(.968-p[2],p[2]-1.425),.004);hem=ss(.992,.990,p[2]);a=np.arctan2(p[0],-p[1])
        return d-.0016*hem+.0010*np.exp(-((p[2]-.991)/.0016)**2)-.0014*np.sin(p[2]*70+np.abs(p[0])*30)*ss(1.10,1.00,p[2])*ss(.985,1.0,p[2])
    v,f,n=solid(sw,(-.18,-.14,.95),(.18,.14,1.44),.0030,6500,keep=lambda v:v[:,1]<.03)
    o=[P('Sweater',v,f,n,KN,'Knit',upper_w(v,True))]
    v,f,n=solid(collar,(-.085,-.10,1.36),(.085,.11,1.51),.0021,5000);z=v[:,2]
    w=ss(1.395,1.425,z);t=upper_w(v,True);t={'Spine2':1-w,'Neck':w};o.append(P('Collar',v,f,n,KN,'Knit',t));return o
def g_pants():
    v,f,n=solid(pants,(-.22,-.15,.10),(.22,.15,1.01),.0034,9500);o=[P('Trousers',v,f,n,PNT,'Pants',pants_w(v))]
    v,f,n=solid(ankle,(-.18,-.04,.05),(.18,.08,.22),.003,900);o.append(P('Ankles',v,f,n,SK,'Skin',{k.replace('ToeBase','Foot'):x for k,x in {nm+'Foot':(v[:,0]*s>0)*1. for s,nm in((1,'Left'),(-1,'Right'))}.items()}));return o
def g_shoe():
    WH=srgb('#f1eef6');o=[]
    v,f,n=solid(shoe,(.06,-.21,-.005),(.24,.12,.13),.0020,5200,keep=None);o.append(P('ShoeLeft',v,f,n,WH,'Shoe',feet_w(v)))
    v,f,n=solid(sole,(.06,-.22,-.005),(.25,.13,.055),.0020,2200);o.append(P('SoleLeft',v,f,n,srgb('#fbfaff'),'Sole',feet_w(v)))
    v,f,n=solid(laces,(.10,-.12,.06),(.19,-.0,.125),.0014,1300);o.append(P('LacesLeft',v,f,n,srgb('#ffffff'),'Shoe',feet_w(v)))
    return o+[mirror(p,p['name'].replace('Left','Right')) for p in o]
def g_hand():
    lo=W-.10;v,f,n=solid(hand,(W[0]-.075,W[1]-.105,W[2]-.175),(W[0]+.20,W[1]+.07,W[2]+.075),.00135,7500)
    l=hloc([v[:,i] for i in range(3)]);c=np.broadcast_to(SK,(len(v),3)).copy();red=srgb('#dd6f55')
    tip=np.zeros(len(v))
    for nn,(pts,rs) in SEG.items(): tip=np.maximum(tip,np.exp(-(np.linalg.norm(v-pts[-1],axis=1)/.016)**2)*.45); tip=np.maximum(tip,np.exp(-(np.linalg.norm(v-pts[1],axis=1)/.012)**2)*.16)
    c=c*(1-tip[:,None])+red*tip[:,None];p=P('HandLeft',v,f,n,c,'Skin',hand_w(v));o=[p,mirror(p,'HandRight')]
    def band(q):
        x,y,z=hloc(q);r=L(y,z);return smax(np.abs(r-.0288)-.0026,np.abs(x+.0225)-.0098,.002)
    def face(q):
        x,y,z=hloc(q);return smax(smax(np.abs(x+.0225)-.0155,np.abs(y)-.0140,.007),np.abs(z+.0320)-.0048,.003)
    def scr_(q):
        x,y,z=hloc(q);return smax(smax(np.abs(x+.0225)-.0128,np.abs(y)-.0113,.005),np.abs(z+.0364)-.0011,.0006)
    a,b=(W[0]-.075,W[1]-.05,W[2]-.045),(W[0]+.045,W[1]+.05,W[2]+.075);fw=lambda v:{'LeftForeArm':np.ones(len(v))}
    for nm,fn,t,cc in(('WatchBand',band,1600,'#2b2733'),('WatchCase',face,1400,'#3a3644'),('WatchScreen',scr_,500,'#0b0a12')):
        v,f,n=solid(fn,a,b,.0011,t);o.append(P(nm,v,f,n,srgb(cc),'Watch',fw(v)))
    return o
if __name__=='__main__':
    k=sys.argv[1];o=globals()['g_'+k]();pickle.dump(o,open(f'p_{k}.pkl','wb'));print(k,{p['name']:len(p['f']) for p in o},round(time.time()-t0,1))
