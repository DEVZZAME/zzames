import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { exhibits, profileStation, type Panel, type Target, type View, type World, type WorldCallbacks } from './types';
import { createCat } from './cat';
import { createMuseum } from './museum';
import { zones, portals, type Zone } from './museum-layout';
import { createArtwork } from './artworks';
import { bounds, canWalk, findPath, supportHeight, type Point } from './navigation';
import { movementKey, movementVector } from './input';
import { grounded, requestJump, advanceJump } from './jump';
import { pickExhibit } from './interaction';
import { createBoostInput } from './boost';
import { createPlayground, createBoostTrail } from './play';
import { createAdventures } from './adventure-world';
import { activitySpots, nearbyActivity, idlePose, secretArrival, secretExit, type ActivitySpot } from './adventure-layout';
import { newRace, startRace, advanceRace, validBest, formatRaceTime } from './race';

export function createWorld(host:HTMLElement,callbacks:WorldCallbacks):World{
 const scene=new THREE.Scene();scene.background=new THREE.Color('#dce9ea');scene.fog=new THREE.Fog('#dce9ea',62,100);
 const camera=new THREE.PerspectiveCamera(45,1,.15,125);
 const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
 renderer.domElement.setAttribute('aria-label','Sunlit sculpture museum');host.appendChild(renderer.domElement);
 const target=new THREE.WebGLRenderTarget(1,1,{samples:4,type:THREE.HalfFloatType});const composer=new EffectComposer(renderer,target);composer.addPass(new RenderPass(scene,camera));const aoCamera=camera.clone();aoCamera.layers.set(1);const ao=new SSAOPass(scene,aoCamera,1,1,12);ao.kernelRadius=.7;ao.minDistance=.001;ao.maxDistance=.06;composer.addPass(ao);const output=new OutputPass();composer.addPass(output);
 const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),environment=pmrem.fromScene(room,.04);scene.environment=environment.texture;scene.environmentIntensity=.35;room.dispose();pmrem.dispose();
 scene.add(new THREE.HemisphereLight('#e9f3ff','#b6a78d',1.8));
 const sun=new THREE.DirectionalLight('#fff3d6',2.5);sun.position.set(-18,32,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-39;sun.shadow.camera.right=39;sun.shadow.camera.top=39;sun.shadow.camera.bottom=-39;sun.shadow.camera.near=1;sun.shadow.camera.far=100;sun.shadow.normalBias=.025;sun.shadow.bias=-.00012;sun.shadow.radius=3;scene.add(sun,sun.target);
 const museum=createMuseum(scene),textures=museum.textures;
 const art=exhibits.map((_,index)=>{const a=createArtwork(index);scene.add(a.group);textures.push(...a.textures);return a;});
 const stone=new THREE.MeshStandardMaterial({color:'#d3c6ad',roughness:1});
 function box(x:number,y:number,z:number,w:number,h:number,d:number,mat:THREE.Material,parent:THREE.Object3D=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 art.forEach(({group},i)=>{const e=exhibits[i];box(0,-e.y+.4,0,e.width*.72,.8,1.3,stone,group);for(const side of [-1,1])box(side*e.width*.3,-e.y/2,-.35,.12,e.y, .12,stone,group);});
 const profile=new THREE.Group();profile.position.set(-7,1.4,-10);scene.add(profile);box(0,0,0,2.4,2.8,.55,stone,profile);
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=640;const ctx=canvas.getContext('2d')!;ctx.fillStyle='#f4ecdc';ctx.fillRect(0,0,512,640);ctx.fillStyle='#3d5548';ctx.font='500 32px Arial';ctx.fillText('ABOUT THE DEVELOPER',36,70);ctx.font='bold 72px Arial';ctx.fillText('HANSOL',36,220);ctx.fillText('KANG',36,300);ctx.font='28px Arial';ctx.fillText('Fullstack developer',36,395);ctx.fillText('PROFILE  ↗',36,570);const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;textures.push(map);
 const profileScreen=new THREE.Mesh(new THREE.PlaneGeometry(2.18,2.55),new THREE.MeshBasicMaterial({map}));profileScreen.position.z=.285;profile.add(profileScreen);
 const targets:Target[]=[...exhibits.map((e,i)=>({section:'projects' as const,projectIndex:i,...e.approach})),{section:'about',...profileStation}];
 const clickable:THREE.Object3D[]=art.map((a,i)=>{a.group.userData.target=targets[i];return a.group;});profile.userData.target=targets[art.length];clickable.push(profile,...museum.doors);
 const interactionData=(object:THREE.Object3D):{target?:Target;portal?:typeof portals[number];activity?:ActivitySpot}=>{let current:THREE.Object3D|null=object;while(current){if(current.userData.target||current.userData.portal||current.userData.activity)return current.userData;current=current.parent;}return {};};
 const avatar=createCat();avatar.group.scale.setScalar(1.45);avatar.group.position.set(0,0,13);scene.add(avatar.group);
 const playground=createPlayground(scene,callbacks.onCollect),boostTrail=createBoostTrail(scene),boost=createBoostInput(),adventures=createAdventures(scene);textures.push(...adventures.textures);clickable.push(...adventures.clickable);
 // A broad, static contact shadow remains attached to the cat. It never intersects the floor.
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const sc=shadowCanvas.getContext('2d')!,gradient=sc.createRadialGradient(64,64,3,64,64,63);gradient.addColorStop(0,'#3f38264d');gradient.addColorStop(1,'#3f382600');sc.fillStyle=gradient;sc.fillRect(0,0,128,128);const shadowTexture=new THREE.CanvasTexture(shadowCanvas);textures.push(shadowTexture);
 const shadow=new THREE.Mesh(new THREE.PlaneGeometry(3.2,3.5),new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.015;scene.add(shadow);
 const cursor=new THREE.Mesh(new THREE.RingGeometry(.25,.33,48),new THREE.MeshBasicMaterial({color:'#426d5b',transparent:true,opacity:.6,depthWrite:false}));cursor.rotation.x=-Math.PI/2;cursor.visible=false;scene.add(cursor);
 const projection=new THREE.Group();projection.visible=false;scene.add(projection);
 const hologramMaterial=new THREE.MeshBasicMaterial({color:'#699c89',transparent:true,opacity:.14,depthWrite:false,side:THREE.DoubleSide});projection.add(new THREE.Mesh(new THREE.PlaneGeometry(5.7,3.8),hologramMaterial));
 const rail=new THREE.MeshBasicMaterial({color:'#699c89'});for(const x of [-2.85,2.85])box(x,0,0,.015,3.8,.015,rail,projection);for(const y of [-1.9,1.9])box(0,y,0,5.7,.015,.015,rail,projection);
 scene.traverse(o=>{if(o instanceof THREE.Mesh&&!Array.isArray(o.material)&&!o.material.transparent){o.layers.enable(1);if(o.material instanceof THREE.MeshStandardMaterial){o.castShadow=true;o.receiveShadow=true;}}});
 let view:View='explore',selected=0,panel:Panel=null,paused=false,disposed=false,frame=0,last=0,time=0,idleFrames=0,report=0,inputLocked=false,wasBoosting=false;
 let yaw=.18,pitch=0,distance=23,near:Target|null=null,hovered:Target|null=null,route:Point[]=[],destination:Point|null=null,zone:Zone='courtyard',portalCooldown=0,jumpRequested=false,jump=grounded();
 let carrying:string|null=null,resting=false,idleSeconds=0,action:ActivitySpot|null=null,pendingAction:ActivitySpot|null=null,adventureReport='',secretFound=false;
 let best:number|null=null;try{best=validBest(JSON.parse(localStorage.getItem('zzame-rooftop-best')??'null'));secretFound=localStorage.getItem('zzame-sunroom')==='found';}catch{}let race=newRace(best);
 const velocity=new THREE.Vector2(),keys=new Set<string>(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const cameraGoal=new THREE.Vector3(),cameraLook=new THREE.Vector3(0,1.5,4),lookGoal=new THREE.Vector3(),projected=new THREE.Vector3();
 const resize=()=>{const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);composer.setSize(w,h);camera.aspect=w/h;camera.fov=w<700?53:45;camera.updateProjectionMatrix();idleFrames=0;};const observer=new ResizeObserver(resize);observer.observe(host);resize();camera.position.set(4.5,15,33);camera.lookAt(cameraLook);
 const clearInput=()=>{keys.clear();boost.reset();velocity.set(0,0);route=[];destination=null;pendingAction=null;jumpRequested=false;cursor.visible=false;hovered=null;};
 const wake=()=>{resting=false;idleSeconds=0;idleFrames=0;};
 function updateLight(next:Zone){const z=zones.find(z=>z.id===next)!.z;sun.position.set(-18,32,18+z);sun.target.position.set(0,0,z);sun.target.updateMatrixWorld();museum.setZone(next);art.forEach(a=>{a.group.visible=next==='courtyard';});profile.visible=next==='courtyard';const sky=next==='garden'?'#dde8d9':next==='observatory'?'#c8e3ed':'#dce9ea';scene.background=new THREE.Color(sky);scene.fog=new THREE.Fog(sky,62,100);}
 function travel(next:Zone){
   const location=zones.find(z=>z.id===next)!;avatar.group.position.set(location.spawn.x,0,location.spawn.z);avatar.group.rotation.y=0;avatar.pivot.rotation.x=0;jump=grounded();clearInput();wake();race=newRace(race.best);action=null;near=null;callbacks.onNear(null);portalCooldown=2;zone=next;updateLight(next);callbacks.onZone(next);yaw=.18;pitch=0;cameraLook.set(location.spawn.x,1.5,location.spawn.z-5);camera.position.set(location.spawn.x+Math.sin(yaw)*distance,13,location.spawn.z+Math.cos(yaw)*distance);idleFrames=0;
 }
 const walkTo=(point:Point&{y?:number})=>{wake();pendingAction=null;route=findPath(avatar.group.position,point,jump.height,point.y??0);destination=route.shift()??null;if(destination){cursor.position.set(point.x,(point.y??0)+.035,point.z);cursor.visible=true;}idleFrames=0;};
 function relocate(point:{x:number;y:number;z:number}){clearInput();wake();jump=grounded(point.y);avatar.group.position.set(point.x,point.y,point.z);cameraLook.set(point.x,point.y+1.25,point.z-4);camera.position.set(point.x+Math.sin(yaw)*distance,point.y+distance*.51,point.z+Math.cos(yaw)*distance);race=newRace(race.best);}
 function interact(spot=action){
  if(view!=='explore'||panel||inputLocked)return;
  if(resting){wake();return;}if(!spot)return;
  clearInput();wake();
  if(spot.kind==='box'){carrying=carrying?null:spot.id;callbacks.onNotice(carrying?'Box on. Move as usual · X to take it off':'Out of the box');}
  if(spot.kind==='nap'){carrying=null;avatar.group.position.set(spot.x,spot.y,spot.z);jump=grounded(spot.y);resting=true;}
  if(spot.kind==='secret'){relocate(secretArrival);secretFound=true;try{localStorage.setItem('zzame-sunroom','found');}catch{}callbacks.onNotice('Found the sunroom · the box takes you back');}
  if(spot.kind==='return'){relocate(secretExit);callbacks.onNotice('Back in the courtyard');}
  if(spot.kind==='race'){carrying=null;avatar.group.position.set(spot.x,spot.y,spot.z);jump=grounded(spot.y);avatar.group.rotation.y=Math.PI;yaw=0;pitch=0;race=startRace(race);callbacks.onNotice('Land on the five numbered rooftops in order');}
 }
 const editable=(target:EventTarget|null)=>target instanceof HTMLElement&&Boolean(target.closest('input,textarea,select,[contenteditable="true"]'));
 const keyDown=(event:KeyboardEvent)=>{
  if(view!=='explore'||panel||inputLocked||event.ctrlKey||event.metaKey||event.altKey||editable(event.target))return;
  const movement=movementKey(event.code,event.key);if(movement){event.preventDefault();wake();if(movement==='jump'){if(!event.repeat)jumpRequested=true;}else{if(!event.repeat)boost.press(movement,performance.now());keys.add(movement);}destination=null;route=[];pendingAction=null;cursor.visible=false;hovered=null;}
  if(event.code==='KeyX'&&carrying&&!event.repeat){carrying=null;wake();}
  if((event.code==='KeyE'||(event.key==='Enter'&&!(event.target instanceof HTMLElement&&event.target.closest('button,a'))))&&!event.repeat){if(action||resting){event.preventDefault();interact();}else if(near){event.preventDefault();const target=near;clearInput();callbacks.onOpen(target);}}
 };
 const keyUp=(event:KeyboardEvent)=>{const action=movementKey(event.code,event.key);if(action){keys.delete(action);boost.release(action);}};
 let dragging=false,moved=false,startX=0,startY=0,prevX=0,prevY=0;
 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
 const ray=(x:number,y:number)=>{const rect=host.getBoundingClientRect();pointer.set((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);};
 const hitTest=()=>{const center=zones.find(z=>z.id===zone)!.z;return raycaster.intersectObjects(clickable.filter(o=>o.visible&&(o.userData.target?zone==='courtyard':Math.abs(o.position.z-center)<40)),true)[0];};
 const down=(e:PointerEvent)=>{if(view!=='explore'||panel||inputLocked)return;dragging=true;moved=false;startX=prevX=e.clientX;startY=prevY=e.clientY;host.setPointerCapture(e.pointerId);host.focus({preventScroll:true});};
 const move=(e:PointerEvent)=>{if(panel||view!=='explore')return;if(!dragging){ray(e.clientX,e.clientY);const hit=hitTest();hovered=hit?interactionData(hit.object).target??null:null;host.style.cursor=hit?'pointer':'grab';return;}if(Math.hypot(e.clientX-startX,e.clientY-startY)>5)moved=true;if(moved){hovered=null;yaw-=(e.clientX-prevX)*.004;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-prevY)*.009,-6,7);}prevX=e.clientX;prevY=e.clientY;};
 const up=(e:PointerEvent)=>{
  if(!dragging)return;dragging=false;if(moved||panel||view!=='explore')return;ray(e.clientX,e.clientY);const hit=hitTest();
  if(hit){const data=interactionData(hit.object);if(data.activity){const spot=data.activity;if(nearbyActivity(avatar.group.position,zone)?.id===spot.id)interact(spot);else{walkTo(spot);if(destination)pendingAction=spot;}return;}if(data.portal){walkTo(data.portal);return;}if(data.target){clearInput();callbacks.onOpen(data.target);return;}}
  if(raycaster.intersectObject(avatar.group,true).length){wake();jumpRequested=true;return;}
  const p=new THREE.Vector3();if(raycaster.ray.intersectPlane(groundPlane,p)){const center=zones.find(z=>z.id===zone)!.z;walkTo({x:THREE.MathUtils.clamp(p.x,bounds.minX,bounds.maxX),z:THREE.MathUtils.clamp(p.z,center-14,center+32)});}
 };
 const cancel=()=>{dragging=false;};const leave=()=>{hovered=null;};const wheel=(e:WheelEvent)=>{if(panel||view!=='explore')return;e.preventDefault();distance=THREE.MathUtils.clamp(distance+e.deltaY*.014,10,38);idleFrames=0;};
 const lost=()=>{clearInput();dragging=false;};const contextLost=(e:Event)=>{e.preventDefault();lost();};
 window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);window.addEventListener('blur',lost);document.addEventListener('visibilitychange',lost);host.addEventListener('pointerdown',down);host.addEventListener('pointermove',move);host.addEventListener('pointerup',up);host.addEventListener('pointercancel',cancel);host.addEventListener('pointerleave',leave);host.addEventListener('wheel',wheel,{passive:false});renderer.domElement.addEventListener('webglcontextlost',contextLost);
 function render(now:number){
  if(disposed)return;frame=requestAnimationFrame(render);const dt=Math.min((now-(last||now))/1000,.04);last=now;if(document.hidden)return;if(!paused&&!reduced.matches)time+=dt;
  const p=avatar.group.position;let moving=false;
  if(view==='explore'&&!panel&&!inputLocked){
   let vector=movementVector(keys,yaw),auto=false;
   if(destination&&!vector.x&&!vector.z){const dx=destination.x-p.x,dz=destination.z-p.z,length=Math.hypot(dx,dz);if(length<.17){destination=route.shift()??null;if(!destination)cursor.visible=false;}else{vector={x:dx/length,z:dz/length};auto=true;}}
   const speed=boost.active?13:keys.has('run')?9.2:6.5;velocity.lerp(new THREE.Vector2(vector.x*speed,vector.z*speed),1-Math.exp(-dt*(auto?24:16)));if(!vector.x&&!vector.z&&velocity.length()<.03)velocity.set(0,0);
   const nx=p.x+velocity.x*dt,nz=p.z+velocity.y*dt;if(canWalk(nx,p.z,jump.height))p.x=nx;else velocity.x=0;if(canWalk(p.x,nz,jump.height))p.z=nz;else velocity.y=0;moving=velocity.length()>.1;
   const facing=moving?Math.atan2(velocity.x,velocity.y):Math.atan2(camera.position.x-p.x,camera.position.z-p.z);const turn=facing-avatar.group.rotation.y;avatar.group.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*(moving?12:2)));
   if(jumpRequested)jump=requestJump(jump);jumpRequested=false;
  }
  const surface=supportHeight(p.x,p.z,jump.height);jump=advanceJump(jump,dt,surface);p.y=jump.height;
  action=view==='explore'&&!panel&&!inputLocked?nearbyActivity(p,zone):null;
  if(pendingAction&&action?.id===pendingAction.id)interact(pendingAction);
  portalCooldown=Math.max(0,portalCooldown-dt);
  if(view==='explore'&&!panel&&!inputLocked&&!portalCooldown&&jump.height<4.5){const gate=portals.find(g=>Math.abs(p.x-g.x)<1.25&&Math.abs(p.z-g.z)<.9);if(gate)travel(gate.to);}
  const boosting=boost.active&&moving&&!inputLocked&&!panel&&view==='explore';if(boosting!==wasBoosting){wasBoosting=boosting;callbacks.onBoost(boosting);}
  const airborneHeight=Math.max(0,jump.height-surface);if(moving||airborneHeight>.05||carrying)idleSeconds=0;else if(view==='explore'&&!panel&&!inputLocked&&!paused)idleSeconds+=dt;
  const pose=inputLocked?'stand':idlePose(idleSeconds,resting,reduced.matches||paused||Boolean(carrying)||view!=='explore');avatar.animate(dt,time,moving,airborneHeight,reduced.matches||(paused&&!moving&&!airborneHeight),jump.flip,boosting,pose);shadow.position.set(p.x,surface+.015,p.z);shadow.scale.setScalar(1+airborneHeight*.2);(shadow.material as THREE.MeshBasicMaterial).opacity=1/(1+airborneHeight*.5);
  const previousRace=race;race=advanceRace(race,dt,p,jump.count===0,view==='explore'&&!panel&&!inputLocked&&!paused&&zone==='observatory');
  if(previousRace.status==='running'&&race.status==='finished'){try{localStorage.setItem('zzame-rooftop-best',JSON.stringify(race.best));}catch{}callbacks.onNotice(`Rooftop run finished · ${formatRaceTime(race.elapsed)}`);}
  adventures.update(p,avatar.group.rotation.y,carrying,zone,view==='explore',race,time,reduced.matches||paused);
  const reportKey=[action?.id,carrying,pose,race.status,race.checkpoint,Math.floor(race.elapsed*10),race.best,secretFound].join('/');
  if(reportKey!==adventureReport){adventureReport=reportKey;callbacks.onAdventure({action,carrying:!!carrying,pose,race,secretFound});}
  playground.root.visible=view==='explore';playground.update(dt,time,p,velocity,zone,view==='explore'&&!panel&&!inputLocked,reduced.matches||paused);boostTrail.update(dt,p,avatar.group.rotation.y,boosting,reduced.matches||paused);
  const nextNear=view==='explore'&&!panel&&zone==='courtyard'?(hovered??pickExhibit(targets.map((target,index)=>{
   const point=(index<art.length?art[index].group:profile).position.clone().project(camera);
   return {target,distance:Math.hypot(p.x-target.x,p.z-target.z),screenX:point.x,screenY:point.y,visible:point.z>-1&&point.z<1&&Math.abs(point.x)<1.05&&Math.abs(point.y)<1.05};
  }))):null;
  if(nextNear!==near){near=nextNear;callbacks.onNear(near);}if(now-report>100){callbacks.onPosition(p.x,p.z);report=now;}
  art.forEach(a=>a.update(time));
  const mobile=host.clientWidth<700;
  const fovGoal=(mobile?53:45)+(boosting&&!reduced.matches?4:0);if(Math.abs(camera.fov-fovGoal)>.01){camera.fov=THREE.MathUtils.lerp(camera.fov,fovGoal,1-Math.exp(-dt*5));camera.updateProjectionMatrix();}
  if(inputLocked&&view==='explore'){
   avatar.group.rotation.y=THREE.MathUtils.lerp(avatar.group.rotation.y,.08,1-Math.exp(-dt*7));
   cameraGoal.set(p.x+.7,p.y+3.1,p.z+7.4);lookGoal.set(p.x+(mobile?0:1.4),p.y+1.2,p.z);
  }else if(view==='works'){
   const e=exhibits[selected],tangent=Math.tan(THREE.MathUtils.degToRad(camera.fov)/2),d=Math.max(e.width/(2*tangent*camera.aspect*(mobile?.92:.62)),e.height/(2*tangent*.58));
   cameraGoal.set(e.x+Math.sin(e.angle)*d,e.y+1,e.z+Math.cos(e.angle)*d);lookGoal.set(e.x,e.y+.45,e.z);
  }else if(view==='about'){cameraGoal.set(-6,7,10);lookGoal.set(-7,2,-10);}
  else{cameraGoal.set(p.x+Math.sin(yaw)*distance,Math.max(5,distance*.51+pitch)+Math.max(0,p.y-1)*.8,p.z+Math.cos(yaw)*distance);lookGoal.set(p.x,1.25+Math.max(0,p.y-.5)*.85,p.z-4);}
  const ease=reduced.matches?1:1-Math.exp(-dt*4.2);camera.position.lerp(cameraGoal,ease);cameraLook.lerp(lookGoal,ease);camera.lookAt(cameraLook);
  if(panel?.mode==='hologram'){projection.lookAt(camera.position.x,projection.position.y,camera.position.z);projected.copy(projection.position).project(camera);callbacks.onProject((projected.x*.5+.5)*host.clientWidth,(-projected.y*.5+.5)*host.clientHeight);}
  const cameraMoving=camera.position.distanceToSquared(cameraGoal)>.00001||cameraLook.distanceToSquared(lookGoal)>.00001;
  if((paused||reduced.matches)&&!moving&&!airborneHeight&&!cameraMoving){if(idleFrames++>3)return;}else idleFrames=0;
  aoCamera.copy(camera);aoCamera.layers.set(1);composer.render();
 }
 frame=requestAnimationFrame(render);
 return {
  interact(){interact();},dropBox(){carrying=null;wake();},cancelRace(){race=newRace(race.best);},
  guideTo(kind){if(view!=='explore')return;const spot=activitySpots.find(spot=>spot.kind===kind&&(kind==='race'||kind==='secret'||spot.zone===zone))!;if(zone!==spot.zone)travel(spot.zone);walkTo(spot);if(destination)pendingAction=spot;else if(nearbyActivity(avatar.group.position,zone)?.id===spot.id)interact(spot);},
  setCat(id){avatar.setBreed(id);idleFrames=0;},
  setInputLocked(value){inputLocked=value;if(value)clearInput();},
  travel(next){if(view!=='explore')return;travel(next);},
  walkToExhibit(index){if(view!=='explore')return;if(zone!=='courtyard')travel('courtyard');if(targets[index])walkTo(targets[index]);},
  setView(next,index){const previous=view;view=next;selected=Math.max(0,Math.min(exhibits.length-1,index));clearInput();updateLight(next==='explore'?zone:'courtyard');if(previous!==next&&zone!=='courtyard'){const center=next==='explore'?zones.find(z=>z.id===zone)!.z:0;camera.position.set(4,13,center+30);cameraLook.set(0,2,center);}idleFrames=0;},
  setKey(key,down){const action=movementKey(key,key);if(!action||inputLocked||panel||view!=='explore')return;if(down)wake();if(action==='jump'){if(down)jumpRequested=true;return;}if(down){boost.press(action,performance.now());keys.add(action);destination=null;pendingAction=null;route=[];}else{keys.delete(action);boost.release(action);}},
  setPanel(value){panel=value;clearInput();idleFrames=0;projection.visible=value?.mode==='hologram';if(value?.mode==='hologram')projection.position.set(value.x??avatar.group.position.x,3.4,(value.z??avatar.group.position.z)-1.5);},
  setPaused(value){paused=value;idleFrames=0;},resetView(){yaw=.18;pitch=0;distance=23;idleFrames=0;},
  dispose(){disposed=true;cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);window.removeEventListener('blur',lost);document.removeEventListener('visibilitychange',lost);host.removeEventListener('pointerdown',down);host.removeEventListener('pointermove',move);host.removeEventListener('pointerup',up);host.removeEventListener('pointercancel',cancel);host.removeEventListener('pointerleave',leave);host.removeEventListener('wheel',wheel);renderer.domElement.removeEventListener('webglcontextlost',contextLost);
   const geometries=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>(),allTextures=new Set<THREE.Texture>(textures);scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Points||o instanceof THREE.Line||o instanceof THREE.Sprite){if('geometry' in o)geometries.add(o.geometry);for(const mat of Array.isArray(o.material)?o.material:[o.material]){materials.add(mat);for(const value of Object.values(mat))if(value instanceof THREE.Texture)allTextures.add(value);}}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());allTextures.forEach(t=>t.dispose());environment.dispose();ao.dispose();output.dispose();composer.dispose();renderer.dispose();renderer.domElement.remove();
  },
 };
}
