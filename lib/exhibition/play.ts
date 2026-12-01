import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { finds, savedFinds, canCollect, type Find } from './play-layout';
import { canWalk } from './navigation';
import type { Zone } from './museum-layout';

const storageKey='zzame-finds-v1';
export function createPlayground(scene:THREE.Scene,onCollect:(ids:string[],message:string|null)=>void){
 const root=new THREE.Group();scene.add(root);
 let stored:string[]=[];try{stored=savedFinds(JSON.parse(localStorage.getItem(storageKey)??'[]'));}catch{}
 const collected=new Set(stored);onCollect(stored,null);
 const mat=(color:string)=>new THREE.MeshStandardMaterial({color,roughness:.72});
 const gold=mat('#e8b552'),pink=mat('#d58282'),white=mat('#fff3da'),ink=mat('#39423c'),mouseFur=mat('#a79a91');
 function shape(parent:THREE.Object3D,geometry:THREE.BufferGeometry,material:THREE.Material,x=0,y=0,z=0){const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh;}
 function oval(parent:THREE.Object3D,material:THREE.Material,x:number,y:number,z:number,sx:number,sy:number,sz:number){const mesh=shape(parent,new THREE.SphereGeometry(1,20,14),material,x,y,z);mesh.scale.set(sx,sy,sz);return mesh;}
 const packetCanvas=document.createElement('canvas');packetCanvas.width=128;packetCanvas.height=256;const ctx=packetCanvas.getContext('2d')!;
 ctx.fillStyle='#d58282';ctx.fillRect(0,0,128,256);ctx.fillStyle='#fff3da';ctx.fillRect(8,8,112,13);ctx.fillRect(8,235,112,13);ctx.textAlign='center';ctx.font='bold 24px Arial';ctx.fillText('TUNA',64,85);ctx.font='18px Arial';ctx.fillText('TREAT',64,185);ctx.beginPath();ctx.ellipse(59,129,26,13,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(80,129);ctx.lineTo(102,112);ctx.lineTo(102,145);ctx.fill();
 const packetMap=new THREE.CanvasTexture(packetCanvas);packetMap.colorSpace=THREE.SRGBColorSpace;
 function makeFind(find:Find){
  const group=new THREE.Group();group.position.set(find.x,find.y,find.z);root.add(group);group.visible=!collected.has(find.id);
  if(find.kind==='fish'){
   oval(group,gold,0,0,0,.58,.29,.19);
   const tail=new THREE.Shape();tail.moveTo(.36,0);tail.lineTo(.88,.32);tail.quadraticCurveTo(.73,0,.88,-.32);tail.closePath();shape(group,new THREE.ExtrudeGeometry(tail,{depth:.13,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:2}),gold,0,0,-.065);
   for(const side of [-1,1]){oval(group,ink,-.32,.07,side*.175,.045,.045,.02);for(let i=0;i<2;i++){const gill=shape(group,new THREE.TorusGeometry(.19,.012,5,18,1.4),white,-.08+i*.15,.02,side*.18);gill.rotation.z=-.7;}}
   const fin=shape(group,new THREE.ConeGeometry(.15,.23,3),gold,.05,.3,0);fin.rotation.z=-.3;
  }else if(find.kind==='treat'){
   shape(group,new RoundedBoxGeometry(.48,1.15,.13,2,.05),pink);
   shape(group,new THREE.PlaneGeometry(.46,1.12),new THREE.MeshBasicMaterial({map:packetMap}),0,0,.076);
   group.rotation.z=-.18;
  }else{
   oval(group,mouseFur,0,0,0,.28,.24,.48);oval(group,mouseFur,0,.02,.37,.2,.2,.22);
   for(const side of [-1,1]){oval(group,pink,side*.19,.21,.24,.14,.14,.055);oval(group,ink,side*.115,.08,.5,.035,.035,.025);}
   oval(group,pink,0,.01,.59,.06,.045,.04);
   const tail=new THREE.CatmullRomCurve3([new THREE.Vector3(0,-.12,-.4),new THREE.Vector3(.3,-.16,-.7),new THREE.Vector3(.1,-.16,-1.05)]);
   shape(group,new THREE.TubeGeometry(tail,18,.025,6,false),pink);
   const key=shape(group,new THREE.TorusGeometry(.12,.025,6,18),gold,0,.3,-.1);key.rotation.y=Math.PI/2;
  }
  return {find,group};
 }
 const objects=finds.map(makeFind);
 const yarns=([['courtyard',4,17,'#c7886e'],['garden',2,120,'#a0abc0'],['observatory',-5,216,'#c5a060']] as const).map(([zone,x,z,color])=>{
  const group=new THREE.Group();group.position.set(x,.55,z);root.add(group);const material=mat(color);oval(group,material,0,0,0,.56,.56,.56);
  const thread=mat(new THREE.Color(color).multiplyScalar(.78).getStyle());
  for(let i=0;i<10;i++){const ring=shape(group,new THREE.TorusGeometry(.55,.025,5,36),thread);ring.rotation.set(i*.53,i*.82,i*.39);}
  return {group,zone,velocity:new THREE.Vector2()};
 });
 const particleGeometry=new THREE.SphereGeometry(1,6,4),particleMaterial=new THREE.MeshBasicMaterial({color:'#f4d69a'});
 const particles=new THREE.InstancedMesh(particleGeometry,particleMaterial,54);particles.frustumCulled=false;root.add(particles);
 const bits=Array.from({length:54},()=>({life:0,p:new THREE.Vector3(),v:new THREE.Vector3()})),matrix=new THREE.Matrix4(),rotation=new THREE.Quaternion();let burstIndex=0;
 function burst(position:THREE.Vector3){for(let i=0;i<18;i++){const bit=bits[burstIndex++%bits.length];bit.life=.7;bit.p.copy(position);bit.v.set(Math.cos(i*2.4)*2,1.5+(i%4)*.35,Math.sin(i*2.4)*2);}}
 return {root,update(dt:number,time:number,player:THREE.Vector3,velocity:THREE.Vector2,zone:Zone,active:boolean,reduced:boolean){
  for(const {find,group} of objects){
   group.visible=find.zone===zone&&!collected.has(find.id);if(!group.visible)continue;
   if(active&&canCollect({...find,...group.position},player)){
    collected.add(find.id);group.visible=false;if(!reduced)burst(group.position);
    const ids=[...collected];try{localStorage.setItem(storageKey,JSON.stringify(ids));}catch{}
    const done=finds.filter(f=>f.zone===zone).every(f=>collected.has(f.id));
    onCollect(ids,done?'All 7 found here!':find.kind==='mouse'?'Toy mouse caught':find.kind==='treat'?'Tuna treat found':'Fish found');continue;
   }
   if(!reduced&&active&&find.kind==='mouse'){
    const away=new THREE.Vector2(group.position.x-player.x,group.position.z-player.z),distance=away.length();
    const home=new THREE.Vector2(find.x-group.position.x,find.z-group.position.z);
    const direction=distance<6?away.normalize():new THREE.Vector2(Math.cos(time*.8+find.z),Math.sin(time*.8+find.z));
    if(home.length()>3.5)direction.add(home.normalize().multiplyScalar(2));direction.normalize();
    const speed=distance<6?3.8:.65,nx=group.position.x+direction.x*dt*speed,nz=group.position.z+direction.y*dt*speed;
    if(canWalk(nx,nz)){group.position.x=nx;group.position.z=nz;}group.rotation.y=Math.atan2(direction.x,direction.y);group.position.y=find.y+Math.abs(Math.sin(time*18))*.045;
   }else if(find.kind!=='mouse'){group.position.y=find.y+(reduced?0:Math.sin(time*2+find.x)*.12);group.rotation.y=reduced?.25:time*.65+find.x;}
  }
  for(const yarn of yarns){
   yarn.group.visible=yarn.zone===zone;if(!yarn.group.visible||!active)continue;
   const p=yarn.group.position,dx=p.x-player.x,dz=p.z-player.z,distance=Math.hypot(dx,dz);
   if(distance<1.6&&player.y<1&&velocity.length()>.2)yarn.velocity.set(dx/Math.max(.1,distance)*8+velocity.x*.35,dz/Math.max(.1,distance)*8+velocity.y*.35);
   const nx=p.x+yarn.velocity.x*dt,nz=p.z+yarn.velocity.y*dt;
   if(canWalk(nx,p.z))p.x=nx;else yarn.velocity.x*=-.65;
   if(canWalk(p.x,nz))p.z=nz;else yarn.velocity.y*=-.65;
   yarn.velocity.multiplyScalar(Math.exp(-dt*1.1));if(!reduced){yarn.group.rotation.x+=yarn.velocity.y*dt;yarn.group.rotation.z-=yarn.velocity.x*dt;}
  }
  for(let i=0;i<bits.length;i++){const bit=bits[i];bit.life=Math.max(0,bit.life-dt);bit.p.addScaledVector(bit.v,dt);bit.v.y-=dt*4;matrix.compose(bit.p,rotation,new THREE.Vector3().setScalar(bit.life*.12));particles.setMatrixAt(i,matrix);}particles.instanceMatrix.needsUpdate=true;
 }};
}

/** Soft vapor and short speed strokes; no flashing lights or animated floor materials. */
export function createBoostTrail(scene:THREE.Scene){
 const mesh=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:'#7cb29e',transparent:true,opacity:.62,depthWrite:false}),32);mesh.frustumCulled=false;scene.add(mesh);
 const particles=Array.from({length:32},()=>({life:0,p:new THREE.Vector3(),q:new THREE.Quaternion()})),matrix=new THREE.Matrix4(),scale=new THREE.Vector3();let index=0,elapsed=0;
 return {update(dt:number,player:THREE.Vector3,facing:number,active:boolean,reduced:boolean){
  elapsed+=dt;if(active&&!reduced&&elapsed>.035){elapsed=0;for(const side of [-1,1]){const bit=particles[index++%particles.length];bit.life=.42;bit.p.copy(player).add(new THREE.Vector3(Math.cos(facing)*side*.55-Math.sin(facing),.5,-Math.sin(facing)*side*.55-Math.cos(facing)));bit.q.setFromAxisAngle(new THREE.Vector3(0,1,0),facing);}}
  for(let i=0;i<particles.length;i++){const bit=particles[i];bit.life=Math.max(0,bit.life-dt);bit.p.y+=dt*.3;const size=reduced?0:bit.life/.42;scale.set(.08*size,.08*size,.75*size);matrix.compose(bit.p,bit.q,scale);mesh.setMatrixAt(i,matrix);}mesh.instanceMatrix.needsUpdate=true;
 }};
}
