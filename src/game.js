"use strict";
const $=id=>document.getElementById(id),canvas=$('world'),renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFShadowMap;const camera=new T.PerspectiveCamera(62,1,.13,880),sun=new T.DirectionalLight(0xfff3dd,2.25),hemi=new T.HemisphereLight(0xd5eaff,0xa8a082,1.72);scene.add(sun,sun.target,hemi);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-43,right:43,top:43,bottom:-43,near:1,far:156});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.045;sun.shadow.bias=-.00032;sun.layers.enable(1);hemi.layers.enable(1);scene.fog=new T.FogExp2('#b4d4e4',.0023);
const placesKey='postcards-from-mandovi-places',settingsKey='postcards-from-mandovi-settings';
let detail=0,fixedSolar=null;
try{
 const prefs=JSON.parse(localStorage.getItem(settingsKey)||'{}');
 if([-1,0,1].includes(prefs.detail))detail=prefs.detail;
 if(Number.isFinite(prefs.fixedSolar))fixedSolar=prefs.fixedSolar
}catch{}
function saveSettings(){try{localStorage.setItem(settingsKey,JSON.stringify({detail,fixedSolar}))}catch{}}
function solarTime(){return fixedSolar??(time+clockOffset)}
let cloudCover=0,volume=.70,clockOffset=0;let lamps=[];for(let x=-148;x<154;x+=26){pole(x,2.8,-64,.13,5.6,.13,'#394b46');pole(x,.38,-64,.32,.76,.32,'#48534c');
 for(let side of [-1,1]){let prev=[x,5.18,-64];for(let j=1;j<=8;j++){let a=j*Math.PI/8,next=[x+side*j*.127,5.18+.67*Math.sin(a),-64];beam(prev,next,.068,'#364840');prev=next}
 let lamp=new T.Mesh(new T.SphereGeometry(.18,10,8),new T.MeshBasicMaterial({color:0xffe5a3}));lamp.position.set(x+side*1.016,5.03,-64);scene.add(lamp);lamps.push(lamp);ball(x+side*1.016,5.16,-64,.48,.24,.48,'#354640')}
 lampPool(x,-64);collider(x,-64,.3,.3)}
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;buildTown();const sky=atmosphere(),hero=person(-28,-61.15,'#557b80');let yaw=1.30,pitch=.17,mode='cover',photo=false,view=0,drive=null,time=0,muted=false,wet=false,lookTimer=0,toast=0,hudTime=0;hero.g.rotation.y=yaw;setShadowDetail();
const cars=[car(-26.3,-57.69,1.711,'#426d74',false,'sport'),car(9,-20.66,1.509,'#c37f4b',true),car(-106,30,1.6,'#497e76',false,'compact'),car(121.7,74,-.181,'#dabc69',true)];
cars.push(car(164.1,-32,-3.041,'#c4c4bb',true),coach(52.3,42.65,1.356),coach(96,-13.44,1.469,true),twoWheeler(-31,-45,.8,false),twoWheeler(121.8,80.6,1.6,true),car(-220,244,3.05,'#468d81',false,'compact'),car(53.8,251.4,1.22,'#dcc791',true));
// Lane offsets lie to the left of each directed road segment.

cars.push(twoWheeler(-144.0,220.9,.40,false));
cars.push(car(-47.4,350,.025,'#92704f',false,'compact'));
for(const z of [379,380.2,381.4])cars.push(twoWheeler(-44, z,-1.17,false));
let traffic=districtTraffic();traffic.push(greenMinibus(),...hillsideTraffic());
let peds;
const crossingPoint=node(3,1);
const walker=person(crossingPoint[0]-7,crossingPoint[1]+5,'#7894a7');
let crossingProgress=0,crossingDirection=1,crossingCycle=-1;
const destinations=new Set(sites.map(site=>site[0])),found=new Set();
const renamedPlaces=new Map([
 ['Barra Fort','Reis Magos Fort'],
 ['Miragem Strand','Miramar Beach'],
 ['Saligão Bypass','Bambolim Road']
]);
try{
 const current=localStorage.getItem(placesKey);
 const saved=JSON.parse(current??localStorage.getItem('phi-lite-places')??'[]');
 if(Array.isArray(saved)){
  for(const entry of saved){
   const name=renamedPlaces.get(entry)??entry;
   if(destinations.has(name))found.add(name)
  }
  if(found.size&&(current===null||saved.some(name=>renamedPlaces.has(name))))localStorage.setItem(placesKey,JSON.stringify([...found]))
 }
}catch{}
const keys=new Set(),active=()=>drive?drive.g:hero.g,ang=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));let grid=new Map();for(let o of solids){let r=Math.hypot(o.w,o.d)+3;for(let x=Math.floor((o.x-r)/16);x<=Math.floor((o.x+r)/16);x++)for(let z=Math.floor((o.z-r)/16);z<=Math.floor((o.z+r)/16);z++){let k=x+','+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(o)}}
function staticBlocked(x,z,r){if(inCreek(x,z,r))return true;if(!(Math.abs(x-136)<10.72-r&&Math.abs(z+252.6)<5.07-r||coastInside(x,z,r)||x>-201+r&&x<201-r&&z>-75.6+r&&z<123-r||Math.abs(x-bridgeX(z))<5.5-r&&z>=-207&&z<=-73||((x-83)/(114-r))**2+((z+226)/(33-r))**2<1||x>143+r&&x<184-r&&z>=-226+r&&z<-199))return true;
 for(let o of grid.get(Math.floor(x/16)+','+Math.floor(z/16))||[]){let dx=x-o.x,dz=z-o.z;if(Math.abs(o.c*dx-o.s*dz)<o.w+r&&Math.abs(o.s*dx+o.c*dz)<o.d+r)return true}return false}
function blocked(x,z,r,ignore=drive){return staticBlocked(x,z,r)||!!vehicleAt(x,z,r,ignore)}
peds=pavementWalkers();
const passenger=person(138,-70.36,'#b48961');passenger.ride();passenger.g.position.y=-.20;
const spectator=person(-25,440,'#889873');spectator.g.position.y=groundHeight(-25,440)+.12;spectator.g.rotation.y=-1.63;
const locals=villageNeighbours();
for(const car of cars)seatVehicle(car);
const updateContacts=contactShadows([
 ...cars.map(c=>[c.g,(c.halfWidth||.94)*2.95,(c.halfLength||2.13)*2.30]),
 ...[hero,walker,passenger,spectator,...locals.map(r=>r.p),...peds.map(p=>p.g)].map(p=>[p.g,1.03,.77])
]);
function nearCar(){return cars.filter(c=>c.g.position.distanceTo(hero.g.position)<4.6).sort((a,b)=>a.g.position.distanceToSquared(hero.g.position)-b.g.position.distanceToSquared(hero.g.position))[0]}
function say(s){$('notice').textContent=s;toast=3.5}
function interact(){if(drive){if(Math.abs(drive.v)>2){say('Brake to step out');return}let a=drive.g.rotation.y,p=drive.g.position;for(let offset of [Math.PI/2,-Math.PI/2,Math.PI,0]){let x=p.x+Math.sin(a+offset)*2.9,z=p.z+Math.cos(a+offset)*2.9;if(blocked(x,z,.28,null))continue;hero.g.position.set(x,.13+groundHeight(x,z),z);hero.g.visible=true;hero.gait.reset();hero.g.rotation.x=0;hero.g.rotation.y=a;drive.v=0;drive=null;return}say('Move to an open space');return}let v=nearCar();if(v){traffic=traffic.filter(t=>t.v!==v);walkVelocity.set(0,0);drive=v;chaseSpeed=chaseBend=0;hoodSlope=-v.g.rotation.x;v.bearing=v.g.rotation.y;hero.g.visible=!!v.bike;yaw=v.g.rotation.y;lookTimer=0;say(v.name)}}
function modal(m){if(mode==='cover')return;keys.clear();clearStride();if(mode==='map')$('atlas').close();if(mode==='pause')$('pause').close();mode=m;if(m==='map'){$('atlas').showModal();atlas()}if(m==='pause'){showHour();drawMap($('pauseChart'),active().position,active().rotation.y,true,found);$('journal').textContent=found.size+' of '+sites.length+' places visited';$('pausePlace').textContent=$('area').textContent;$('pause').showModal()};$('hud').hidden=m!=='play'||photo}
const waypointForward=new T.Vector3();
function updateWaypoint(pos){
 const guide=$('waypoint');
 if(!marker){guide.hidden=true;return}
 const dx=marker.x-pos.x,dz=marker.z-pos.z,distance=Math.hypot(dx,dz);
 if(distance<4){marker=null;guide.hidden=true;say('Destination reached');return}
 camera.getWorldDirection(waypointForward);
 const turn=Math.atan2(waypointForward.x,waypointForward.z)-Math.atan2(dx,dz);
 $('wayArrow').style.transform='rotate('+turn+'rad)';
 $('wayDistance').textContent=Math.round(distance)+' m';
 guide.hidden=false
}
function atlas(){drawMap($('chart'),active().position,active().rotation.y,true,found)}
$('chart').onclick=e=>{pin(e,$('chart'));atlas()};$('closeMap').onclick=$('resume').onclick=()=>modal('play');for(let id of ['atlas','pause'])$(id).oncancel=e=>{e.preventDefault();modal('play')};
function setDial(input){
 const value=(Number(input.value)-Number(input.min))/(Number(input.max)-Number(input.min))*100;
 input.style?.setProperty('--setting',value+'%')
}
function showHour(){
 const minutes=Math.round(((solarTime()/880+.5)%1+1)%1*1440)%1440;
 $('hour').value=minutes;setDial($('hour'));
 $('hourValue').textContent=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
}
$('sound').oninput=()=>{volume=Number($('sound').value)/100;muted=volume===0;$('soundValue').textContent=Math.round(volume*100)+'%'};
const detailNames=['Low','Standard','High'];
function showDetail(){
 $('quality').value=detail;
 $('qualityValue').textContent=detailNames[detail+1];
 $('quality').setAttribute?.('aria-valuetext',detailNames[detail+1])
}
showDetail();
$('quality').oninput=()=>{detail=Number($('quality').value);showDetail();resize();setShadowDetail();saveSettings()};
$('weather').oninput=()=>{cloudCover=Number($('weather').value)/100;wet=cloudCover>=.72;$('weatherValue').textContent=wet?'Monsoon':cloudCover>.18?'Cloudy':'Clear'};
$('fixedTime').checked=fixedSolar!==null;
$('fixedTime').onchange=()=>{
 const at=solarTime();fixedSolar=$('fixedTime').checked?at:null;
 clockOffset=at-time;showHour();saveSettings()
};
$('hour').oninput=()=>{
 const at=(Number($('hour').value)/1440+.5)%1*880;
 clockOffset=at-time;if(fixedSolar!==null){fixedSolar=at;saveSettings()}showHour()
};
for(const id of ['sound','quality','weather']){
 const input=$(id);setDial(input);input.addEventListener('input',()=>setDial(input))
}
$('start').onclick=()=>{const arrival=$('arrival').value,spawn=arrival==='fort'?[139,-232.5,-2.95]:arrival==='school'?[-45.2,350,.025]:arrival==='market'?[46.3,29.7,-3.01]:arrival==='lanes'?[58,-17.8,1.59]:arrival==='church'?[churchCentre.x-16,churchCentre.z+23,2.54]:arrival==='green'?[-47,434,-.44]:arrival==='patto'?[166.9,-32,-3.041]:arrival==='quarter'?[-148.2,201.5,.48]:arrival==='strand'?[-218.3,242.4,-1.62]:arrival==='ridge'?[54.5,249,1.22]:[-28,-61.15,1.71];
 hero.g.position.set(spawn[0],groundHeight(spawn[0],spawn[1])+.13,spawn[1]);hero.g.rotation.y=yaw=spawn[2];if(arrival==='church')pitch=-.26;if(arrival==='quarter')pitch=.065;if(arrival==='fort')pitch=-.09;
 mode='play';$('area').textContent=$('arrival').selectedOptions[0].textContent;$('cover').hidden=true;$('hud').hidden=false;initAudio();camera.position.copy(hero.g.position).add(new T.Vector3(-4,2,-.6));say('WASD to walk   ·   Drag to look   ·   E for the car')};
let jumpV=0,jumpY=0;let lastForward=-Infinity,lastForwardKey='',boostKey='';
function clearStride(){lastForward=-Infinity;lastForwardKey=boostKey=''}
addEventListener('keydown',e=>{if(mode==='pause'&&['range','checkbox'].includes(e.target?.type)&&e.code!=='Escape')return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.repeat||mode==='cover')return;if(mode==='play'&&(e.code==='KeyW'||e.code==='ArrowUp')){const now=performance.now();if(e.code===lastForwardKey&&now-lastForward<390){boostKey=e.code;say(drive?'Fast drive':'Running')}lastForward=now;lastForwardKey=e.code}
 if(e.code==='Escape'){e.preventDefault();if(photo){photo=false;$('hud').hidden=false}else modal(mode==='play'?'pause':'play')}else if(e.code==='KeyM'&&mode!=='pause')modal(mode==='map'?'play':'map');else if(mode==='play'){if(e.code==='Space'&&!drive&&!jumpY)jumpV=4.1;if(e.code==='KeyE')interact();if(e.code==='KeyC')view=(view+1)%(drive?3:2);if(e.code==='KeyP'){photo=!photo;$('hud').hidden=photo}}});addEventListener('keyup',e=>{keys.delete(e.code);if(boostKey===e.code)boostKey=''});addEventListener('blur',()=>{keys.clear();if(mode==='play')modal('pause')});let drag=false;canvas.onpointerdown=e=>{drag=true;canvas.setPointerCapture(e.pointerId)};canvas.onpointerup=canvas.onpointercancel=()=>drag=false;canvas.onpointermove=e=>{if(drag&&mode==='play'){yaw-=e.movementX*.006;pitch=T.MathUtils.clamp(pitch+e.movementY*.004,-.14,.92);lookTimer=2.3}};
function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,detail<0?.75:detail>0?1.5:1));renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}onresize=resize;resize();
const rainPos=new Float32Array(600*6);
for(let i=0;i<rainPos.length;i+=6){
 const x=Math.random()*34-17,y=Math.random()*26-2,z=Math.random()*34-17;
 rainPos.set([x,y,z,x-.045,y+.52,z+.022],i)
}
let rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(rainPos,3));
let rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:0xb7cbcf,transparent:true,opacity:.28,depthWrite:false}));rain.frustumCulled=false;scene.add(rain);
const headlight=new T.SpotLight(0xffe3ac,0,48,.47,.65,1);scene.add(headlight,headlight.target);
const junctionOwners=new Map();
function updateTraffic(dt,player){
 const pedestrians=[player,walker.g.position];
 for(const r of locals)if(r.trip)pedestrians.push(r.p.g.position);
 for(const [junction,owner] of junctionOwners)if(!traffic.includes(owner))junctionOwners.delete(junction);

 for(const t of traffic){
  const car=t.v,g=car.g,p=g.position;
  if(car.yieldTime>0)continue;
  if(t.dwell>0){t.dwell-=dt;continue}
  const target=t.path[t.i],dx=target.x-p.x,dz=target.z-p.z,length=Math.hypot(dx,dz);
  if(t.reserved && target.junction!==t.reserved){
   junctionOwners.delete(t.reserved);t.reserved=null
  }
  let waiting=false;
  if(target.junction&&!t.reserved&&length<4.8){
   const owner=junctionOwners.get(target.junction);
   const axis=Math.abs(dx)>Math.abs(dz)?0:1;
   const red=signals.some(s=>s.key===target.junction&&s.axis===axis&&(Math.floor(time/10)+axis)%2!==0);
   if(owner||red)waiting=true;
   else {t.reserved=target.junction;junctionOwners.set(t.reserved,t)}
  }
  if(length<.08 && waiting){t.speed=0;continue}
  if(length<.08){
   if(t.stops?.has(t.i)){t.dwell=6;t.speed=0}
   t.i=(t.i+1)%t.path.length;
   continue
  }
  const sx=dx/length,sz=dz/length,angle=Math.atan2(dx,dz),turn=ang(g.rotation.y,angle);
  const reach=(car.halfLength||2.1)+1.4+t.speed*.48;
  const px=p.x+sx*reach,pz=p.z+sz*reach;
  const pedestrian=pedestrians
   .some(o=>Math.abs(o.y-p.y)<1.9&&Math.hypot(px-o.x,pz-o.z)<1.15);
  const ahead=vehicleAt(px,pz,.45,car);
  const cruise=t.cruise/(1+Math.abs(turn)*.72);
  const stop=waiting||pedestrian||ahead;
  t.speed=T.MathUtils.damp(t.speed,stop?0:cruise,stop?8:1.8,dt);
  const move=Math.min(length,t.speed*dt),x=p.x+sx*move,z=p.z+sz*move;
  const yaw=g.rotation.y+turn*(1-Math.exp(-dt*6));
  const beforeX=p.x,beforeZ=p.z;
  const hit=moveChassis(car,x,z,yaw,true);
  const travelled=Math.hypot(p.x-beforeX,p.z-beforeZ);
  if(hit&&travelled<move*.25)t.speed=0;
  seatVehicle(car);
  for(const wheel of car.wheels){
   wheel.rotation.y=wheel.position.z>0?T.MathUtils.clamp(turn,-.39,.39):0;
   wheel.children[0].rotation.x+=travelled/.38
  }
 }
}
const walkVelocity=new T.Vector2();let walkFloor=NaN,hoodSlope=0,chaseSpeed=0,chaseBend=0;
let clock=new T.Clock(),intro=0;function update(dt){if(dt<=0)return;let p=active().position,fw=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown')),side=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));if(!drive){
  const dx=Math.sin(yaw)*fw-Math.cos(yaw)*side,dz=Math.cos(yaw)*fw+Math.sin(yaw)*side,l=Math.hypot(dx,dz);
  const speed=l?(boostKey||keys.has('ShiftLeft')||keys.has('ShiftRight')?5.4:1.85):0;
  walkVelocity.x=T.MathUtils.damp(walkVelocity.x,l?dx*speed/l:0,l?8:13,dt);
  walkVelocity.y=T.MathUtils.damp(walkVelocity.y,l?dz*speed/l:0,l?8:13,dt);
  if(l)hero.g.rotation.y+=ang(hero.g.rotation.y,Math.atan2(dx,dz))*(1-Math.exp(-dt*12));
  const oldX=p.x,oldZ=p.z;
  if(!blocked(p.x+walkVelocity.x*dt,p.z,.28))p.x+=walkVelocity.x*dt;
  if(!blocked(p.x,p.z+walkVelocity.y*dt,.28))p.z+=walkVelocity.y*dt;
  jumpV-=dt*10;jumpY=Math.max(0,jumpY+jumpV*dt);if(!jumpY)jumpV=0;
  const floor=contactSurface(p.x,p.z);
  if(!Number.isFinite(walkFloor)||Math.abs(floor-walkFloor)>.6)walkFloor=floor;
  walkFloor=T.MathUtils.damp(walkFloor,floor,20,dt);p.y=walkFloor+jumpY+.018;
  hero.gait.pose(p.x-oldX,p.z-oldZ,dt,jumpY)
 }
 else{const lastX=p.x,lastZ=p.z;
  const steps=Math.ceil(dt*90);
  for(let i=0;i<steps;i++)advanceCar(drive,fw,side,keys.has('Space'),boostKey,dt/steps);
  camera.position.x+=p.x-lastX;camera.position.z+=p.z-lastZ;let v=drive.v,a=drive.g.rotation.y;if(drive.bike){hero.g.position.copy(p);hero.g.position.y+=.12;hero.g.rotation.y=a;hero.ride();hero.g.position.y=p.y+.12;hero.g.rotation.x=.12}lookTimer-=dt;if(!drag&&lookTimer<=0&&Math.abs(v)>1)yaw+=ang(yaw,a)*(1-Math.exp(-dt*3))}
 driftVehicles(dt);updateTraffic(dt,p);
 for(const car of cars)if(car===drive||car.yieldTime>0)seatVehicle(car,dt);
 // Complete the crossing once started, then wait at the next kerb.
 const signalCycle=Math.floor(time/10);
 const crossing= crossingProgress>0 || signalCycle%2===1&&signalCycle!==crossingCycle;
 if(crossing){
  const x=walker.g.position.x+crossingDirection*dt*2.08,z=walker.g.position.z;
  if(!vehicleAt(x,z,.45,null)){
   crossingCycle=signalCycle;crossingProgress+=dt*2.08;
   walker.g.position.x=crossingPoint[0]+crossingDirection*(Math.min(14,crossingProgress)-7);
   walker.g.rotation.y=crossingDirection*Math.PI/2;walker.animate(time*7,.55);
   if(crossingProgress>=14){crossingProgress=0;crossingDirection*=-1}
  }else walker.animate(0,0)
 }else walker.animate(0,0);
 updateHarbour(time);walkPavements(dt);updateNeighbours(dt);
 hudTime-=dt;if(hudTime<=0){hudTime=.12;updateWaypoint(p);let site=sites.reduce((a,b)=>Math.hypot(p.x-a[1],p.z-a[2])<Math.hypot(p.x-b[1],p.z-b[2])?a:b);$('area').textContent=p.z<-81?(p.z<-196?site[0]:'Atal Setu'):p.z<-40?'Mandovi Promenade':inBazaar(p.x,p.z)?'Bazaar Lane':site[0];if(!found.has(site[0])&&Math.hypot(p.x-site[1],p.z-site[2])<12){found.add(site[0]);try{localStorage.setItem(placesKey,JSON.stringify([...found]))}catch{}say('Discovered '+site[0]+'   ·   '+found.size+' / '+sites.length)}touringHint();$('speed').textContent=drive?Math.round(Math.abs(drive.v)*3.6)+' km/h'+(boostKey?' · FAST':''):'';if(!photo)drawMap($('mini'),p,drive?drive.g.rotation.y:yaw,false,found)}toast-=dt;if(toast<0)$('notice').textContent=''}
function frame(){requestAnimationFrame(frame);let dt=Math.min(.05,clock.getDelta()),p=active().position;if(mode==='play'){time+=dt;update(dt);let targetFov=drive?61+Math.min(14,Math.abs(drive.v)*.47):62;camera.fov=T.MathUtils.damp(camera.fov,targetFov,3,dt);camera.updateProjectionMatrix();chaseSpeed=T.MathUtils.damp(chaseSpeed,drive?drive.v:0,4.8,dt);chaseBend=T.MathUtils.damp(chaseBend,drive&&!drag&&lookTimer<=0?drive.steering*Math.min(1,Math.abs(chaseSpeed)/9)*.44:0,4,dt);let dist=drive?((view?4.2:7.7)+Math.min(.75,Math.abs(chaseSpeed)*.035)):(view?2.2:4.3),focus=p.clone();focus.y+=drive?1.36:1.4;let dir=new T.Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));let safe=dist;for(let k=.45;k<dist;k+=.38){if(blocked(focus.x+dir.x*k,focus.z+dir.z*k,.09,drive)){safe=Math.max(.52,k-.28);break}}const destination=focus.clone().addScaledVector(dir,safe);camera.position.lerp(destination,1-Math.exp(-dt*(safe<dist-.1?19:drive?8:12)));const arm=camera.position.clone().sub(focus);if(arm.length()>safe && safe<dist-.1)camera.position.copy(focus).add(arm.setLength(safe));camera.position.y=Math.max(camera.position.y,groundHeight(camera.position.x,camera.position.z)+.43);camera.lookAt(focus.x+Math.sin(yaw+chaseBend)*(1.55+Math.abs(chaseSpeed)*.065),focus.y+.12+Math.max(0,-pitch)*2,focus.z+Math.cos(yaw+chaseBend)*(1.55+Math.abs(chaseSpeed)*.065));
 if(drive&&view===2){let a=drive.g.rotation.y,dx=Math.sin(a),dz=Math.cos(a);hoodSlope=T.MathUtils.damp(hoodSlope,-drive.g.rotation.x,8,dt);const grade=hoodSlope;camera.position.set(p.x+dx*1.18,p.y+(drive.halfLength>3?2.72:1.46)+grade*1.18,p.z+dz*1.18);camera.lookAt(p.x+dx*20,p.y+1.2+grade*18,p.z+dz*20)}}
 if(mode==='cover'){intro+=dt;const place=$('arrival').value;
 if(place==='fort'){camera.position.set(143,3.4,-233);camera.lookAt(134.2,5.4,-250)}else if(place==='quarter'){camera.position.set(-148.5,1.98,204.5);camera.lookAt(-141,2.05,215)}else if(place==='school'){camera.position.set(-45,groundHeight(-45,359)+2.4,359);camera.lookAt(-52,groundHeight(-52,374)+2.1,374)}else if(place==='market'){camera.position.set(17,2.05,12.2);camera.lookAt(37,1.85,14.1)}else if(place==='lanes'){camera.position.set(59,2.2,-12);camera.lookAt(96,2,-9)}else if(place==='green'){camera.position.set(-52,4.4,453);camera.lookAt(-31,2,427)}else if(place==='church'){camera.position.set(churchCentre.x+9,3.9,churchCentre.z+34);camera.lookAt(churchCentre.x,9,churchCentre.z)}else if(place==='patto'){camera.position.set(144,5,-69);camera.lookAt(158,7,-138)}else if(place==='ridge'){camera.position.set(68+Math.sin(intro*.07),groundHeight(68,252)+4.1,252);camera.lookAt(32,12,165)}
 else if(place==='strand'){camera.position.set(-210,2.9,255);camera.lookAt(-270,1,246)}
 else{camera.position.set(28+Math.sin(intro*.06)*4,13.8,-77);camera.lookAt(149,6.2,-110)}}
 let darkness=cityLight(dt,p);headlight.intensity=drive?darkness*75+(wet?22:0):0;if(drive){let a=drive.g.rotation.y;headlight.position.set(p.x+Math.sin(a)*2,p.y+1,p.z+Math.cos(a)*2);headlight.target.position.set(p.x+Math.sin(a)*22,p.y+.1,p.z+Math.cos(a)*22)}
 if(drive||nearCar())sampleCarDistrict(p.x,p.z);shopWeather(dt,p);sky.refresh(renderer,camera,time+intro);rain.visible=wet;if(wet){rain.position.copy(p);for(let i=1;i<rainPos.length;i+=6){rainPos[i]-=dt*15;if(rainPos[i]<-2)rainPos[i]+=26;rainPos[i+3]=rainPos[i]+.52}rg.attributes.position.needsUpdate=true}audioState(mode==='play'&&!muted?volume:0,!!drive,drive?.v||0);updateContacts();renderer.render(scene,camera)}
frame();
$('start').disabled=false;$('start').textContent='Enter Panjim   →';

$('openAtlas').onclick=()=>modal('map');
