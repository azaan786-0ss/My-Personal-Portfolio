import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createFarmhouse} from './structure.js';

// All geometry is in metres. Mesh batches keep siding and solar cells inexpensive.
export function group(parent,name,x=0,y=0,z=0){
  const g=new T.Group();
  g.name=name;
  g.position.set(x,y,z);
  parent.add(g);
  return g;
}
export function shapes(parent,name,properties={}){
  const list=[];
  function push(geo,color){
    const g=geo.index?geo.toNonIndexed():geo;
    const c=new T.Color(color),n=g.attributes.position.count;
    const col=new Float32Array(n*3);
    for(let i=0;i<n;i++)c.toArray(col,i*3);
    g.setAttribute('color',new T.BufferAttribute(col,3));
    list.push(g);
    if(g!==geo)geo.dispose();
  }
  function box(x,y,z,w,h,d,color,angle=0){
    push(new T.BoxGeometry(w,h,d).rotateX(angle).translate(x,y,z),color);
  }
  function cylinder(x,y,z,r,h,color){
    push(new T.CylinderGeometry(r,r,h,16).translate(x,y,z),color);
  }
  function finish(){
    if(!list.length)return;
    const g=mergeGeometries(list);
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.78,...properties}));
    mesh.name=name;
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);
    list.forEach(piece=>piece.dispose());
    return mesh;
  }
  return {push,box,cylinder,finish};
}
const ivory=0xf6f3e9,white=0xfbfaf7,metal=0x434a55,ink=0x222934;
function quad(l,r,b,yl,yr,z,depth){
  const path=new T.Shape();
  path.moveTo(l,b);path.lineTo(r,b);path.lineTo(r,yr);path.lineTo(l,yl);path.closePath();
  return new T.ExtrudeGeometry(path,{depth,bevelEnabled:false}).translate(0,0,z);
}

function clad(parent,facade,from,to,cap,openings,cedar){
  const part=shapes(parent,facade+(cedar?'Boards':'Battens'));
  const count=Math.ceil((to-from)/(cedar ? .148 : .345)),dx=(to-from)/count;
  let seed=1237;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  // Clip both the siding and the relief at every sill, jamb, header and rake.
  function strips(l,r,fill){
    const cuts=[l,r,0,...openings.flatMap(o=>[o.lo,o.hi])].filter(x=>x>=l&&x<=r).sort((a,b)=>a-b);
    for(let i=1;i<cuts.length;i++){
      const a=cuts[i-1],b=cuts[i],mid=(a+b)/2;
      if(b-a<1e-6)continue;
      let y=0;
      for(const o of openings.filter(o=>mid>o.lo&&mid<o.hi).sort((a,b)=>a.sill-b.sill)){
        if(o.sill>y)fill(a,b,y,o.sill,o.sill);
        y=o.head;
      }
      fill(a,b,y,cap(a),cap(b));
    }
  }
  for(let i=0;i<count;i++){
    const x=from+dx*i;
    const tone=new T.Color(cedar?0xc38a59:ivory).multiplyScalar(cedar ? .75+.43*rand():1);
    strips(x,x+dx,(a,b,y,l,r)=>{
      part.push(quad(a,b,y,l,r,.002,.042),tone);
      if(!cedar)return;
      const H=Math.min(l,r)-y;
      // Fine, non-repeating grain marks lie on the outside of each plank.
      for(let j=0;j<Math.floor(H*3);j++){
        const u=a+rand()*(b-a),len=H*(.04+.32*rand()),start=y+(H-len)*rand();
        const width=Math.min(.002+rand()*.006,(b-a)*.08);
        const shape=new T.Shape();
        shape.moveTo(u,start);shape.lineTo(u+width,start+len*.43);shape.lineTo(u,start+len);
        part.push(new T.ShapeGeometry(shape).translate(0,0,.045),tone.clone().multiplyScalar(.54+.82*rand()));
      }
    });
    if(i>0)strips(x-(cedar ? .004 : .025),x+(cedar ? .004 : .025),(a,b,y,l,r)=>{
      part.push(quad(a,b,y,l,r,.044,cedar ? .002 : .024),cedar?0x805132:white);
    });
  }
  part.finish();
}

function windows(parent,list){
  for(const o of list){
    if(o.name==='Entry')continue;
    const w=o.width,h=o.head-o.sill;
    const unit=group(parent,o.name,o.center,o.sill+h/2);
    const trim=shapes(unit,'Casement');
    for(const side of [-1,1]){
      trim.box(side*w/2,0,.057,.104,h+.108,.111,ivory);
      trim.box(0,side*h/2,.057,w-.104,.104,.111,white);
      trim.box(side*(w/2-.066),0,.048,.029,h-.1,.062,0x84949a);
      trim.box(0,side*(h/2-.066),.048,w-.13,.029,.062,0x84949a);
    }
    trim.box(0,-h/2-.05,.085,w+.175,.045,.158,ivory);
    if(o.name!=='Loft'){
      const split=o.name==='CornerFront' ? .218:o.name==='CornerReturn'?-.218:0;
      trim.box(w*split,0,.057,.054,h-.1,.088,ivory);
    }
    trim.finish();
    const glass=shapes(unit,'Glass',{transparent:true,opacity:o.name.startsWith('Corner') ? .19 : .69,
      metalness:.09,roughness:.14,side:T.DoubleSide,depthWrite:false});
    glass.push(new T.PlaneGeometry(w-.13,h-.13).translate(0,0,.028),0x6b979f);
    const pane=glass.finish();
    pane.castShadow=false;
    const colors=pane.geometry.attributes.color;
    const positions=pane.geometry.attributes.position;
    for(let i=0;i<colors.count;i++){
      const c=new T.Color(positions.getY(i)>0?0x8fb6cd:0x23353d);
      colors.setXYZ(i,c.r,c.g,c.b);
    }
  }
}

function rooftop(root,s,w,d,columns){
  const roof=group(root,'MetalRoof'),equipment=group(root,'SolarEquipment');
  const pitch=s.rise/(d/2),ang=Math.atan(pitch),cos=Math.cos(ang);
  const run=d/2+s.overhang+.14,span=w+.84,slant=run/cos;
  const apex=s.wallHeight+s.rise+.23/cos;
  const trim=shapes(roof,'RidgeCap',{metalness:.22,roughness:.48});
  const capColors=[0x454c58,0x393f49];
  for(const sign of [-1,1]){
    const side=group(roof,sign===1?'FrontSlope':'RearSlope',0,apex,0);
    side.rotation.x=sign*ang;
    const sheet=shapes(side,'StandingSeam',{metalness:.18,roughness:.56});
    sheet.box(0,-.028,sign*slant/2,span,.056,slant,metal);
    const ribs=Math.round(span/.395);
    for(let i=0;i<=ribs;i++){
      const x=span*(i/ribs-.5);
      sheet.box(x,.022,sign*slant/2,.031,.055,slant,ink);
      sheet.box(x,.053,sign*slant/2,.04,.009,slant,capColors[0]);
    }
    sheet.box(0,-.042,sign*slant,span+.06,.095,.058,capColors[1]);
    for(const end of [-1,1]){
      sheet.box(end*span/2,-.03,sign*slant/2,.06,.159,slant+.04,ink);
    }
    sheet.finish();
    const fascia=shapes(side,'Fascia');
    fascia.box(0,-.145,sign*(slant-.06),span,.155,.09,ivory);
    for(const end of [-1,1]){
      fascia.box(end*(span/2-.018),-.163,sign*slant/2,.077,.139,slant,white);
      fascia.box(end*(w/2+.21),-.224,sign*slant/2,.41,.029,slant,ivory);
    }
    fascia.box(0,-.223,sign*(slant-.32),w,.038,.63,ivory);
    fascia.finish();

  }
  // A continuous folded cap meets the seams without overlapping ridge edges.
  const lip=.17,drop=lip*pitch;
  const fold=new T.Shape();
  fold.moveTo(-lip,-drop);fold.lineTo(0,0);fold.lineTo(lip,-drop);
  fold.lineTo(lip,-drop-.039);fold.lineTo(0,-.039);fold.lineTo(-lip,-drop-.039);
  fold.closePath();
  trim.push(new T.ExtrudeGeometry(fold,{depth:span+.12,bevelEnabled:false})
    .rotateY(Math.PI/2).translate(-span/2-.06,apex+.11,0),capColors[0]);
  trim.finish();
  // Two rows of flush-mounted PV modules on the front slope.
  const array=group(equipment,'PVArray',0,apex,0);
  array.rotation.x=ang;
  const pv=shapes(array,'Modules',{roughness:.29,metalness:.16});
  const moduleWidth=Math.min(1.13,(span-1.55)/columns), moduleLength=Math.min(1.70,(slant-.82)/2);
  const start=(slant-2*moduleLength)*.47;
  for(let row=0;row<2;row++){
    const z=start+(row+.5)*moduleLength;
    for(const sign of [-1,1])pv.box(0,.103,z+sign*.29*moduleLength,columns*moduleWidth-.16,.095,.07,0x353b45);
    for(let i=0;i<columns;i++){
      const x=(i-(columns-1)/2)*moduleWidth;
      pv.box(x,.16,z,moduleWidth-.012,.067,moduleLength-.018,0x9ea9b8);
      pv.box(x,.197,z,moduleWidth-.042,.013,moduleLength-.05,(i+row)%3===0?0x263a59:0x293d5c);
      for(let k=1;k<6;k++)pv.box(x+moduleWidth*(k/6-.5),.205,z,.007,.003,moduleLength-.05,0x637898);
      for(let k=1;k<10;k++)pv.box(x,.207,z+moduleLength*(k/10-.5),moduleWidth-.042,.003,.006,0x5a7090);
    }
  }
  array.userData.moduleCount=columns*2;
  pv.finish();
  const kit=shapes(equipment,'WeatherStation',{roughness:.47,metalness:.17});
  const mastX=w/2-.18;
  kit.cylinder(mastX,apex+.30,-.15,.025,.99,metal);
  kit.cylinder(mastX,apex+.33,-.15,.058,.17,ivory);
  kit.box(mastX-.13,apex+.57,-.15,.29,.035,.035,metal);
  kit.cylinder(mastX-.27,apex+.57,-.15,.048,.15,white);
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3;
    kit.push(new T.BoxGeometry(.15,.015,.015).translate(.075,0,0).rotateY(a).translate(mastX,apex+.8,-.15),ink);
    kit.push(new T.SphereGeometry(.042,10,7).translate(mastX+.15*Math.cos(a),apex+.8,-.15*Math.sin(a)),metal);
  }
  kit.finish();
  const dish=shapes(equipment,'SatelliteDish');
  dish.cylinder(mastX-1.03,apex+.16,-.27,.034,.87,metal);
  const profile=Array.from({length:13},(_,i)=>new T.Vector2(.39*i/12,.084*(i/12)**2));
  const bowl=new T.LatheGeometry(profile,40).rotateZ(-.46).rotateX(.32).translate(mastX-1.03,apex+.55,-.27);
  dish.push(bowl,white);
  dish.finish().material.side=T.DoubleSide;
  return apex;
}

export function createExterior(footprint={},frame={},options={}){
  const model=createFarmhouse(footprint,frame);
  const shell=model.getObjectByName('Structure');
  const {width:w,depth:d,porchLeft}=model.userData.dimensions;
  const {dimensions:s,openings}=shell.userData;
  const ext=group(shell,'Exterior');
  const timber=group(ext,'Cedar'),paint=group(ext,'WhiteSiding'),glass=group(ext,'Windows');
  const columns=options.columns??8;
  if(!Number.isInteger(columns)||columns<1||columns>16)throw new RangeError('Use 1–16 solar columns.');
  for(const name of ['Front','Left','Right','Rear']){
    const wall=shell.getObjectByName(name+'Wall');
    const end=name==='Left'||name==='Right';
    const half=end?d/2:w/2+.044;
    const cap=x=>s.wallHeight+(end?s.rise*(1-Math.abs(x)/half):0);
    function mount(parent){
      const g=group(parent,name+parent.name);
      g.position.copy(wall.position);
      g.rotation.copy(wall.rotation);
      return g;
    }
    const boundary=-w/2+porchLeft;
    if(name==='Front'||name==='Left'){
      clad(mount(timber),name,-half,end?half:boundary,cap,openings[name],true);
    }
    if(name!=='Left'){
      clad(mount(paint),name,name==='Front'?boundary:-half,half,cap,openings[name],false);
    }
    if(openings[name].length)windows(mount(glass),openings[name]);
  }
  const apex=rooftop(ext,s,w,d,columns);
  ext.userData.roofHeight=apex+model.userData.dimensions.floorHeight+.11;
  return model;
}

