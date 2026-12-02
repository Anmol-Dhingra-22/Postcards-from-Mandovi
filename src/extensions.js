"use strict";

let hillsideCircuit=[];
function southernInfill(){
 const districts=[
  {road:[[-120,165],[-141,183],[-152,212],[-141,243],[-117,234]],width:8,spacing:12},
  {road:[[-157,262],[-156,289],[-130,306],[-116,326]],width:7,spacing:12},
  {road:[[-141,183],[-166,191],[-197,190]],width:5.6,spacing:10},
  {road:[[-141,243],[-175,230],[-217,239]],width:6.4,spacing:11},
  {road:[[-72,185],[-48,170],[-15,157],[26,157],[65,170],[122,134]],width:8,spacing:12},
  {road:[[-15,157],[-10,194],[2,245]],width:7,spacing:12},
  {road:[[-130,306],[-99,296],[-71,286],[-47,297],[-41,330]],width:7.6,spacing:13},
  {road:[[-147,360],[-119,368],[-94,361],[-73,348],[-49,350]],width:8,spacing:12},
  {road:[[-94,361],[-101,388],[-96,410],[-89,430]],width:6.4,spacing:10},
  {road:[[142,300],[134,319],[113,337],[113,374]],width:8,spacing:13},
  {road:[[134,319],[154,338],[151,382],[126,401],[93,411]],width:7,spacing:12}
 ];
 for(const district of districts)terrainRoad(district.road,district.width,district.width>=7?'village':'local');

 // A planted roundabout turns the eastern hillside distributor back toward town.
 const cx=115,cz=208,r=13;
 const ring=Array.from({length:17},(_,i)=>[cx+r*Math.cos(i*Math.PI/8),cz+r*Math.sin(i*Math.PI/8)]);
 const clockwise=terrainRoad(ring,8,'local');
 terrainRoad([[142,181],[124,185],ring[12]],8,'local');
 terrainRoad([ring[0],[140,212],[157,233]],8,'local');
 hillsideCircuit=clockwise.slice(0,-1);
 terrainRoad([[65,170],[83,172],[97,184],ring[10]],7,'local');
 pole(cx,.20,cz,17.8,.39,17.8,'#d0b99d');
 pole(cx,.42,cz,16.4,.18,16.4,'#688d48');
 pole(cx,1.04,cz,6.7,1.15,6.7,'#a87c60');
 pole(cx,1.68,cz,6.25,.18,6.25,'#6ca1b4');
 pole(cx,3.1,cz,.55,3,.55,cream);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;ball(cx+7*Math.cos(a),.79,cz+7*Math.sin(a),1.5,.78,1.5,i%3?'#467448':'#a8535a')}
 collider(cx,cz,12.2,12.2);

 for(const {road,width,spacing} of districts){
  let distance=0;
  for(let i=1;i<road.length;i++){
   const [x,z]=road[i-1],[ex,ez]=road[i],dx=ex-x,dz=ez-z,len=Math.hypot(dx,dz);
   const nx=-dz/len,nz=dx/len;
   for(let t=spacing*.66;t<len-5;t+=spacing){
    distance++;
    for(const side of [-1,1]){
     const offset=width/2+6.3+(distance%3)*.72;
     const px=x+t*dx/len+side*nx*offset,pz=z+t*dz/len+side*nz*offset;
     if(!coastInside(px,pz,9)||pz>334&&px>-87&&px<22)continue;
     house(px,pz,Math.atan2(-side*nx,-side*nz),8.1+(distance%3)*.86,7.1,distance%5!==0,width>=7&&distance%3===0)
    }
   }
  }
 }
 // Plant pocket courtyards behind the frontage while leaving the road edges clear.
 for(const [x,z,h] of [[-133,218,7],[-123,257,8],[-163,274,9],[-99,264,8],[-92,319,8],[-125,384,8],[-109,417,9],[128,363,8],[140,390,7],[38,176,9]]){
  const canopy={x,z,angle:0,width:5,depth:5};
  if(!roads.some(road=>roadNearLot(canopy,road)))rainTree(x,z,h)
 }

 // A compact row of apartment blocks sits above the southern waterfront road.
 for(const [x,z,a,name,n] of [[-176,207,1.2,'MIRAMAR COURT',4],[-112,278,-.24,'SANTA CRUZ RESIDENCES',5],[14,181,2.8,'SÃO TOMÉ ARCADE',4],[144,359,-1.77,'HORTA COURT',5],[-117,385,-1.60,'TALEIGÃO MARKET',3]]){
  const lot={x,z,angle:a,width:29,depth:15};
  if(roads.some(road=>roadNearLot(lot,road)))continue;
  buildingDatum=groundHeight(x,z);
  institute(x,z,a,name,n);
  buildingDatum=null
 }
}
