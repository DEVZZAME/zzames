import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** A fictional Seoul backstreet: giwa eaves, timber lattice, stalls and utility details. */
export function addSeoulArchitecture(scene: THREE.Scene) {
  const architecture=new THREE.Group();scene.add(architecture);
  const wood = new THREE.MeshStandardMaterial({color:'#40241d',roughness:.8});
  const teal = new THREE.MeshStandardMaterial({color:'#275953',roughness:.72});
  const terracotta = new THREE.MeshStandardMaterial({color:'#a34130',roughness:.8});
  const stone = new THREE.MeshStandardMaterial({color:'#59555a',roughness:.95});
  const iron = new THREE.MeshStandardMaterial({color:'#242731',roughness:.7,metalness:.4});
  const gold = new THREE.MeshStandardMaterial({color:'#c79c58',roughness:.6});
  const tile = new THREE.MeshStandardMaterial({color:'#27343b',roughness:.65,metalness:.12});
  const warm = new THREE.MeshStandardMaterial({color:'#ffe2ab',emissive:'#ffb65c',emissiveIntensity:.5,roughness:.8});
  const unit=new THREE.BoxGeometry(1,1,1);
  const box=(parent:THREE.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,mat:THREE.Material)=>{const m=new THREE.Mesh(unit,mat);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;};

  function roof(x:number,y:number,z:number,width:number,depth:number,rise:number){
    const group=new THREE.Group();group.position.set(x,y,z);architecture.add(group);
    const roofY=(u:number,v:number)=>rise*Math.pow(1-Math.abs(v),1.5)+.38*Math.pow(Math.abs(v),8)+.28*Math.pow(Math.abs(u),6);
    const positions:number[]=[],indices:number[]=[];const nx=32,nz=24;
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx*2-1,v=j/nz*2-1;positions.push(u*width/2,roofY(u,v),v*depth/2);}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;indices.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2);}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
    const surface=new THREE.Mesh(geometry,tile);surface.material.side=THREE.DoubleSide;group.add(surface);
    for(let i=0;i<=Math.floor(width/.4);i++){
      const u=-1+i/Math.floor(width/.4)*2;
      for(const side of [-1,1]){
        const points=[];for(let j=0;j<=12;j++){const v=j/12*side;points.push(new THREE.Vector3(u*width/2,roofY(u,v)+.045,v*depth/2));}
        group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),20,.065,6,false),tile));
        const end=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.08,12),stone);end.rotation.x=Math.PI/2;end.position.set(u*width/2,roofY(u,side),side*depth/2);group.add(end);
      }
    }
    const ridge=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,width+.2,12),tile);ridge.rotation.z=Math.PI/2;ridge.position.y=rise+.12;group.add(ridge);
    for(const side of [-1,1]){
      box(group,0,-.16,side*(depth/2-.45),width-.7,.3,.22,teal);
      for(let x=-width/2+.5;x<width/2-.2;x+=.45){box(group,x,-.37,side*(depth/2-.6),.2,.17,.45,wood);box(group,x,-.26,side*(depth/2-.35),.1,.12,.04,terracotta);}
    }
    return group;
  }

  // Central pavilion: curved tiled roof over a contemporary exhibition screen.
  roof(-9,6,-22,13.4,7.2,2.1);
  for(const x of [-14.85,-3.15])for(const z of [-19.4,-24.5]){
    const column=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,5.8,12),wood);column.position.set(x,3.1,z);architecture.add(column);
    box(architecture,x,.22,z,.65,.44,.65,stone);
    box(architecture,x,5.6,z,.6,.25,.65,teal);
  }
  box(architecture,-9,5.7,-19.4,12,.34,.28,wood);box(architecture,-9,5.85,-19.22,12,.06,.06,gold);
  box(architecture,-9,.2,-22,13,.4,7.5,stone);

  for(const side of [-1,1]){
    const x=side*23;
    const house=new THREE.Group();house.position.set(x,0,2);architecture.add(house);
    box(house,0,1.7,0,5.2,3.4,4.3,wood);
    box(house,0,1.8,2.18,4.7,2.5,.08,warm);
    for(let i=-2;i<=2;i++)box(house,i,1.7,2.28,.07,2.8,.1,wood);
    for(let y=.6;y<3.2;y+=.4)box(house,0,y,2.29,4.7,.045,.06,wood);
    roof(x,3.5,2,6.3,5.5,1.05);
    // Practical rooftop units and water tanks, characteristic of dense low-rise blocks.
    const ac=box(architecture,x-1.1,5.6,-2.4,1.2,.8,.7,stone);
    for(let j=0;j<6;j++)box(ac,0,-.3+j*.12,.51,.8,.025,.025,iron);
    const tank=new THREE.Mesh(new THREE.CylinderGeometry(.58,.58,1.5,16),new THREE.MeshStandardMaterial({color:'#6c5053',roughness:.75}));tank.position.set(x+1.2,5.5,-1.7);architecture.add(tank);
  }

  // Orange canvas pojangmacha, placed off the walkable plaza.
  const stall=new THREE.Group();stall.position.set(-20,0,12);stall.rotation.y=.22;architecture.add(stall);
  const canvas=new THREE.MeshStandardMaterial({color:'#cc4a26',roughness:.95,side:THREE.DoubleSide});
  box(stall,0,2.6,0,4.5,.14,3.6,canvas);
  for(const x of [-2,2])for(const z of [-1.5,1.5])box(stall,x,1.3,z,.07,2.6,.07,iron);
  box(stall,0,1.1,-1.45,4.1,2.1,.06,canvas);
  box(stall,0,.95,1.2,3.8,.1,.9,wood);
  for(const x of [-1.2,0,1.2]){
    const stool=new THREE.Mesh(new THREE.CylinderGeometry(.28,.22,.55,12),terracotta);stool.position.set(x,.28,2);stall.add(stool);
    const bowl=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:'#ded4b7',roughness:.35}));bowl.rotation.x=Math.PI;bowl.position.set(x,1.04,1.2);stall.add(bowl);
  }
  const stallLight=new THREE.PointLight('#ffb55d',7,9,2);stallLight.position.set(-20,2,12);architecture.add(stallLight);

  // Blue-and-red cheongsachorong lanterns on an overhead line.
  const cablePoints=[new THREE.Vector3(-20,11,-9),new THREE.Vector3(-5,9.5,-11),new THREE.Vector3(5,9.5,-11),new THREE.Vector3(20,11,-9)];
  const curve=new THREE.CatmullRomCurve3(cablePoints);architecture.add(new THREE.Mesh(new THREE.TubeGeometry(curve,40,.022,5,false),iron));
  for(let i=0;i<9;i++){
    const point=curve.getPoint(.07+i*.107);const lantern=new THREE.Group();lantern.position.copy(point);architecture.add(lantern);
    box(lantern,0,-.12,0,.025,.24,.025,iron);
    const red=new THREE.MeshStandardMaterial({color:'#c64a40',emissive:'#ff7048',emissiveIntensity:.5,roughness:.9});
    const blue=new THREE.MeshStandardMaterial({color:'#376c78',emissive:'#2eacb8',emissiveIntensity:.35,roughness:.9});
    box(lantern,0,-.37,0,.4,.31,.4,red);box(lantern,0,-.67,0,.4,.29,.4,blue);
    for(const x of [-.21,.21])for(const z of [-.21,.21])box(lantern,x,-.52,z,.025,.65,.025,wood);
    for(const y of [-.2,-.81])box(lantern,0,y,0,.46,.035,.46,gold);
    box(lantern,0,-.85,0,.025,.12,.025,gold);
  }
  // A distant transmission tower suggests Seoul's layered skyline.
  const tower=new THREE.Group();tower.position.set(4,0,-54);architecture.add(tower);
  const mast=new THREE.Mesh(new THREE.CylinderGeometry(.28,.7,30,16),stone);mast.position.y=15;tower.add(mast);
  const deck=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.9,1.8,24),iron);deck.position.y=28;tower.add(deck);
  const lightBand=new THREE.Mesh(new THREE.TorusGeometry(1.47,.09,8,32),new THREE.MeshStandardMaterial({color:'#e8beee',emissive:'#b769dc',emissiveIntensity:2}));lightBand.rotation.x=Math.PI/2;lightBand.position.y=28.5;tower.add(lightBand);
  box(tower,0,33.5,0,.08,10,.08,stone);
  // Bake static architectural details by material: hundreds of roof tiles, only a few draw calls.
  architecture.updateMatrixWorld(true);
  const batches=new Map<THREE.Material,THREE.BufferGeometry[]>();
  const originals=new Set<THREE.BufferGeometry>();const meshes:THREE.Mesh[]=[];
  architecture.traverse(object=>{
    if(!(object instanceof THREE.Mesh)||Array.isArray(object.material))return;
    const geometry=object.geometry.clone().applyMatrix4(object.matrixWorld);
    // Custom roof surfaces do not have UVs; give them the same attributes as the primitive details.
    if(!geometry.getAttribute('uv'))geometry.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(geometry.getAttribute('position').count*2),2));
    const batch=batches.get(object.material)??[];batch.push(geometry);batches.set(object.material,batch);
    originals.add(object.geometry);meshes.push(object);
  });
  for(const [material,geometries] of batches){
    const merged=mergeGeometries(geometries);if(merged)architecture.add(new THREE.Mesh(merged,material));
    geometries.forEach(g=>g.dispose());
  }
  meshes.forEach(mesh=>mesh.removeFromParent());originals.forEach(geometry=>geometry.dispose());

}
