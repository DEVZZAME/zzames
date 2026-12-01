import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { portals, zones, zoneAt, type Zone } from './museum-layout';
import { playPlatforms } from './play-layout';

/** All walking surfaces are a single opaque layer. No reflective or animated floor shaders. */
export function createMuseum(scene:THREE.Scene){
 const root=new THREE.Group();scene.add(root);const textures:THREE.Texture[]=[];
 const material=(color:string,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const stone=material('#ede4d1'),trim=material('#f9f0df'),sand=material('#d4c2a6'),clay=material('#bc7456'),wood=material('#a5784c'),bark=material('#8b8062'),bronze=material('#9a8252',.46,.55),green=material('#728569'),darkGreen=material('#4d6c58'),soil=material('#887d62'),water=material('#95bab3',.95);
 const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d')!;g.fillStyle='#d9cbb0';g.fillRect(0,0,1024,1024);
 let seed=32;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<22000;i++){g.fillStyle=random()>.5?'#ffffff0b':'#7e715309';g.fillRect(random()*1024,random()*1024,2,2);}
 g.strokeStyle='#cfc3ac';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(1024,0);g.moveTo(0,512);g.lineTo(1024,512);g.moveTo(0,0);g.lineTo(0,512);g.moveTo(512,512);g.lineTo(512,1024);g.stroke();
 const floorMap=new THREE.CanvasTexture(c);floorMap.colorSpace=THREE.SRGBColorSpace;floorMap.wrapS=floorMap.wrapT=THREE.RepeatWrapping;floorMap.repeat.set(7,7);floorMap.anisotropy=4;textures.push(floorMap);
 const floorMat=new THREE.MeshStandardMaterial({map:floorMap,roughness:1,metalness:0});
 const grass=material('#8eaa7e'),frame=material('#527b6b'),navy=material('#48748d'),sea=material('#81b9c4',1),deck=material('#c4b28e');
 const boards=document.createElement('canvas');boards.width=boards.height=512;const bg=boards.getContext('2d')!;bg.fillStyle='#bba986';bg.fillRect(0,0,512,512);
 for(let i=0;i<8;i++){bg.fillStyle=i%2?'#c1ae8b':'#cbb898';bg.fillRect(i*64+2,0,60,512);for(let j=0;j<30;j++){bg.fillStyle='#6d573014';bg.fillRect(i*64+5+random()*53,random()*512,1,15+random()*100);}bg.fillStyle='#736448';bg.fillRect(i*64+12,20,3,3);bg.fillRect(i*64+49,490,3,3);}
 const deckMap=new THREE.CanvasTexture(boards);deckMap.colorSpace=THREE.SRGBColorSpace;deckMap.wrapS=deckMap.wrapT=THREE.RepeatWrapping;deckMap.repeat.set(8,8);deckMap.anisotropy=4;textures.push(deckMap);deck.map=deckMap;
 function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=root){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 function box(x:number,y:number,z:number,w:number,h:number,d:number,mat=stone,r=.05){return mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)),mat,x,y,z);}
 function cylinder(x:number,y:number,z:number,rt:number,rb:number,h:number,mat=stone){return mesh(new THREE.CylinderGeometry(rt,rb,h,32),mat,x,y,z);}
 function sphere(x:number,y:number,z:number,sx:number,sy:number,sz:number,mat=green){const m=mesh(new THREE.SphereGeometry(1,16,12),mat,x,y,z);m.scale.set(sx,sy,sz);return m;}
 function branch(a:THREE.Vector3,b:THREE.Vector3,r:number){const m=mesh(new THREE.CylinderGeometry(r*.65,r,a.distanceTo(b),10),bark,...a.clone().add(b).multiplyScalar(.5).toArray() as [number,number,number]);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());}
 function beam(a:THREE.Vector3,b:THREE.Vector3,r:number,mat:THREE.Material){const m=mesh(new THREE.CylinderGeometry(r,r,a.distanceTo(b),8),mat,...a.clone().add(b).multiplyScalar(.5).toArray() as [number,number,number]);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());return m;}
 function arch(x:number,z:number,w:number,h:number,depth:number,mat=stone,angle=0){
   const outer=w/2,inner=outer-.38,spring=h-outer;
   const shape=new THREE.Shape();shape.moveTo(-outer,0);shape.lineTo(-outer,spring);shape.absarc(0,spring,outer,Math.PI,0,true);shape.lineTo(outer,0);shape.lineTo(inner,0);shape.lineTo(inner,spring);shape.absarc(0,spring,inner,0,Math.PI,false);shape.lineTo(-inner,0);shape.closePath();
   const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:.045,bevelSize:.045,bevelSegments:2,curveSegments:32});geo.translate(0,0,-depth/2);const m=mesh(geo,mat,x,0,z);m.rotation.y=angle;return m;
 }
 function text(label:string,x:number,y:number,z:number,width:number,color='#444c42',angle=0){
   const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=192;const ctx=canvas.getContext('2d')!;ctx.fillStyle=color;ctx.textAlign='center';ctx.font='500 66px Arial';ctx.fillText(label,768,114);const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;textures.push(t);const m=mesh(new THREE.PlaneGeometry(width,width/8),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),x,y,z);m.rotation.y=angle;m.castShadow=false;return m;
 }
 function tree(x:number,z:number,scale=1){
   cylinder(x,.33,z,1.65,1.75,.65,sand);cylinder(x,.67,z,1.5,1.5,.025,soil);
   branch(new THREE.Vector3(x,.65,z),new THREE.Vector3(x+.18,3.3*scale,z),.16*scale);
   for(let i=0;i<5;i++){const a=i*2.4;const end=new THREE.Vector3(x+Math.cos(a)*1.1*scale,(3.2+random())*scale,z+Math.sin(a)*1.1*scale);branch(new THREE.Vector3(x+.1,2*scale,z),end,.075*scale);}
   // Clusters of small leaves give a soft olive canopy, with readable branch gaps.
   const leafGeo=new THREE.SphereGeometry(1,7,5);const leaves=new THREE.InstancedMesh(leafGeo,green,420);const matrix=new THREE.Matrix4(),q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3();
   for(let i=0;i<420;i++){const theta=random()*Math.PI*2,phi=Math.acos(random()*2-1),r=Math.cbrt(random());p.set(x+Math.cos(theta)*Math.sin(phi)*r*2.1*scale,(3.9+Math.cos(phi)*r*1.25)*scale,z+Math.sin(theta)*Math.sin(phi)*r*1.8*scale);s.set(.14*scale,.045*scale,.23*scale);q.setFromEuler(new THREE.Euler(random()*2,random()*6,random()*2));matrix.compose(p,q,s);leaves.setMatrixAt(i,matrix);leaves.setColorAt(i,new THREE.Color().setHSL(.22+random()*.045,.15+random()*.12,.32+random()*.2));}leaves.castShadow=true;leaves.receiveShadow=true;root.add(leaves);
 }
 function planter(x:number,z:number,length=5){
  box(x,.35,z,length,.7,1.5,sand,.18);box(x,.72,z,length-.25,.035,1.25,soil);
  const flowers=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,5),material('#ac9db3'),Math.ceil(length*20));
  const stems=new THREE.InstancedMesh(new THREE.CylinderGeometry(.014,.02,1,5),darkGreen,flowers.count);const matrix=new THREE.Matrix4(),rotation=new THREE.Quaternion();
  for(let i=0;i<flowers.count;i++){const px=x+(random()-.5)*(length-.4),pz=z+(random()-.5)*.95,h=.25+random()*.55;rotation.setFromEuler(new THREE.Euler((random()-.5)*.3,0,(random()-.5)*.3));matrix.compose(new THREE.Vector3(px,.75+h/2,pz),rotation,new THREE.Vector3(1,h,1));stems.setMatrixAt(i,matrix);matrix.compose(new THREE.Vector3(px,.75+h,pz),rotation,new THREE.Vector3(.055,.14,.055));flowers.setMatrixAt(i,matrix);flowers.setColorAt(i,new THREE.Color(i%4?'#b4a0b5':'#e0cfb6'));}
  flowers.castShadow=true;stems.castShadow=true;root.add(flowers,stems);
 }
 function bench(x:number,z:number,angle=0){const seat=new THREE.Group();root.add(seat);seat.position.set(x,0,z);seat.rotation.y=angle;for(let i=0;i<5;i++){const m=box(0,.65,(i-2)*.16,3.8,.13,.13,wood);root.remove(m);seat.add(m);}for(const side of [-1,1]){const m=box(side*1.35,.28,0,.2,.55,.9,sand);root.remove(m);seat.add(m);}}
 for(const zone of zones){
   mesh(new THREE.BoxGeometry(56,.6,56),zone.id==='garden'?grass:zone.id==='observatory'?deck:floorMat,0,-.3,zone.z+8);
   // Low perimeter walls never obscure the player or the routes between exhibits.
   if(zone.id!=='observatory'){
    box(-26,.5,zone.z+7,.45,1,54,sand);box(26,.5,zone.z+7,.45,1,54,sand);
    for(const side of [-1,1]){tree(side*23,zone.z-8,1.2);tree(side*23,zone.z+28,1.2);planter(side*17,zone.z+32,10);}
   }
   for(let i=0;i<6;i++){box(-23+i*9.2,.12,zone.z+35,8.9,.24,1.3,sand);}
 }
 // Layered landforms close the horizon; the other rooms stay out of sight.
 for(const zone of zones){
  if(zone.id==='observatory'){for(const side of [-1,1])planter(side*16,zone.z+3,7);continue;}
  const landscape=material('#b5b89d');
  for(let i=0;i<7;i++){const x=(i-3)*12,z=zone.z-42-(i%2)*8;sphere(x,-1,z,16,2.8+(i%3)*.7,13,landscape);}
  for(const side of [-1,1])for(let i=0;i<4;i++){
   const x=side*(29+random()*5),z=zone.z-12+i*12;
   cylinder(x,1,z,.12,.2,2,bark);sphere(x,3.6,z,.8,2.7,.8,darkGreen);
  }
  for(const side of [-1,1]){planter(side*16,zone.z+3,7);}
 }
 // A quiet path is inset into the paving using broad, non-overlapping stone blocks.
 for(let i=0;i<18;i++)box(0,.025,87+i*2.5,4.5,.05,2.3,trim,.03);
 box(0,.025,112,38,.05,4,trim,.03);box(0,.025,123,44,.05,3,trim,.03);
 // The main gallery: a deep arcaded facade, roof coping, terracotta returns and wooden shutters.
 for(let i=-3;i<=3;i++){arch(i*6.6,-17,5.5,7.2,1.1);box(i*6.6,7.5,-17,6.65,1.1,1.2,stone);box(i*6.6,8.13,-17,6.8,.2,1.5,trim);}
 box(0,5.2,-20.5,48,10.4,.7,clay);box(0,10.5,-20.5,49,.3,1,trim);
 for(let i=-3;i<=3;i++){box(i*6.6,5.1,-20.05,3.3,5.6,.15,wood);for(let k=0;k<10;k++)box(i*6.6-1.48+k*.33,5.1,-19.94,.07,5.4,.05,sand);}
 text('ZZAME   /   SELECTED WORK',0,9.5,-20.05,13,'#f9f0df');
 for(const side of [-1,1]){
   for(let i=0;i<3;i++){arch(side*24,-8+i*7,6,6,1,stone,Math.PI/2);box(side*24,6.2,-8+i*7,1,1,7,stone);}
   tree(side*9,5,1.25);bench(side*8,8,side*.2);planter(side*20,17,5);
 }
 // Glasshouse: a tall, sage-green iron conservatory in a planted lawn.
 for(const side of [-1,1])for(let i=0;i<4;i++)tree(side*(11+(i%2)*5),91+i*10,.95+(i%2)*.2);
 for(const z of [88,96,104]){
  for(const side of [-1,1]){box(side*20,4,z,.18,8,.18,frame);beam(new THREE.Vector3(side*20,8,z),new THREE.Vector3(0,12,z),.09,frame);}
  beam(new THREE.Vector3(-20,8,z),new THREE.Vector3(20,8,z),.07,frame);
 }
 for(const x of [-20,-10,0,10,20])beam(new THREE.Vector3(x,12-Math.abs(x)*.2,88),new THREE.Vector3(x,12-Math.abs(x)*.2,104),.07,frame);
 const glass=new THREE.MeshStandardMaterial({color:'#c6e1cf',roughness:.85,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide});
 for(const side of [-1,1]){const roof=mesh(new THREE.PlaneGeometry(20.4,16),glass,side*10,10,96);roof.rotation.set(-Math.PI/2,0,-side*.197);roof.castShadow=false;}
 for(let i=-4;i<=4;i++){box(i*5,4,88,.1,8,.1,frame);box(i*5,4,87.98,4.85,7.8,.035,glass);}
 box(0,4,88,40,.1,.1,frame);
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const x=side*(19+random()*3),z=90+i*4;cylinder(x,.5,z,.8,.65,1,clay);
  for(let j=0;j<6;j++){const a=j*Math.PI/3,leaf=sphere(x+Math.cos(a)*.65,1.8+(j%2)*.5,z+Math.sin(a)*.65,.3,.9,.14,darkGreen);leaf.rotation.set(Math.sin(a)*.7,a,Math.cos(a)*.7);}
 }
 cylinder(0,.25,98,3.2,3.2,.5,sand);cylinder(0,.52,98,2.85,2.85,.035,water);
 const gardenArt=mesh(new THREE.TorusKnotGeometry(1.3,.23,96,16,2,3),bronze,0,2.6,98);gardenArt.rotation.x=.5;
 for(const side of [-1,1]){bench(side*7,114,side*.45);planter(side*7,119,7);}
 text('THE GLASSHOUSE',0,9.3,104.2,12,'#426450');
 // Harbor: a timber quay surrounded by a matte sea, with a lighthouse and sailboats.
 mesh(new THREE.BoxGeometry(200,.15,100),sea,0,-.85,205);
 for(const side of [-1,1])for(let i=0;i<10;i++){const z=185+i*5.5;cylinder(side*25,1,z,.15,.18,2,wood);if(i<9)beam(new THREE.Vector3(side*25,1.5,z),new THREE.Vector3(side*25,1.5,z+5.5),.035,trim);}
 for(const x of [-16,-10]){
  box(x,1.7,189,3.6,3.4,3.5,trim);for(let i=0;i<5;i++)box(x-1.45+i*.7,1.7,190.78,.32,3.4,.04,navy);
  const roof=mesh(new THREE.ConeGeometry(3,1.5,4),navy,x,4.1,189);roof.rotation.y=Math.PI/4;
  box(x,1.4,190.82,1.3,2.8,.07,wood);text('BEACH HUT',x,3,190.9,2.8,'#fff9e9');
 }
 const lighthouseStart=root.children.length;
 cylinder(16,.35,181,3.5,4,.7,stone);cylinder(16,5.9,181,1.8,2.7,11.1,trim);
 cylinder(16,6.8,181,2.15,2.31,1.8,navy);cylinder(16,11.6,181,2.7,2.7,.3,trim);cylinder(16,12.6,181,1.65,1.65,1.8,navy);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;box(16+Math.cos(a)*1.7,12.6,181+Math.sin(a)*1.7,.12,1.9,.12,trim);}
 cylinder(16,13.65,181,0,2.2,1.1,navy);cylinder(16,14.4,181,.05,.05,.7,bronze);
 const lighthouseDoor=box(16,1.45,183.58,1.2,2.9,.1,navy);lighthouseDoor.rotation.x=-.08;
 root.children.slice(lighthouseStart).forEach(object=>{object.position.y*=.76;object.scale.y*=.76;});
 function boat(x:number,z:number,scale:number){
  const hull=sphere(x,-.4,z,4.8*scale,.7*scale,1.55*scale,navy);hull.rotation.y=-.15;
  box(x,.12,z,6.8*scale,.18,2.2*scale,trim);beam(new THREE.Vector3(x,.2,z),new THREE.Vector3(x,8*scale,z),.065,wood);
  const sail=new THREE.Shape();sail.moveTo(.1,1);sail.lineTo(.1,7.8);sail.lineTo(3.7,1);sail.closePath();const sailMesh=mesh(new THREE.ShapeGeometry(sail),new THREE.MeshStandardMaterial({color:'#fff4d8',roughness:1,side:THREE.DoubleSide}),x,.2,z);sailMesh.scale.setScalar(scale);
  const jib=sailMesh.clone();jib.scale.set(-scale*.8,scale*.7,scale);jib.position.y=.4;root.add(jib);
 }
 boat(-31,187,1.3);boat(33,202,.9);boat(-12,169,.8);
 for(const side of [-1,1]){const ring=mesh(new THREE.TorusGeometry(.65,.16,10,40),clay,side*23,1.4,209);ring.rotation.y=Math.PI/2;}
 text('THE HARBOR',0,5.8,181,10,'#426c82');
 for(const platform of playPlatforms){
  const {x,z,width,depth,height,zone}=platform;
  box(x,height/2,z,width,height,depth,zone==='garden'?sand:wood,.09);
  if(zone==='garden')box(x,height+.025,z,width-.12,.05,depth-.12,trim);
  else{
   for(const side of [-1,1]){box(x+side*.9,height/2,z,.14,height+.04,depth+.03,clay);box(x,height*.25,z+side*(depth/2+.015),width,.055,.04,sand);box(x,height*.75,z+side*(depth/2+.015),width,.055,.04,sand);}
   text('FISH',x,height*.55,z+depth/2+.04,1.4,'#fff0ce');
  }
 }
 const doors:THREE.Mesh[]=[];
 for(const gate of portals){
   arch(gate.x,gate.z,3.8,5.4,.65,trim);
   const shape=new THREE.Shape();shape.moveTo(-1.48,0);shape.lineTo(-1.48,3.5);shape.absarc(0,3.5,1.48,Math.PI,0,true);shape.lineTo(1.48,0);shape.closePath();
   const color=gate.to==='garden'?'#709586':gate.to==='observatory'?'#91a8b8':'#c18b68';
   const door=mesh(new THREE.ShapeGeometry(shape,32),new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide}),gate.x,0,gate.z+.04);door.userData.portal=gate;doors.push(door);
   // Inset arch echoes suggest depth without pulsing light or flickering transparency.
   for(let i=1;i<=3;i++){const echo=arch(gate.x,gate.z+.06+i*.025,3.1-i*.45,4.9-i*.5,.025,material(color).clone());echo.scale.y=.96;}
   text(gate.label,gate.x,6.1,gate.z+.12,6);text(gate.label,gate.x,6.1,gate.z-.12,6,'#444c42',Math.PI);text('WALK THROUGH  →',gate.x,1.3,gate.z+.4,2.6,'#fff8ec');text('WALK THROUGH  →',gate.x,1.3,gate.z-.12,2.6,'#fff8ec',Math.PI);
   box(gate.x,.025,gate.z+2,2.8,.05,2.6,sand);
 }
 // Batch each room independently. Hidden rooms must not leave AO silhouettes in the fog.
 root.updateMatrixWorld(true);const batches=new Map<Zone,Map<THREE.Material,THREE.BufferGeometry[]>>();const remove:THREE.Mesh[]=[],roomObjects=new Map<Zone,THREE.Object3D[]>();
 const register=(zone:Zone,object:THREE.Object3D)=>{const objects=roomObjects.get(zone)??[];objects.push(object);roomObjects.set(zone,objects);};
 root.traverse(object=>{if(!(object instanceof THREE.Mesh))return;const position=object.getWorldPosition(new THREE.Vector3());if(object instanceof THREE.InstancedMesh&&object.count){const instance=new THREE.Matrix4();object.getMatrixAt(0,instance);position.setFromMatrixPosition(instance).applyMatrix4(object.matrixWorld);}const room=zoneAt(position.z);
  if(object instanceof THREE.InstancedMesh||doors.includes(object)||Array.isArray(object.material)||object.material.transparent){register(room,object);return;}
  const geo=(object.geometry.index?object.geometry.toNonIndexed():object.geometry.clone()).applyMatrix4(object.matrixWorld);geo.deleteAttribute('uv1');const roomBatch=batches.get(room)??new Map<THREE.Material,THREE.BufferGeometry[]>(),batch=roomBatch.get(object.material)??[];batch.push(geo);roomBatch.set(object.material,batch);batches.set(room,roomBatch);remove.push(object);
 });
 for(const object of remove){object.removeFromParent();object.geometry.dispose();}
 for(const [zone,batch] of batches)for(const [mat,geos] of batch){const merged=mergeGeometries(geos,false);geos.forEach(g=>g.dispose());if(merged){const m=new THREE.Mesh(merged,mat);m.castShadow=true;m.receiveShadow=true;scene.add(m);register(zone,m);}}
 const setZone=(active:Zone)=>{for(const [zone,objects] of roomObjects)for(const object of objects)object.visible=zone===active;};setZone('courtyard');
 return {textures,doors,setZone};
}
