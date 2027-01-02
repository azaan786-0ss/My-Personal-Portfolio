import * as T from 'three';

// Lights and soft contact shading belong to the viewer, separate from the GLB.
export function setupLighting(model,study){
  const porch=model.getObjectByName('Entrance');
  const porchLights=[],pathLights=[],garageLights=[];
  function bulb(parent,x,y,z,range,list){
    const light=new T.PointLight(0xffad52,1,range);
    light.position.set(x,y,z);
    parent.add(light);
    list.push(light);
  }
  for(const s of [-1,1])bulb(porch,s*.845,1.86,.405,2.75,porchLights);
  bulb(model.getObjectByName('Carport'),.49,1.934,.79,4.6,garageLights);
  const posts=model.getObjectByName('PathLights');
  for(const [x,z] of posts.userData.locations)bulb(posts,x,.462,z,1.74,pathLights);
  const desk=study.children.find(o=>o.isPointLight);
  const panes=[];
  model.getObjectByName('Windows').traverse(o=>{
    if(o.name==='Glass'&&!o.parent.name.startsWith('Corner'))panes.push(o.material);
  });
  // Soft floor contact underneath the car, porch and garden boxes.
  const shadowShape=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const shadowMat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;void main(){
      vec2 w=abs(v-.5)*2.;
      float fade=1.-smoothstep(.52,1.,pow(pow(w.x,5.)+pow(w.y,5.),.2));
      gl_FragColor=vec4(.063,.05,.024,.45*fade);
      #include <colorspace_fragment>
    }`
  });
  const shadow=(parent,x,y,z,w,d)=>{
    const mesh=new T.Mesh(shadowShape,shadowMat);
    mesh.scale.set(w,1,d);mesh.position.set(x,y,z);mesh.name='ContactShade';
    mesh.renderOrder=-1;parent.add(mesh);
  };
  const p=model.userData.dimensions,f=p.depth/2,l=-p.width/2;
  shadow(model.getObjectByName('ElectricCar'),0,.011,0,5.49,2.82);
  const gardenBeds=model.getObjectByName('FlowerBeds');
  shadow(gardenBeds,l-.146,.042,.65,1.51,6.91);
  shadow(gardenBeds,l+1.39,.042,f+.043,4.78,1.45);
  shadow(gardenBeds,p.width/2-.435,.042,f+.1,3.06,1.78);
  const switchLight=evening=>{
    for(const light of garageLights)light.intensity=evening?6.2:.28;
    for(const light of porchLights)light.intensity=evening?2.75:.52;
    for(const light of pathLights)light.intensity=evening?1.95:.088;
    for(const mat of panes)mat.emissive.set(evening?0xf68932:0x000000);
    desk.intensity=evening?8.4:5.2;
    model.getObjectByName('LampDiffusers').material.emissiveIntensity=evening?2:.47;
  };
  switchLight(false);
  return switchLight;
}
