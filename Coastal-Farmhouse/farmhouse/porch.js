import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {group,shapes} from './exterior.js';

const oak=0xb57b47, teak=0xca9055, honey=0xd9a36b, white=0xf6f1e5, black=0x292d30;
function soft(batch,x,y,z,w,h,d,r,c,rx=0,rz=0){
  batch.push(new RoundedBoxGeometry(w,h,d,3,r).rotateX(rx).rotateZ(rz).translate(x,y,z),c);
}

// Local Z points away from the wall. The front and rear canopies share a roof detail.
export function canopy(root,width,depth,high,slope,base,parking=false){
  const frame=shapes(root,'PostsAndBeams');
  const edge=depth-.115, postY=high-slope*edge-.245;
  const half=width/2-.115;
  for(const side of [-1,1]){
    const x=side*half;
    frame.box(x,(postY+base)/2,edge,.152,postY-base,.152,oak);
    frame.box(x,base+.061,edge,.164,.122,.164,parking?0x696e70:0x92603b);
    frame.box(x,postY-.014,edge,.20,.09,.20,teak);
    if(parking){
      // Carrier connects each diagonal knee brace to the ledger and outer beam.
      frame.box(x,high-.157-slope*edge/2,edge/2,.136,.159,
        edge*Math.hypot(1,slope),oak,Math.atan(slope));
      frame.push(new T.BoxGeometry(.105,.78,.105).rotateZ(side*.785)
        .translate(x-side*.312,postY-.27,edge),oak);
      frame.box(x,postY-.235,edge-.345,.105,.968,.105,oak,-.8);
    }
  }
  frame.box(0,postY+.074,edge,width+.10,.15,.17,oak);
  frame.box(0,high-.176,.125,width,.18,.15,teak);
  const length=depth+.19,span=width+.34;
  const angle=Math.atan(slope),run=length/Math.cos(angle);
  const plane=group(root,'Canopy',0,high,0);
  plane.rotation.x=angle;
  const ribs=shapes(plane,'RoofSheets',{metalness:.15,roughness:.52});
  ribs.box(0,0,run/2,span,.064,run,0x464d59);
  const seamCount=Math.round(span/.36);
  for(let i=0;i<=seamCount;i++){
    const x=span*(i/seamCount-.5);
    ribs.box(x,.051,run/2,.031,.045,run,0x222831);
    if(i%2===0)ribs.box(x*.933,-.088,run/2,.075,.115,run-.08,teak);
  }
  for(const side of [-1,1]){
    ribs.box(side*span/2,.017,run/2,.039,.107,run,black);
    ribs.box(side*span/2,-.085,run/2,.046,.104,run,white);
  }
  ribs.box(0,-.065,run,span+.06,.144,.073,white);
  ribs.box(0,.02,run,span+.065,.038,.078,0x303844);
  ribs.box(0,-.031,run+.042,span+.07,.047,.046,0xd5cfc0);
  ribs.finish();
  frame.finish();
}

function entry(root,hole){
  const door=group(root,'Entrance',hole.center,0,0);
  const frame=shapes(door,'DoorCasing');
  const w=hole.width,h=hole.head;
  frame.box(0,h/2,-.045,w,h,.076,0x19343b);
  for(const side of [-1,1]){
    frame.box(side*w/2,h/2,.053,.104,h,.124,white);
    frame.box(side*(w/2-.067),h/2,.027,.042,h,.058,0x949d94);
  }
  frame.box(0,h,.057,w+.105,.11,.13,white);
  frame.box(0,.024,.045,w,.048,.215,0x7a766e);
  const panel=shapes(door,'BlueDoor');
  panel.box(0,h/2,.008,w-.166,h-.103,.055,0x437e8d);
  for(const side of [-1,1]){
    panel.box(side*(w/2-.138),h/2,.041,.11,h-.115,.022,0x568e97);
  }
  for(const y of [.154,1.14,h-.124])panel.box(0,y,.042,w-.36,.14,.024,0x568e97);
  panel.box(0,.65,.043,w-.46,.715,.021,0x497f8c);
  panel.box(0,1.708,.038,w-.411,.977,.018,0x233f4c);
  panel.box(0,1.708,.052,.037,.984,.025,0x5f939e);
  panel.box(0,1.708,.052,w-.395,.038,.025,0x5f939e);
  soft(panel,w*.345,1.037,.061,.069,.267,.025,.01,black);
  panel.box(w*.345,1.035,.099,.032,.032,.089,black);
  panel.box(w*.345-.052,1.035,.133,.135,.029,.03,black);
  panel.finish();
  const glass=shapes(door,'LanternGlass',{emissive:0xff9839,emissiveIntensity:.99});
  for(const sign of [-1,1]){
    const x=sign*(w/2+.315),y=1.98;
    frame.box(x,y+.04,.105,.117,.232,.064,black);
    frame.box(x,y+.109,.189,.037,.034,.18,black);
    frame.push(new T.CylinderGeometry(.042,.136,.096,4).rotateY(Math.PI/4).translate(x,y+.058,.257),black);
    glass.box(x,y-.108,.257,.124,.226,.124,0xffc789);
    frame.box(x,y-.227,.257,.17,.035,.17,black);
    for(const i of [-1,1])for(const j of [-1,1])frame.box(x+i*.066,y-.103,.257+j*.066,.014,.24,.014,black);
  }
  frame.finish();
  glass.finish().castShadow=false;
}

function seat(parent,x,z,width,chair){
  const item=group(parent,chair?'Armchair':'Bench',x,0,z);
  if(chair)item.rotation.y=-.21;
  const wood=shapes(item,'SlattedWood');
  for(const sign of [-1,1]){
    for(const e of [-1,1])wood.box(sign*(width/2-.053),.315,e*.262,.073,.63,.073,oak);
    soft(wood,sign*(width/2-.05),.655,0,.108,.054,.732,.018,honey);
    wood.box(0,.369,sign*.268,width-.09,.09,.056,oak);
  }
  for(let i=0;i<6;i++)wood.box(0,.433,(i-2.5)*.096,width-.155,.045,.086,teak);
  const bars=chair?7:12;
  for(let i=0;i<bars;i++){
    const f=i/(bars-1)-.5;
    const h=chair ? .665-.57*f*f : .53;
    wood.box((width-.108)*f,.412+h/2,-.299,(width-.06)/bars-.009,h,.043,i%3===0?teak:honey,-.16);
  }
  wood.box(0,.76,-.329,width-.024,.052,.05,oak,-.16);
  if(!chair){
    wood.box(0,.944,-.337,width+.019,.052,.069,teak);
    soft(wood,0,.495,0,width-.173,.09,.52,.044,0xead9b7);
    for(const s of [-1,1])soft(wood,s*.298,.711,-.107,.366,.365,.18,.075,
      s===1?0xf0e4cc:0xb88961,-.26,s*.13);
  }
  wood.finish();
}

function furnishings(deck,W,D,doorX){
  const furniture=group(deck,'Furniture');
  seat(furniture,W/2-1.79,.666,1.21,false);
  seat(furniture,W/2-.642,.696,.762,true);
  const props=shapes(furniture,'PorchDetails');
  props.box(doorX,.012,.39,.936,.022,.515,0x845f42);
  for(let i=0;i<27;i++)props.box(doorX+(i-13)*.033,.026,.39,.019,.009,.486,0xba8e5b);
  const x=-W/2+.46,z=D*.41;
  props.push(new T.CylinderGeometry(.207,.141,.354,24).translate(x,.177,z),0xb67651);
  props.cylinder(x,.34,z,.22,.058,0xca8b61);
  props.cylinder(x,.373,z,.184,.015,0x573e2a);
  for(let i=0;i<35;i++){
    const t=i*2.4,len=.24+(i%6)*.055;
    props.push(new T.ConeGeometry(.023,len,4).translate(0,len*.5,0)
      .rotateZ(.13+(i%9)*.112).rotateY(t).translate(x,.369,z),[0x64743a,0x97a34b,0x516139][i%3]);
  }
  const bx=W/2-2.258;
  props.push(new T.CylinderGeometry(.17,.139,.284,20).translate(bx,.142,1.176),oak);
  for(let j=0;j<8;j++)props.cylinder(bx,.03+j*.035,1.176,.144+j*.004,.013,honey);
  soft(props,bx,.292,1.223,.209,.145,.227,.046,0x809faa,-.18,.138);
  props.finish();
}

export function addPorch(model){
  const p=model.userData.dimensions, shell=model.getObjectByName('Structure');
  const {porchDepth:D,porchWidth:W,floorHeight:H}=p;
  if(W<4.68||D<1.48||H<.16)throw new RangeError('Allow at least 4.68 × 1.48 m for the furnished deck and a 0.16 m floor height.');
  // Retire the setting-out strings, posts and gravel bed beneath the finished deck.
  const site=model.getObjectByName('FrontPorch');
  site.traverse(obj=>{if(obj.isMesh)obj.visible=false});
  const start=site.position.x;
  const root=group(shell,'Porch',start,0,p.depth/2);
  const opening=shell.userData.openings.Front.find(o=>o.name==='Entry');
  const doorX=opening.center-start;
  entry(root,{...opening,center:doorX});
  canopy(group(root,'PorchCanopy'),W,D,shell.userData.dimensions.wallHeight-.145,.155,0);
  const deck=group(root,'Deck');
  const base=shapes(deck,'DeckBoards');
  base.box(0,-H/2-.035,D/2+.025,W-.089,H-.07,D-.04,0x805332);
  base.box(0,-.113,D-.006,W,.139,.059,teak);
  const n=Math.ceil((D-.045)/.148),step=(D-.045)/n;
  for(let i=0;i<n;i++){
    base.box(0,-.032,.045+step*(i+.5),W+.032,.064,step-.006,[0xd4a26d,0xc79058,0xd49b62,0xdba46d][i%4]);
    for(let j=-2;j<=2;j++)base.cylinder(j*(W-.26)/4,.0004,.045+step*(i+.5),.005,.001,0x654734);
  }
  base.finish();
  const steps=shapes(deck,'Steps');
  const levels=Math.max(2,Math.ceil(H/.17));
  for(let i=1;i<levels;i++){
    const h=H*(1-i/levels),z=D+(i-.5)*.34+.012;
    steps.box(doorX+.259,-H+h/2,z,2.04,h,.362,oak);
    for(const sign of [-1,1])steps.box(doorX+.259,-H+h-.017,z+.088*sign,2.09,.043,.171,honey);
  }
  steps.finish();
  furnishings(deck,W,D,doorX);
  return root;
}
