import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { activitySpots, rooftopPlatforms, raceCheckpoints } from './adventure-layout';
import type { RaceState } from './race';
import type { Zone } from './museum-layout';

export function createAdventures(scene:THREE.Scene){
 const root=new THREE.Group();scene.add(root);const clickable:THREE.Object3D[]=[],textures:THREE.Texture[]=[];
 const rooms=new Map<Zone,THREE.Group>();for(const zone of ['courtyard','garden','observatory'] as Zone[]){const group=new THREE.Group();rooms.set(zone,group);root.add(group);}
 const mat=(color:string)=>new THREE.MeshStandardMaterial({color,roughness:.94});
 const cardboard=mat('#b48b5b'),edge=mat('#d9b882'),inside=mat('#886544'),stone=mat('#e1d3b9'),blue=mat('#6c95a2'),paper=mat('#fff1d6'),timber=mat('#a98158'),pink=mat('#c88d77'),sage=mat('#809a7f');
 function box(parent:THREE.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,material:THREE.Material=cardboard){const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(.04,w/3,h/3,d/3)),material);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
 function sphere(parent:THREE.Object3D,x:number,y:number,z:number,sx:number,sy:number,sz:number,material:THREE.Material){const m=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
 function label(parent:THREE.Object3D,text:string,width:number,x:number,y:number,z:number){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=160;const context=canvas.getContext('2d')!;context.fillStyle='#faf0d5';context.fillRect(0,0,512,160);context.fillStyle='#5b5d4d';context.font='600 32px Arial';context.textAlign='center';context.fillText(text,256,93);const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;textures.push(map);const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,width/3.2),new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide}));mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
 function makeBox(parent:THREE.Object3D,secret=false){
  const group=new THREE.Group();parent.add(group);box(group,0,.1,0,1.8,.16,2,inside);
  for(const side of [-1,1]){
   box(group,side*.88,.65,0,.09,1.15,2,cardboard);box(group,0,.65,side*.96,1.8,1.15,.09,cardboard);
   const flap=box(group,side*1.05,1.28,0,.65,.055,1.9,edge);flap.rotation.z=side*.5;
  }
  box(group,0,1.2,-1.15,1.7,.06,.65,edge).rotation.x=-.6;
  label(group,secret?'?  /  CAT DOOR':'FRAGILE',1.2,0,.65,1.015);
  return group;
 }
 const boxes=new Map<string,THREE.Group>();
 for(const spot of activitySpots){
  const group=new THREE.Group();group.position.set(spot.x,spot.y,spot.z);group.userData.activity=spot;rooms.get(spot.zone)!.add(group);clickable.push(group);
  if(['box','secret','return'].includes(spot.kind)){makeBox(group,spot.kind!=='box');boxes.set(spot.id,group);if(spot.kind!=='box'){for(const side of [-1,1])sphere(group,side*.26,.65,1.025,.08,.08,.02,inside);}}
  if(spot.kind==='nap'){
   const rug=new THREE.Mesh(new THREE.CylinderGeometry(1.9,1.9,.035,64),mat('#e1c590'));rug.position.y=.025;group.add(rug);
   for(const r of [1.45,1.65,1.8]){const seam=new THREE.Mesh(new THREE.TorusGeometry(r,.018,5,64),paper);seam.rotation.x=Math.PI/2;seam.position.y=.05;group.add(seam);}
   sphere(group,1,.14,-.7,.7,.15,.45,pink);label(group,'SUN SPOT',1.2,0,.18,-1.7).rotation.x=-1;
  }
  if(spot.kind==='race'){
   for(const side of [-1,1]){box(group,side*1.7,.45,0,.1,.9,.1,timber);box(group,side*1.7,.1,0,.5,.2,.5,stone);}
   box(group,-3,1,0,.1,2,.1,timber);label(group,'ROOFTOP RUN',2.7,-3,1.8,.07);box(group,0,.03,0,3.4,.04,.65,blue);
  }
 }
 for(const p of rooftopPlatforms){
  const group=new THREE.Group();rooms.get(p.zone)!.add(group);
  if(p.style==='bridge'){
   for(let i=0;i<10;i++)box(group,p.x,p.height-.1,p.z-p.depth/2+(i+.5)*p.depth/10,p.width,.2,p.depth/10-.035,timber);
  }else if(p.style==='awning'){
   box(group,p.x,p.height-.15,p.z,p.width,.3,p.depth,blue);
   for(let i=0;i<6;i++)box(group,p.x-p.width/2+(i+.5)*p.width/6,p.height+.015,p.z,p.width/12,.025,p.depth,paper);
   for(const side of [-1,1])box(group,p.x+side*2.2,p.height/2,p.z-1.8,.15,p.height,.15,timber);
  }else{
   box(group,p.x,p.height/2-.1,p.z,p.width,p.height-.2,p.depth,stone);
   box(group,p.x,p.height-.1,p.z,p.width+.12,.2,p.depth+.12,p.style==='roof'?blue:paper);
   for(const side of [-1,1]){box(group,p.x+side*p.width*.3,1.5,p.z+p.depth/2+.025,1.2,2,.04,blue);}
  }
  if(p.style==='hideout'){
   for(const side of [-1,1])box(group,p.x+side*4.4,p.height+.35,p.z,.12,.7,p.depth,stone);
   box(group,p.x,p.height+.35,p.z-3.9,9,.7,.12,stone);
   for(let i=0;i<3;i++)sphere(group,p.x+1+i*.7,p.height+.18,p.z-1,1,.18,.65,i%2?sage:pink);
   label(group,'THE SUNROOM',3.6,p.x,p.height+.8,p.z-3.8);
   for(const side of [-1,1]){box(group,p.x+side*3.8,p.height+.5,p.z-3,.65,1,.65,timber);sphere(group,p.x+side*3.8,p.height+1.2,p.z-3,.6,.5,.6,sage);}
  }
 }
 const gates=raceCheckpoints.map((checkpoint,index)=>{
  const group=new THREE.Group();group.position.set(checkpoint.x,checkpoint.y,checkpoint.z);rooms.get('observatory')!.add(group);
  const ringMaterial=mat('#d4b174'),ring=new THREE.Mesh(new THREE.TorusGeometry(.8,.055,8,40),ringMaterial);ring.position.y=1.35;group.add(ring);
  label(group,String(index+1).padStart(2,'0'),.65,0,1.4,.07);
  return {ring,ringMaterial};
 });
 const wornBox=makeBox(scene);wornBox.visible=false;
 return {clickable,textures,setZone(zone:Zone){rooms.forEach((group,id)=>{group.visible=zone===id;});},
  update(player:THREE.Vector3,facing:number,carrying:string|null,zone:Zone,exploring:boolean,race:RaceState,time:number,reduced:boolean){
   root.visible=exploring;wornBox.visible=exploring&&carrying!==null;wornBox.position.copy(player);wornBox.rotation.set(0,facing,0);
   if(carrying&&!reduced)wornBox.rotation.z=Math.sin(time*8)*.025;
   boxes.forEach((group,id)=>{group.visible=id!==carrying;});
   gates.forEach(({ring,ringMaterial},i)=>{ringMaterial.color.set(race.status==='running'?(i<race.checkpoint?'#799b78':i===race.checkpoint?'#d59c3e':'#c0c9c1'):'#c7ab7a');ring.scale.setScalar(i===race.checkpoint&&race.status==='running'?1.15:1);});
   rooms.forEach((group,id)=>{group.visible=zone===id;});
  },
 };
}
