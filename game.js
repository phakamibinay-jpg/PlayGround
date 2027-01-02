import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.querySelector('#game-canvas');
const shell = document.querySelector('#game-shell');
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const renderer = new THREE.WebGLRenderer({canvas, antialias: !isTouch, powerPreference: 'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.45 : 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = !isTouch;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91aeba);
scene.fog = new THREE.FogExp2(0x91aeba, 0.012);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 160);
const clock = new THREE.Clock();
const clamp = THREE.MathUtils.clamp;
const rand = (a,b) => a + Math.random() * (b-a);
const materials = {};
const mat = (color, roughness=.6, metalness=.08, emissive=0x000000, intensity=0) => new THREE.MeshStandardMaterial({color, roughness, metalness, emissive, emissiveIntensity:intensity});
materials.floor=mat(0x263b48,.88,.12); materials.tile1=mat(0x334c59,.8,.12); materials.tile2=mat(0x263d4a,.84,.1);
materials.dark=mat(0x101e2a,.45,.35); materials.blue=mat(0x176a83,.35,.5,0x063343,.3); materials.cyan=mat(0x64e8ff,.25,.4,0x3dd8ff,2.4);
materials.white=mat(0xd9edf0,.4,.25); materials.gold=mat(0xffc36d,.36,.35,0xff8833,.5); materials.red=mat(0x8f3948,.4,.3,0xff203d,.4); materials.enemy=mat(0x9f344e,.42,.28,0xff214b,.3);
const hemi = new THREE.HemisphereLight(0xd9f4ff,0x273542,2.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe4c0,3.4); sun.position.set(-15,27,12); sun.castShadow=!isTouch; sun.shadow.mapSize.set(1024,1024); sun.shadow.camera.left=-38; sun.shadow.camera.right=38; sun.shadow.camera.top=38; sun.shadow.camera.bottom=-38; sun.shadow.bias=-.0003; scene.add(sun);
const fill = new THREE.PointLight(0x4bdcff,52,34,2); fill.position.set(0,7,-10); scene.add(fill);
const arena = new THREE.Group(); scene.add(arena);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(100,100),materials.floor); floor.rotation.x=-Math.PI/2; floor.position.y=-.08; floor.receiveShadow=true; arena.add(floor);
// Rooftop battle grid and broken neon lane markers.
for(let i=-28;i<=28;i+=4){const line=new THREE.Mesh(new THREE.BoxGeometry(.035,.012,56),mat(i%8===0?0x52717b:0x3b5964,.7,.15,i%8===0?0x18404b:0x000000,.22));line.position.set(i,0,0);arena.add(line);const line2=line.clone();line2.geometry=new THREE.BoxGeometry(56,.012,.035);line2.position.set(0,0,i);arena.add(line2);}
for(let x=-24;x<=24;x+=8) for(let z=-24;z<=24;z+=8){if((x+z)%16===0){const plate=new THREE.Mesh(new THREE.BoxGeometry(3,.06,2),materials.tile1);plate.position.set(x,.01,z);arena.add(plate);}}
const ringMat=new THREE.MeshBasicMaterial({color:0x48dbf3,transparent:true,opacity:.52,side:THREE.DoubleSide});
const objectiveRing=new THREE.Mesh(new THREE.RingGeometry(3.65,3.76,64),ringMat); objectiveRing.rotation.x=-Math.PI/2; objectiveRing.position.set(0,.025,0); arena.add(objectiveRing);
const core=new THREE.Group();core.position.set(0,0,0);scene.add(core);
const coreBase=new THREE.Mesh(new THREE.CylinderGeometry(1.05,.9,.22,8),materials.dark);coreBase.position.y=.12;core.add(coreBase);
const coreOrb=new THREE.Mesh(new THREE.IcosahedronGeometry(.55,1),materials.cyan);coreOrb.position.y=1.45;coreOrb.material=materials.cyan;core.add(coreOrb);
for(let i=0;i<3;i++){const shard=new THREE.Mesh(new THREE.OctahedronGeometry(.24),materials.cyan);const a=i*Math.PI*2/3;shard.position.set(Math.cos(a)*.68,1.45+Math.sin(a*.6)*.2,Math.sin(a)*.68);shard.userData.spin=rand(.5,1.3);core.add(shard);}
// Distant skyline, rooftop blocks and glowing windows frame the combat space.
const skyline=new THREE.Group();scene.add(skyline);
for(let i=0;i<22;i++){
 const angle=i/22*Math.PI*2, radius=39+rand(-3,5), h=rand(9,24), w=rand(3,7), d=rand(3,6);
 const b=new THREE.Group();b.position.set(Math.sin(angle)*radius,0,Math.cos(angle)*radius);b.rotation.y=-angle;
 const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(i%3===0?0x344957:0x293d49,.78,.22));body.position.y=h/2-1;body.castShadow=true;body.receiveShadow=true;b.add(body);
 const crown=new THREE.Mesh(new THREE.BoxGeometry(w*.75,.3,d*.8),mat(0x5e7982,.55,.35));crown.position.y=h-1;b.add(crown);
 for(let y=2;y<h-2;y+=2.4){const strip=new THREE.Mesh(new THREE.BoxGeometry(w*.8,.055,.03),new THREE.MeshBasicMaterial({color:i%4===0?0x4cd9ed:0x829a9c,transparent:true,opacity:.45}));strip.position.set(0,y,-d/2-.02);b.add(strip);}
 if(i%4===0){const antenna=new THREE.Mesh(new THREE.CylinderGeometry(.035,.08,4,5),materials.dark);antenna.position.y=h+1;b.add(antenna);const lamp=new THREE.PointLight(0xff586e,2,7);lamp.position.set(0,h+3,0);b.add(lamp);}
 skyline.add(b);
}
// Cover pylons and low waist-high barriers.
for(const [x,z] of [[-10,-8],[10,-8],[-11,8],[11,8],[-20,0],[20,0],[0,-19],[0,19]]){
 const p=new THREE.Group();p.position.set(x,0,z);arena.add(p);
 const base=new THREE.Mesh(new THREE.BoxGeometry(2.7,1.45,1.4),materials.dark);base.position.y=.72;base.castShadow=true;base.receiveShadow=true;p.add(base);
 const cap=new THREE.Mesh(new THREE.BoxGeometry(2.45,.09,1.5),materials.blue);cap.position.y=1.49;p.add(cap);
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(1.8,.035,.025),materials.cyan);stripe.position.set(0,1.36,-.72);p.add(stripe);
}
function makeHero(){
 const g=new THREE.Group();const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.43,.66,5,10),materials.blue);torso.position.y=1.15;torso.castShadow=true;g.add(torso);
 const chest=new THREE.Mesh(new THREE.BoxGeometry(.49,.47,.1),materials.white);chest.position.set(0,1.38,-.34);chest.castShadow=true;g.add(chest);
 const coreMark=new THREE.Mesh(new THREE.OctahedronGeometry(.17),materials.cyan);coreMark.position.set(0,1.42,-.43);g.add(coreMark);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.29,16,12),materials.white);head.position.y=2.02;head.castShadow=true;g.add(head);
 const visor=new THREE.Mesh(new THREE.BoxGeometry(.42,.12,.09),materials.cyan);visor.position.set(0,2.05,-.24);g.add(visor);
 const shoulderMat=materials.dark;
 for(const s of [-1,1]){const shoulder=new THREE.Mesh(new THREE.SphereGeometry(.26,12,10),materials.white);shoulder.position.set(s*.48,1.61,0);shoulder.castShadow=true;g.add(shoulder);const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.45,4,8),shoulderMat);arm.position.set(s*.55,1.18,-.02);arm.rotation.z=-s*.12;arm.castShadow=true;g.add(arm);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.43,4,8),materials.dark);leg.position.set(s*.22,.48,0);leg.castShadow=true;g.add(leg);const boot=new THREE.Mesh(new THREE.BoxGeometry(.34,.18,.48),materials.blue);boot.position.set(s*.22,.14,-.08);g.add(boot);}
 const pack=new THREE.Mesh(new THREE.BoxGeometry(.53,.58,.24),materials.dark);pack.position.set(0,1.36,.39);g.add(pack);
 for(const s of [-1,1]){const fin=new THREE.Mesh(new THREE.BoxGeometry(.07,.39,.08),materials.cyan);fin.position.set(s*.2,1.48,.53);g.add(fin);}
 const gun=new THREE.Group();gun.position.set(.46,1.32,-.48);g.add(gun);
 const body=new THREE.Mesh(new THREE.BoxGeometry(.2,.18,.76),materials.dark);body.castShadow=true;gun.add(body);
 const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.055,.07,.62,10),materials.blue);barrel.rotation.x=Math.PI/2;barrel.position.z=-.51;gun.add(barrel);
 const muzzle=new THREE.Mesh(new THREE.SphereGeometry(.105,10,8),materials.cyan);muzzle.position.z=-.83;muzzle.visible=false;gun.add(muzzle);
 g.userData={gun,muzzle,legs:g.children.filter(o=>o.geometry?.type==='CapsuleGeometry').slice(-2)};return g;
}
const player=makeHero();scene.add(player);player.position.set(0,0,9);
const forwardOf=yaw=>new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
const enemies=[];const effects=[];const bolts=[];let yaw=0,pitch=.06,health=100,shield=50,ammo=24,ult=0,kills=0,wave=1,totalForWave=3,spawned=3,elapsed=0,lastDamage=-Infinity,fireHeld=false,mouseHeld=false,paused=false,gameOver=false,dashCooldown=0,fireCooldown=0,reloadTimer=0,spawnDelay=0,toastTimer=0;
let moveX=0,moveY=0,joyPointer=null,aimPointer=null,lastAimX=0,lastAimY=0,waveKills=0,intermissionStarted=false;
const ui={health:document.querySelector('#health-number'),shield:document.querySelector('#shield-number'),healthFill:document.querySelector('#health-fill'),shieldFill:document.querySelector('#shield-fill'),ammo:document.querySelector('#ammo-count'),count:document.querySelector('#enemy-count'),total:document.querySelector('#wave-total'),phase:document.querySelector('#phase-label'),progress:document.querySelector('#wave-progress'),timer:document.querySelector('#timer'),ult:document.querySelector('#ult-charge'),ultRing:document.querySelector('#ultimate-progress'),ultButton:document.querySelector('#ultimate-button'),reticle:document.querySelector('#reticle'),hit:document.querySelector('#hit-marker'),damage:document.querySelector('#damage-flash'),toast:document.querySelector('#toast'),hint:document.querySelector('.interaction-hint'),overlay:document.querySelector('#pause-overlay'),knob:document.querySelector('#joy-knob')};
function showToast(title,sub,duration=2.5){ui.toast.querySelector('b').textContent=title;ui.toast.querySelector('small').textContent=sub;ui.toast.classList.add('show');toastTimer=duration;}
function createEnemy(index){
 const g=new THREE.Group();const armor=new THREE.Mesh(new THREE.CapsuleGeometry(.4,.55,4,9),materials.enemy);armor.position.y=1.07;armor.castShadow=true;g.add(armor);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.27,12,10),materials.dark);head.position.y=1.84;head.castShadow=true;g.add(head);
 const eye=new THREE.Mesh(new THREE.BoxGeometry(.37,.09,.08),mat(0xff627d,.25,.3,0xff1745,2));eye.position.set(0,1.88,-.23);g.add(eye);
 for(const s of [-1,1]){const pauldron=new THREE.Mesh(new THREE.SphereGeometry(.25,10,8),materials.dark);pauldron.position.set(s*.43,1.43,0);g.add(pauldron);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.15,.43,4,7),materials.dark);leg.position.set(s*.22,.42,0);g.add(leg);}
 const blade=new THREE.Mesh(new THREE.BoxGeometry(.1,.5,.13),materials.red);blade.position.set(.5,.94,-.07);g.add(blade);
 const glow=new THREE.PointLight(0xff274a,2.5,4);glow.position.y=1.4;g.add(glow);
 let angle=rand(0,Math.PI*2),radius=rand(12,18);g.position.set(Math.cos(angle)*radius,0,Math.sin(angle)*radius);g.rotation.y=rand(-Math.PI,Math.PI);
 g.userData={hp:3,maxHp:3,attack:rand(2.2,3.4),phase:rand(0,6),id:index,dead:false,speed:rand(1.1,1.6),hitFlash:0};scene.add(g);enemies.push(g);return g;
}
for(let i=0;i<3;i++)createEnemy(i);
function spawnWave(){wave++;totalForWave=Math.min(3+wave*2,11);spawned=0;waveKills=0;document.querySelector('#objective-text').textContent='Eliminate hostile units';ui.phase.textContent=`WAVE ${String(wave).padStart(2,'0')}`;ui.total.textContent=String(totalForWave).padStart(2,'0');showToast(`WAVE ${String(wave).padStart(2,'0')} INBOUND`,'Multiple hostiles approaching',2.4);spawnDelay=1.2;}
function updateHud(){const alive=enemies.filter(e=>!e.userData.dead).length;ui.health.textContent=Math.ceil(health);ui.shield.textContent=Math.ceil(shield);ui.healthFill.style.width=`${health}%`;ui.shieldFill.style.width=`${shield/50*100}%`;ui.ammo.textContent=ammo;ui.count.textContent=String(alive).padStart(2,'0');ui.total.textContent=String(totalForWave).padStart(2,'0');ui.progress.style.width=`${Math.min(100,waveKills/Math.max(totalForWave,1)*100)}%`;ui.timer.textContent=`${String(Math.floor(elapsed/60)).padStart(2,'0')}:${String(Math.floor(elapsed%60)).padStart(2,'0')}`;ui.ult.textContent=`${Math.floor(ult)}%`;ui.ultRing.style.strokeDashoffset=String(276.46*(1-ult/100));ui.ultButton.classList.toggle('ready',ult>=100);}
function addTracer(start,end,color=0x75edff){const geo=new THREE.BufferGeometry().setFromPoints([start.clone(),end.clone()]);const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color,transparent:true,opacity:.9}));scene.add(line);effects.push({obj:line,time:.1,max:.1});}
function addBurst(pos,color=0x63e9ff,size=.22){const mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(size,1),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95}));mesh.position.copy(pos);scene.add(mesh);effects.push({obj:mesh,time:.32,max:.32,burst:true});}
function takeDamage(amount){lastDamage=elapsed;let rest=amount;if(shield>0){const absorbed=Math.min(shield,rest);shield-=absorbed;rest-=absorbed;}health=Math.max(0,health-rest);ui.damage.classList.remove('show');void ui.damage.offsetWidth;ui.damage.classList.add('show');if(health<=0){gameOver=true;paused=true;ui.overlay.classList.add('open');document.querySelector('.pause-card .eyebrow').textContent='SQUAD DOWN';document.querySelector('.pause-card h2').textContent='The rift consumed you.';document.querySelector('.pause-card p').textContent='Regroup and try the operation again.';document.querySelector('#resume-button').textContent='REDEPLOY';}updateHud();}
function killEnemy(enemy){if(enemy.userData.dead)return;enemy.userData.dead=true;kills++;waveKills++;ult=Math.min(100,ult+16);addBurst(enemy.position.clone().add(new THREE.Vector3(0,1.1,0)),0xff496e,.45);for(let i=0;i<6;i++){const p=new THREE.Mesh(new THREE.TetrahedronGeometry(.11),mat(0xff637d,.25,.2,0xff2449,1));p.position.copy(enemy.position).add(new THREE.Vector3(rand(-.4,.4),rand(.5,1.8),rand(-.4,.4)));scene.add(p);effects.push({obj:p,time:rand(.35,.65),max:.65,fall:true});}scene.remove(enemy);const n=enemies.indexOf(enemy);if(n>=0)enemies.splice(n,1);showToast('HOSTILE NEUTRALIZED',`+100 XP  ·  ${kills} CONFIRMED`,1.15);updateHud();}
function shoot(){if(paused||gameOver)return;if(ammo<=0){if(reloadTimer<=0){reloadTimer=1.05;showToast('RELOADING','ARC-7 ENERGY CELLS',.8);}return;}if(fireCooldown>0)return;fireCooldown=.14;ammo--;player.userData.muzzle.visible=true;setTimeout(()=>{if(player.userData.muzzle)player.userData.muzzle.visible=false;},65);
 const dir=new THREE.Vector3();camera.getWorldDirection(dir);const origin=camera.position.clone().add(dir.clone().multiplyScalar(.65));let best=null,bestAlong=52,bestPerp=Infinity;
 for(const e of enemies){const point=e.position.clone().add(new THREE.Vector3(0,1.25,0));const delta=point.clone().sub(origin);const along=delta.dot(dir);if(along<0||along>52)continue;const perp=delta.addScaledVector(dir,-along).length();const allowed=.72+along*.025;if(perp<allowed&&(along<bestAlong||perp<bestPerp)){best=e;bestAlong=along;bestPerp=perp;}}
 const end=best?best.position.clone().add(new THREE.Vector3(0,1.15,0)):origin.clone().add(dir.clone().multiplyScalar(32));addTracer(origin,end,0x8af4ff);
 if(best){best.userData.hp--;best.userData.hitFlash=.11;addBurst(end,0xaffaff,.12);ui.hit.classList.remove('show');void ui.hit.offsetWidth;ui.hit.classList.add('show');ult=Math.min(100,ult+5);if(best.userData.hp<=0)killEnemy(best);}updateHud();}
function useUltimate(){if(ult<100||paused||gameOver)return;ult=0;const p=player.position;const blast=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),new THREE.MeshBasicMaterial({color:0x6ceaff,transparent:true,opacity:.55,wireframe:true}));blast.position.set(p.x,1.1,p.z);scene.add(blast);effects.push({obj:blast,time:.65,max:.65,shock:true});addBurst(new THREE.Vector3(p.x,1,p.z),0x7defff,1.15);
 const caught=[...enemies].filter(e=>e.position.distanceTo(p)<12);for(const e of caught){if(e.userData.dead)continue;e.userData.hp-=5;if(e.userData.hp<=0)killEnemy(e);else{const away=e.position.clone().sub(p).setY(0).normalize();e.position.addScaledVector(away,2.8);addTracer(p.clone().add(new THREE.Vector3(0,1.4,0)),e.position.clone().add(new THREE.Vector3(0,1,0)),0x63e9ff);}}
 showToast('NOVA BURST','RIFT ENERGY RELEASED',1.6);updateHud();}
function dash(){if(dashCooldown>0||paused||gameOver)return;dashCooldown=2.2;const direction=moveX||moveY?new THREE.Vector3(moveX,0,-moveY).applyAxisAngle(new THREE.Vector3(0,1,0),yaw).normalize():forwardOf(yaw);player.position.addScaledVector(direction,4.6);player.position.x=clamp(player.position.x,-25,25);player.position.z=clamp(player.position.z,-25,25);addBurst(player.position.clone().add(new THREE.Vector3(0,1,0)),0x64e8ff,.5);player.userData.gun.rotation.x=-.08;}
function handlePause(){if(gameOver){health=100;shield=50;ammo=24;ult=0;kills=0;waveKills=0;wave=1;totalForWave=3;spawned=3;intermissionStarted=false;spawnDelay=0;elapsed=0;lastDamage=-Infinity;enemies.forEach(e=>scene.remove(e));enemies.length=0;for(let i=0;i<3;i++)createEnemy(i);gameOver=false;document.querySelector('.pause-card .eyebrow').textContent='FIELD PAUSED';document.querySelector('.pause-card h2').textContent='Catch your breath.';document.querySelector('.pause-card p').textContent='The rift is still open. Your squad is counting on you.';document.querySelector('#resume-button').innerHTML='RESUME OPERATION <span>→</span>';}
 paused=!paused;ui.overlay.classList.toggle('open',paused);if(!paused&&document.pointerLockElement===canvas)canvas.focus();}
document.querySelector('#pause-button').addEventListener('click',()=>{if(!gameOver)handlePause();});document.querySelector('#resume-button').addEventListener('click',handlePause);document.querySelector('#ultimate-button').addEventListener('click',useUltimate);document.querySelector('#touch-ult').addEventListener('click',useUltimate);document.querySelector('#dash-button').addEventListener('pointerdown',e=>{e.preventDefault();dash();});
const keys=new Set();window.addEventListener('keydown',e=>{keys.add(e.code);if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='Space')dash();if(e.code==='KeyQ')useUltimate();if(e.code==='Escape'&&!gameOver)handlePause();});window.addEventListener('keyup',e=>keys.delete(e.code));
canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('pointerdown',e=>{if(isTouch)return;if(e.button===0){mouseHeld=true;fireHeld=true;if(document.pointerLockElement!==canvas&&canvas.requestPointerLock)canvas.requestPointerLock();shoot();}});window.addEventListener('pointerup',e=>{if(e.button===0){mouseHeld=false;fireHeld=false;}});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===canvas){ui.hint.classList.remove('visible');}else if(!isTouch&&!paused){ui.hint.classList.add('visible');setTimeout(()=>ui.hint.classList.remove('visible'),5000);}});
window.addEventListener('mousemove',e=>{if(paused||isTouch)return;if(document.pointerLockElement===canvas){yaw-=e.movementX*.0025;pitch=clamp(pitch-e.movementY*.0018,-.28,.33);}else if(mouseHeld){yaw-=e.movementX*.004;pitch=clamp(pitch-e.movementY*.003,-.28,.33);}});
const joy=document.querySelector('#joystick');joy.addEventListener('pointerdown',e=>{e.preventDefault();joyPointer=e.pointerId;joy.setPointerCapture(e.pointerId);updateJoy(e);});joy.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)updateJoy(e);});joy.addEventListener('pointerup',e=>{if(e.pointerId===joyPointer){joyPointer=null;moveX=moveY=0;ui.knob.style.transform='translate(-50%,-50%)';}});joy.addEventListener('pointercancel',()=>{joyPointer=null;moveX=moveY=0;ui.knob.style.transform='translate(-50%,-50%)';});
function updateJoy(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/47,dy=(e.clientY-cy)/47;const len=Math.hypot(dx,dy);if(len>1){dx/=len;dy/=len;}moveX=dx;moveY=-dy;ui.knob.style.transform=`translate(calc(-50% + ${dx*30}px),calc(-50% + ${dy*30}px))`;}
const aimZone=document.querySelector('#aim-zone');aimZone.addEventListener('pointerdown',e=>{aimPointer=e.pointerId;lastAimX=e.clientX;lastAimY=e.clientY;aimZone.setPointerCapture(e.pointerId);});aimZone.addEventListener('pointermove',e=>{if(e.pointerId!==aimPointer)return;const dx=e.clientX-lastAimX,dy=e.clientY-lastAimY;lastAimX=e.clientX;lastAimY=e.clientY;yaw-=dx*.008;pitch=clamp(pitch-dy*.005,-.25,.3);});aimZone.addEventListener('pointerup',e=>{if(e.pointerId===aimPointer)aimPointer=null;});aimZone.addEventListener('pointercancel',()=>aimPointer=null);
const fireBtn=document.querySelector('#fire-button');fireBtn.addEventListener('pointerdown',e=>{e.preventDefault();fireHeld=true;fireBtn.setPointerCapture(e.pointerId);shoot();});fireBtn.addEventListener('pointerup',()=>fireHeld=false);fireBtn.addEventListener('pointercancel',()=>fireHeld=false);fireBtn.addEventListener('lostpointercapture',()=>fireHeld=false);
function update(dt){
 if(paused)return;
 elapsed+=dt;fireCooldown=Math.max(0,fireCooldown-dt);dashCooldown=Math.max(0,dashCooldown-dt);toastTimer=Math.max(0,toastTimer-dt);if(toastTimer===0)ui.toast.classList.remove('show');
 if(reloadTimer>0){reloadTimer-=dt;if(reloadTimer<=0){ammo=24;showToast('ARC-7 READY','ENERGY CELLS FULL',.7);}}
 if(ammo===0&&reloadTimer<=0)reloadTimer=1.05;
 if(!isTouch){moveX=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);moveY=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);}
 let dx=moveX,dz=-moveY;const m=Math.hypot(dx,dz);if(m>1){dx/=m;dz/=m;}const speed=6.3;const worldMove=new THREE.Vector3(dx,0,dz).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);player.position.addScaledVector(worldMove,speed*dt);player.position.x=clamp(player.position.x,-25,25);player.position.z=clamp(player.position.z,-25,25);
 player.rotation.y=yaw;player.position.y=Math.sin(elapsed*11)*.025*(m>.1?1:0);
 if(m>.08){player.userData.legs.forEach((leg,i)=>{leg.rotation.x=Math.sin(elapsed*10+i*Math.PI)*.34;});}else player.userData.legs.forEach(leg=>leg.rotation.x*=.82);
 player.userData.gun.rotation.x=Math.sin(elapsed*10)*.025*(fireHeld?1:0);
 if(fireHeld&&fireCooldown<=0&&reloadTimer<=0)shoot();
 if(elapsed-lastDamage>3&&shield<50)shield=Math.min(50,shield+8*dt);if(elapsed-lastDamage>10&&health<100)health=Math.min(100,health+2*dt);
 // Enemies pressure the player from multiple angles while strafing into firing range.
 for(const e of [...enemies]){const d=e.position.distanceTo(player.position);e.userData.attack-=dt;e.userData.phase+=dt*4;e.userData.hitFlash=Math.max(0,e.userData.hitFlash-dt);e.position.y=Math.sin(e.userData.phase)*.035;e.rotation.y=Math.atan2(-(player.position.x-e.position.x),-(player.position.z-e.position.z));
  if(d>5.2){const dir=player.position.clone().sub(e.position).setY(0).normalize();e.position.addScaledVector(dir,e.userData.speed*dt);}
  else if(d<3.4){const away=e.position.clone().sub(player.position).setY(0).normalize();e.position.addScaledVector(away,e.userData.speed*.55*dt);}
  if(e.userData.attack<=0&&d<18){e.userData.attack=rand(2.1,2.9);const from=e.position.clone().add(new THREE.Vector3(0,1.35,0)),to=player.position.clone().add(new THREE.Vector3(0,1.1,0));addTracer(from,to,0xff526e);if(Math.random()<.58)takeDamage(rand(5,8));}
 }
 if(spawnDelay>0){spawnDelay-=dt;if(spawnDelay<=0&&spawned<totalForWave){createEnemy(kills+spawned+wave*7);spawned++;spawnDelay=rand(.45,.8);}}
 if(waveKills>=totalForWave&&enemies.length===0&&spawned>=totalForWave){if(!intermissionStarted){intermissionStarted=true;spawnDelay=2.5;}else if(spawnDelay<=0){intermissionStarted=false;spawnWave();}}
 for(let i=effects.length-1;i>=0;i--){const fx=effects[i];fx.time-=dt;const t=clamp(1-fx.time/fx.max,0,1);if(fx.obj.material){fx.obj.material.opacity=fx.burst||fx.shock?1-t:Math.max(0,1-t);}if(fx.shock){fx.obj.scale.setScalar(1+t*13);}if(fx.burst){fx.obj.scale.setScalar(1+t*1.7);}if(fx.fall){fx.obj.position.y-=dt*2.2;fx.obj.rotation.x+=dt*7;fx.obj.rotation.z+=dt*4;}if(fx.time<=0){scene.remove(fx.obj);fx.obj.geometry?.dispose();fx.obj.material?.dispose();effects.splice(i,1);}}
 core.rotation.y+=dt*.45;coreOrb.rotation.y+=dt*.8;coreOrb.position.y=1.45+Math.sin(elapsed*2)*.12;core.children.slice(2).forEach((s,i)=>{s.rotation.x+=dt*s.userData.spin;s.position.y=1.45+Math.sin(elapsed*1.5+i*2)*.25;});objectiveRing.material.opacity=.38+Math.sin(elapsed*2)*.12;
 const fwd=forwardOf(yaw);const target=player.position.clone().add(new THREE.Vector3(0,1.2,0)).addScaledVector(fwd,3.4);const behind=new THREE.Vector3(Math.sin(yaw)*8.3,3.45+pitch*5,Math.cos(yaw)*8.3);const desired=player.position.clone().add(behind);camera.position.lerp(desired,1-Math.exp(-7*dt));const look=target.clone().addScaledVector(fwd,0);camera.lookAt(look);
 updateHud();
}
function render(){requestAnimationFrame(render);const dt=Math.min(clock.getDelta(),.04);if(!paused&&!gameOver)update(dt);renderer.render(scene,camera);}
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<700?68:62;camera.updateProjectionMatrix();}
window.addEventListener('resize',resize);window.addEventListener('orientationchange',()=>setTimeout(resize,180));
if(!isTouch){ui.hint.classList.add('visible');setTimeout(()=>ui.hint.classList.remove('visible'),6500);}showToast('RIFT BREACH DETECTED','Hostiles incoming — hold the line',3.2);updateHud();render();
