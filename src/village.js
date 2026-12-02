"use strict";

const greenWalk=[[-55,374],[-49,374],[-42,374],[-41,384],[-39,394],[-34,403],[-30,410],[-26,419],[-23,428],[-23.5,436]];
const shuttleRoads={},villagePaving=[];
function pavingHeight(x,z){
 if(z<345||z>455||x< -86||x>10)return 0;
 let y=0;
 for(const p of villagePaving){const t=Math.max(0,Math.min(1,((x-p.x)*p.dx+(z-p.z)*p.dz)/p.len2));
  if(Math.hypot(x-p.x-t*p.dx,z-p.z-t*p.dz)<p.halfWidth)y=Math.max(y,p.height)}
 return y
}

// Sample the ground along both edges so paving follows the hill.
function villagePath(points,width,color,height=.13){
 const v=[],idx=[];
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[X,Z]=points[i],dx=X-x,dz=Z-z,len=Math.hypot(dx,dz),n=Math.ceil(len/1.5);
  villagePaving.push({x,z,dx,dz,len2:len*len,halfWidth:width/2,height});
  for(let j=0;j<=n;j++){
   for(const side of [-1,1]){const px=x+dx*j/n+side*dz/len*width/2,pz=z+dz*j/n-side*dx/len*width/2;v.push(px,groundHeight(px,pz)+height,pz)}
   if(j){const k=v.length/3-2;idx.push(k-2,k,k-1,k-1,k,k+1)}
  }
 }
 part(mesh(v,idx),0,0,0,1,1,1,color)
}
function laterite(a,b,h=.83){
 const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx),n=Math.ceil(len/1.8);
 for(let i=0;i<n;i++){const t=(i+.5)/n,x=a[0]+dx*t,z=a[1]+dz*t;
  box(x,h*.5,z,len/n+.035,h,.44,pigment(Surface.laterite,i%3?'#985e46':'#995d43'),0,yaw);
  box(x,h+.03,z,len/n+.046,.08,.50,'#bd926d',0,yaw);
  for(let k=0;k<2;k++)box(x,h*(.31+k*.34),z,len/n+.038,.021,.446,'#83583f',0,yaw)
 }
 collider((a[0]+b[0])/2,(a[1]+b[1])/2,len,.44,yaw)
}
function villageGate(x,z,a,title,w,color){
 const f=facade(x,z,a);
 for(const side of [-1,1]){
  f.b(side*w/2,1.65,0,.59,3.3,.69,cream);f.b(side*w/2,.44,0,.74,.88,.78,'#a3694f');
  f.b(side*w/2,3.30,0,.82,.18,.9,roof);collider(...f.pos(side*w/2,0),.66,.76,a)
 }
 f.b(0,3.09,0,w+.2,.74,.34,color);
 f.sg(title,0,3.1,.19,w-.12,.62,color);
 f.b(0,3.56,0,w+.92,.16,1.2,roof,.09)
}
function counter(x,z,a,name,paint){
 const f=facade(x,z,a);f.b(0,1.44,-1.21,5.1,2.88,.28,paint);
 for(const s of [-1,1]){f.b(s*2.46,1.45,-.4,.19,2.91,2.2,cream);f.b(s*2.42,1.46,1.74,.13,2.92,.13,wood)}
 f.b(0,2.93,.3,5.67,.25,4.1,roof,.085);f.b(0,2.53,1.91,5.12,.47,.13,paint);f.sg(name,0,2.54,2.0,5.0,.44,paint);
 f.b(0,.52,.83,4.1,1.04,.66,paint);f.b(0,1.08,.83,4.32,.13,.86,cream);
 for(let j=0;j<6;j++){let [xx,zz]=f.pos(-.8+j*.24,1);pole(xx,1.24,zz,.13,.19,.13,'#d3b98a')}
 for(const u of [-1.75,1.65]){let [xx,zz]=f.pos(u,.84);pole(xx,1.32,zz,.4,.38,.4,'#a9b4ac');ball(xx,1.53,zz,.45,.1,.45,'#84958c')}
 for(let j=0;j<3;j++){const u=2.9+j%2*.64,y=.20+Math.floor(j/2)*.40;
  f.b(u,y,-.2,.61,.38,.49,'#6b8266');for(let k=0;k<3;k++)f.b(u,y-.11+k*.10,.056,.54,.043,.02,'#365749')}
 collider(x,z,5,2.65,a)
}
function cycle(x,z,a){
 const f=facade(x,z,a),wheel=geom('villageRim',()=>new T.TorusGeometry(.34,.034,6,24));
 for(const u of [-.54,.54]){const [px,pz]=f.pos(u,0);part(wheel,px,.38,pz,1,1,1,'#353937',0,a);
  for(let k=0;k<5;k++){const t=k*Math.PI/5,[x1,z1]=f.pos(u+.31*Math.cos(t),0),[x2,z2]=f.pos(u-.31*Math.cos(t),0);
   beam([x1,.38+.31*Math.sin(t),z1],[x2,.38-.31*Math.sin(t),z2],.013,'#aeaa96')}}
 function rod(u,y,v,h){const p=f.pos(u,0),q=f.pos(v,0);beam([p[0],y,p[1]],[q[0],h,q[1]],.043,'#4f716e')}
 rod(-.54,.38,0,.34);rod(0,.34,-.19,.86);rod(-.19,.86,-.54,.38);rod(-.19,.8,.36,.78);rod(.36,.78,0,.34);rod(.54,.38,.33,.98);
 f.b(-.2,.9,0,.31,.09,.17,wood);f.b(.33,1.01,0,.10,.046,.38,stone)
}
function villageHouse(x,z,a,w,d,tall,porch=1.48){
 const lot={x,z,angle:a,width:w+1.1,depth:d+porch*2};
 if(roads.some(r=>roadNearLot(lot,r)))return;
 residentialLots.push(lot);erectHouse(x,z,a,w,d,tall,false);
 const f=facade(x,z,a),v=d/2;f.b(0,.17,v+porch/2,w*.86,.31,porch,'#bb9975');
 f.b(0,2.95,v+porch/2,w*.92,.16,porch+.44,roof,.14);
 for(const s of [-1,1]){f.b(s*w*.39,1.56,v+porch-.18,.18,2.75,.18,'#5c6654');f.b(s*w*.39,.43,v+porch-.18,.33,.56,.33,cream)}
}
function garden(x,z){
 for(let j=0;j<3;j++){box(x+j*.94,.11,z,.69,.20,4.6,'#885e43');
  for(let k=0;k<7;k++){const zz=z-1.92+k*.63;ball(x+j*.94,.33,zz,.54,.36,.52,j===1?'#668849':'#738f53')}}
}
function schoolVillage(){
 const floor='#c7a180';
 villagePath(greenWalk.slice(2),2.35,floor,.245);villagePath([[-56,374],[-51.6,374]],2.5,floor);
 for(let k=0;k<7;k++)box(-51.7+k*.88,.21,374,.43,.035,2.03,'#e2d9bd');
 villagePath([[-46.2,356],[-44.7,361],[-44.6,370],[-46.2,373]],3.4,'#928a78',.175);
 for(let z of [361,367,370])box(-44.4,.195,z,2.65,.023,.10,cream);
 institute(-71,375,Math.PI/2,'ESCOLA DE MÚSICA',2);
 villageGate(-55.8,374,Math.PI/2,'ESCOLA DE MÚSICA',4.8,'#365e60');
 laterite([-55.8,358],[-55.8,370.9]);laterite([-55.8,377],[-55.8,383]);
 cycle(-55.1,366,.99);cycle(-55.0,368.1,1.15);
 counter(-39,377,-1.42,'CHÁ  •  ROSA','#436963');
 sign('ESCOLA   /   SCHOOL',-55,2.3,367,3.7,.73,Math.PI-.28,'#355d5a');
 pole(-55,1.15,367,.11,2.3,.11,stone);
 villageGate(-26,419,Math.PI,'TALEIGÃO  •  CRICKET CLUB',7,'#375a49');
 laterite([-36,419],[-30,419]);laterite([-22,419],[-17,419]);
 villagePath([[-24,430],[-19,437],[-19,444]],2.8,floor);
 cycle(-31.4,418.4,.04);cycle(-33.7,418.4,-.08);
 counter(-35,413,1.12,'LIMA STORES','#956144');
 counter(-17,447,-1.9,'LIME  SODA','#466c66');
 for(const spec of [
  [-37,361,-1.55,8,6,false],[-36,347,-1.52,8,6,true],[-64,347,.2,8,6,false],[-77,349,.28,8,6,true],
  [-30,387,-1.55,8,6,false],[-26.8,405,-1.54,6.2,5.0,true],[-47,405,.83,7,6,false],
  [-40,414,.45,7,5.5,false],[-17,410,-1.68,7.6,5.8,false],
  [-24,368,-1.52,8,6,true],[-20,379,1.5,7,5.5,false],[-15,393,1.52,8,6,true],
  [-3,402,-1.52,7,6,false],[4,393,-1.5,7,6,false]
 ])villageHouse(...spec);
 laterite([-39.1,351],[-39.1,356]);laterite([-39.1,365],[-39.1,368.5]);
 laterite([-34.8,382],[-34.8,385]);laterite([-34.8,388.5],[-34.8,391]);
 villagePath([[-41,384],[-36,386.8],[-32,386.8]],1.45,floor);
 laterite([-66,355],[-61,355]);laterite([-77,356],[-70,356]);
 villagePath([[-52,355],[-58,356],[-68,355]],2.2,floor);
 villagePath([[-68,355],[-65,352],[-64,350.8]],1.4,floor);
 villagePath([[-68,355],[-73,354],[-76,352.7]],1.4,floor);
 villagePath([[-19,374],[-23,375],[-25,371]],1.4,floor);
 for(const [x,z] of [[-23,354],[-23,388],[-51,408],[8,402]])garden(x,z);
 for(const [x,z] of [[-35,353],[-30,369],[-46,412],[-13,402],[-58,385]])tree(x,z);
 for(const [x,z] of [[-23,347],[7,408]]){box(x,.95,z,3,1.9,2.7,'#a87e58');box(x,2,z,3.4,.18,3.27,roof,.13);collider(x,z,3,2.7)}
 const shelter=facade(-15,438,Math.PI/2);shelter.b(0,2.8,0,6.2,.18,2.1,'#568077');
 for(let u of [-2.7,2.7])shelter.b(u,1.38,-.77,.13,2.76,.13,wood);
 shelter.b(0,.58,-.43,4.7,.17,.61,wood);for(const u of [-1.9,1.9])shelter.b(u,.29,-.43,.16,.56,.45,stone);shelter.sg('PANAJI   •   BUS',0,2.46,1,4.5,.48,'#385b54');
 villagePath([[-7.5,449],[-11.8,443],[-11.8,433],[-7.9,428]],4,'#797872',.19);
}
function cashewGrove(){
 for(let row=0;row<4;row++)for(let col=0;col<5;col++){
  const x=-70+col*6.7+(row%2)*1.5,z=213+row*6.3;
  if(roads.some(([p])=>Math.hypot(p[0]-x,p[1]-z)<6))continue;
  beam([x,0,z],[x+.4,2.2,z],.36,'#796957');
  for(let k=0;k<4;k++){let a=k*1.571+row*.49,dx=1.55*Math.cos(a),dz=1.55*Math.sin(a);
   beam([x+.3,1.2,z],[x+dx,2.9,z+dz],.19,'#78644c');
   ball(x+dx,3.08,z+dz,3.32,1.88,3.28,'#586b40');part(foliage,x+dx,3.25,z+dz,2.04,1.23,2.06,'#728649',0,a)}
  collider(x,z,.47,.47)
 }
 laterite([-73,210],[-56,210],.75);laterite([-51,210],[-48,210],.75);
 laterite([-73,210],[-73,236],.75);
 for(let j=0;j<3;j++)box(-53.5,.32+j*.25,210,4.7,.11,.12,wood);
 sign('POMAR DE CAJU',-58.3,1.07,209.65,3.8,.58,Math.PI,'#506549')
}
function villageNeighbours(){
 const residents=[];
 function resident(x,z,a,color,trip=null){
  const p=person(x,z,color);p.g.rotation.y=a;p.g.position.y=.12+groundHeight(x,z);
  residents.push({p,trip,leg:1,delay:0,stride:0})
 }
 resident(-54,372,1.2,'#a27e5d');resident(-54.5,375,2.3,'#697f92');
 resident(-41.9,378,1.7,'#b28d67');resident(-38.6,377,-1.4,'#819778');
 resident(-34.8,386.8,-1.4,'#92766a',[[-34.8,386.8],[-40.4,385],[-39,394],[-34,403],[-31.3,409.5]]);
 resident(-56.7,374,1.6,'#778e9c',[[-56.7,374],[-49,374],[-42,374],[-41.8,376.6]]);
 for(const [x,z,y,color] of [[-21.96,438.2,-.37,'#8a7257'],[-21.24,441.6,.12,'#56827d']]){
  resident(x,z,-Math.PI/2,color);const r=residents.at(-1);r.p.ride();r.p.g.position.y=groundHeight(x,z)+y;r.watching=true
 }
 resident(-15.1,445.6,-2.8,'#b38c68');resident(-14.1,439,1.6,'#9d7180');
 resident(48,25.7,3,'#9a7764');resident(54.2,25.3,3.05,'#687f7c');
 resident(141.6,-69.1,1.3,'#657994');resident(137,-68.4,-.3,'#a47f65');
 return residents
}
function updateNeighbours(dt){
 for(const r of locals){
  if(r.watching)r.p.g.rotation.y=-Math.PI/2+.10*Math.sin(time*.62+r.p.g.position.z*.09);
  if(!r.trip)continue;
  if(r.delay>0){r.delay-=dt;r.p.animate(r.stride,0)}
  else{
   const g=r.p.g,[x,z]=r.trip[r.leg],dx=x-g.position.x,dz=z-g.position.z,d=Math.hypot(dx,dz),move=Math.min(d,dt*1.12);
   if(d>.03){
    const nx=g.position.x+dx/d*move,nz=g.position.z+dz/d*move;
    if(vehicleAt(nx,nz,.55,null))continue;
    g.position.x=nx;g.position.z=nz;g.rotation.y+=ang(g.rotation.y,Math.atan2(dx,dz))*(1-Math.exp(-dt*8));
    r.stride+=move*5.8;r.p.animate(r.stride,.46)
   }else if(r.leg===r.trip.length-1){r.trip.reverse();r.leg=1;r.delay=5.5}
   else r.leg++
  }
  r.p.g.position.y=.095+groundHeight(r.p.g.position.x,r.p.g.position.z)+pavingHeight(r.p.g.position.x,r.p.g.position.z)
 }
}
function greenMinibus(){
 const coast=shuttleRoads.coast,circuit=shuttleRoads.circuit,path=[],stops=new Set();
 const near=(list,x,z)=>list.reduce((best,p,i)=>Math.hypot(p[0]-x,p[1]-z)<Math.hypot(list[best][0]-x,list[best][1]-z)?i:best,0);
 const centre=[...coast.slice(0,near(coast,-116,326)),...circuit,...coast.slice(near(coast,83,340)+1)];
 for(let i=5;i>0;i--){const a=node(i,3),b=node(i-1,3),n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3);
  for(let k=1;k<=n;k++)centre.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}
 for(let i=0;i<centre.length-1;i++){
  const [x,z]=centre[i],next=centre[i+1],dx=next[0]-x,dz=next[1]-z,l=Math.hypot(dx,dz);if(l<.12)continue;
  const pocket=x>-9&&x<-3&&z>427&&z<449?3.5*Math.sin(Math.PI*(z-427)/22):0;
  const px=x+dz/l*(2.2+pocket),pz=z-dx/l*(2.2+pocket);path.push(new T.Vector3(px,groundHeight(px,pz)+.09,pz))
 }
 const closest=(x,z)=>path.reduce((best,p,i)=>Math.hypot(p.x-x,p.z-z)<Math.hypot(path[best].x-x,path[best].z-z)?i:best,0);
 const stop=closest(-11.7,438);stops.add(stop);stops.add(closest(31,86));
 const i=(stop+path.length-8)%path.length,p=path[i],q=path[i+1];
 const v=coach(p.x,p.z,Math.atan2(q.x-p.x,q.z-p.z));v.name='Panaji–Taleigão Minibus';cars.push(v);
 return {v,path,i:i+1,cruise:7.2,speed:2,stops,dwell:0}
}
