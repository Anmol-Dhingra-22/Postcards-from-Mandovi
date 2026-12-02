"use strict";
const housingQueue=[],residentialLots=[],townLinks=new Map(),walkRoutes=[];
function roadNearLot(lot,segment){
 const [a,b]=segment,c=Math.cos(lot.angle),s=Math.sin(lot.angle);
 const local=p=>[(p[0]-lot.x)*c-(p[1]-lot.z)*s,(p[0]-lot.x)*s+(p[1]-lot.z)*c];
 const start=local(a),end=local(b),clear=(segment.width||11)/2+.65;
 // Clip the centreline against the building envelope plus the carriageway.
 let enter=0,leave=1;
 for(let i=0;i<2;i++){
  let edge=(i?lot.depth:lot.width)/2+clear,delta=end[i]-start[i];
  if(Math.abs(delta)<1e-8){if(Math.abs(start[i])>edge)return false;continue}
  let a=(-edge-start[i])/delta,b=(edge-start[i])/delta;
  enter=Math.max(enter,Math.min(a,b));leave=Math.min(leave,Math.max(a,b));
 }
 return enter<=leave
}
function constructHousing(){
 for(const [x,z,angle,w,d,tall,shop] of housingQueue){
  for(const setback of [0,1.8,3.6]){
   let lot={x:x-Math.sin(angle)*setback,z:z-Math.cos(angle)*setback,angle,width:w+1.1,depth:d+2.8};
   if(roads.some(seg=>roadNearLot(lot,seg)))continue;
   if(lot.z>-38&&lot.z<-15&&lot.x>80&&roadNearLot(lot,Object.assign([[87,-16],[87,-33]],{width:1.9})))continue;
   if(solids.some(o=>o.w>2&&o.d>2&&Math.hypot(o.x-lot.x,o.z-lot.z)<Math.min(o.w,o.d)+Math.min(w,d)*.47))continue;
   erectHouse(lot.x,lot.z,angle,w,d,tall,shop);Object.assign(lot,{tint:lastHouseTint,wallHeight:tall?7:4.2});residentialLots.push(lot);break
  }
 }
}
function connectTown(i,j,I,J,bend){
 const a=node(i,j),b=node(I,J),points=bend?[a,bend,b]:[a,b];
 townLinks.set([i,j,I,J].join(),points);townLinks.set([I,J,i,j].join(),[...points].reverse());
 const market=marketConnections();
 let cut=i===3&&j===1&&J===2?market.west:i===4&&j===1&&J===2?market.east:i===3&&j===2&&I===4&&J===2?market.cross:null;
 const geometry=cut?[a,cut,b]:points;
 for(let k=1;k<geometry.length;k++)registerStreet(geometry[k-1],geometry[k],11,j===0&&J===0?'boulevard':'city');
}
function streetLamp(x,z,angle,modern){
 let f=facade(x,z,angle),h=modern?6.4:4.1;
 f.b(0,h/2,0,.12,h,.13,'#40504b');f.b(0,.36,0,.28,.72,.28,stone);
 if(modern){f.b(0,h,.59,.095,.11,1.28,'#51605d');f.b(0,h-.04,1.2,.33,.13,.69,'#e7dbc0')}
 else{f.b(0,h,0,.36,.52,.36,'#f2dba6');f.b(0,h+.33,0,.47,.14,.47,'#334943');}
 collider(x,z,.26,.26)
}
function southernQuarter(){
 let circuit=[[-116,326],[-147,360],[-161,402],[-131,449],[-71,482],[-65,482],[-20,466],[-6,449],[-6,427],[16,416],[48,415],[93,411],[113,374],[83,340]];
 let lane=[[-131,449],[-89,430],[-45,392],[12,379],[61,392],[93,411]];
 let school=[[-41,330],[-49,350],[-49,374],[-45,392]];
 for(const [points,width] of [[circuit,9],[lane,6.8],[school,6.4]]){
  const first=roads.length;terrainRoad(points,width,points===circuit?'circuit':undefined);let distance=0,next=14,side=1;
  for(const segment of roads.slice(first)){
   const [a,b]=segment,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);distance+=l;if(distance<next)continue;
   next+=17;let angle=Math.atan2(dz,-dx);let nx=-dz/l,nz=dx/l;
   if(!(a[0]>-86&&a[0]<16&&a[1]>339&&a[1]<462))house(a[0]+side*nx*14,a[1]+side*nz*14,Math.atan2(-side*nx,-side*nz),10,7,distance%3>1,false);
   if(side>0&&!(a[0]>-86&&a[0]<16&&a[1]>339&&a[1]<462))streetLamp(a[0]+nx*(width/2+1.2),a[1]+nz*(width/2+1.2),angle,true);side=-side
  }
 }
 terrainRoad([[-65,482],[-77,465],[-83,445],[-89,430]],5.2,'local');
 terrainRoad([[-45,392],[-32,391],[-18,386],[-12,369],[-20,350],[-39,342],[-49,350]],4.6);

 // Cricket green, sight screens and a roofed spectator stand.
 pole(-47,.07,438,49,.15,34,'#78945b');box(-47,.17,438,3,.06,19,'#b79d71');
 for(let s of [-1,1]){box(-47,.21,438+s*8,3.1,.02,.09,cream);for(let k=-1;k<=1;k++)pole(-47+k*.14,.55,438+s*8,.05,.74,.05,wood)}
 let f=facade(-22,441,Math.PI/-2);for(let j=0;j<4;j++)f.b(0,.22+j*.25,-j*.7,12,.38+j*.47,.82,stone);
 for(let j=0;j<4;j++){f.b(0,.47+j*.49,-j*.7,11.85,.105,.56,'#a76a49');f.b(0,.405+j*.49,-j*.7+.30,11.85,.10,.04,'#644c3c')}
 collider(-20.95,441,11.94,2.78,-Math.PI/2);
 for(let u of [-5.85,5.85]){f.b(u,1.55,-.25,.09,.09,3.8,cream);f.b(u,1.23,-1.15,.09,.66,.09,cream)}
 f.sg('MEMBERS’ STAND',0,2.97,1.46,7.4,.36,'#3b594f');
 f.b(0,3.18,-1,14,.18,4.8,'#59796b',-.08);for(let u of [-5.8,5.8])f.b(u,1.6,-2.7,.16,3.2,.16,wood);
 sites.push(['Taleigão Green',-49,430],['Music School Lane',-52,375]);
}
let churchCentre;
function immaculate(x,z){
 const ivory='#fff6dd',shadow='#d8ceb7',ochre='#ae9367',f=facade(x,z,0);
 churchCentre={x,z};
 collider(x,z-1,24,13);f.b(0,1.65,-.7,25,3.3,14.4,shadow);
 f.b(0,7.65,-1,20,8.8,11.4,ivory);
 for(let s of [-1,1])f.b(0,12.19,-1+s*2.8,20.8,.28,6.2,roof,s*.32);
 // Two flights rise outwards to side landings, then turn back to the porch.
 for(let s of [-1,1]){
  for(let j=0;j<12;j++){
   let y=(j+1)*.15,u=s*(1.2+j*.7);f.b(u,y/2,10.6,.75,y,2.15,ivory);
   f.b(u,y+.025,10.6,.75,.06,2.17,'#c9b897');f.b(u,y+.28,11.63,.76,.55,.16,shadow);
   u=s*(9.1-j*.69);y=1.8+(j+1)*.14;f.b(u,y/2,7.9,.76,y,2.34,ivory);f.b(u,y+.025,7.9,.76,.06,2.36,'#c9b897');f.b(u,y+.28,9.02,.76,.55,.16,ivory)
  }
  for(let k=0;k<12;k++){let u=s*(1.2+k*.7),level=(k+1)*.15;
   f.b(u,level+.575,11.63,.765,.09,.29,ivory);f.b(u,level+.48,11.735,.75,.065,.06,'#a9987d');
   let inner=s*(9.1-k*.69),upper=1.8+(k+1)*.14;
   f.b(inner,upper+.57,9.02,.77,.09,.29,ivory);f.b(inner,upper+.48,9.12,.77,.06,.06,'#ac9d85')
  }
  f.b(s*9.75,.91,9.23,2.48,1.82,4.9,ivory);
 }
 f.b(0,1.74,6.8,5.8,3.48,4.15,ivory);collider(x,z+8.9,22,5.6);
 for(let u of [-8.6,8.6,0]){
  let central=u===0,top=central?19.6:16,w=central?5.9:4.75;
  f.b(u,(top+3.35)/2,3.94,w,top-3.35,3,ivory);
  for(let y of [4,8.75,11.69,top-.18]){f.b(u,y,4,w+.55,.27,3.54,ivory);f.b(u,y-.2,4,w+.27,.11,3.31,ochre)}
  for(let side of [-1,1]){f.b(u+side*(w*.5-.22),(top+3.4)/2,5.50,.39,top-3.4,.31,shadow);f.b(u+side*(w*.5-.22),top-.55,5.54,.7,.29,.43,ivory)}
  let base=central?15.1:12.45;f.ar(u,base,5.57,w*.57,top-base-.63,ochre);f.ar(u,base+.18,5.60,w*.45,top-base-.96,'#4a483d');
  pole(x+u,base+1.05,z+5.67,central?1.16:.77,1.03,central?1.16:.77,'#786a47');ball(x+u,base+.52,z+5.72,central?1.32:.87,.22,.51,'#74613e');
  ball(x+u,top+.22,z+3.94,w*.93,2.34,3.15,ivory);f.b(u,top+2,3.94,.15,1.85,.17,ochre);f.b(u,top+2.23,3.94,.95,.14,.16,ochre)
 }
 for(let u of [-4.35,0,4.35]){let h=u?3.55:4.42;f.ar(u,3.49,5.69,3.01,h,ochre);f.ar(u,3.54,5.72,2.56,h-.26,wood);f.b(u,4.65,5.76,.055,2.2,.035,ochre);f.ar(u,9.2,5.59,1.68,2.03,ochre);f.ar(u,9.31,5.63,1.33,1.77,'#526360')}
 for(let s of [-1,1])for(let i=0;i<7;i++){let u=s*(3+i*.64);let y=14.45-i*.33;f.b(u,(11.7+y)/2,4.6,.71,y-11.7,1.46,ivory);ball(x+u,y,z+4.6,.89,.34,1.65,ivory)}
}
function bridgeGateway(){
 bendMarker(76,259,-1.94,true);bendMarker(81.8,265,-1.96,true);bendMarker(81.5,271,-1.52,true);bendMarker(51,281,.9,true);
 // Approach signs sit outside the swept carriageway and face approaching drivers.
 const [x,z]=node(6,0);
 const south=node(6,1), approach=interpolateRoad([x,z],south,.72), angle=Math.atan2(south[0]-x,south[1]-z);
 routeBoard(approach[0]-Math.cos(angle)*9.1,approach[1]+Math.sin(angle)*9.1,angle,[['↑','Atal Setu','अटल सेतू'],['←','Panjim','पणजी']]);
 roadsideDisc(bridgeX(-71)-6.6,-71,.1,'40');
 for(let i=0;i<9;i++){
  const zz=-82-i*13,xx=bridgeX(zz)+5.77;
  pole(xx,2.85,zz,.11,4.3,.11,'#45585e');
  box(xx-.47,4.92,zz,1.12,.14,.24,'#697a7d');
 }
}
