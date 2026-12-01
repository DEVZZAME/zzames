import * as THREE from 'three';
import { catBreeds, defaultCat, type CatId } from './cat-breeds';
import type { CatPose } from './adventure-layout';

/** Shared articulated anatomy; each reference cat gets its own coat, face and proportions. */
export function createCat(){
 const group=new THREE.Group(),pivot=new THREE.Group(),body=new THREE.Group(),head=new THREE.Group();
 group.add(pivot);pivot.position.y=1;body.position.y=-1;pivot.add(body);body.add(head);head.position.set(0,1.06,.49);
 const fur=new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.88,sheen:.5,sheenRoughness:.8,sheenColor:'#d8d1c3'});
 // A fine, static normal relief gives close-ups a short coat without transparent fur shells.
 const fibers=document.createElement('canvas');fibers.width=fibers.height=512;const fiber=fibers.getContext('2d')!;
 fiber.fillStyle='#888888';fiber.fillRect(0,0,512,512);let seed=41;
 const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 for(let i=0;i<9000;i++){const x=random()*512,y=random()*512;fiber.strokeStyle=i%2?'#a0a0a0':'#707070';fiber.lineWidth=.6;fiber.beginPath();fiber.moveTo(x,y);fiber.lineTo(x+(random()-.5)*2,y+3+random()*5);fiber.stroke();}
 fur.bumpMap=new THREE.CanvasTexture(fibers);fur.bumpScale=.008;
 const patterned=fur.clone();patterned.vertexColors=true;
 const point=fur.clone(),earFur=fur.clone(),muzzleLeft=fur.clone(),muzzleRight=fur.clone(),paws=fur.clone();
 const pink=new THREE.MeshStandardMaterial({color:'#ad8b7f',roughness:1});
 const noseMaterial=new THREE.MeshStandardMaterial({roughness:.65});
 const ink=new THREE.MeshStandardMaterial({color:'#141c1b',roughness:.5});
 const iris=new THREE.MeshPhysicalMaterial({color:'#a5b779',roughness:.2,clearcoat:1,clearcoatRoughness:.1});
 const whiskerMaterial=new THREE.MeshStandardMaterial({color:'#e4ded0',roughness:1});
 const glint=new THREE.MeshBasicMaterial({color:'#fff9eb'});
 function oval(parent:THREE.Object3D,x:number,y:number,z:number,sx:number,sy:number,sz:number,mat:THREE.Material,segments=40){
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,segments,Math.round(segments*.75)),mat);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
 }
 function line(parent:THREE.Object3D,points:THREE.Vector3[],radius:number,material:THREE.Material){
  const mesh=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),16,radius,5,false),material);parent.add(mesh);return mesh;
 }
 const torso=oval(body,0,.62,-.16,.52,.44,.66,patterned,64);
 const haunches=[-1,1].map(side=>oval(body,side*.28,.48,-.48,.26,.29,.31,patterned));
 const skull=new THREE.SphereGeometry(1,80,60),positions=skull.attributes.position;
 for(let i=0;i<positions.count;i++){const y=positions.getY(i);positions.setX(i,positions.getX(i)*(1+.16*Math.exp(-((y+.25)**2)*8)));}skull.computeVertexNormals();
 const face=new THREE.Mesh(skull,patterned);face.scale.set(.57,.46,.43);face.castShadow=true;face.receiveShadow=true;head.add(face);
 const ears:THREE.Group[]=[],eyes:THREE.Group[]=[],closedEyes:THREE.Mesh[]=[];
 for(const side of [-1,1]){
  const ear=new THREE.Group();ear.position.set(side*.41,.28,-.045);ear.rotation.z=-side*.22;head.add(ear);ears.push(ear);
  const shape=new THREE.Shape();shape.moveTo(-.19,0);shape.quadraticCurveTo(-.22,.18,-.055,.55);shape.quadraticCurveTo(-.035,.59,-.013,.54);shape.quadraticCurveTo(.22,.18,.2,0);shape.quadraticCurveTo(0,-.1,-.19,0);
  const shell=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.09,bevelEnabled:true,bevelSize:.055,bevelThickness:.06,bevelSegments:4,curveSegments:14}),earFur);shell.castShadow=true;ear.add(shell);
  const inner=new THREE.Mesh(new THREE.ShapeGeometry(shape,20),pink);inner.scale.set(.66,.77,1);inner.position.set(0,.045,.157);ear.add(inner);
  const eye=new THREE.Group();eye.position.set(side*.23,-.015,.397);eye.rotation.z=-side*.035;head.add(eye);eyes.push(eye);
  oval(eye,0,0,0,.145,.159,.038,ink);
  oval(eye,0,0,.019,.132,.148,.031,iris);
  oval(eye,0,.008,.045,.114,.135,.02,ink);
  oval(eye,-.035,.058,.065,.029,.033,.007,glint,20);
  oval(eye,.037,-.045,.062,.011,.013,.005,glint,16);
  const lid=line(head,[new THREE.Vector3(side*.105,-.015,.42),new THREE.Vector3(side*.23,-.045,.437),new THREE.Vector3(side*.35,-.009,.405)],.009,point);lid.visible=false;closedEyes.push(lid);
  const muzzle=oval(head,side*.078,-.192,.412,.105,.067,.042,side===-1?muzzleLeft:muzzleRight);
  muzzle.rotation.z=-side*.09;
  for(let i=0;i<2;i++){
   line(head,[new THREE.Vector3(side*.16,-.19,.446),new THREE.Vector3(side*.36,-.18+(i-.5)*.04,.44),new THREE.Vector3(side*.52,-.17+(i-.5)*.075,.38)],.003,whiskerMaterial);
  }
 }
 const chin=oval(head,0,-.258,.35,.1,.05,.055,muzzleLeft);
 const noseShape=new THREE.Shape();noseShape.moveTo(-.061,-.144);noseShape.quadraticCurveTo(0,-.124,.061,-.144);noseShape.quadraticCurveTo(.04,-.176,0,-.194);noseShape.quadraticCurveTo(-.04,-.176,-.061,-.144);
 const nose=new THREE.Mesh(new THREE.ExtrudeGeometry(noseShape,{depth:.018,bevelEnabled:true,bevelSize:.007,bevelThickness:.007,bevelSegments:3}),noseMaterial);nose.scale.set(.62,.62,.6);nose.position.set(0,-.065,.455);head.add(nose);
 line(head,[new THREE.Vector3(-.048,-.222,.444),new THREE.Vector3(-.025,-.237,.453),new THREE.Vector3(0,-.219,.459),new THREE.Vector3(.025,-.237,.453),new THREE.Vector3(.048,-.222,.444)],.0045,ink);
 line(head,[new THREE.Vector3(0,-.184,.465),new THREE.Vector3(0,-.219,.459)],.004,ink);
 const tongue=oval(head,0,-.248,.45,.03,.045,.012,pink,24);tongue.visible=false;
 const legs:THREE.Group[]=[],legCoats:THREE.Mesh[]=[];
 for(const side of [-1,1])for(const back of [false,true]){
  const leg=new THREE.Group();leg.position.set(side*.32,.49,back?-.5:.38);body.add(leg);legs.push(leg);
  legCoats.push(oval(leg,0,-.11,0,.17,.235,.18,patterned));
  oval(leg,0,-.37,.07,.2,.12,.22,paws);
 }
 const tailRoot=new THREE.Group();tailRoot.position.set(0,.67,-.67);tailRoot.scale.set(.9,.82,.9);body.add(tailRoot);
 const tailCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(0,.18,-.35),new THREE.Vector3(.04,.72,-.52),new THREE.Vector3(.25,1.04,-.44),new THREE.Vector3(.4,.98,-.31)]);
 const tailGeo=new THREE.TubeGeometry(tailCurve,64,.1,14,false),tp=tailGeo.attributes.position;
 for(let i=0;i<tp.count;i++){const segment=Math.floor(i/15)/64,center=tailCurve.getPointAt(Math.min(segment,1)),factor=1-.52*segment;tp.setXYZ(i,center.x+(tp.getX(i)-center.x)*factor,center.y+(tp.getY(i)-center.y)*factor,center.z+(tp.getZ(i)-center.z)*factor);}tailGeo.computeVertexNormals();
 const tail=new THREE.Mesh(tailGeo,patterned);tail.castShadow=true;tailRoot.add(tail);oval(tailRoot,.4,.98,-.31,.049,.049,.049,point,20);
 const smooth=THREE.MathUtils.smoothstep;
 function paint(mesh:THREE.Mesh,sample:(x:number,y:number,z:number,index:number)=>THREE.Color){
  const p=mesh.geometry.attributes.position,colors=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const c=sample(p.getX(i),p.getY(i),p.getZ(i),i);colors[i*3]=c.r;colors[i*3+1]=c.g;colors[i*3+2]=c.b;}
  mesh.geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
 }
 function setBreed(id:CatId){
  const cat=catBreeds.find(cat=>cat.id===id)!;
  fur.color.set(cat.fur);point.color.set(cat.point);earFur.color.set(cat.pattern==='point'||id==='tuxedo'?cat.point:cat.fur);paws.color.set(cat.paws);iris.color.set(cat.eyes).multiplyScalar(.7);noseMaterial.color.set(cat.nose);
  muzzleLeft.color.set(cat.muzzle);muzzleRight.color.set(id==='tuxedo'?cat.fur:cat.muzzle);
  pink.color.set(id==='siamese'?'#ab857b':id==='tuxedo'?'#9c7c7d':'#d5aaa0');
  const base=new THREE.Color(cat.fur),dark=new THREE.Color(cat.point),light=new THREE.Color(cat.muzzle),chestColor=new THREE.Color(cat.chest),color=new THREE.Color();
  const grain=(x:number,y:number,z:number)=>.97+.03*Math.sin(x*63+y*71+z*57);
  paint(face,(x,y,z)=>{
   const front=smooth(z,.08,.5);let stripe=0;
   if(cat.pattern==='point')stripe=front*(1-.2*smooth(y,.55,.9));
   if(cat.pattern==='tabby'){
    const ax=Math.abs(x),mLine=.12+Math.abs(y-.55)*.55;
    const forehead=(1-smooth(Math.abs(ax-mLine),id==='tabby'?.055:.035,id==='tabby'?.13:.095))*smooth(y,.17,.38);
    const center=(1-smooth(ax,.05,id==='tabby'?.17:.11))*smooth(y,.4,.78);
    const cheek=(1-smooth(Math.abs(Math.sin(y*18+ax*3)),.18,.5))*smooth(ax,.43,.83)*(1-smooth(y,.08,.35));
    stripe=Math.max(forehead,center,cheek)*front*.68;
   }
   color.copy(base).lerp(dark,stripe);
   if(id==='gray')color.lerp(light,(1-smooth(y,-.45,-.15))*front*.85);
   return color.multiplyScalar(grain(x,y,z));
  });
  const coat=(x:number,y:number,z:number)=>{
   const stripes=cat.pattern==='tabby'?smooth(Math.cos(z*17+x*2+Math.sin(y*7)*.7),.55,.88)*smooth(Math.abs(x),.25,.75)*.75:0;
   const spine=cat.pattern==='tabby'?(1-smooth(Math.abs(x),.08,.32))*smooth(y,.55,.9)*.6:0;
   color.copy(base).lerp(dark,Math.max(stripes,spine)*.7);
   if(id==='tuxedo'||id==='gray')color.lerp(chestColor,smooth(z,.3,.72)*(1-smooth(Math.abs(x),.3,.72)));
   return color.multiplyScalar(grain(x,y,z));
  };
  paint(torso,coat);haunches.forEach(mesh=>paint(mesh,coat));
  legCoats.forEach(mesh=>paint(mesh,(x,y,z)=>color.copy(base).lerp(dark,cat.pattern==='point'?.4*(1-smooth(y,-.6,.8)):cat.pattern==='tabby'?smooth(Math.cos(y*14+z*2),.5,.85)*.65:0)));
  paint(tail,(x,y,z,index)=>color.copy(base).lerp(dark,cat.pattern==='point'?1:cat.pattern==='tabby'?smooth(Math.cos(Math.floor(index/15)/64*39),.1,.55)*.9:0));
  body.scale.x=cat.slender;head.scale.set(1,1,1);ears.forEach(ear=>ear.scale.set(.83,cat.ear*.48,.85));chin.visible=id!=='siamese';
 }
 setBreed(defaultCat);
 let stride=0,blend=0,sleep=0,groom=0,stretch=0;
 return {group,pivot,setBreed,animate(dt:number,time:number,moving:boolean,height:number,reduced:boolean,flip=0,boosting=false,pose:CatPose='stand'){
  const ease=1-Math.exp(-dt*8),still=!moving&&height<.05;
  blend=THREE.MathUtils.lerp(blend,moving?1:0,1-Math.exp(-dt*12));if(moving)stride+=dt*(boosting?18:10);
  sleep=THREE.MathUtils.lerp(sleep,still&&pose==='sleep'?1:0,ease);
  groom=THREE.MathUtils.lerp(groom,still&&pose==='groom'?1:0,ease);
  stretch=THREE.MathUtils.lerp(stretch,still&&pose==='stretch'?1:0,ease);
  legs.forEach((leg,i)=>{leg.rotation.x=(reduced?0:Math.sin(stride+(boosting?(i%2?Math.PI:0):(i===0||i===3?0:Math.PI)))*(boosting?.9:.5)*blend)+(height>.1?.3:0);leg.rotation.z=0;
   leg.rotation.x+=sleep*1.28+(i%2===0?-stretch*.85:stretch*.18);if(i===2){leg.rotation.x-=groom*1.95;leg.rotation.z=-groom*.15;}
  });
  body.position.y=-1-sleep*.36-stretch*.12+(reduced?0:Math.abs(Math.sin(stride))*.05*blend+Math.sin(time*2)*.009*(1-blend));
  body.rotation.x=stretch*.22;body.rotation.z=-sleep*.08;
  head.position.y=1.06-sleep*.12-stretch*.15;head.position.z=.49+sleep*.03+stretch*.16;
  head.rotation.y=(reduced?0:Math.sin(time*.55)*.07*(1-blend))+sleep*.27+groom*.15;
  head.rotation.z=sleep*.12-groom*.2+(reduced?0:Math.sin(stride)*.018*blend);
  head.rotation.x=(boosting?.1:0)+sleep*.18+groom*(.28+Math.sin(time*8)*.07)+stretch*.12;
  const blink=!reduced&&Math.sin(time*.63)>.998;
  eyes.forEach(eye=>eye.scale.y=Math.max(.04,1-sleep*.97-(blink?.92:0)));closedEyes.forEach(eye=>eye.visible=sleep>.8||blink);
  tongue.visible=groom>.8&&Math.sin(time*8)>.45;
  ears.forEach((ear,i)=>ear.rotation.z=(i===0?.22:-.22)+(reduced?0:Math.sin(time*.9+i)*.025)+sleep*(i===0?.16:-.16));
  tailRoot.rotation.z=(reduced?0:Math.sin(time*2.1)*.14)+sleep*1.7;
  tailRoot.rotation.x=sleep*1.15-stretch*.3;tailRoot.rotation.y=sleep*.7;
  pivot.rotation.x=reduced?0:-flip*Math.PI*2;
 }};
}
