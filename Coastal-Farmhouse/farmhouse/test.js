import {BEACH_X,BEACH_Z,COAST_ROAD,getBeachHeight,getShorelineX} from './coast.js';
import {CatmullRomCurve3} from 'three';
import {yardPoint,getTerrainHeight,getHouseMask,getRoadMask,THEME_ORDER,LIGHTING_THEMES} from './environment.js';
import {createFarmhouse} from './phase4.js';
import {createFoundation,disposeFoundation} from './foundation.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Box3,Raycaster,Vector3} from 'three';
import assert from 'node:assert/strict';
import fs from 'node:fs';

function check(model,w,count=16){
  model.updateMatrixWorld(true);
  const floor=model.getObjectByName('FloorOrigin'), shell=model.getObjectByName('Structure');
  const box=new Box3().setFromObject(model.getObjectByName('ConcreteBase'));
  assert(Math.abs(box.max.y-floor.position.y)<.0001);
  assert(Math.abs(box.getSize(new Vector3()).x-w)<.0001);
  const {openings,ridgeHeight}=shell.userData;
  assert.equal(openings.Front.length+openings.Left.length,6);
  const apex=new Box3().setFromObject(model.getObjectByName('SheathingLeft')).max.y;
  assert(Math.abs(apex-ridgeHeight)<.001);
  for(const name of ['Front','Left']){
    const wall=shell.getObjectByName(name+'Wall');
    function cast(x,y){
      const origin=wall.localToWorld(new Vector3(x,y,.5));
      const direction=new Vector3(0,0,-1).transformDirection(wall.matrixWorld);
      return new Raycaster(origin,direction,0,.9).intersectObject(wall,true).length;
    }
    for(const o of openings[name]){
      for(const x of [o.lo+.02,o.center,o.hi-.02])
        for(const y of [o.sill+.02,(o.sill+o.head)/2,o.head-.02])
          assert.equal(cast(x,y),0,o.name+' blocked');
      assert(cast(o.center,o.head+.05)>0,o.name+' missing header');
      if(o.sill)assert(cast(o.center,o.sill-.02)>0,o.name+' missing sill');
    }
  }
  assert(!model.getObjectByName('PreviewSite'));
  assert(!model.getObjectByName('Study'));
  const exterior=shell.getObjectByName('Exterior');
  for(const name of ['Cedar','WhiteSiding','MetalRoof','SolarEquipment','Windows',
                     'SatelliteDish','WeatherStation','Modules','RidgeCap']){
    const obj=exterior.getObjectByName(name);
    assert(obj && !new Box3().setFromObject(obj).isEmpty(),'Missing '+name);
  }
  assert.equal(exterior.getObjectByName('PVArray').userData.moduleCount,count);
  const panes=[];
  exterior.getObjectByName('Windows').traverse(obj=>{
    if(obj.isMesh && obj.material.transparent)panes.push(obj);
  });
  assert.equal(panes.length,5);
  const roofBounds=new Box3().setFromObject(exterior.getObjectByName('MetalRoof'),true);
  assert(Math.abs(roofBounds.max.y-exterior.userData.roofHeight)<.022);
  for(const facade of ['Front','Left']){
    const wall=shell.getObjectByName(facade+'Wall');
    for(const opening of openings[facade]){
      const origin=wall.localToWorld(new Vector3(opening.center-.11,(opening.sill+opening.head)*.5,.6));
      const ray=new Raycaster(origin,new Vector3(0,0,-1).transformDirection(wall.matrixWorld),0,.9);
      const hits=ray.intersectObject(exterior,true);
      if(opening.name==='Entry')assert.equal(hits.length,0,'Keep entry clear for part 8');
      else {
        assert(hits.some(hit=>panes.includes(hit.object)),'Missing glass in '+opening.name);
        assert(!hits.some(hit=>!panes.includes(hit.object)),'Cladding covers '+opening.name);
      }
    }
  }
  const bounds=name=>{
    const group=model.getObjectByName(name);
    assert(group,'Missing '+name);
    return new Box3().setFromObject(group,true);
  };
  const dimensions=model.getObjectByName('FarmhouseBase').userData.dimensions;
  const {floorHeight,depth,bayDepth,bayWidth}=dimensions;
  const deck=bounds('DeckBoards'),door=bounds('BlueDoor'),steps=bounds('Steps');
  const table=bounds('Furniture'), canopy=bounds('PorchCanopy');
  assert(Math.abs(deck.max.y-floorHeight)<.002 && Math.abs(deck.min.y)<.001);
  assert(door.min.x>=openings.Front[1].lo&&door.max.x<=openings.Front[1].hi);
  assert(steps.max.y<deck.max.y && steps.max.z>deck.max.z);
  assert(table.min.y>=deck.max.y-.003 && table.max.y<canopy.max.y);
  assert(table.max.z<deck.max.z && table.min.x>deck.min.x && table.max.x<deck.max.x);
  const entryRay=new Raycaster(new Vector3(openings.Front[1].center,floorHeight+.21,steps.max.z+.2),
    new Vector3(0,0,-1),0,dimensions.porchDepth+1);
  assert(!entryRay.intersectObject(model.getObjectByName('Furniture'),true).length,'Furniture blocks entry');
  assert(entryRay.intersectObject(model.getObjectByName('BlueDoor'),true).length,'Door is misaligned');
  const ev=bounds('ElectricCar'),charger=bounds('EVCharger');
  assert(ev.min.x>-w/2 && ev.max.x<-w/2+bayWidth);
  assert(ev.min.z>-depth/2-bayDepth+.21 && ev.max.z<-depth/2-.18);
  assert(ev.min.y>.005 && ev.min.y<.04 && ev.max.y<bounds('Carport').max.y);
  assert(charger.max.x<=-w/2 && charger.min.y>-.02);
  assert(!model.getObjectByName('FarmPlot') && !model.getObjectByName('KitchenGarden'));
  const barrel=bounds('RainTank'),pipe=bounds('HouseGutters');
  assert(barrel.max.x<deck.min.x && barrel.min.z>depth/2);
  assert(pipe.max.y>barrel.max.y && barrel.max.y>1);
  const path=bounds('EntryPavers');
  assert(path.max.z>steps.max.z+1.3 && Math.abs(path.min.z-steps.max.z)<.05 && path.max.y<steps.max.y);

  assert(model.getObjectByName('PathLights').userData.locations.length===4);
  for(const id of ['Grasses','Shrubs','Blossoms','Fieldstones']){
    const mesh=model.getObjectByName(id);
    assert(mesh.isInstancedMesh && mesh.count>0 && mesh.instanceColor, 'Missing instanced colors on '+id);
    assert(mesh.instanceMatrix.array.every(Number.isFinite));
  }
  const route=new Raycaster(new Vector3(openings.Front[1].center+.259,.19,steps.max.z+1.35),
    new Vector3(0,0,-1),0,1.38);
  assert(!route.intersectObject(model.getObjectByName('Garden'),true).length,'Garden blocks entry path');
  for(const id of ['Porch','Parking']){
    const b=bounds(id);
    assert(b.max.y<floorHeight+shell.userData.dimensions.wallHeight+.05);
    assert(b.min.y>-.025);
  }
  model.traverse(obj=>{
    if(obj.isMesh)assert(obj.geometry.attributes.position.array.every(Number.isFinite));
  });
}
assert.throws(()=>createFoundation({width:3}));
assert.throws(()=>createFarmhouse({},{rise:1}));
assert.throws(()=>createFarmhouse({},{rafterSpacing:0}));
assert.throws(()=>createFarmhouse({},{},{columns:0}));
assert.throws(()=>createFarmhouse({bayDepth:2.1}));
const custom=createFarmhouse({width:11,depth:7,floorHeight:.42},{wallHeight:3.4,rise:2.65},{columns:7});
check(custom,11,14);
disposeFoundation(custom);
for(const [x,z] of [[4.8,3.3],[-4.8,-6.5],[.8,-6.5],[-1.8,5.1],[3,5.1],[0,0]]){
  const pt=yardPoint(x,z);
  assert(Math.abs(getTerrainHeight(...pt))<.0001,'Uneven simulator pad');
  assert.equal(getHouseMask(...pt),0,'Grass crosses the footprint');
}
for(const [x,z] of [[.139,6.7],[-5.9,-4.9]])assert.equal(getRoadMask(...yardPoint(x,z)),0);
assert.equal(getRoadMask(-6.7,12.4),0);
assert.deepEqual(THEME_ORDER.map(k=>LIGHTING_THEMES[k].label),['Golden Morning','Warm Sunset','Clear Noon']);
const lane=new CatmullRomCurve3(COAST_ROAD.map(([x,z])=>new Vector3(x,0,z)),false,'catmullrom',.45);
let lastHeight;
for(const p of lane.getSpacedPoints(160)){
  assert.equal(getRoadMask(p.x,p.z),0,'Grass crosses the coastal lane');
  const height=getTerrainHeight(p.x,p.z);
  if(lastHeight!==undefined)assert(Math.abs(height-lastHeight)<.17,'Abrupt grade on the coastal lane');
  lastHeight=height;
}
for(let z=-120;z<=120;z+=.8){
  const expected=getBeachHeight(32-BEACH_X,z-BEACH_Z);
  assert(Math.abs(getTerrainHeight(32,z)-expected)<1e-6,'Dune seam mismatch');
}
for(let z=-28;z<=25;z++){
  const x=BEACH_X+getShorelineX(z);
  assert(Math.abs(getTerrainHeight(x,z+BEACH_Z))<1e-6);
  assert.equal(getRoadMask(x,z+BEACH_Z),0,'Grass in the surf');
  assert(getTerrainHeight(x+3,z+BEACH_Z)<0,'Seabed above water');
}
const [endX,endZ]=COAST_ROAD.at(-1);
assert(getTerrainHeight(endX,endZ)>.15,'Road enters the surf');
const model=createFarmhouse();
check(model,9.6);
globalThis.FileReader=class{async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()}};
const data=await new GLTFExporter().parseAsync(model,{binary:true});
const result=await new GLTFLoader().parseAsync(data,'');
check(result.scene,9.6);
if(process.argv[2])fs.writeFileSync(process.argv[2],Buffer.from(data));
console.log('Passed house geometry, custom dimensions, GLB reload, terrain heights, drive connections, grass masks, coastal grades, shoreline, seabed and sky presets.');
