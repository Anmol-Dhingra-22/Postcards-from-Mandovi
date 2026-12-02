"use strict";
// Build each town junction from its incident road directions. Both sides of
// a footpath end at the same mitres as the neighbouring street's footpath.
const townStreets=[],junctions=new Map(),marketRoads=[];
const interpolateRoad=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
const junctionKey=p=>p.map(v=>v.toFixed(4)).join(',');
function registerStreet(a,b,width,style){
 const road=[a,b];road.width=width;road.style=style;if(style!=='gateway')roads.push(road);townStreets.push(road);
 const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
 road.ends=[a,b].map((p,i)=>{
  const sign=i?-1:1,dx=sign*(b[0]-a[0])/length,dz=sign*(b[1]-a[1])/length;
  const ray={p,dx,dz,half:width/2,angle:Math.atan2(dz,dx)};
  const key=junctionKey(p);if(!junctions.has(key))junctions.set(key,[]);junctions.get(key).push(ray);return ray
 });
 return road
}
function junctionEdge(ray,side,offset){
 const rays=junctions.get(junctionKey(ray.p)),i=rays.indexOf(ray);
 const first=side>0?ray:rays[(i+rays.length-1)%rays.length],next=rays[(rays.indexOf(first)+1)%rays.length];
 const d=first.half+offset,q=[ray.p[0]-first.dz*d,ray.p[1]+first.dx*d];
 if(next===first){
  if(ray.p[1]===-64)return [ray.p[0]-side*d,-64]; // Match the bridge's transverse section.
  return [ray.p[0]-side*ray.dz*d,ray.p[1]+side*ray.dx*d]
 }
 const det=first.dx*next.dz-first.dz*next.dx;
 if(Math.abs(det)<.002)return q;
 const n=next.half+offset,bx=ray.p[0]+next.dz*n-q[0],bz=ray.p[1]-next.dx*n-q[1];
 const along=T.MathUtils.clamp((bx*next.dz-bz*next.dx)/det,-14,14);
 return [q[0]+first.dx*along,q[1]+first.dz*along]
}
// Pavement and carriageway use the very same edge coordinates at every junction.
// Pack adjacent faces into a neighbourhood mesh for each surface finish.
const streetSurfaces=new Map();
function streetFace(points,indices,tint,contact=false){
 const [x,,z]=points[0],key=[Math.floor(x/70),Math.floor(z/70),tint.kind||0,tint.tint||tint].join('/');
 if(!streetSurfaces.has(key))streetSurfaces.set(key,{v:[],ix:[],tint});
 const group=streetSurfaces.get(key),base=group.v.length/3,vertices=points.flat();
 if(contact)indexRoadSurface(vertices,indices);
 group.v.push(...vertices);for(const i of indices)group.ix.push(base+i)
}
function ribbonBand(road,side,inner,outer,y0,y1,tint){
 const [a,b]=road.ends,pa=junctionEdge(a,side,inner),pb=junctionEdge(b,-side,inner);
 const qa=junctionEdge(a,side,outer),qb=junctionEdge(b,-side,outer);
 const points=[pa,pb,qa,qb].map(([x,z],i)=>[x,(i<2?y0:y1)+(road.style==='approach'?bridgeHeight(z):0),z]);
 streetFace(points,side>0?[0,2,1,1,2,3]:[0,1,2,2,1,3],tint,true)
}
function marketConnections(){
 const west=interpolateRoad(node(3,1),node(3,2),.60),east=interpolateRoad(node(4,1),node(4,2),.57);
 const middle=interpolateRoad(west,east,.69),cross=interpolateRoad(node(3,2),node(4,2),.64);
 return {west,east,middle,cross}
}
function makeTownRoads(){
 const {west,east,middle,cross}=marketConnections();
 for(const [a,b] of [[west,middle],[middle,east],[middle,cross]])marketRoads.push(registerStreet(a,b,6.4,'market'));
 // The approach and both south gateways share corners with their side streets.
 registerStreet(node(6,0),[bridgeX(-64),-64],11.8,'approach');
 registerStreet(node(0,3),[-159,122],10,'gateway');
 registerStreet(node(5,3),[122,134],10,'gateway');
 for(const rays of junctions.values())rays.sort((a,b)=>a.angle-b.angle);
 for(const road of townStreets){
  const [a,b]=road,style=road.style;
  if(style==='gateway')continue; // The coastal ribbon owns its surface and shoulder.
  const ends=road.ends;
  const carriageway=[junctionEdge(ends[0],1,0),junctionEdge(ends[1],-1,0),junctionEdge(ends[0],-1,0),junctionEdge(ends[1],1,0)];
  streetFace(carriageway.map(([x,z])=>[x,.07+(style==='approach'?bridgeHeight(z):0),z]),[0,1,2,2,1,3],pigment(Surface.asphalt,'#676867'),true);
  const ray=road.ends[0],length=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=-ray.angle;
  const median=style==='boulevard'&&length>40;
  const service=style==='market',pathWidth=service?1.55:2.35;
  const at=(u,v)=>[a[0]+u*ray.dx-v*ray.dz,a[1]+u*ray.dz+v*ray.dx];
  for(const side of [-1,1]){
   ribbonBand(road,side,0,.10,.073,.205,'#948b79');
   ribbonBand(road,side,.10,.35,.205,.205,'#c6b9a3');
   ribbonBand(road,side,.35,pathWidth+.35,.201,.201,pigment(Surface.paving,service?'#b59b80':'#c5b69e'));
   // Paver returns and their shared vertices delimit an uninterrupted corner.
   if(style==='approach')continue;
   for(let u=11;u<length-10;u+=18){
    const [x,z]=at(u,side*(road.width/2-.25));box(x,.077,z,.98,.015,.29,'#515752',0,yaw)
   }
  }
  if(median){
   const start=11,end=length-11,mid=(start+end)/2,[x,z]=at(mid,0);
   strip(at(start,0),at(end,0),.53,.25,'#b5a58c',.074);
   collider(x,z,end-start,.53,yaw);
   for(let u=start+1;u<end-1;u+=3.2){const [xx,zz]=at(u,0);pole(xx,.54,zz,.065,.49,.065,'#758078')}
   for(const y of [.53,.74])strip(at(start+.65,0),at(end-.65,0),.055,.051,'#84918a',y);
   for(const u of [start,end]){const [xx,zz]=at(u,0);pole(xx,.23,zz,.54,.31,.54,'#c5ab76')}
  }else if(!service){
   for(let u=9;u<length-7;u+=8)strip(at(u-1.05,0),at(u+1.05,0),.12,.012,'#cfc5ac',.077)
  }
  if(style==='city'||style==='boulevard')streetscape(a,b,style==='boulevard')
 }
 for(const rays of junctions.values()){
  if(rays.length<3)continue;
  const [x,z]=rays[0].p,points=[[x,.07,z],...rays.map(r=>{const q=junctionEdge(r,1,0);return [q[0],.07,q[1]]})];
  const indices=[];for(let i=1;i<points.length;i++)indices.push(0,1+i%rays.length,i);
  streetFace(points,indices,pigment(Surface.asphalt,'#676867'),true)
 }
 for(const {v,ix,tint} of streetSurfaces.values())part(mesh(v,ix),0,0,0,1,1,1,tint);
 streetSurfaces.clear()
}
function inBazaar(x,z){
 return marketRoads.some(([a,b])=>{
  const dx=b[0]-a[0],dz=b[1]-a[1],t=T.MathUtils.clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);
  return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<7.5
 })
}
function marketFrontages(){
 const shops=[['FRUTARIA COSTA','फळां', '#376b58'],['MIRCHI MASALA','मसाले','#995638'],['TEA & POI','चहा पाव','#49677b'],['CASHEW HOUSE','काजू','#81703f'],['MERCERIA LUZ','किराणा','#77617a'],['FRESH BANGDA','नुस्तें','#447375']];
 let index=0;
 for(const road of marketRoads){
  const [a,b]=road,ray=road.ends[0],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  for(let u=9;u<len-7;u+=8.1)for(const side of [-1,1]){
   const x=a[0]+u*ray.dx-side*ray.dz*6.8,z=a[1]+u*ray.dz+side*ray.dx*6.8;
   const angle=Math.atan2(side*ray.dz,-side*ray.dx),f=facade(x,z,angle);
   if(solids.some(o=>Math.abs(o.c*(x-o.x)-o.s*(z-o.z))<o.w+2.1&&Math.abs(o.s*(x-o.x)+o.c*(z-o.z))<o.d+1.3))continue;
   const trade=index++%shops.length,[en,local,col]=shops[trade];
   collider(x,z,4.3,2.45,angle);
   f.b(0,.13,.17,4.55,.21,3.5,pigment(Surface.covered,'#b9a48b'));
   f.b(0,1.46,-1.0,4.35,2.72,.23,pigment(Surface.lime,['#c6aa82','#e1b38a','#adbfaa'][trade%3]));
   for(const end of [-1,1]){
    f.b(end*2.07,1.41,-.60,.14,2.65,.99,wood);f.b(end*2.07,1.49,1.55,.12,2.82,.12,wood)
   }
   f.b(0,2.91,.28,4.7,.14,3.55,col,.10);
   for(let j=-2;j<=2;j++)f.b(j*.89,2.996,.28,.40,.021,3.57,pigment(Surface.canvas,'#d8c9a6'),.10);
   f.b(0,2.83,1.99,4.69,.54,.14,col);
   f.sg(en+'  ·  '+local,0,2.83,2.067,4.55,.51,col);
   if(index%3===1){
    f.b(-2.05,3.19,1.43,.085,.085,1.15,wood);
    const [xx,zz]=f.pos(-2.05,1.64),edge=facade(xx,zz,angle+Math.PI/2);
    edge.b(0,2.87,0,1.01,.54,.07,col);edge.sg(['FRUIT','SPICES','CHÁ','CAJU','CLOTH','FISH'][trade],0,2.87,.041,.96,.50,col);
    sign(['FRUIT','SPICES','CHÁ','CAJU','CLOTH','FISH'][trade],xx-.041*Math.cos(angle),2.87,zz+.041*Math.sin(angle),.96,.50,angle-Math.PI/2,col)
   }
   f.b(0,.78,.87,3.98,.75,.72,wood);f.b(0,1.19,.87,4.11,.09,.81,'#c6b394');
   for(let j=-2;j<=2;j++){
    const u=j*.74;f.b(u,1.28,.87,.67,.12,.55,'#98734f');
    const [xx,zz]=f.pos(u,.87);
    if(trade===4){
     for(let layer=0;layer<3;layer++)f.b(u,1.38+.079*layer,.87,.59,.078,.44,['#ae624c','#64838a','#c19962'][(layer+j+3)%3])
    }else if(trade===2){
     f.b(u,1.38,.87,.52,.11,.36,'#b9b4a1');
     for(const side of [-1,1]){const [px,pz]=f.pos(u+side*.115,.88);ball(px,1.49,pz,.21,.17,.20,'#c59c59')}
    }else if(trade===1||trade===3){
     pole(xx,1.44,zz,.39,.25,.39,'#b59469');ball(xx,1.565,zz,.38,.17,.38,trade===3?'#cfa66d':['#b05633','#c59e42','#7d7150'][(j+2)%3])
    }else{
     for(let k=0;k<3;k++){const [px,pz]=f.pos(u+(k-1)*.17,.87+(k%2)*.11);
      ball(px,1.42,pz,trade===5?.12:.21,trade===5?.09:.2,trade===5?.4:.23,trade===5?'#929e9c':['#ca9e3e','#b65d3e','#80914c'][(j+2)%3])}
    }
   }
  }
 }
 const [x,z]=marketConnections().west;sign('BAZAAR LANE  ·  बाजार',x+5.7,2.05,z-5.4,3.1,.54,-.43,'#345f5b');pole(x+5.7,1.02,z-5.4,.085,2.04,.085,'#596963')
}
