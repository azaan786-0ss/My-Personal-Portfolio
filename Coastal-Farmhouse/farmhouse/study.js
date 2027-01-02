import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// A small removable set behind the two corner panes. The GLB stays exterior-only.
export function createStudy({width,depth,floorHeight}){
  const study=new T.Group();
  study.name='Study';
  study.position.set(-width/2,floorHeight,depth/2);
  const pieces=[];
  function add(g,color){
    const geo=g.toNonIndexed(),c=new T.Color(color);
    const a=new Float32Array(geo.attributes.position.count*3);
    for(let i=0;i<a.length;i+=3)c.toArray(a,i);
    geo.setAttribute('color',new T.BufferAttribute(a,3));
    pieces.push(geo);
    g.dispose();
  }
  function block(x,y,z,w,h,d,color,rotation=0){
    add(new T.BoxGeometry(w,h,d).rotateY(rotation).translate(x,y,z),color);
  }
  const oak=0x916337,dark=0x272b2a;
  block(1.55,1.41,-3.43,2.8,2.82,.06,0xac8964);
  block(2.96,1.41,-1.79,.06,2.82,3.26,0x947658);
  block(1.55,2.83,-1.78,2.8,.05,3.26,0x8a6746);
  block(1.55,.014,-1.78,2.8,.026,3.26,0x735038);
  // Books and recesses in the back wall.
  for(const x of [1.65,2.86])block(x,1.2,-3.21,.055,2.4,.34,oak);
  for(let i=0;i<=6;i++){
    block(2.25,.08+i*.38,-3.21,1.2,.05,.35,oak);
    if(i===6)continue;
    for(let j=0;j<11;j++){
      const b=(j*13+i*7)%19;
      if(b<6)continue;
      const hh=.13+b*.009;
      block(1.75+j*.1,.105+i*.38+hh/2,-3.19,.084,hh,.23,
        [0x674330,0x294246,0xceab78,0x56402c,0x535337][b%5]);
    }
  }
  block(.87,.825,-1.9,1.22,.085,2.02,0xc18b50);
  for(const x of [.34,1.4])for(const z of [-1.04,-2.8])block(x,.4,z,.07,.8,.07,dark);
  block(.91,1.05,-2.13,.075,.38,.076,dark);
  block(.91,1.32,-2.13,.88,.52,.06,0x171c20,-.64);
  block(.886,1.33,-2.097,.815,.44,.016,0x214854,-.64);
  block(.98,.888,-1.72,.61,.031,.19,0x3c3832,-.64);
  block(1.91,.51,-1.73,.58,.12,.59,dark);
  block(2.15,.96,-1.73,.13,.94,.61,0x242423);
  block(1.91,.26,-1.73,.09,.52,.09,dark);
  for(const z of [-2.01,-1.45])block(1.92,.75,z,.48,.07,.06,dark);
  block(.41,1.15,-2.69,.03,.62,.03,dark);
  block(.55,1.46,-2.69,.3,.03,.028,dark);
  add(new T.CylinderGeometry(.074,.158,.14,18).translate(.69,1.405,-2.69),0x363123);
  block(1.41,1.13,-3.16,.04,2.24,.04,oak);
  const shade=new T.Mesh(new T.CylinderGeometry(.18,.216,.26,24),new T.MeshBasicMaterial({color:0xffde95}));
  shade.position.set(1.41,1.9,-3.16);
  const light=new T.PointLight(0xffbb62,3.8,3.25);
  light.position.set(1.37,1.78,-2.91);
  const mesh=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true}));
  pieces.forEach(g=>g.dispose());
  study.add(mesh,light,shade);
  return study;
}
