import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {group,shapes} from './exterior.js';
import {canopy} from './porch.js';

const rubber=0x202327, charcoal=0x30383e, alloy=0xcbd2d6, silver=0xa3aeb8, paint=0x91a1b1;
function round(batch,x,y,z,w,h,d,r,c){
  batch.push(new RoundedBoxGeometry(w,h,d,3,r).translate(x,y,z),c);
}
function tube(batch,points,r,c){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  batch.push(new T.TubeGeometry(path,Math.max(10,points.length*6),r,8,false),c);
}

// Cross-sections along the car's length. Shared vertices give the body continuous normals.
function loft(rows,section){
  const points=[],indices=[],uv=[];
  let n;
  rows.forEach((row,i)=>{
    const ring=section(...row.slice(1));
    n=ring.length;
    ring.forEach(([y,z],j)=>{
      points.push(row[0],y,z);
      uv.push(i/(rows.length-1),j/n);
      if(i){
        const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;
        indices.push(a,a+n,b+n,a,b+n,b);
      }
    });
  });
  const tail=(rows.length-1)*n;
  for(let j=1;j<n-1;j++)indices.push(0,j,j+1,tail,tail+j+1,tail+j);
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setIndex(indices);geom.computeVertexNormals();
  return geom;
}
function vehicle(root){
  const car=group(root,'ElectricCar',0,.021,0);
  const body=shapes(car,'EVBody',{metalness:.24,roughness:.38});
  const trim=shapes(car,'ExteriorTrim',{metalness:.16,roughness:.4});
  const glass=shapes(car,'TintedGlass',{roughness:.14,metalness:.28});
  const tires=shapes(car,'Wheels');
  body.push(loft([
    [-2.24,.79,.97],[-2.19,.86,1.015],[-1.95,.917,1.06],[-1.42,.937,1.04],
    [-.86,.922,1.01],[.55,.918,.965],[1.37,.938,.94],[1.91,.895,.862],
    [2.17,.815,.76],[2.23,.728,.65]],(b,h)=>[
      [.207,b*.8],[.274,b*.95],[.4,b],[h-.12,b],[h-.032,b*.976],[h,b*.84],
      [h+.02,0],[h,-b*.84],[h-.032,-b*.976],[h-.12,-b],[.4,-b],[.274,-b*.95],[.207,-b*.8]
    ]),paint);
  glass.push(loft([
    [-2.06,.99,.78,1.055,.71],[-1.69,1,.852,1.274,.713],[-1.16,1,.858,1.47,.696],
    [-.79,.99,.856,1.535,.698],[-.25,.963,.856,1.548,.687],[.33,.95,.855,1.485,.68],
    [.71,.931,.846,1.315,.707],[1.18,.929,.797,.978,.772]
  ],(low,b,high,top)=>[[low,b],[high-.033,top],[high,top-.058],[high+.018,0],[high,-top+.058],[high-.033,-top],[low,-b]]),0x233b4a);
  for(const side of [-1,1]){
    const line=(array,r,c)=>tube(trim,array.map(([x,y,z])=>[x,y,z*side]),r,c);
    line([[-1.93,1,.827],[-1.17,1.45,.713],[-.73,1.526,.703],[.28,1.483,.687],[1.16,.971,.802]],.037,silver);
    line([[-1.86,1.003,.867],[-.2,.985,.896],[1.18,.937,.878]],.019,alloy);
    line([[-.355,.991,.858],[-.35,1.26,.79],[-.32,1.535,.698]],.041,rubber);
    line([[-1.57,1.007,.858],[-1.27,1.366,.729],[-1.128,1.45,.711]],.065,paint);
    line([[.97,.97,.847],[.62,1.335,.72],[.34,1.471,.689]],.029,rubber);
    line([[-.32,.966,.911],[-.30,.76,.921],[-.29,.34,.922]],.006,0x58616b);
    round(trim,.789,1.065,side*.98,.234,.13,.218,.061,silver);
    trim.box(.79,1.015,side*.914,.116,.045,.21,rubber);
    trim.box(0,.259,side*.891,2.09,.096,.072,charcoal);
    for(const x of [-1.02,-.14])round(trim,x,.85,side*.926,.193,.036,.022,.009,charcoal);
    for(const x of [-1.423,1.41]){
      const z=side*.872;
      const disc=(r,thick,dz,color)=>tires.push(new T.CylinderGeometry(r,r,thick,40)
        .rotateX(Math.PI/2).translate(x,.35,z+side*dz),color);
      disc(.347,.207,0,rubber);
      disc(.244,.214,0,alloy);
      disc(.208,.221,0,charcoal);
      for(let j=0;j<9;j++)tires.push(new T.BoxGeometry(.042,.176,.02).translate(0,.12,0)
        .rotateZ(j*2*Math.PI/9).translate(x,.35,z+side*.115),silver);
      disc(.065,.253,0,alloy);
      tires.push(new T.TorusGeometry(.304,.045,10,40).translate(x,.35,z+side*.081),rubber);
      trim.push(new T.TorusGeometry(.37,.027,8,32,Math.PI).translate(x,.35,side*.937),charcoal);
    }
    round(trim,-2.199,.863,side*.607,.142,.129,.438,.037,0x80212a);
    round(trim,-2.267,.884,side*.606,.025,.038,.397,.011,0xff5843);
    round(trim,2.155,.687,side*.627,.157,.114,.389,.05,0xdff5ff);
    round(trim,2.216,.642,side*.615,.064,.041,.353,.018,0xfefefe);
  }
  round(trim,-2.251,.878,0,.028,.062,.85,.012,0x442531);
  round(trim,-2.249,.64,0,.036,.168,.494,.014,0x475465);
  round(trim,-2.27,.64,0,.023,.13,.407,.01,0xe2e1d8);
  round(trim,-2.217,.305,0,.138,.162,1.606,.064,charcoal);
  round(trim,2.22,.389,0,.078,.166,1.256,.032,charcoal);
  trim.box(-2.232,.814,0,.048,.04,.09,alloy);
  body.finish();trim.finish();glass.finish();tires.finish();
  return car;
}

function charger(root,p,H){
  // Position on the left gable near the parking entrance.
  const unit=group(root,'EVCharger',-p.width/2-.054,-H,-p.depth/2+.404);
  const box=shapes(unit,'WallUnit');
  round(box,-.065,1.176,0,.139,.493,.321,.062,rubber);
  round(box,-.141,1.186,0,.081,.464,.291,.039,0xf3f2e9);
  round(box,-.185,1.27,0,.018,.085,.187,.008,0x263237);
  box.box(-.198,1.27,0,.009,.017,.101,0x5de5bf);
  round(box,-.075,.709,.339,.126,.221,.086,.032,0x343a3e);
  const cable=shapes(unit,'ChargingCable');
  tube(cable,[[-.119,.952,0],[-.17,.622,-.02],[-.308,.252,-.059],[-.58,.055,-.122],
    [-.707,.033,.179],[-.641,.038,.469],[-.465,.158,.503],[-.367,.494,.432],
    [-.203,.762,.382],[-.14,.766,.35]],.020,rubber);
  tube(cable,[[-.17,.985,.07],[-.178,.54,.124],[-.214,.385,.266],[-.202,.474,.379],[-.18,.7,.353]],.017,charcoal);
  cable.finish();box.finish();
}

export function addParking(model){
  const shell=model.getObjectByName('Structure'),p=model.userData.dimensions;
  const {bayWidth:W,bayDepth:D,floorHeight:H}=p;
  if(W<4.95||D<2.68)throw new RangeError('The EV bay needs at least 4.95 × 2.68 m.');
  const root=group(shell,'Parking');
  const bay=model.getObjectByName('RearCarport');
  const cover=group(root,'Carport',bay.position.x,0,-p.depth/2);
  cover.rotation.y=Math.PI;
  canopy(cover,W,D,shell.userData.dimensions.wallHeight-.135,.172,-H,true);
  const car=vehicle(root);
  car.position.x=bay.position.x-.065;
  car.position.y-=H;
  car.position.z=bay.position.z;
  charger(root,p,H);
  return root;
}
