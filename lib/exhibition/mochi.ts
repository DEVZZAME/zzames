import * as THREE from 'three';
export function makeMochi(color:string,accessory=false){
 const group=new THREE.Group(),body=new THREE.Group();group.add(body);
 const fur=new THREE.MeshStandardMaterial({color:accessory?'#d58c46':color,roughness:.85});
 const cream=new THREE.MeshStandardMaterial({color:'#fff0d5',roughness:.9});
 const ink=new THREE.MeshStandardMaterial({color:'#20242c'});
 const pink=new THREE.MeshStandardMaterial({color:'#df8d8b'});
 function ellipsoid(x:number,y:number,z:number,a:number,b:number,c:number,mat:THREE.Material){const m=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),mat);m.position.set(x,y,z);m.scale.set(a,b,c);body.add(m);return m;}
 ellipsoid(0,.65,0,.38,.43,.7,fur);
 ellipsoid(0,1.12,.52,.48,.42,.39,fur);
 ellipsoid(0,.99,.84,.28,.19,.12,cream);
 const legs:THREE.Mesh[]=[];
 for(const side of [-1,1]){
  for(const z of [-.42,.43])legs.push(ellipsoid(side*.27,.29,z,.14,.29,.16,fur));
  const ear=new THREE.Mesh(new THREE.ConeGeometry(.22,.46,3),fur);ear.position.set(side*.33,1.57,.5);ear.rotation.z=-side*.15;body.add(ear);
  const inner=new THREE.Mesh(new THREE.ConeGeometry(.13,.28,3),pink);inner.position.set(side*.33,1.59,.6);body.add(inner);
  ellipsoid(side*.2,1.19,.855,.09,.11,.035,cream);ellipsoid(side*.2,1.19,.89,.035,.08,.018,ink);
  for(const offset of [-1,0,1]){const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(side*.22,1,.91),new THREE.Vector3(side*.56,1+offset*.08,.86)]),new THREE.LineBasicMaterial({color:'#fff0d5'}));body.add(line);}
 }
 ellipsoid(0,1.04,.96,.06,.045,.035,pink);
 const tail=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0,.7,-.6),new THREE.Vector3(0,1,-1),new THREE.Vector3(.2,1.5,-1),new THREE.Vector3(.4,1.55,-.9)]),24,.085,8,false),fur);body.add(tail);
 return {group,animate(dt:number,time:number,moving:boolean,height:number,reduced:boolean){void dt;void height;legs.forEach((leg,i)=>leg.rotation.x=reduced?0:moving?Math.sin(time*13+(i===0||i===3?0:Math.PI))*.55:0);tail.rotation.y=reduced?0:Math.sin(time*2)*.2;body.position.y=moving&&!reduced?Math.abs(Math.sin(time*13))*.04:0;}};
}
