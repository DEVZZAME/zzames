import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { addSeoulArchitecture } from './seoul';

function surfaceTexture(){
  const c=document.createElement('canvas');c.width=512;c.height=512;const ctx=c.getContext('2d')!;
  ctx.fillStyle='#4c5050';ctx.fillRect(0,0,512,512);
  let seed=17;for(let i=0;i<30000;i++){seed=(seed*1664525+1013904223)>>>0;const a=seed/4294967296;ctx.fillStyle=i%2?'#0000000b':'#ffffff08';ctx.fillRect(i*97%512,Math.floor(a*512),1,2);}
  ctx.fillStyle='#303535';for(let i=0;i<512;i+=128){ctx.fillRect(i,0,2,512);ctx.fillRect(0,i,512,2);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,4);return t;
}
function signTexture(text:string,vertical:boolean,lit:boolean){
  const c=document.createElement('canvas');c.width=vertical?256:1024;c.height=vertical?1024:256;const g=c.getContext('2d')!;
  g.fillStyle=lit?'#c8d3c8':'#253a39';g.fillRect(0,0,c.width,c.height);g.fillStyle=lit?'#172b2b':'#e6dbb7';g.textAlign='center';
  g.font=`800 ${vertical?150:155}px "Apple SD Gothic Neo",sans-serif`;
  if(vertical)text.split('').forEach((char,i)=>g.fillText(char,128,210+i*210));else g.fillText(text,512,182);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
export function addDistrict(scene:THREE.Scene){
  const root=new THREE.Group();scene.add(root);const textures:THREE.Texture[]=[];
  const concreteMap=surfaceTexture();textures.push(concreteMap);
  const concrete=new THREE.MeshStandardMaterial({color:'#343e3c',map:concreteMap,roughness:.94,metalness:.05,envMapIntensity:.12});
  const metal=new THREE.MeshStandardMaterial({color:'#27302e',roughness:.52,metalness:.65});
  const pale=new THREE.MeshStandardMaterial({color:'#686d64',roughness:.8});
  const black=new THREE.MeshStandardMaterial({color:'#11191a',roughness:.67,metalness:.35});
  const warm=new THREE.MeshStandardMaterial({color:'#bca782',emissive:'#e7b57f',emissiveIntensity:.24,roughness:.8});
  const blue=new THREE.MeshStandardMaterial({color:'#587a81',emissive:'#5d9eae',emissiveIntensity:.12,roughness:.5});
  const unit=new THREE.BoxGeometry(1,1,1);
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,material:THREE.Material,parent:THREE.Object3D=root)=>{const m=new THREE.Mesh(unit,material);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;};
  let seed=88;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  // Buildings wrap the courtyard. Their windows have recesses, lintels and actual depth.
  const blocks=[[-23,6,-7,8,12,12],[23,7,-7,8,14,12],[-24,6,10,7,12,9],[24,6,10,7,12,9],[-10,8,-29,16,16,6],[8,11,-28,12,22,7],[22,12,-29,10,24,6]];
  blocks.forEach(([x,y,z,w,h,d],bi)=>{
    box(x,y,z,w,h,d,concrete);box(x,h+.18,z,w+.4,.35,d+.4,pale);
    for(let row=0;row<Math.floor(h/2);row++)for(let col=0;col<Math.floor(w/1.4);col++){
      const wx=x-w/2+.8+col*1.4,wy=1.2+row*2;
      box(wx,wy,z+d/2+.025,.85,1.1,.08,black);if(random()>.66)box(wx,wy,z+d/2+.075,.64,.89,.025,random()>.6?warm:blue);
      box(wx,wy-.61,z+d/2+.16,1,.08,.36,pale);box(wx,wy,z+d/2+.1,.03,1.02,.025,metal);
    }
    for(let i=0;i<3;i++){
      box(x-w/2+.5+i*2.7,h+.7,z,1.2,1.2,.9,metal);
      box(x-w/2+.5+i*2.7,h+.7,z+.47,.8,.7,.04,black);
      for(let k=0;k<5;k++)box(x-w/2+.5+i*2.7,h+.45+k*.12,z+.5,.8,.018,.03,pale);
    }
    if(bi<4){const side=Math.sign(x);for(let row=0;row<4;row++)for(let col=0;col<5;col++){box(x-side*(w/2+.04),1.5+row*2,z-d/2+1+col*2,.06,1.05,.85,random()>.72?warm:black);}}
  });
  for(let i=0;i<17;i++){
    const x=-44+i*5.5,h=12+random()*23,z=-42-random()*14;box(x,h/2,z,4,h,7,metal);
    for(let j=0;j<9;j++)box(x-1+random()*2,j*2+3,z+3.54,.12,.6,.03,j%3?blue:warm);
  }
  // Independent Korean shop signage; lettering belongs to the buildings, not the interface.
  const signs:[string,number,number,number,number,boolean,boolean][]=[['전기전자',-17.8,10,-8,1.1,true,true],['인쇄',18.3,9,-8,-.8,true,true],['금속가공',-20,5.9,5,.9,false,false],['공구',21,6.5,6,-.7,true,false],['세운상가',6,14,-23,0,false,true],['을지로',-10,11,-25,.12,false,false]];
  signs.forEach(([text,x,y,z,angle,vertical,lit])=>{
    const group=new THREE.Group();group.position.set(x,y,z);group.rotation.y=angle;root.add(group);
    const width=vertical?1.2:4.8,height=vertical?5:1.2;
    box(0,0,-.1,width+.1,height+.1,.2,metal,group);const map=signTexture(text,vertical,lit);textures.push(map);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({map}));group.add(m);
    if(lit){const light=new THREE.PointLight('#acddd5',5,9,2);light.position.set(0,0,1);group.add(light);}
  });
  // Sidewalks, drains, traffic marks and benches establish scale at ground level.
  for(const side of [-1,1]){
    box(side*19,.12,0,2,.24,42,pale);
    for(let i=0;i<23;i++)box(side*18,.23,-20+i*1.8,.09,.06,1.4,metal);
    for(let i=0;i<5;i++){
      const x=side*18.8,z=-13+i*6;box(x,.5,z,.08,1,.08,metal);box(x,.85,z,.12,.12,.12,warm);
    }
    const cable=new THREE.CatmullRomCurve3([new THREE.Vector3(side*21,12,-19),new THREE.Vector3(side*18,9,-3),new THREE.Vector3(side*21,11,14)]);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(cable,40,.022,5,false),black));
  }
  for(const [x,z,width] of [[-5.5,4,2.5],[6,4.5,2.7]]){
    for(let i=0;i<5;i++)box(x,.52,z-.35+i*.17,width,.1,.13,metal);
    for(const ox of [-width*.35,width*.35])box(x+ox,.25,z,.08,.5,.6,black);
  }
  const paint=new THREE.MeshStandardMaterial({color:'#a6a995',roughness:1,transparent:true,opacity:.23});
  for(let i=0;i<9;i++)box(-4+i,.007,14,.5,.01,2.8,paint);
  for(const x of [-9,9]){box(x,.01,5,1.2,.015,.65,metal);for(let i=0;i<9;i++)box(x-.5+i*.125,.023,5,.035,.015,.6,black);}
  // Merge static geometry while leaving lights in place.
  root.updateMatrixWorld(true);const batches=new Map<THREE.Material,THREE.BufferGeometry[]>();const originals=new Set<THREE.BufferGeometry>();const meshes:THREE.Mesh[]=[];
  root.traverse(o=>{if(!(o instanceof THREE.Mesh)||Array.isArray(o.material))return;const geometry=o.geometry.clone().applyMatrix4(o.matrixWorld);const batch=batches.get(o.material)??[];batch.push(geometry);batches.set(o.material,batch);meshes.push(o);originals.add(o.geometry);});
  for(const [material,geometries] of batches){const merged=mergeGeometries(geometries);if(merged)root.add(new THREE.Mesh(merged,material));geometries.forEach(g=>g.dispose());}
  meshes.forEach(m=>m.removeFromParent());originals.forEach(g=>g.dispose());
  addSeoulArchitecture(scene);
  return textures;
}
