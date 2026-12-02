"use strict";
function vehicleAt(x,z,r,ignore){
 return cars.find(car=>{
  if(car===ignore)return false;
  const p=car.g.position,dx=x-p.x,dz=z-p.z;
  const reach=(car.halfLength||2.13)+(car.halfWidth||.94)+r;
  if(Math.abs(dx)>reach||Math.abs(dz)>reach)return false;
  const a=car.g.rotation.y,c=Math.cos(a),s=Math.sin(a);
  return Math.abs(c*dx-s*dz)<(car.halfWidth||.94)+r&&Math.abs(s*dx+c*dz)<(car.halfLength||2.13)+r
 })
}
function vehicleSamples(car,x,z,yaw,check){
 const r=car.halfWidth||.85,l=(car.halfLength||2.15)-r;
 for(const d of [-l,0,l]){const result=check(x+d*Math.sin(yaw),z+d*Math.cos(yaw),r);if(result)return result}return false
}
// Find the shallowest separating axis of the two chassis footprints.
function chassisContact(car,x,z,yaw,other){
 const dx=other.g.position.x-x,dz=other.g.position.z-z;
 const aw=car.halfWidth||.94,al=car.halfLength||2.13,bw=other.halfWidth||.94,bl=other.halfLength||2.13;
 if(dx*dx+dz*dz>(al+aw+bl+bw)**2)return null;
 const c=Math.cos(yaw),s=Math.sin(yaw),oc=Math.cos(other.g.rotation.y),os=Math.sin(other.g.rotation.y);
 const axes=[[c,-s],[s,c],[oc,-os],[os,oc]];
 let depth=Infinity,nx=0,nz=0;
 for(const [ax,az] of axes){
  const distance=dx*ax+dz*az;
  const extent=aw*Math.abs(ax*c-az*s)+al*Math.abs(ax*s+az*c)+bw*Math.abs(ax*oc-az*os)+bl*Math.abs(ax*os+az*oc);
  const overlap=extent-Math.abs(distance);
  if(overlap<=0)return null;
  if(overlap<depth){depth=overlap;const sign=distance>=0?1:-1;nx=ax*sign;nz=az*sign}
 }
 return {other,depth,nx,nz}
}
function deepestContact(car,x,z,yaw){
 let deepest=null;
 for(const other of cars){
  if(car===other)continue;
  const hit=chassisContact(car,x,z,yaw,other);
  if(hit&&(!deepest||hit.depth>deepest.depth))deepest=hit
 }
 return deepest
}
function moveChassis(car,x,z,yaw,pathClear=false){
 const first=deepestContact(car,x,z,yaw);
 let hit=first;
 for(let i=0;i<4&&hit;i++){
  x-=hit.nx*(hit.depth+.002);z-=hit.nz*(hit.depth+.002);
  hit=deepestContact(car,x,z,yaw)
 }
 // Keep the tangent component of a scrape. Check the corrected pose against
 // scenery and the rest of the queue before committing either translation or yaw.
 if(!hit&&(pathClear&&!first||!vehicleSamples(car,x,z,yaw,staticBlocked))){
  car.g.position.x=x;car.g.position.z=z;car.g.rotation.y=yaw
 }
 return first
}
function massOf(car){return car.bike?225:car.halfLength>3?3100:car.name.includes('Estate')?1580:1260}
function contact(car,hit,v){
 const {other,nx,nz}=hit;
 const approach=Math.sin(car.bearing)*nx+Math.cos(car.bearing)*nz;
 const closing=v*approach-(other.slideX||0)*nx-(other.slideZ||0)*nz;
 if(closing<=0)return v;
 const transfer=1.08*closing*massOf(car)/(massOf(car)+massOf(other));
 other.slideX=(other.slideX||0)+nx*transfer;other.slideZ=(other.slideZ||0)+nz*transfer;
 other.yieldTime=.65;
 return v-transfer*massOf(other)/massOf(car)*approach
}
function driftVehicles(dt){
 for(const car of cars){
  car.yieldTime=Math.max(0,(car.yieldTime||0)-dt);
  if(car===drive||Math.abs(car.slideX||0)+Math.abs(car.slideZ||0)<.035)continue;
  const p=car.g.position,ox=p.x,oz=p.z;
  const hit=moveChassis(car,p.x+car.slideX*dt,p.z+car.slideZ*dt,car.g.rotation.y);
  if(hit){
   const into=Math.max(0,car.slideX*hit.nx+car.slideZ*hit.nz);
   car.slideX-=into*hit.nx;car.slideZ-=into*hit.nz
  }
  if(Math.abs(p.x-ox)+Math.abs(p.z-oz)<.00001){car.slideX=car.slideZ=0;continue}
  const friction=Math.exp(-dt*2.4);car.slideX*=friction;car.slideZ*=friction;seatVehicle(car,dt)
 }
}
function districtTraffic(){
 const fleet=[];
 for(let j=0;j<3;j++)for(let i=0;i<6;i++){
  if((i+j)%4===2)continue;
  let corners=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];if((i+j)%2)corners.reverse();
  const vertices=[];
  for(let k=0;k<4;k++){
   const a=corners[k],b=corners[(k+1)%4];
   vertices.push(...townLinks.get([...a,...b].join()).slice(0,-1))
  }
  const path=[],lane=2.55;
  for(let n=0;n<vertices.length;n++){
   const [x,z]=vertices[n],prev=vertices[(n+vertices.length-1)%vertices.length],next=vertices[(n+1)%vertices.length];
   const incoming=new T.Vector2(x-prev[0],z-prev[1]).normalize(),outgoing=new T.Vector2(next[0]-x,next[1]-z).normalize();
   const point=(dir,along)=>new T.Vector3(x+dir.x*along+dir.y*lane,.09,z+dir.y*along-dir.x*lane);
   const curve=new T.CubicBezierCurve3(point(incoming,-8),point(incoming,-2.6),point(outgoing,2.6),point(outgoing,8));
   const key=junctionKey(vertices[n]);
   for(let j=0;j<=5;j++){const q=curve.getPoint(j/5);q.junction=key;path.push(q)}
   const middle=point(outgoing,Math.hypot(next[0]-x,next[1]-z)*.50);
   path.push(middle)
  }
  // Start between intersections so an arriving vehicle can claim a clear turn.
  const k=((i+2*j)%vertices.length)*7+6,p=path[k],q=path[(k+1)%path.length];
  let v=car(p.x,p.z,Math.atan2(q.x-p.x,q.z-p.z),['#c1ba9d','#82919a','#a06556','#628278'][(i+j)%4],j===2,i%3?'compact':j===2?'estate':'saloon');
  fleet.push({v,path,i:(k+1)%path.length,speed:0,cruise:4.6+(i+j)%4});cars.push(v)
 }return fleet
}
function pavementWalkers(){
 const people=[];
 for(let j=0;j<4;j++)for(let i=0;i<6;i++)for(let side of [-1,1]){
  const a=node(i,j),b=node(i+1,j),dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  const x=a[0]-dz/l*side*7,z=a[1]+dx/l*side*7;let start=0,best=[0,0];
  for(let d=8;d<l-7;d+=.5){let clear=!staticBlocked(x+dx*d/l,z+dz*d/l,.34);if(clear){if(!start)start=d;if(d-start>best[1]-best[0])best=[start,d]}else start=0}
  if(best[1]-best[0]<5)continue;
  let g=person(x+dx*best[0]/l,z+dz*best[0]/l,['#58797c','#c29270','#667491','#907286','#88946c'][(i+j+(side+1))%5]);
  people.push({g,x,z,dx:dx/l,dz:dz/l,lo:best[0],length:best[1]-best[0],speed:.93+(i%4)*.16,phase:(i*3+j*7)%12})
 }return people
}
function walkPavements(dt){
 for(const p of peds){
  const next=(p.phase+dt*p.speed)%(2*p.length),sign=next<p.length?1:-1;
  const d=p.lo+(sign>0?next:2*p.length-next),x=p.x+p.dx*d,z=p.z+p.dz*d;
  const g=p.g.g;
  if(vehicleAt(x,z,.44,null)){p.g.animate(p.stride||0,0);continue}
  p.phase=next;g.position.x=x;g.position.z=z;
  const a=Math.atan2(sign*p.dx,sign*p.dz);
  const turn=ang(g.rotation.y,a);
  g.rotation.y+=turn*(1-Math.exp(-dt*9));
  p.stride=(p.stride||0)+dt*5.7*p.speed;
  p.g.animate(p.stride,Math.abs(turn)>1?.27:.54);
  g.position.y+=pavingHeight(x,z)+groundHeight(x,z)
 }
}
function touringHint(){
 const target=$('hint'),near=drive?null:nearCar();
 const label=drive?'Leave vehicle':near?'Drive '+near.name:'';
 const value=label||(marker?'Atlas pin · '+Math.round(Math.hypot(active().position.x-marker.x,active().position.z-marker.z))+' m':'');
 if(target.dataset?.prompt===value)return;
 if(!target.dataset){target.textContent=value;return}
 target.dataset.prompt=value;target.replaceChildren();
 if(label){const key=document.createElement('kbd');key.textContent='E';target.append(key,document.createTextNode(label));
 if(drive){const key=document.createElement('kbd');key.textContent='Space';target.append(key,document.createTextNode('Handbrake'))}}
 else target.textContent=value
}

function hillsideTraffic(){
 const path=hillsideCircuit.map(([x,z],i)=>{
  const [nx,nz]=hillsideCircuit[(i+1)%hillsideCircuit.length];
  const dx=nx-x,dz=nz-z,length=Math.hypot(dx,dz)||1;
  return new T.Vector3(x+dz/length*1.85,0,z-dx/length*1.85)
 });
 return ['#873d36','#d0d7cc'].map((color,i)=>{
  const index=Math.floor(path.length*(i?.64:.18)),p=path[index],q=path[index+1];
  const v=car(p.x,p.z,Math.atan2(q.x-p.x,q.z-p.z),color,!!i,i?'estate':'compact');
  cars.push(v);
  return {v,path,i:index+1,speed:0,cruise:i?5.7:6.8}
 })
}
