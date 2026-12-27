import numpy as np
d45=np.array([.70711,0,-.70711])
S=np.array([.180,.008,1.362]);E_=S+.250*d45+np.array([0,.010,0]);W=E_+.232*d45+np.array([0,-.012,0])
HX=(W-E_)/np.linalg.norm(W-E_);HY=np.array([0,-1.,0]);HY=HY-(HY@HX)*HX;HY/=np.linalg.norm(HY);HZ=np.cross(HX,HY) # palm normal
def hp(a,b,c=0): return W+HX*a+HY*b+HZ*c
FING={ # base(x,y), yaw deg, segment lengths, radii
 'Index':((.086,.0300),7,(.036,.025,.020),(.0102,.0084)),'Middle':((.090,.0098),1.5,(.039,.027,.021),(.0104,.0086)),
 'Ring':((.087,-.0104),-5,(.036,.025,.020),(.0100,.0083)),'Pinky':((.079,-.0292),-13,(.029,.020,.017),(.0090,.0075))}
J={'Hips':((0,0,.93),None),'Spine':((0,.005,1.02),'Hips'),'Spine1':((0,.008,1.13),'Spine'),'Spine2':((0,.010,1.24),'Spine1'),'Neck':((0,.018,1.425),'Spine2'),'Head':((0,.004,1.520),'Neck'),
 'LeftEye':((.0370,-.0800,1.604),'Head')}
L_={'LeftShoulder':((.045,.010,1.392),'Spine2'),'LeftArm':(S,'LeftShoulder'),'LeftForeArm':(E_,'LeftArm'),'LeftHand':(W,'LeftForeArm'),
 'LeftUpLeg':((.088,.005,.875),'Hips'),'LeftLeg':((.110,-.006,.495),'LeftUpLeg'),'LeftFoot':((.128,.014,.105),'LeftLeg'),'LeftToeBase':((.152,-.098,.030),'LeftFoot')}
SEG={}
for n,((bx,by),yaw,ls,rs) in FING.items():
    a=np.radians(yaw);pos=np.array([bx,by,0.]);par='LeftHand';pts=[hp(*pos)]
    for i,l in enumerate(ls):
        cu=np.radians((4,9,14)[i]);L_[f'LeftHand{n}{i+1}']=(hp(*pos),par);par=f'LeftHand{n}{i+1}'
        pos=pos+l*np.array([np.cos(a)*np.cos(cu),np.sin(a)*np.cos(cu),np.sin(cu)]);pts.append(hp(*pos))
    SEG[n]=(pts,rs)
pos=np.array([.020,.030,.006]);par='LeftHand';pts=[hp(*pos)]
for i,(l,yaw) in enumerate(((.040,48),(.033,34),(.026,26))):
    a=np.radians(yaw);L_[f'LeftHandThumb{i+1}']=(hp(*pos),par);par=f'LeftHandThumb{i+1}'
    pos=pos+l*np.array([np.cos(a),np.sin(a),.12]);pts.append(hp(*pos))
SEG['Thumb']=(pts,(.0135,.0096))
J.update(L_)
for k,(p,q) in list(J.items()):
    if k.startswith('Left'): p=np.array(p,float);J['Right'+k[4:]]=(p*[-1,1,1],q.replace('Left','Right') if q else q)
J={k:(np.array(p,float),q) for k,(p,q) in J.items()}
