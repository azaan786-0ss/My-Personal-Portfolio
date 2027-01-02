import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createFoundation} from './foundation.js';

export const structureDefaults = Object.freeze({
  wallHeight: 3.05, rise: 2.48, thickness: .16, overhang: .36, rafterSpacing: .80
});

// Opening centres along X for the front, along Z for the left end.
// All sill heights are relative to the top of the foundation.
export function layout(p, s) {
  const {width:w, depth:d, porchLeft, porchWidth} = p;
  const h = s.wallHeight;
  const door = -w/2 + porchLeft + porchWidth*.35;
  const hole = (name,center,width,sill,head) =>
    ({name,center,width,sill,head,lo:center-width/2,hi:center+width/2});
  return {
    Front: [
      hole('CornerFront',-w/2+1.23,1.94,.62,2.48),
      hole('Entry',door,1.06,0,2.38),
      hole('PorchWindow',door+2.57,1.24,1.03,2.38)
    ],
    Left: [
      hole('SideWindow',-d*.235,1.38,.94,2.26),
      hole('CornerReturn',d/2-1.14,1.86,.62,2.48),
      hole('Loft',0,.82,h+.32,h+1.57)
    ],
    Rear: [], Right: []
  };
}

function validate(p,s,openings) {
  for(const key of Object.keys(structureDefaults))
    if (!Number.isFinite(s[key]) || s[key]<=0) throw new RangeError('Invalid '+key);
  if (s.thickness<.1 || s.thickness>.2 || s.wallHeight<2.8 || s.rafterSpacing<.2)
    throw new RangeError('Check wall thickness (0.10–0.20), height (≥2.8) and rafter spacing (≥0.20).');
  for (const [side,holes] of Object.entries(openings)) {
    const end = side==='Left'||side==='Right';
    const half = end?p.depth/2:p.width/2-s.thickness;
    for (const a of holes) {
      const edge=Math.max(Math.abs(a.lo),Math.abs(a.hi));
      const limit=s.wallHeight+(end?s.rise*(1-edge/half):0);
      if(edge>half-.049 || a.head+.15>limit)
        throw new RangeError(a.name+' does not fit the wall. Adjust the footprint or opening layout.');
      for (const b of holes) if (a!==b && a.hi+.1>b.lo && b.hi+.1>a.lo &&
          a.head+.15>b.sill && b.head+.15>a.sill) throw new RangeError('Openings overlap on '+side);
    }
  }
}

// Batch timber by assembly to keep the complete frame to a few draw calls.
function batch(parent,name) {
  const pieces=[];
  function add(geometry,color){
    const g=geometry.index?geometry.toNonIndexed():geometry;
    const rgb=new T.Color(color), n=g.attributes.position.count;
    const colors=new Float32Array(n*3);
    // Darken inward-facing surfaces to show the recesses in flat elevations.
    const inner=rgb.clone().multiplyScalar(.47);
    for(let i=0;i<n;i++) {
      const interior=name!=='RoofFrame' && g.attributes.normal.getZ(i)<-.98;
      (interior?inner:rgb).toArray(colors,i*3);
    }
    g.setAttribute('color',new T.BufferAttribute(colors,3));
    pieces.push(g);
    if(g!==geometry) geometry.dispose();
  }
  function beam(x,y,z,a,b,c,color,angle=0){
    if(Math.min(a,b,c)<.00001) return;
    add(new T.BoxGeometry(a,b,c).rotateX(angle).translate(x,y,z),color);
  }
  function finish(){
    const mesh = new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true,roughness:.86}));
    mesh.name=name;
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);
    pieces.forEach(g=>g.dispose());
  }
  return {beam,add,finish};
}

export function createStructure(p, options={}) {
  const s={...structureDefaults,...options};
  const holes=layout(p,s);
  validate(p,s,holes);
  const root=new T.Group();
  root.name='Structure';
  root.userData={dimensions:s,openings:holes};
  const {wallHeight:h,rise,thickness:t,overhang,rafterSpacing}=s;
  const {width:w,depth:d}=p;
  const pitch=rise/(d/2), stud=.048, skin=.018;
  const oak=0xbf8752, pine=0xe2af76, endGrain=0xd19a60;
  function wall(name,length,x,z,rotation,gable) {
    const group=new T.Group();
    group.name=name+'Wall';
    group.position.set(x,0,z);
    group.rotation.y=rotation;
    root.add(group);
    const half=length/2, top=u=>h+(gable?rise-Math.abs(u)*pitch:0);
    const list=holes[name];
    const frame=batch(group,'Studs'+name);
    const face=batch(group,'Sheathing'+name);
    const timber=(u,y,a,b,c=pine)=>frame.beam(u,y,-t/2-skin/2,a,b,t-skin,c);
    // Divide into bays on both sides of every opening. Panels follow the gable slope.
    const breaks=[-half,0,half,...list.flatMap(o=>[o.lo,o.hi])];
    const n=Math.ceil(length/1.18);
    for(let i=1;i<n;i++) breaks.push(i*length/n-half);
    const edges=[...new Set(breaks)].sort((a,b)=>a-b);
    for(let i=1;i<edges.length;i++){
      const l=edges[i-1],r=edges[i],mid=(l+r)/2;
      if (r-l<.00001) continue;
      const cut=list.filter(o=>mid>o.lo&&mid<o.hi).sort((a,b)=>a.sill-b.sill);
      function panel(low,leftHigh,rightHigh){
        if(Math.max(leftHigh,rightHigh)<=low) return;
        const path=new T.Shape();
        path.moveTo(l,low);path.lineTo(r,low);path.lineTo(r,rightHigh);path.lineTo(l,leftHigh);path.closePath();
        const geo=new T.ExtrudeGeometry(path,{depth:skin,bevelEnabled:false}).translate(0,0,-skin);
        face.add(geo,[0xeee2cc,0xf2e6d0,0xeee1cb,0xf4e8d2][Math.floor((mid+half)*n/length)%4]);
      }
      let low=0;
      for(const o of cut){panel(low,o.sill,o.sill);low=o.head}
      panel(low,top(l),top(r));
      if(!cut.some(o=>o.sill===0)) timber(mid,stud/2,r-l,stud,oak);
    }
    timber(0,h-.055,length,.11,oak);
    const posts=[-half+stud/2,half-stud/2];
    for(const o of list) {
      posts.push(o.lo-stud/2,o.hi+stud/2);
      // Exposed timber bucks sit flush with the rough opening, ready for joinery.
      for(const side of [-1,1]) frame.beam(o.center+side*(o.width+.055)/2,
        (o.head+o.sill)/2,.012,.055,o.head-o.sill,.024,endGrain);
      frame.beam(o.center,o.head+.042,.012,o.width+.11,.084,.024,oak);
      if(o.sill)frame.beam(o.center,o.sill-.028,.016,o.width+.11,.056,.032,pine);
      timber(o.center,o.head+.065,o.width,.13,endGrain);
      if(o.sill) timber(o.center,o.sill-stud/2,o.width,stud,oak);
    }
    const count=Math.ceil(length/.58);
    for(let i=1;i<count;i++) {
      const u=i*length/count-half;
      if(posts.every(v=>Math.abs(u-v)>.072)) posts.push(u);
    }
    for(const u of posts){
      const cap=top(Math.abs(u)+stud/2);
      const gaps=[{lo:h-.11,hi:h}];
      for(const o of list) if(u>o.lo && u<o.hi) gaps.push({lo:o.sill-stud,hi:o.head+.13});
      let start=stud;
      for(const gap of gaps.sort((a,b)=>a.lo-b.lo)){
        if(gap.lo>start) timber(u,(start+gap.lo)/2,stud,gap.lo-start);
        start=Math.max(start,gap.hi);
      }
      if(cap>start) timber(u,(cap+start)/2,stud,cap-start);
    }
    frame.finish();face.finish();
  }
  wall('Front',w-2*t,0,d/2,0,false);
  wall('Rear',w-2*t,0,-d/2,Math.PI,false);
  wall('Left',d,-w/2,0,-Math.PI/2,true);
  wall('Right',d,w/2,0,Math.PI/2,true);

  const roof=batch(root,'RoofFrame');
  const angle=Math.atan(pitch), riseOffset=.085/Math.cos(angle);
  const run=d/2+overhang, span=w+.46;
  const pairs=Math.ceil(span/rafterSpacing);
  const ridge=h+rise;
  roof.beam(0,ridge-.015,0,span+.09,.29,.12,oak);
  for(const sign of [-1,1]){
    roof.beam(0,h-.068,sign*(d/2+.012),w,.14,.045,endGrain);
    for(let i=0;i<=pairs;i++){
      const x=span*(i/pairs-.5);
      roof.beam(x,ridge+riseOffset-run*pitch/2,sign*run/2,
        .092,.17,run/Math.cos(angle),i%2?pine:endGrain,sign*angle);
    }
  }
  for(let i=1;i<4;i++) roof.beam(w*(i/4-.5),h-.10,0,.108,.20,d-2*t,oak);
  roof.finish();
  root.userData.ridgeHeight=p.floorHeight+ridge;
  return root;
}

export function createFarmhouse(footprint={},structure={}) {
  const base=createFoundation(footprint);
  base.getObjectByName('FloorOrigin').add(createStructure(base.userData.dimensions,structure));
  return base;
}
