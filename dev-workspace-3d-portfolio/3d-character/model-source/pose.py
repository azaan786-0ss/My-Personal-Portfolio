import numpy as np
from rig import J
from scipy.spatial.transform import Rotation as Rt
def E(x=0,y=0,z=0): return Rt.from_euler('xyz',[x,y,z],degrees=True).as_matrix()  # x: pitch(+ = bow forward), y: roll, z: yaw(+ = to character's left)
def nrm(a): a=np.asarray(a,float);return a/np.linalg.norm(a)
def frame(x,z):
    x=nrm(x);z=np.asarray(z,float);z=nrm(z-(z@x)*x);return np.stack([x,np.cross(z,x),z],1)
P={k:v[0] for k,v in J.items()};PAR={k:v[1] for k,v in J.items()}
ORDER=[];
def _o():
    left=list(J)
    while left:
        for k in list(left):
            if PAR[k] is None or PAR[k] in ORDER:ORDER.append(k);left.remove(k)
_o()
def ax(a,v): return Rt.from_rotvec(np.radians(a)*nrm(v)).as_matrix()
class Pose:
    def __init__(s): s.D={k:np.eye(3) for k in J};s.hip=np.zeros(3);s.W={};s.X={}
    def fk(s,upto=None):
        for k in ORDER:
            q=PAR[k]
            if q is None:s.W[k]=s.D[k];s.X[k]=P[k]+s.hip
            else:s.W[k]=s.W[q]@s.D[k];s.X[k]=s.X[q]+s.W[q]@(P[k]-P[q])
        return s
    def setw(s,k,R): s.D[k]=s.W[PAR[k]].T@R;s.fk()
    def arm(s,side,wrist,pole,fdir,palm,local=None,twist=.5):
        """side L/R; wrist target in world, or in the frame of bone `local`"""
        sg=1 if side=='L' else -1;n='Left' if side=='L' else 'Right';s.fk()
        wrist,pole,fdir,palm=[np.asarray(a,float) for a in(wrist,pole,fdir,palm)]
        if local: R,x0=s.W[local],s.X[local];wrist=x0+R@(wrist-P[local]);pole=R@pole;fdir=R@fdir;palm=R@palm
        A,F,H=n+'Arm',n+'ForeArm',n+'Hand';a=np.linalg.norm(P[F]-P[A]);b=np.linalg.norm(P[H]-P[F]);S=s.X[A];d=wrist-S;D=np.linalg.norm(d);D2=min(D,(a+b)*.998);u=d/D
        c=(a*a+D2*D2-b*b)/(2*a*D2);p=nrm(pole-(pole@u)*u);el=S+u*a*c+p*a*np.sqrt(max(1-c*c,0));wr=S+u*D2
        du,df=nrm(el-S),nrm(wr-el);nn=np.cross(du,df)
        r_u,r_f=nrm(P[F]-P[A]),nrm(P[H]-P[F]);n0=np.cross(r_u,[0,-1.,0])
        s.setw(A,frame(du,nn)@frame(r_u,n0).T);Rf=frame(df,nn)@frame(r_f,n0).T
        from rig import HX,HZ
        m=np.array([sg,1,1.]);hx,hz=HX*m,HZ*m
        Rh=frame(fdir,palm)@frame(hx,hz).T
        # share the wrist twist with the forearm
        rel=Rt.from_matrix(Rf.T@Rh).as_quat();t=rel[:3]@r_f;ang=2*np.degrees(np.arctan2(t,rel[3]));ang=(ang+180)%360-180
        s.setw(F,Rf@ax(np.clip(ang*twist,-75,75),r_f));s.setw(H,Rh);return s
    def fingers(s,side,curl=(12,12,12,12),thumb=(8,0),spread=0):
        from rig import HX,HY,HZ
        sg=1 if side=='L' else -1;n='Left' if side=='L' else 'Right';m=np.array([sg,1,1.])
        axis=np.cross(HX,HZ)*m*sg;hz=HZ*m   # rotation HX -> HZ (towards palm)
        for f,c,sp in zip(('Index','Middle','Ring','Pinky'),curl,(1,.15,-.7,-1.5)):
            c=np.broadcast_to(c,3) if np.ndim(c) else np.array([c*.9,c*1.1,c*.8])
            for i in range(3):
                R=ax(c[i],axis)
                if i==0:R=ax(-sg*spread*sp*-1,hz)@R
                s.D[f'{n}Hand{f}{i+1}']=R
        for i,c in enumerate((thumb[0]*.6,thumb[0],thumb[0])): s.D[f'{n}HandThumb{i+1}']=ax(c,np.cross(HX,HZ)*m*sg)@(ax(sg*thumb[1],hz) if i==0 else np.eye(3))
        return s
    def leg(s,side,ankle,yaw=0,pitch=0,toe=0,knee=(0,-1,0)):
        n='Left' if side=='L' else 'Right';s.fk();A,F,H=n+'UpLeg',n+'Leg',n+'Foot'
        a=np.linalg.norm(P[F]-P[A]);b=np.linalg.norm(P[H]-P[F]);S=s.X[A];d=np.asarray(ankle,float)-S;D=np.linalg.norm(d);D2=min(D,(a+b)*.9995);u=d/D
        c=np.clip((a*a+D2*D2-b*b)/(2*a*D2),-1,1);k=np.asarray(knee,float);p=nrm(k-(k@u)*u);kn=S+u*a*c+p*a*np.sqrt(max(1-c*c,0));an=S+u*D2
        ru,rf=nrm(P[F]-P[A]),nrm(P[H]-P[F]);s.setw(A,frame(kn-S,-k)@frame(ru,[0,1.,0]).T);s.setw(F,frame(an-kn,-k)@frame(rf,[0,1.,0]).T)
        s.setw(H,E(0,0,yaw)@E(pitch));s.D[n+'ToeBase']=E(toe);s.fk();return s
sin=lambda t,ph=0:np.sin(2*np.pi*(t+ph));cos=lambda t,ph=0:np.cos(2*np.pi*(t+ph))
AL,AR=P['LeftFoot'],P['RightFoot']
def stance(p,wide=.012,yawL=0,yawR=0):
    p.leg('L',AL+[wide,0,0],yawL,knee=(.22,-1,0));p.leg('R',AR-[wide,0,0],yawR,knee=(-.22,-1,0))
def spine(p,x=0,y=0,z=0):
    for b,f in(('Spine',.3),('Spine1',.35),('Spine2',.35)):p.D[b]=E(x*f,y*f,z*f)
def head(p,x=0,y=0,z=0): p.D['Neck']=E(x*.35,y*.35,z*.35);p.D['Head']=E(x*.65,y*.65,z*.65)
def pocket(p,side,b=0):
    s=1 if side=='L' else -1
    p.arm(side,(s*.180,-.098,.982+b*.002),(s*1,.42,-.10),(-s*.42,.54,-.76),(-s*.22,.80,.42))
    p.fingers(side,(20,20,20,20),(-16,16))
def shoulders(p,b,up=(0,0)):
    p.D['LeftShoulder']=E(0,-.9*b-up[0],0);p.D['RightShoulder']=E(0,.9*b+up[1],0)
def idle(t):
    p=Pose();b=sin(t);p.hip=np.array([.006*sin(t*1,.1),.0,-.004-.0022*b]);p.D['Hips']=E(0,.8*sin(t,.1),0)
    spine(p,-1.0-1.1*b,-.8*sin(t,.1),0);shoulders(p,b);head(p,.6*b+1,1.2*sin(t,.2),1.5*sin(t,.35));stance(p);pocket(p,'L',b);pocket(p,'R',b);return p
def wave(t):
    p=Pose();b=sin(t);w=sin(t*3);p.hip=np.array([.012,0,-.005-.002*b]);p.D['Hips']=E(0,1.2,0)
    spine(p,-1-.8*b,-3.0,-3);shoulders(p,b,(0,11));head(p,1,-4+1.0*sin(t*3,.1),-3);stance(p);pocket(p,'L',b)
    a=np.radians(14*w);el=np.array([-.402,-.045,1.300]);dr=np.array([np.sin(a)*1.+.06,-.12,np.cos(a)])
    p.arm('R',el+.232*nrm(dr),(-.6,-.0,-1.),nrm(dr+np.array([np.sin(a)*.45,-.02,0])),(0.10,-1,0),twist=.6);p.fingers('R',(3,2,3,5),(-14,-14),5);return p
def presenting(t):
    p=Pose();b=sin(t);g=sin(t,.1);p.hip=np.array([.010,0,-.006-.002*b]);p.D['Hips']=E(0,0,7)
    spine(p,-1-.8*b,1.5,13+1.5*g);shoulders(p,b,(5,0));head(p,1+.8*sin(t*2),-1,13+5*sin(t,.3));stance(p,.012,8,2)
    p.arm('L',(.545+.012*g,-.265-.02*g,1.245+.022*b),(.15,.35,-1),(.80,-.42,.34+.10*b),(-.15,-.12,1.),twist=.6);p.fingers('L',(7,11,15,19),(-12,-8),4)
    p.arm('R',(-.075,-.225,1.050+.008*b),(-1,.30,-.25),(.92,-.12,.10),(.10,.62,.75),twist=.5);p.fingers('R',(16,20,24,28),(0,-6));return p
def coding(t):
    p=Pose();b=sin(t);p.hip=np.array([0,.02,-.006-.002*b]);spine(p,7-.8*b,0,1.2*sin(t,.2));p.D['Hips']=E(2);shoulders(p,b,(1,1));head(p,13+1.5*sin(t,.4),0,3.5*sin(t,.15));stance(p)
    for s,sd,ph in((1,'L',0),(-1,'R',.37)):
        tap=lambda k,o:max(0,np.sin(2*np.pi*(t*k+o+ph)))**3
        p.arm(sd,(s*(.105+.010*sin(t*2,ph)),-.262+.006*sin(t*3,ph),1.072+.004*sin(t*4,ph)),(s*1,.55,-.75),(-s*.30,-.95,-.10),(0,-.10,-1),twist=.5)
        p.fingers(sd,tuple((14+15*tap(k,o),24+18*tap(k,o+.1),12) for k,o in((6,0),(5,.3),(7,.55),(4,.8))),(10+8*tap(5,.5),4))
    return p
def thinking(t):
    p=Pose();b=sin(t);p.hip=np.array([-.010,0,-.006-.002*b]);p.D['Hips']=E(0,-1,-3);spine(p,2-.8*b,2,-5);shoulders(p,b,(2,4));head(p,-3+1.8*sin(t,.25),4+1.*sin(t),12+3*sin(t,.4));stance(p)
    p.arm('L',(-.105,-.215,1.150+.002*b),(1,.10,-.45),(-.93,.06,.16),(0,1,.10),twist=.5);p.fingers('L',(26,30,32,34),(6,-4))
    hp=P['Head']
    p.arm('R',(-.052,-.205,1.392),(-.45,-.25,-1),(.42,.10,.90),(.50,.84,-.10),local='Head',twist=.5)
    tp=5*max(0,sin(t*2))
    p.fingers('R',((44+tp,52,26),(62,70,40),(68,76,40),(72,78,40)),(-10,-14));return p
def walking(t):
    p=Pose();c=cos(t);p.hip=np.array([.012*sin(t,.0),0,-.016+.014*np.cos(4*np.pi*(t-.28))]);p.D['Hips']=E(3,1.6*sin(t),7*c)
    spine(p,2,-1.5*sin(t),-13*c);shoulders(p,0);head(p,-3+.8*np.cos(4*np.pi*t),0,5*c)
    for sd,A,s,ph in(('L',AL,1,0.),('R',AR,-1,.5)):
        u=(t+ph)%1.;ST=.245;x=s*.082
        if u<.58:   # stance: front -> back
            k=u/.58;y=-ST+2*ST*k;z=.105;heel=np.clip((k-.62)/.38,0,1);toe_up=np.clip(1-k/.16,0,1);pitch=heel*36-toe_up*17;toe=-heel*27
            z+=.062*heel**1.25+.012*toe_up;y-=.020*heel
        else:
            k=(u-.58)/.42;e=k*k*(3-2*k);y=ST-.020-(2*ST-.020)*e;z=.105+.062*(1-k)**1.2+.075*np.sin(np.pi*k)**1.0+.012*k**3;pitch=36*(1-k)**1.3-17*k**2.2;toe=-27*(1-k)**3
        p.leg(sd,(x,.014+y,z),s*-5,pitch,toe,knee=(s*.10,-1,0))
        a=-c*s   # arm opposite to leg: left leg starts forward => left arm back
        fw=.235*(c*s)*-1
        p.arm(sd,(s*.262,-.020+fw*-1*1.0,.905+.080*max(fw,0)/.235+.012*max(-fw,0)/.235),(s*.55,1,-.05),(-s*.10,-.22+fw*-.9,-.97),(-s*1,.15,0),twist=.5);p.fingers(sd,(36,44,48,52),(20,-30))
    return p
def pointing(t):
    p=Pose();b=sin(t);tap=max(0,sin(t*2))**2;p.hip=np.array([.010,0,-.006-.002*b]);p.D['Hips']=E(0,0,5);spine(p,-1-.8*b,1,11);shoulders(p,b,(5,0));head(p,-4,-1,20+1.5*sin(t,.2));stance(p,.012,6,0);pocket(p,'R',b)
    p.arm('L',(.470+.030*tap,-.235-.030*tap,1.330+.022*tap),(.35,.25,-1),(.74,-.42,.50),(-.30,-.62,-.62) if False else (.25,-.35,-.85),twist=.6)
    p.fingers('L',((2,3,3),(70,88,46),(74,90,46),(76,90,46)),(40,-10));return p
CLIPS={'Idle':(idle,4.0),'Wave':(wave,2.4),'Presenting':(presenting,4.),'Coding':(coding,4.),'Thinking':(thinking,4.),'Walking':(walking,1.1),'Pointing':(pointing,3.)}
