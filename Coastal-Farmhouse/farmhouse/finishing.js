import * as T from 'three';
import {group,shapes} from './exterior.js';

const cream=0xf5efe2,shade=0xb2ab9f,graphite=0x323b40;
function pipe(batch,points,r=.047,color=cream){
  const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'catmullrom',.07);
  batch.push(new T.TubeGeometry(line,points.length*6,r,14,false),color);
}
function trough(batch,left,right,y,z){
  if(right-left<.15)return;
  const length=right-left;
  const half=new T.CylinderGeometry(.077,.077,length,20,1,true,0,Math.PI)
    .rotateZ(Math.PI/2).translate((left+right)/2,y,z);
  batch.push(half,cream);
  for(const sign of [-1,1]){
    batch.box((left+right)/2,y,z+sign*.074,length,.031,.024,cream);
    batch.box(sign===-1?left:right,y-.027,z,.017,.078,.162,cream);
  }
  batch.box((left+right)/2,y-.025,z,length,.019,.139,shade);
}
function downspout(batch,x,y,z,wall,endY,endZ){
  pipe(batch,[[x,y,z],[x,y-.127,z],[x,y-.206,z+(wall-z)*.21],
    [x,y-.303,wall+.08*Math.sign(z-wall)],[x,y-.41,wall],[x,endY+.22,wall],
    [x,endY+.17,wall+(endZ-wall)*.13],[x,endY+.045,endZ],[x,endY,endZ]]);
  batch.cylinder(x,y-.072,z,.065,.088,cream);
  for(const h of [y-.53,endY+.37]){
    batch.cylinder(x,h,wall,.053,.041,shade);
    batch.box(x,h,wall-.057*Math.sign(z),.089,.041,.109,shade);
  }
}

export function addFinishing(model){
  const p=model.userData.dimensions,shell=model.getObjectByName('Structure');
  const {wallHeight,rise,overhang}=shell.userData.dimensions;
  const {width,depth,porchLeft,porchWidth,porchDepth,floorHeight}=p;
  const F=depth/2,R=width/2,L=-R,P=L+porchLeft,Q=P+porchWidth;
  const eaveZ=F+overhang+.14;
  const slope=rise/F,trimY=wallHeight+floorHeight+.23*Math.hypot(1,slope)-slope*(overhang+.14)-.105;
  const drainage=group(model,'Drainage');
  const main=shapes(drainage,'HouseGutters',{side:T.DoubleSide,roughness:.54});
  const front=eaveZ+.048,back=-front,bx=P-.412,bz=F+.442;
  trough(main,L-.444,P-.19,trimY,front);
  trough(main,Q+.19,R+.444,trimY,front);
  downspout(main,bx,trimY,front,F+.136,1.015,bz);
  downspout(main,R-.071,trimY,front,F+.153,.103,F+.433);
  trough(main,L+p.bayWidth+.18,R+.444,trimY,back);
  downspout(main,R-.122,trimY,back,-F-.16,.118,-F-.46);
  main.finish();

  const porch=shapes(drainage,'PorchGutters',{side:T.DoubleSide});
  const pY=wallHeight+floorHeight-.145-.155*(porchDepth+.19)-.037;
  const pZ=F+porchDepth+.253;
  trough(porch,P-.193,Q+.193,pY,pZ);
  downspout(porch,P-.03,pY,pZ,F+porchDepth-.06,.111,F+porchDepth+.184);
  porch.finish();
  const bay=shapes(drainage,'CarportGutters',{side:T.DoubleSide});
  const bayY=wallHeight+floorHeight-.135-.172*(p.bayDepth+.19)-.043;
  const bayZ=-F-p.bayDepth-.25;
  trough(bay,L-.184,L+p.bayWidth+.184,bayY,bayZ);
  downspout(bay,L+p.bayWidth+.025,bayY,bayZ,-F-p.bayDepth+.109,.105,-F-p.bayDepth-.195);
  bay.finish();

  const barrel=group(drainage,'RainBarrel',bx,0,bz);
  const tub=shapes(barrel,'RainTank',{roughness:.63,metalness:.085});
  const profile=[[.005,.065],[.263,.065],[.294,.127],[.332,.30],[.343,.519],
    [.326,.756],[.29,.923],[.29,.967],[.004,.967]].map(([x,y])=>new T.Vector2(x,y));
  tub.push(new T.LatheGeometry(profile,48),0x455258);
  for(const [h,r] of [[.155,.302],[.352,.341],[.724,.339],[.918,.304]]){
    tub.push(new T.TorusGeometry(r,.014,8,48).rotateX(Math.PI/2).translate(0,h,0),graphite);
  }
  tub.cylinder(0,.073,0,.302,.068,graphite);
  tub.cylinder(0,.978,0,.317,.051,0x242d31);
  tub.cylinder(0,1.007,0,.263,.018,0x67716f);
  tub.cylinder(0,1.021,0,.081,.047,graphite);
  pipe(tub,[[0,.247,.301],[0,.247,.41],[0,.211,.43]],.021,0x947041);
  tub.box(0,.291,.378,.117,.018,.029,0xcb9857);
  tub.cylinder(0,.271,.38,.009,.043,0xb28b52);
  tub.finish().geometry.normalizeNormals();

  const garden=model.getObjectByName('Garden');
  const posts=group(garden,'PathLights');
  const foot=shell.userData.openings.Front[1].center+.259,B=F+porchDepth;
  const lights=[[foot-1.38,B+.506],[foot+1.288,B+.31],[foot+1.30,B+1.38],[L-.86,F+.218]];
  const bollards=shapes(posts,'Bollards',{metalness:.26});
  const lenses=shapes(posts,'LampDiffusers',{emissive:0xffce89,emissiveIntensity:.56});
  for(const [x,z] of lights){
    bollards.cylinder(x,.202,z,.057,.373,graphite);
    bollards.cylinder(x,.485,z,.069,.035,graphite);
    bollards.cylinder(x,.069,z,.082,.047,graphite);
    lenses.cylinder(x,.425,z,.055,.091,0xffebbd);
  }
  bollards.finish();lenses.finish().castShadow=false;
  posts.userData.locations=lights;
  const camera=shapes(shell,'EaveCamera');
  camera.box(L+.31,wallHeight-.154,F+.102,.112,.173,.11,cream);
  camera.push(new T.SphereGeometry(.077,14,10).translate(L+.31,wallHeight-.221,F+.152),0x252b2c);
  camera.finish();
  return drainage;
}
