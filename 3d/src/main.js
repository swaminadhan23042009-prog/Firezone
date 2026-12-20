import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const mount = document.querySelector('#game');
const status = document.querySelector('#status');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9eb8c0);
scene.fog = new THREE.Fog(0x9eb8c0, 65, 190);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 350);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9edff, 0x40543a, 2.0));
const sun = new THREE.DirectionalLight(0xffe0ad, 2.4);
sun.position.set(-35, 65, 28);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -85; sun.shadow.camera.right = 85;
sun.shadow.camera.top = 85; sun.shadow.camera.bottom = -85;
scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), new THREE.MeshStandardMaterial({ color: 0x58794a, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

// Sandy shoreline and surrounding water.
const shore = new THREE.Mesh(new THREE.CylinderGeometry(112, 112, 1.2, 96), new THREE.MeshStandardMaterial({ color: 0xc9b27b, roughness: 1 }));
shore.position.y = -0.65; scene.add(shore);
const water = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: 0x397d91, roughness: .38, metalness: .08 }));
water.rotation.x = -Math.PI / 2; water.position.y = -1.35; scene.add(water);

// Low-poly terrain details: clearings, dirt track, trees and small structures.
const roadMat = new THREE.MeshStandardMaterial({ color: 0x9b8057, roughness: 1 });
const road = new THREE.Mesh(new THREE.PlaneGeometry(13, 180), roadMat);
road.rotation.x = -Math.PI / 2; road.position.set(0, .025, 0); scene.add(road);
const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(180, 10), roadMat);
crossRoad.rotation.x = -Math.PI / 2; crossRoad.position.y = .03; scene.add(crossRoad);

const cameraBlockers=[];
function building(x,z,w,d,color=0x77766b){
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w,5,d),new THREE.MeshStandardMaterial({color,roughness:1}));
  body.position.y=2.5; body.castShadow=true; body.receiveShadow=true; group.add(body); cameraBlockers.push(body);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w+0.7,.6,d+0.7),new THREE.MeshStandardMaterial({color:0x4a4b43,roughness:1}));
  roof.position.y=5.3; roof.castShadow=true; group.add(roof); cameraBlockers.push(roof); group.position.set(x,0,z); scene.add(group);
}
building(-27,-24,13,10,0x8b8878); building(31,-29,15,11,0x8a795f);
building(-35,31,11,14,0x777d70); building(27,35,14,10,0x93836c);

const treeMat = new THREE.MeshStandardMaterial({color:0x315c38,roughness:1});
const trunkMat = new THREE.MeshStandardMaterial({color:0x594431,roughness:1});
for(let i=0;i<95;i++){
  const a=Math.random()*Math.PI*2, r=24+Math.random()*75;
  const x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(Math.abs(x)<10 || Math.abs(z)<8) continue;
  const h=3+Math.random()*3;
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.25,.38,h,6),trunkMat);
  trunk.position.set(x,h/2,z); trunk.castShadow=true; scene.add(trunk); cameraBlockers.push(trunk);
  const crown=new THREE.Mesh(new THREE.ConeGeometry(2.1+Math.random(),4.2,7),treeMat);
  crown.position.set(x,h+1.5,z); crown.castShadow=true; scene.add(crown); cameraBlockers.push(crown);
}

// Placeholder soldier assembled from simple meshes; replace with animated GLB in Phase 2.
const soldier=new THREE.Group();
const uniform=new THREE.MeshStandardMaterial({color:0x4c6047,roughness:.92});
const dark=new THREE.MeshStandardMaterial({color:0x28352e,roughness:.85});
const skin=new THREE.MeshStandardMaterial({color:0xb98a68,roughness:.9});
function part(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;soldier.add(m);return m;}
part(new THREE.CapsuleGeometry(.58,1.05,4,8),uniform,0,1.55,0);
part(new THREE.SphereGeometry(.39,12,10),dark,0,2.65,0);
part(new THREE.BoxGeometry(.22,.85,.25),dark,.68,1.58,0);
part(new THREE.BoxGeometry(.22,.85,.25),dark,-.68,1.58,0);
part(new THREE.CapsuleGeometry(.19,.72,3,6),dark,.34,.52,0);
part(new THREE.CapsuleGeometry(.19,.72,3,6),dark,-.34,.52,0);
part(new THREE.BoxGeometry(.18,.2,.95),dark,.35,1.85,.55);
scene.add(soldier);
soldier.position.set(0,0,12);

const keys=new Set();
addEventListener('keydown',e=>keys.add(e.code));
addEventListener('keyup',e=>keys.delete(e.code));
let yaw=0, pitch=.38, cameraDistance=11, drag=false, lastX=0, lastY=0;
const cameraRay=new THREE.Raycaster();
renderer.domElement.style.touchAction='none';
renderer.domElement.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse' && e.button!==0) return;
  drag=true; lastX=e.clientX; lastY=e.clientY;
  renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove',e=>{
  if(!drag) return;
  yaw-=(e.clientX-lastX)*.006;
  pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lastY)*.004,-.12,1.05);
  lastX=e.clientX; lastY=e.clientY;
});
function stopCameraDrag(){drag=false}
renderer.domElement.addEventListener('pointerup',stopCameraDrag);
renderer.domElement.addEventListener('pointercancel',stopCameraDrag);
renderer.domElement.addEventListener('wheel',e=>{
  cameraDistance=THREE.MathUtils.clamp(cameraDistance+e.deltaY*.012,6,17);
},{passive:true});

const stick=document.querySelector('#stick'), knob=document.querySelector('#knob');
let joyX=0,joyY=0,activeTouch=null;
stick.addEventListener('pointerdown',e=>{activeTouch=e.pointerId;stick.setPointerCapture(e.pointerId);moveStick(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===activeTouch)moveStick(e)});
function moveStick(e){const r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),scale=Math.min(1,42/(len||1));joyX=dx*scale/42;joyY=dy*scale/42;knob.style.transform=`translate(${dx*scale}px,${dy*scale}px)`;}
function endStick(e){if(e.pointerId===activeTouch){activeTouch=null;joyX=joyY=0;knob.style.transform='translate(0,0)'}}
stick.addEventListener('pointerup',endStick);stick.addEventListener('pointercancel',endStick);

const clock=new THREE.Clock();
const target=new THREE.Vector3();
const desiredCamera=new THREE.Vector3();
const cameraDirection=new THREE.Vector3();
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  let forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-joyY;
  let side=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+joyX;
  const input=new THREE.Vector3(side,0,forward);
  if(input.lengthSq()>1)input.normalize();
  const move=new THREE.Vector3(input.x,0,input.z).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
  soldier.position.addScaledVector(move,dt*9);
  soldier.position.x=THREE.MathUtils.clamp(soldier.position.x,-96,96);
  soldier.position.z=THREE.MathUtils.clamp(soldier.position.z,-96,96);
  if(input.lengthSq()>.01){soldier.rotation.y=Math.atan2(move.x,move.z);soldier.position.y=Math.abs(Math.sin(performance.now()*.012))*.07;}
  else soldier.position.y=0;
  target.set(soldier.position.x,1.5,soldier.position.z);
  const horizontal=Math.cos(pitch)*cameraDistance;
  desiredCamera.set(
    target.x+Math.sin(yaw)*horizontal,
    target.y+Math.sin(pitch)*cameraDistance,
    target.z-Math.cos(yaw)*horizontal
  );
  cameraDirection.copy(desiredCamera).sub(target);
  const desiredLength=cameraDirection.length();
  cameraDirection.normalize();
  cameraRay.set(target,cameraDirection);
  cameraRay.far=desiredLength;
  const hits=cameraRay.intersectObjects(cameraBlockers,false);
  if(hits.length) desiredCamera.copy(target).addScaledVector(cameraDirection,Math.max(2.2,hits[0].distance-.65));
  camera.position.lerp(desiredCamera,1-Math.exp(-9*dt));
  camera.lookAt(target.x,target.y,target.z);
  renderer.render(scene,camera);
}
animate();
status.textContent='3D island ready · Phase 1';
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight)});
