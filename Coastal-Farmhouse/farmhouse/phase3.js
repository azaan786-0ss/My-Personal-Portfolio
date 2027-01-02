import {addParking} from './parking.js';
import {createExterior} from './exterior.js';
import {addPorch} from './porch.js';

export function createPhase3(footprint={},frame={},options={}){
  const house=createExterior(footprint,frame,options);
  addPorch(house);
  addParking(house);
  return house;
}
