import {createBeach,WATER_PALETTES} from './beach.js';
import {BEACH_X,BEACH_Z,COAST_ROAD,VILLAGE_NAME} from './coast.js';
import {setupLighting} from './lighting.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createFarmhouse} from './phase4.js';
import {createStudy} from './study.js';
import {createEnvironment,HOUSE_PLACEMENT,getTerrainHeight,THEME_ORDER,LIGHTING_THEMES} from './environment.js';

const scene=new T.Scene();
const renderer=new T.WebGLRenderer({antialias:true});
document.body.prepend(renderer.domElement);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
scene.background=new T.Color(0xf1f0e4);
const env=createEnvironment(scene,renderer);
const {site,settings}=env;
const beach=createBeach(env,scene.fog);
const village=document.getElementById('village');
village.value=VILLAGE_NAME;
try {village.value=localStorage.getItem('coastalVillageName')||VILLAGE_NAME}catch{}
beach.sign.paint(village.value);
village.oninput=()=>{
  beach.sign.paint(village.value);
  try {localStorage.setItem('coastalVillageName',village.value.trim())}catch{}
  draw();
};
const water=document.getElementById('water');
for(const p of WATER_PALETTES)water.add(new Option(p.name,p.id));
water.onchange=()=>{beach.params.waterColorId=water.value;draw()};
for(const input of document.querySelectorAll('[data-wave]')){
  input.value=beach.params[input.dataset.wave];
  input.oninput=()=>{beach.params[input.dataset.wave]=Number(input.value);draw()};
}
const model=createFarmhouse();
const study=createStudy(model.userData.dimensions);
const placement=new T.Group();
placement.name='HousePlacement';
const {x,z,rotY}=HOUSE_PLACEMENT;
placement.position.set(x,getTerrainHeight(x,z),z);
placement.rotation.y=rotY;
placement.add(model,study);
scene.add(placement);
placement.updateMatrixWorld(true);
const {width,depth}=model.userData.dimensions;
const structure=model.getObjectByName('Structure');
const exterior=model.getObjectByName('Exterior');
const {roofHeight}=exterior.userData;
const dimensions=width+' × '+depth+' m   ·   '+(width*depth).toFixed(2)+' m²   ·   Ridge '+roofHeight.toFixed(2)+' m';
const changeLighting=setupLighting(model,study);
const orbit=new T.PerspectiveCamera(46,1,.1,420);
const flat=new T.OrthographicCamera(-1,1,1,-1,.1,420);
let camera=orbit,active='beach',journey=null;
const controls=new OrbitControls(camera,renderer.domElement);
controls.enablePan=false;
controls.maxPolarAngle=Math.PI*.493;
controls.minDistance=5;
controls.minZoom=.65;
controls.maxZoom=5;
let dirty=true;
const draw=()=>{dirty=true};
controls.addEventListener('change',draw);
const lighting=document.getElementById('lighting');
let themeIndex=0,settle=2;
function setTheme(index){
  themeIndex=index;
  const id=THEME_ORDER[index];
  env.setTheme(id);
  lighting.querySelector('span').textContent=LIGHTING_THEMES[id].label;
  lighting.title='Switch to '+LIGHTING_THEMES[THEME_ORDER[(index+1)%THEME_ORDER.length]].label;
  lighting.setAttribute('aria-label',lighting.title);
  changeLighting(id==='sunset');
  document.body.classList.toggle('dusk',id==='sunset');
  document.querySelectorAll('input[data-param]').forEach(input=>{input.value=settings[input.dataset.param]});
  settle=2.5;draw();
}
lighting.onclick=()=>setTheme((themeIndex+1)%THEME_ORDER.length);
setTheme(0);
const play=document.getElementById('play');
play.onclick=()=>{
  settings.isPlaying=!settings.isPlaying;
  play.setAttribute('aria-label',settings.isPlaying?'Pause waves, wind and clouds':'Resume waves, wind and clouds');
  play.title=play.getAttribute('aria-label');
  play.querySelector('path').setAttribute('d',settings.isPlaying?'M7 5v14M17 5v14':'M7 5l12 7-12 7Z');
  draw();
};
const buttons=[...document.querySelectorAll('button[data-view]')];
function view(mode){
  active=mode;
  journey=null;
  controls.enabled=true;
  const coastal=mode==='beach';
  document.body.classList.toggle('coast',coastal);
  document.querySelector('small').innerHTML=coastal?'Village <span></span> Coast':'Farmhouse <span></span> Simulator';
  document.querySelector('h1').textContent=coastal?'The Beach':'Tech Farmhouse';
  document.querySelector('p').textContent=coastal?'Follow the village road to the farmhouse':dimensions;
  document.querySelector('#travel span').textContent='Take village road';
  env.focusLight(coastal?BEACH_X-3:0,coastal?BEACH_Z-3:0);
  const yard=mode==='garden';
  const closeup=mode==='porch'||mode==='parking';
  document.body.classList.toggle('detail',closeup||mode==='plan'||yard);
  const isPlan=mode==='plan', perspective=coastal||mode==='orbit'||closeup||yard;
  const focus=closeup?model.getObjectByName(mode==='porch'?'Porch':'Parking'):model;
  camera=perspective?orbit:flat;
  controls.object=camera;
  controls.enableRotate=perspective;
  const aspect=innerWidth/innerHeight;
  const center=new T.Vector3(0,isPlan?0:structure.visible?3.04:0,isPlan?-.65:0);
  if(isPlan)center.set(-.8,0,3.9);
  if(mode==='orbit'&&structure.visible)center.set(-.46,2.89,0);
  if(yard)center.set(-6.7,.75,12.4);
  if(!yard&&!closeup)placement.localToWorld(center);
  if(closeup)new T.Box3().setFromObject(focus,true).getCenter(center);
  controls.target.copy(center);
  controls.minDistance=closeup?3:5;
  const vRoom=Math.max(.50,1-2*Math.min(115,innerHeight*.165)/innerHeight);
  orbit.fov=coastal?T.MathUtils.clamp(53/aspect,48,81):46;
  if(coastal){
    orbit.aspect=aspect;
    const narrow=1-T.MathUtils.smoothstep(aspect,.43,.72);
    controls.target.set(BEACH_X-1.45-narrow*.92,.52,BEACH_Z-4.6);
    orbit.position.set(BEACH_X-.45,5.15,BEACH_Z+15.2+narrow*1.7);
    controls.maxDistance=35;
    controls.minDistance=7;
  }else if(perspective){
    orbit.aspect=aspect;
    const dir=yard?new T.Vector3(-.28,.68,1).normalize():mode==='porch'?new T.Vector3(.245,.125,1).normalize():
      mode==='parking'?new T.Vector3(-1,.155,-.235).normalize():
      new T.Vector3(-.72,structure.visible ? .136 : .64,.94).normalize();
    if(!yard)dir.applyQuaternion(placement.quaternion);
    const right=new T.Vector3().crossVectors(camera.up,dir).normalize();
    const up=new T.Vector3().crossVectors(dir,right);
    const tan=Math.tan(T.MathUtils.degToRad(orbit.fov/2));
    let distance=0;
    model.updateMatrixWorld(true);
    if(!yard)focus.traverseVisible(obj=>{
      if(!obj.isMesh || obj.isInstancedMesh || obj.parent.parent?.name==='Garden') return;
      const pos=obj.geometry.attributes.position;
      const offset=new T.Vector3();
      for(let i=0;i<pos.count;i++){
        offset.fromBufferAttribute(pos,i).applyMatrix4(obj.matrixWorld).sub(center);
        const extent=Math.max(Math.abs(offset.dot(right))/(aspect*.82),Math.abs(offset.dot(up))/vRoom);
        distance=Math.max(distance,offset.dot(dir)+extent/tan);
      }
    });
    if(yard)distance=Math.max(9.5,10.1/aspect);
    controls.maxDistance=distance*1.8;
    orbit.position.copy(center).addScaledVector(dir,distance);

  }else{
    const dir=mode==='front'?[0,0,1]:isPlan?[0,1,.00001]:[-1,0,0];
    const size=Math.max((isPlan?32:7.55)/vRoom,(isPlan?32:13.2)/(aspect*.95))/2;
    Object.assign(flat,{left:-size*aspect,right:size*aspect,top:size,bottom:-size,zoom:1});
    flat.position.copy(center).addScaledVector(new T.Vector3(...dir).applyQuaternion(placement.quaternion),35);

  }
  // Elevations isolate the building from foreground trees and fences.
  renderer.shadowMap.needsUpdate=true;
  site.visible=perspective||isPlan;
  scene.fog.near=perspective?34:54;
  document.querySelectorAll('[data-setting],[data-param]').forEach(i=>i.disabled=!site.visible);
  lighting.disabled=!site.visible;
  play.disabled=!site.visible;
  camera.updateProjectionMatrix();
  controls.update();
  for(const button of buttons) button.setAttribute('aria-pressed',String(button.dataset.view===mode));
  document.querySelector('footer').textContent=(perspective?'Drag to orbit   ·   ':'')+'Scroll or pinch to zoom';
  draw();
}
for(const button of buttons) button.onclick=()=>view(button.dataset.view);
const menu=document.querySelector('details');
document.addEventListener('pointerdown',event=>{if(!menu.contains(event.target))menu.open=false});
document.addEventListener('keydown',event=>{if(event.key==='Escape')menu.open=false});
function syncLayers(){
  renderer.shadowMap.needsUpdate=true;
  const enabled=id=>document.getElementById(id).checked;
  const roof=enabled('MetalRoof');
  const drains=model.getObjectByName('Drainage');
  drains.visible=enabled('Drainage')&&structure.visible&&roof;
  drains.getObjectByName('PorchGutters').visible=enabled('Porch');
  drains.getObjectByName('CarportGutters').visible=enabled('Parking');
  document.getElementById('Drainage').disabled=!structure.visible||!roof;
  buttons.find(b=>b.dataset.view==='garden').disabled=!settings.showGarden;
  for(const id of ['Porch','Furniture','Parking','ElectricCar']){
    document.getElementById(id).disabled=!structure.visible||
      (id==='Furniture'&&!enabled('Porch'))||(id==='ElectricCar'&&!enabled('Parking'));
  }
  for(const mode of ['porch','parking']){
    const button=buttons.find(b=>b.dataset.view===mode);
    button.disabled=!structure.visible || !enabled(mode==='porch'?'Porch':'Parking');
  }
  study.visible=structure.visible&&enabled('Study')&&enabled('Windows')&&roof;
  document.getElementById('Study').disabled=!structure.visible||!roof||!enabled('Windows');
  model.getObjectByName('SolarEquipment').visible=roof&&enabled('SolarEquipment');
  for(const id of ['Cedar','WhiteSiding','MetalRoof','Windows','SolarEquipment','Sheathing','RoofFrame']){
    document.getElementById(id).disabled=!structure.visible||(id==='SolarEquipment'&&!roof);
  }
}
for (const input of document.querySelectorAll('input[type=checkbox],input[data-param]')){
  if(input.dataset.param){
    input.oninput=()=>{settings[input.dataset.param]=Number(input.value);settle=2;draw()};
    continue;
  }
  input.onchange=()=>{
    if(input.dataset.setting){
      settings[input.dataset.setting]=input.checked;
      if(input.dataset.setting==='wireframe')placement.traverse(o=>{if(o.material&&!o.material.isShaderMaterial)o.material.wireframe=input.checked});
      settle=2;
    }else if(input.id==='Sheathing'){
      structure.traverse(obj=>{if(obj.name.startsWith('Sheathing'))obj.visible=input.checked});
    }else{
      scene.getObjectByName(input.id).visible=input.checked;
    }
    syncLayers();
    if(buttons.some(b=>b.dataset.view===active&&b.disabled)){
      view('orbit');
    }else if(input.id==='Structure'){
      view(active);
    }else draw();
  };
}

// Follow the same control points used for the gravel, country lane and front drive.
const road=new T.CatmullRomCurve3([...COAST_ROAD].reverse().concat([
  [17.8,-3.2],[11.8,.8],[6.8,3.6],[5.4,6.2],[2.6,8.6],[-.6,10.4],[-3.1,12.6]
]).map(([x,z])=>new T.Vector3(x,0,z)),false,'catmullrom',.45);
function onRoad(t,h){
  const v=road.getPointAt(T.MathUtils.clamp(t,0,1));
  v.y=getTerrainHeight(v.x,v.z)+h;
  return v;
}
function travel(){
  if(journey||matchMedia('(prefers-reduced-motion: reduce)').matches){view('orbit');return}
  const from=orbit.position.clone(),look=controls.target.clone(),fov=orbit.fov;
  view('orbit');
  const to=orbit.position.clone(),target=controls.target.clone();
  view('beach');
  journey={start:performance.now(),from,look,fov,to,target};
  controls.enabled=false;
  document.querySelector('#travel span').textContent='Skip drive';
  document.querySelector('h1').textContent='Village Road';
  document.querySelector('p').textContent='On the way to the farmhouse';
  document.querySelector('footer').textContent='Select Beach to return to the shore';
  draw();
}
document.querySelector('#travel').onclick=travel;
function move(now){
  const {start,from,look,fov,to,target}=journey;
  const t=Math.min(1,(now-start)/11500);
  if(t>=1){view('orbit');return}
  const blend=T.MathUtils.smoothstep;
  const u=blend(t,.06,.91);
  const enter=blend(t,0,.21),exit=blend(t,.666,1);
  const pos=onRoad(u,4.05);
  // Pull back into the wider reference view as the porch comes into sight.
  pos.z+=3.65*blend(t,.57,.80);
  const aim=onRoad(u+.145,1.35);
  aim.lerp(target,blend(t,.57,.83));
  orbit.position.copy(from).lerp(pos,enter).lerp(to,exit);
  orbit.position.y=Math.max(orbit.position.y,getTerrainHeight(orbit.position.x,orbit.position.z)+1.5);
  controls.target.copy(look).lerp(aim,blend(t,0,.20)).lerp(target,exit);
  orbit.fov=T.MathUtils.lerp(fov,46,blend(t,.18,1));
  orbit.updateProjectionMatrix();
  orbit.lookAt(controls.target);
  if(Math.abs(u-(journey.lightAt??-1))>.18){
    journey.lightAt=u;
    env.focusLight(aim.x,aim.z);
  }
}
const ray=new T.Raycaster();
let press;
const canvas=renderer.domElement;
canvas.addEventListener('pointerdown',e=>{press=[e.clientX,e.clientY]});
canvas.addEventListener('pointerup',e=>{
  if(active!=='beach'||journey||!press||Math.hypot(e.clientX-press[0],e.clientY-press[1])>5)return;
  ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);
  if(ray.intersectObject(beach.sign.group,true).length)travel();
});
function resize(){
  renderer.setSize(innerWidth,innerHeight);
  view(active);
}
window.addEventListener('resize',resize);
resize();
let previous=performance.now(),id;
function frame(now){
  id=requestAnimationFrame(frame);
  if(document.hidden)return;
  const dt=Math.min(.05,Math.max(0,(now-previous)/1000));
  if(!dirty&&!journey&&(!settings.isPlaying||!site.visible)&&settle<=0)return;
  if(!dirty&&dt<.028)return;
  previous=now;
  if(journey)move(now);
  env.update(dt);
  beach.update(dt);
  settle-=dt;
  renderer.render(scene,camera);
  dirty=false;
}
id=requestAnimationFrame(frame);
if(import.meta.hot)import.meta.hot.dispose(()=>{
  cancelAnimationFrame(id);window.removeEventListener('resize',resize);
  beach.dispose();env.dispose();controls.dispose();renderer.dispose();renderer.domElement.remove();
});
