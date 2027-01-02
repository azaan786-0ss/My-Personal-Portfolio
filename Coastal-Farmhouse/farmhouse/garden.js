import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {group,shapes} from './exterior.js';

// A compact instance buffer for each repeated shape. Seeded planting is stable on reload.
function scatter(parent,name,geometry,shadow=true){
  const transforms=[],colors=[],obj=new T.Object3D();
  function place(x,y,z,w,h,d,color,yaw=0,lean=0,tilt=0){
    obj.position.set(x,y,z);
    obj.scale.set(w,h,d);
    obj.rotation.set(tilt,yaw,lean,'YXZ');
    obj.updateMatrix();
    transforms.push(obj.matrix.clone());
    colors.push(new T.Color(color));
  }
  function finish(){
    const mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({
      roughness:.91,side:T.DoubleSide
    }),transforms.length);
    mesh.name=name;
    transforms.forEach((m,i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,colors[i])});
    mesh.receiveShadow=true;mesh.castShadow=shadow;
    parent.add(mesh);
  }
  return {place,finish};
}

function leafShape(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([
    0,0,0, -.48,.35,.046, 0,.39,.12, .48,.35,.046,
    -.39,.73,.20, 0,.75,.26, .39,.73,.20, 0,1,.48
  ],3));
  g.setIndex([0,2,1,0,3,2,1,2,4,4,2,5,2,3,5,5,3,6,4,5,7,5,6,7]);
  g.computeVertexNormals();
  return g;
}

function outline(points){
  return new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
}
function patch(batch,points,y,color){
  batch.push(new T.ShapeGeometry(outline(points),18).rotateX(-Math.PI/2).translate(0,y,0),color);
}
function arc(cx,cz,r,from,to){
  return Array.from({length:9},(_,i)=>{
    const a=from+(to-from)*i/8;
    return [cx+r*Math.cos(a),cz+r*Math.sin(a)];
  });
}
function border(batch,points,height,depth,color){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i];
    const length=Math.hypot(x-u,z-v);
    if(length<.001)continue;
    batch.push(new T.BoxGeometry(length+.023,height,depth)
      .rotateY(-Math.atan2(v-z,u-x)).translate((x+u)/2,height/2,(z+v)/2),color);
  }
}

export function addGarden(model){
  const p=model.userData.dimensions;
  const L=-p.width/2,R=-L,F=p.depth/2,P=L+p.porchLeft,Q=P+p.porchWidth;
  const B=F+p.porchDepth;
  const stepX=model.getObjectByName('Structure').userData.openings.Front[1].center+.259;
  const stepZ=B+.012+.34*(Math.max(2,Math.ceil(p.floorHeight/.17))-1);
  const left=stepX-1.16,right=stepX+1.16;
  const garden=group(model,'Garden');
  const beds=group(garden,'FlowerBeds'),path=group(garden,'Walkway');
  let seed=372;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(rand()*a.length)];
  const soil=shapes(beds,'MulchAndEdging'),paving=shapes(path,'EntryPavers');
  const brown=0x694834;
  const pi=Math.PI;
  const westEdge=[[L-.055,-F+1.27],[L-.99,-F+1.27],
    ...arc(L-.72,-F+1.54,.27,-pi/2,-pi),...arc(L-.42,F+.42,.57,pi,pi/2),
    ...arc(P-1.25,F+1.49,.5,-pi/2,0),...arc(P-.23,B+.21,.52,pi,pi/2),
    ...arc(left-.29,B+.65,.29,pi/2,0),[left,B]];
  const eastEdge=[[right,B],...arc(right+.23,B+.49,.23,pi,pi/2),
    ...arc(Q-.07,B+.16,.56,pi/2,0),...arc(Q+1.03,F+1.61,.54,pi,pi*1.5),
    ...arc(R+.12,F+.39,.68,pi/2,0),...arc(R+.44,-F+.47,.36,0,-pi/2),[R,-F+.11]];
  const west=[...westEdge,[P,B],[P,F],[L,F],[L,-F+1.27]];
  const east=[...eastEdge,[R,F],[Q,F],[Q,B]];
  for(const [poly,edge] of [[west,westEdge],[east,eastEdge]]){
    patch(soil,poly,.038,brown);border(soil,edge,.086,.054,0x855b39);
  }
  soil.finish();
  const bark=scatter(beds,'Bark',new T.IcosahedronGeometry(1,0),false);
  for(const polygon of [west,east]){
    const minX=Math.min(...polygon.map(v=>v[0])),maxX=Math.max(...polygon.map(v=>v[0]));
    for(let i=0;i<4200;i++){
      const x=minX+rand()*(maxX-minX),z=-F+rand()*(B+F+1);
      let inside=false;
      for(let a=0,b=polygon.length-1;a<polygon.length;b=a++){
        const [u,v]=polygon[a],[r,t]=polygon[b];
        if((v>z)!==(t>z)&&x<(r-u)*(z-v)/(t-v)+u)inside=!inside;
      }
      if(inside)bark.place(x,.041,z,.014+.029*rand(),.008,.014,pick([0x422e20,0x805331,0x8a6241,0x523b2a]),rand()*pi);
    }
  }
  bark.finish();
  for(let row=0;row<3;row++)for(let i=-1;i<=1;i++){
    const x=stepX+i*.606+row*.031,z=stepZ+.256+row*.469;
    paving.push(new RoundedBoxGeometry(.577,.056,.437,2,.014).translate(x,.038,z),
      pick([0xdac9af,0xc9b69e,0xd1c2ae]));
  }
  paving.finish();
  const leaves=scatter(beds,'Grasses',leafShape());
  const foliage=scatter(beds,'Shrubs',new T.IcosahedronGeometry(1,0));
  const flowers=scatter(beds,'Blossoms',new T.IcosahedronGeometry(1,0),false);
  const stones=scatter(beds,'Fieldstones',new T.DodecahedronGeometry(1,0));
  function grass(x,z,size){
    for(let i=0;i<84;i++){
      const a=rand()*pi*2,r=rand()*.147*size;
      const h=size*(.23+.41*rand());
      leaves.place(x+r*Math.sin(a),.046,z+r*Math.cos(a),.015+.022*rand(),h,h*.9,
        pick([0x567035,0x718936,0xa1a647,0xc6b763,0x8e933e]),a,rand()*.34-.17,rand()*.55);
    }
  }
  function shrub(x,z,size,bloom=0){
    const palette=bloom?[0x405f27,0x527833,0x6b8737,0x466925]:[0x506642,0x648251,0x76864f,0x4e7141];
    for(let j=0;j<96;j++){
      const a=rand()*pi*2,r=Math.sqrt(rand())*.94,hh=Math.sqrt(1-r*r);
      const u=x+Math.cos(a)*size*r,v=z+Math.sin(a)*size*r;
      const y=.061+size*(.56*hh+rand()*.22);
      const s=size*(.145+rand()*.193);
      foliage.place(u,y,v,s,s*1.09,s,pick(palette),a);
      if(bloom&&j%4===0){
        const cy=y+s*1.11;
        for(let k=0;k<5;k++){
          const angle=k*1.257;
          flowers.place(u+.024*Math.cos(angle),cy,v+.024*Math.sin(angle),.021,.017,.02,bloom);
        }
        flowers.place(u,cy+.008,v,.018,.018,.018,0xe79225);
      }
    }
  }
  for(const [x,z,s] of [[L-.53,F-.46,.94],[L+.47,F+.53,1.09],[P-1.42,F+.56,1.36],
    [P-.36,B+.24,.73],[Q+.67,F+.49,.82],[Q-.53,B+.34,.67],[right+.2,B+.24,.57],
    [L-.51,-F+3.56,.59],[R+.38,F-2.3,.92]])grass(x,z,s);
  for(const [x,z,s,c] of [[L-.51,-F+2,.445,0xf7bf32],[L-.52,-F+2.68,.35,0xffcf43],
    [L-.54,F-1.58,.31],[L-.46,F+.27,.265],[L+1.18,F+.41,.245],
    [P-.39,B-.36,.338,0xffedbc],[P-.83,F+.77,.218],[L+1.69,F+.72,.172,0xffd16c],[left-.38,B+.36,.19],[right+.66,B+.31,.279],
    [Q-.15,B+.26,.26,0xb2a0d5],[Q+.92,F+.47,.389,0xf5aa54],[R-.17,F+.51,.43,0xffd28c],
    [R+.33,F-.38,.41,0xf5a63b],[R+.4,F-1.36,.29],[R+.39,-F+.84,.345,0xffe0a1]])shrub(x,z,s,c);
  for(let i=0;i<12;i++)stones.place(right+.23+i*.142,.067,B+.681+.033*rand(),.097,.061+rand()*.033,.082,
    pick([0xb9a489,0x978878,0xcfbfa3]),rand());
  leaves.finish();foliage.finish();flowers.finish();stones.finish();

  return garden;
}
