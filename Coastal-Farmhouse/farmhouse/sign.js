import * as T from 'three';
import {getBeachHeight,VILLAGE_NAME} from './coast.js';

export function createVillageSign(){
  const group=new T.Group();
  group.name='Village sign';
  const x=-4.3,z=3.27;
  group.position.set(x,getBeachHeight(x,z),z);
  group.rotation.y=.32;
  group.scale.setScalar(1.13);
  const wood=new T.MeshStandardMaterial({color:0x895331,roughness:.82});
  const teal=new T.MeshStandardMaterial({color:0x123c40,roughness:.72});
  const brass=new T.MeshStandardMaterial({color:0xecc27c,metalness:.45,roughness:.4});
  function box(w,h,d,x,y,z,mat){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
    mesh.position.set(x,y,z);
    mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);
  }
  for(const side of [-1,1]){
    box(.155,2.72,.17,side*1.24,.96,0,wood);
    box(.193,.06,.21,side*1.24,2.32,0,brass);
    box(.18,.34,.2,side*1.24,.07,0,teal);
  }
  box(3.28,1.34,.139,0,1.55,.14,wood);
  box(3.38,.065,.23,0,2.24,.12,wood);
  const canvas=document.createElement('canvas');
  canvas.width=1600;canvas.height=620;
  const c=canvas.getContext('2d');
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=8;
  function paint(name){
    const gradient=c.createLinearGradient(0,0,0,620);
    gradient.addColorStop(0,'#185556');gradient.addColorStop(1,'#0b393a');
    c.fillStyle=gradient;c.fillRect(0,0,1600,620);
    c.strokeStyle='#ebc98c';c.lineWidth=6;
    c.beginPath();c.roundRect(22,22,1556,576,33);c.stroke();
    c.fillStyle='#ffce79';
    c.beginPath();c.arc(800,137,66,Math.PI,Math.PI*2);c.fill();
    c.lineCap='round';
    for(const y of [151,172]){
      c.beginPath();c.moveTo(700,y);
      for(let i=0;i<4;i++)c.bezierCurveTo(715+i*50,y-15,735+i*50,y+15,750+i*50,y);
      c.stroke();
    }
    for(const side of [-1,1]){
      c.fillRect(800+side*136,130,side*420,3);
      for(const y of [64,556]){c.beginPath();c.arc(800+side*728,y,11,0,Math.PI*2);c.fill()}
    }
    c.textAlign='center';c.fillStyle='#fff6dc';
    c.font='bold 134px Georgia,serif';
    c.fillText(name.trim()||VILLAGE_NAME,800,363,1430);
    c.font='bold 55px system-ui,sans-serif';
    c.fillStyle='#ffda96';
    c.fillText('V I L L A G E   R O A D',885,513);
    c.lineWidth=16;c.beginPath();c.moveTo(554,491);c.lineTo(404,491);
    c.lineTo(448,452);c.moveTo(404,491);c.lineTo(448,530);c.stroke();
    map.needsUpdate=true;
  }
  paint(VILLAGE_NAME);
  const face=new T.Mesh(new T.PlaneGeometry(3.19,1.236),new T.MeshBasicMaterial({map,toneMapped:false}));
  face.position.set(0,1.55,.212);
  group.add(face);
  return {group,paint};
}
