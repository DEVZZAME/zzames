import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { exhibits } from './types';

const palette=['#4f7c76','#c19a65','#b77659','#8197a4','#81945f','#a17a67'];
const dark=new THREE.MeshStandardMaterial({color:'#414c48',metalness:.1,roughness:.7});
function box(parent:THREE.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,material:THREE.Material){
  const mesh=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(.08,w/4,h/4,d/4)),material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function tube(points:THREE.Vector3[],radius:number,material:THREE.Material,parent:THREE.Object3D){
  const curve=new THREE.CatmullRomCurve3(points);const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,48,radius,6,false),material);parent.add(mesh);return curve;
}
function plateTexture(index:number){
  const c=document.createElement('canvas');c.width=1536;c.height=900;const g=c.getContext('2d')!;
  const backgrounds=['#e3eae2','#eee7d8','#eddfd4','#e3e8e6','#e6eadb','#eee1d7'];g.fillStyle=backgrounds[index];g.fillRect(0,0,c.width,c.height);
  for(let i=0;i<4000;i++){g.fillStyle=i%2?'#ffffff05':'#00000009';g.fillRect(i*139%1536,i*83%900,2,1);}
  g.fillStyle=palette[index];g.font='700 28px Arial';g.fillText('ZZAME   /   '+exhibits[index].label,54,70);
  g.font='20px monospace';g.textAlign='right';g.fillText(String(index+1).padStart(2,'0')+' / '+String(exhibits.length).padStart(2,'0'),1480,70);g.textAlign='left';
  g.strokeStyle=palette[index];g.globalAlpha=.35;g.beginPath();g.moveTo(55,796);g.lineTo(1480,796);g.stroke();g.globalAlpha=1;
  g.font='20px monospace';g.fillText(['DATA COLLECTION','ANDROID / AUTOMATION','IDENTITY / VERIFICATION','DOCUMENT / WORKFLOW','SERVICE / ARCHITECTURE','AI / WORKFLOWS / DATA'][index],55,846);
  g.textAlign='right';g.fillText('HANSOL   /   SELECTED WORK',1480,846);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}

/** Physical objects protrude from the display; the same objects are used in both views. */
export function createArtwork(index:number){
  const config=exhibits[index];const group=new THREE.Group();group.position.set(config.x,config.y,config.z);group.rotation.y=config.angle;
  const texture=plateTexture(index);const w=config.width,h=config.height;
  box(group,0,0,-.28,w+.24,h+.24,.5,new THREE.MeshStandardMaterial({color:'#f6f0e1',roughness:.85}));
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:texture,emissiveMap:texture,emissive:'#ffffff',emissiveIntensity:0,roughness:.85,metalness:.04,envMapIntensity:.15}));screen.position.z=.01;group.add(screen);
  const edge=new THREE.MeshStandardMaterial({color:'#c4bba9',metalness:.15,roughness:.8});
  for(const x of [-w/2,w/2])box(group,x,0,.03,.065,h,.09,edge);
  for(const y of [-h/2,h/2])box(group,0,y,.03,w,.065,.09,edge);
  const bolt=new THREE.MeshStandardMaterial({color:'#b0b6ad',metalness:1,roughness:.38});
  for(const x of [-w/2+.13,w/2-.13])for(const y of [-h/2+.13,h/2-.13]){const b=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),bolt);b.position.set(x,y,.11);group.add(b);}
  const structure=new THREE.Group();structure.position.set(.9,0,.65);structure.scale.setScalar(h/6.4);group.add(structure);
  const enamel=new THREE.MeshPhysicalMaterial({color:palette[index],metalness:.08,roughness:.55,clearcoat:.08,envMapIntensity:.4});
  const white=new THREE.MeshStandardMaterial({color:'#f5f1e4',metalness:.1,roughness:.55});
  const glow=new THREE.MeshStandardMaterial({color:palette[index],emissive:palette[index],emissiveIntensity:.15,roughness:.5});
  const animated:((time:number)=>void)[]=[];
  const textures=[texture];
  const titleCanvas=document.createElement('canvas');titleCanvas.width=1536;titleCanvas.height=180;
  const titleContext=titleCanvas.getContext('2d')!;titleContext.textAlign='center';titleContext.fillStyle=palette[index];titleContext.shadowColor=palette[index];titleContext.shadowBlur=0;titleContext.font='bold 64px "Apple SD Gothic Neo",sans-serif';titleContext.fillText(['SCRAPING SYSTEM','ANDROID SMS AGENT','IDENTITY VERIFICATION','CONTRACT AUTOMATION','MICROSERVICES','BCAVE / AX PROJECTS'][index],768,105);
  const titleTexture=new THREE.CanvasTexture(titleCanvas);titleTexture.colorSpace=THREE.SRGBColorSpace;textures.push(titleTexture);
  const title=new THREE.Sprite(new THREE.SpriteMaterial({map:titleTexture,transparent:true,depthWrite:false}));title.position.set(0,h/2+.85,0);title.scale.set(w*1.05,w*.123,1);group.add(title);


  if(index===0){
    const labels=['MARKET API','COLLECTOR','SETTLEMENT DB'];
    labels.forEach((label,i)=>{
      const rack=new THREE.Group();rack.position.set((i-1)*1.7,0,0);structure.add(rack);
      box(rack,0,0,0,1.3,2.8,.7,dark);
      for(let row=0;row<5;row++){box(rack,0,.95-row*.45,.4,1.05,.26,.12,white);box(rack,.4,.95-row*.45,.48,.07,.07,.02,glow);}
      const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d')!;ctx.fillStyle=palette[index];ctx.font='bold 42px monospace';ctx.textAlign='center';ctx.fillText(label,256,62);const t=new THREE.CanvasTexture(c);textures.push(t);const caption=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));caption.position.y=1.8;caption.scale.set(1.6,.3,1);rack.add(caption);
    });
    for(let i=0;i<2;i++){const curve=tube([new THREE.Vector3((i-1)*1.7,-1.7,0),new THREE.Vector3((i-.5)*1.7,-2,.5),new THREE.Vector3(i*1.7,-1.7,0)],.025,glow,structure);const packet=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),white);structure.add(packet);animated.push(t=>packet.position.copy(curve.getPoint((t*.25)%1)));}
  }
  if(index===1){
    const phone=new THREE.Group();phone.rotation.set(-.05,-.3,-.14);phone.position.x=-.55;structure.add(phone);
    const shape=new THREE.Shape();const hw=.94,hh=1.8,r=.16;
    shape.moveTo(-hw+r,-hh);shape.lineTo(hw-r,-hh);shape.quadraticCurveTo(hw,-hh,hw,-hh+r);shape.lineTo(hw,hh-r);shape.quadraticCurveTo(hw,hh,hw-r,hh);shape.lineTo(-hw+r,hh);shape.quadraticCurveTo(-hw,hh,-hw,hh-r);shape.lineTo(-hw,-hh+r);shape.quadraticCurveTo(-hw,-hh,-hw+r,-hh);
    phone.add(new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3,steps:1}),dark));
    const c=document.createElement('canvas');c.width=512;c.height=1024;const g=c.getContext('2d')!;
    g.fillStyle='#e5bd7a';g.fillRect(0,0,512,1024);g.fillStyle='#1c2525';g.font='bold 40px Arial';g.fillText('SMS AGENT',34,85);g.font='21px monospace';g.fillText('AUTHENTICATION',34,144);g.fillRect(34,183,444,2);g.font='bold 102px monospace';g.fillText('284',34,375);g.fillText('601',34,495);g.font='22px monospace';g.fillText('RECEIVED → VERIFIED',34,610);g.fillText('ANDROID  /  SERVER',34,948);
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;textures.push(map);
    const glass=new THREE.Mesh(new THREE.PlaneGeometry(1.7,3.25),new THREE.MeshBasicMaterial({map}));glass.position.z=.23;phone.add(glass);
    box(phone,0,1.58,.25,.4,.06,.025,dark);
    for(let i=0;i<3;i++){box(structure,1.65,-.7+i*.65,.1,1.2,.4,.7,enamel);box(structure,1.98,-.7+i*.65,.47,.04,.05,.02,glow);}
    const path=tube([new THREE.Vector3(.3,-1.3,.2),new THREE.Vector3(.6,-1.7,1),new THREE.Vector3(1.6,-1.45,1),new THREE.Vector3(1.65,-.7,.6)],.018,white,structure);
    const packet=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),glow);structure.add(packet);
    animated.push(t=>{phone.rotation.y=-.3+Math.sin(t*.3)*.12;packet.position.copy(path.getPoint(t*.2%1));});
  }
  if(index===2){
    box(structure,0,-.35,.1,2.6,2.2,.7,enamel);
    const shackle=new THREE.Mesh(new THREE.TorusGeometry(.9,.16,16,64,Math.PI),white);shackle.position.set(0,.65,.1);structure.add(shackle);
    const keyhole=new THREE.Mesh(new THREE.CircleGeometry(.2,32),dark);keyhole.position.set(0,-.2,.46);structure.add(keyhole);box(structure,0,-.47,.46,.13,.45,.025,dark);
    const token=new THREE.Group();token.position.set(1.9,-1.3,.8);token.rotation.z=-.2;structure.add(token);box(token,0,0,0,1.4,.7,.1,white);
    animated.push(t=>{token.position.y=-1.3+Math.sin(t*.65)*.07;});
  }
  if(index===3){
    structure.rotation.set(.08,-.3,-.12);
    for(let layer=0;layer<3;layer++){
      const geometry=new THREE.PlaneGeometry(3.1,3.7,28,28);const positions=geometry.attributes.position;
      for(let i=0;i<positions.count;i++){const x=positions.getX(i),y=positions.getY(i);positions.setZ(i,Math.sin(x*.95+y*.4)*.38+layer*.22);}
      geometry.computeVertexNormals();
      const paper=new THREE.Mesh(geometry,new THREE.MeshPhysicalMaterial({color:layer===2?'#eee5cc':'#7d8177',roughness:.7,side:THREE.DoubleSide,sheen:.3}));paper.position.set(layer*.15,layer*.12,0);structure.add(paper);
    }
    const ink=new THREE.MeshBasicMaterial({color:'#27342f'});
    for(let i=0;i<7;i++){const y=1.35-i*.25;const pts=[];for(let k=0;k<=12;k++){const x=-1.05+k*.17;pts.push(new THREE.Vector3(x+.3,y+.24,Math.sin(x*.95+y*.4)*.38+.46));}tube(pts,.012,ink,structure);}
    const seal=new THREE.Mesh(new THREE.CylinderGeometry(.33,.33,.055,48),new THREE.MeshStandardMaterial({color:'#ae3d2c',roughness:.75}));seal.rotation.x=Math.PI/2;seal.position.set(.8,-.86,.67);structure.add(seal);
    animated.push(t=>structure.rotation.y=-.3+Math.sin(t*.25)*.17);
  }
  if(index===4){
    structure.rotation.set(.3,.65,.15);structure.position.x=.8;
    const clusters=new THREE.Group();structure.add(clusters);
    for(let i=0;i<27;i++){
      const x=i%3-1,y=Math.floor(i/3)%3-1,z=Math.floor(i/9)-1;
      const cube=box(clusters,x*.85,y*.85,z*.85,.61,.61,.61,i%7?enamel:white);
      animated.push(t=>{const separation=.84+(Math.sin(t*.45)+1)*.14;cube.position.set(x*separation,y*separation,z*separation);});
    }
    const lines=new THREE.EdgesGeometry(new THREE.BoxGeometry(2.8,2.8,2.8));clusters.add(new THREE.LineSegments(lines,new THREE.LineBasicMaterial({color:'#d6e5b5',transparent:true,opacity:.4})));
    animated.push(t=>{structure.rotation.y=.65+t*.08;});
  }

  if(index===5){
    structure.position.x=.6;
    const nodes=[[-1.55,.95],[1.45,.95],[-1.55,-1.1],[1.45,-1.1]];
    nodes.forEach(([x,y],i)=>{
      box(structure,x,y,.1,1.65,1.45,.24,white);
      tube([new THREE.Vector3(x,y,.15),new THREE.Vector3(x*.45,y*.45,.2),new THREE.Vector3(0,0,.3)],.035,enamel,structure);
      if(i===0){box(structure,x,y,.27,1.2,.85,.03,enamel);const hill=new THREE.Mesh(new THREE.ConeGeometry(.45,.5,3),white);hill.position.set(x,y-.1,.36);structure.add(hill);}
      if(i===1)for(let row=0;row<4;row++)box(structure,x,y+.35-row*.23,.28,row===3?.55:1.1,.065,.03,enamel);
      if(i===2){box(structure,x,y+.06,.29,1.08,.63,.1,enamel);for(const dot of [-.3,0,.3])box(structure,x+dot,y+.06,.36,.08,.08,.035,white);}
      if(i===3)for(let column=0;column<3;column++){const h=.35+column*.23;box(structure,x-.4+column*.4,y-.4+h/2,.3,.22,h,.06,enamel);}
    });
    const hub=new THREE.Mesh(new THREE.IcosahedronGeometry(.43,2),enamel);hub.position.z=.5;structure.add(hub);animated.push(t=>{hub.rotation.y=t*.25;});
  }
  return {group,screen,textures,update(time:number){animated.forEach(fn=>fn(time));}};
}
