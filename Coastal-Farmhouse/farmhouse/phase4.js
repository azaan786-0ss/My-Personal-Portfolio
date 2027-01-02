import {addFinishing} from './finishing.js';
import {createPhase3} from './phase3.js';
import {addGarden} from './garden.js';

export function createFarmhouse(footprint={},frame={},options={}){
  const model=createPhase3(footprint,frame,options);
  addGarden(model);
  addFinishing(model);
  return model;
}
