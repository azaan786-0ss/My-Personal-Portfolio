import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Metres. Origin is ground level beneath the house centre. Front faces +Z.
export const defaults = Object.freeze({
  width: 9.6, depth: 6.6, floorHeight: 0.30,
  porchWidth: 4.8, porchDepth: 1.8, porchLeft: 3,
  bayWidth: 5.6, bayDepth: 3.2
});

export function createFoundation(options = {}) {
  const p = {...defaults, ...options};
  for (const key of Object.keys(defaults)) {
    if (!Number.isFinite(p[key]) || p[key] < 0 || (p[key] === 0 && key !== 'porchLeft'))
      throw new RangeError('Invalid dimension: ' + key);
  }
  if (p.porchLeft + p.porchWidth > p.width + 1e-9 || p.bayWidth > p.width)
    throw new RangeError('Porch and bay must fit along the house width.');
  const root = new T.Group();
  root.name = 'FarmhouseBase';
  root.userData.dimensions = p;
  const {width:w, depth:d, floorHeight:h} = p;
  const left = -w/2, front = d/2;
  const material = color => new T.MeshStandardMaterial({color, roughness:0.93});
  function part(parent, name, shape, mat, x,y,z) {
    const mesh = new T.Mesh(shape, mat);
    mesh.name = name;
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  function anchor(name,x,y,z) {
    const g = new T.Group();
    g.name = name; g.position.set(x,y,z); root.add(g);
    return g;
  }
  // Attach future walls at the finished floor datum.
  anchor('FloorOrigin',0,h,0);
  part(root,'ConcreteBase',new RoundedBoxGeometry(w,h,d,2,0.018),
       material(0xd5cdc0),0,h/2,0);
  const porch = anchor('FrontPorch',left+p.porchLeft+p.porchWidth/2,0,front+p.porchDepth/2);
  const bay = anchor('RearCarport',left+p.bayWidth/2,0,-front-p.bayDepth/2);
  // Seeded gravel uses one instanced draw per bed. No external textures.
  let seed=42;
  function random() {
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  function bed(group,a,b,color) {
    part(group,'GravelBed',new T.BoxGeometry(a,.04,b),material(color),0,-.012,0);
    const count=Math.ceil(a*b*160);
    const stones=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),material(0xffffff),count);
    const obj=new T.Object3D();
    stones.name='Gravel';
    for(let i=0;i<count;i++){
      obj.position.set((random()-.5)*Math.max(0,a-.1),.008,(random()-.5)*Math.max(0,b-.1));
      obj.rotation.set(0,random()*Math.PI,.1);
      obj.scale.set(.014+random()*.035,.005+random()*.011,.012+random()*.025);
      obj.updateMatrix();
      stones.setMatrixAt(i,obj.matrix);
      stones.setColorAt(i,new T.Color(color).multiplyScalar(.52+random()*.85));
    }
    stones.receiveShadow=true;
    group.add(stones);
  }
  bed(porch,p.porchWidth,p.porchDepth,0xc59b70);
  bed(bay,p.bayWidth,p.bayDepth,0xa29c90);
  const stakes=material(0xb47742), cord=material(0xffeab6);
  const a=p.porchWidth/2,b=p.porchDepth/2;
  for(const side of [-1,1]){
    for(const end of [-1,1]){
      part(porch,'SurveyStake',new T.BoxGeometry(.05,.26,.05),stakes,side*a,.13,end*b+.026);
    }
    part(porch,'SideString',new T.BoxGeometry(.007,.007,2*b),cord,side*a,.2,.026);
  }
  part(porch,'FrontString',new T.BoxGeometry(2*a,.007,.007),cord,0,.2,b+.026);
  return root;
}

export function disposeFoundation(root) {
  root.removeFromParent();
  const materials=new Set();
  root.traverse(obj=>{
    if (!obj.isMesh) return;
    obj.geometry.dispose();
    if (obj.isInstancedMesh) obj.dispose();
    materials.add(obj.material);
  });
  materials.forEach(mat=>mat.dispose());
}
