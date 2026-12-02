"use strict";
// A river pilot's fort on the seaward side of the ferry loop. The gate,
// courtyard and arcade stay at walking level while the tower reads from Patto.
function reisMagosFort(loop){
 const x=136,z=-252.6,west=x-10.2,east=x+10.2,front=z+4.7,back=z-4;
 const red=pigment(Surface.laterite,'#995f49'),deep=pigment(Surface.laterite,'#865241');
 const lime=pigment(Surface.lime,'#e8d8b1'),cap='#c4ac88',iron=pigment(Surface.metal,'#42534d');
 function floor(cx,cz,w,d,h,color){
  box(cx,h-.045,cz,w,.09,d,color);
  indexRoadSurface([cx-w/2,h,cz-d/2,cx+w/2,h,cz-d/2,cx-w/2,h,cz+d/2,cx+w/2,h,cz+d/2],[0,2,1,1,2,3])
 }
 function curtain(ax,az,bx,bz,height){
  const length=Math.hypot(bx-ax,bz-az),angle=-Math.atan2(bz-az,bx-ax),cx=(ax+bx)/2,cz=(az+bz)/2;
  box(cx,height/2,cz,length,height,1.05,red,0,angle);
  box(cx,.32,cz,length,.55,1.32,deep,0,angle);
  box(cx,height-.08,cz,length+.13,.18,1.19,cap,0,angle);
  collider(cx,cz,length,1.04,angle);
  const n=Math.max(1,Math.round(length/1.95));
  for(let k=0;k<n;k++){const t=(k+.5)/n,px=ax+(bx-ax)*t,pz=az+(bz-az)*t;
   box(px,height+.25,pz,.94,.52,.91,red,0,angle);box(px,height+.52,pz,1.02,.10,.99,cap,0,angle)}
 }
 box(x,-1.05,z,21.45,2.1,10.15,deep);
 floor(x,z,20,8.7,.105,pigment(Surface.paving,'#be9d7f'));
 floor(x,front+.91,3,3,.107,pigment(Surface.paving,'#b9a48c'));
 curtain(west,front,x-2.05,front,2.53);curtain(x+2.05,front,east,front,2.53);
 curtain(west,back,east,back,2.62);curtain(west,back,west,front,2.51);curtain(east,back,east,front,2.51);
 // Build the portal ring a stone at a time, leaving the opening clear.
 for(const side of [-1,1]){
  box(x+side*1.83,1.23,front,.68,2.46,1.44,lime);collider(x+side*1.83,front,.68,1.43);
  box(x+side*1.83,2.26,front,.86,.18,1.62,cap)
 }
 for(let k=0;k<15;k++){
  const a=(k+.5)*Math.PI/15,r=1.78;
  box(x+Math.cos(a)*r,2.24+Math.sin(a)*r,front,.41,k===7?.76:.60,1.48,k%4?lime:cap,0,0,a-Math.PI/2)
 }
 box(x,4.46,front,4.45,.51,1.61,red);box(x,4.76,front,4.65,.16,1.73,cap);
 sign('FORTE DE REIS MAGOS',x,4.45,front+.817,3.41,.42,0,'#345c66');
 const oct=geom('fort-octagon',()=>new T.CylinderGeometry(.48,.51,1,8));
 function course(cx,cz,y,w,h,material){part(oct,cx,y,cz,w,h,w,material,0,Math.PI/8)}
 function sentinel(cx,cz){
  course(cx,cz,1.45,2.49,2.9,deep);course(cx,cz,2.94,2.68,.24,cap);
  course(cx,cz,3.65,1.88,1.4,lime);box(cx,3.77,cz+.88,.17,.61,.043,iron);
  part(geom('turret-cap',()=>new T.ConeGeometry(.5,1,8)),cx,4.76,cz,2.56,1.15,2.56,roof,0,Math.PI/8);
  collider(cx,cz,1.94,1.94)
 }
 sentinel(west,front);sentinel(east,back);
 const tx=x-4.7,tz=z-.85;
 course(tx,tz,.52,5.82,1.04,deep);course(tx,tz,2.59,5.08,3.25,red);
 course(tx,tz,4.32,5.37,.34,cap);course(tx,tz,7.53,4.66,6.29,lime);
 course(tx,tz,9.57,4.76,.43,'#bd7254');course(tx,tz,10.76,5.24,.42,cap);
 for(let k=0;k<8;k++){
  const angle=k*Math.PI/4,dx=Math.sin(angle),dz=Math.cos(angle);
  const front=facade(tx+dx*2.17,tz+dz*2.17,angle);
  if(k%2===0){front.ar(0,6.15,.025,.74,1.52,cap);front.ar(0,6.20,.055,.52,1.35,'#384746');front.b(0,6.11,.086,.93,.15,.30,lime)}
  pole(tx+dx*2,11.93,tz+dz*2,.22,2.19,.22,wood);
  const next=(k+1)*Math.PI/4;beam([tx+dx*2,11.48,tz+dz*2],[tx+Math.sin(next)*2,11.48,tz+Math.cos(next)*2],.11,wood)
 }
 const canopy=geom('watch-roof',()=>new T.ConeGeometry(.5,1,8));
 course(tx,tz,13.04,5.67,.22,wood);
 part(canopy,tx,14.05,tz,6.38,2.05,6.38,roof,0,Math.PI/8);pole(tx,15.87,tz,.10,2.1,.10,iron);
 // Two swallowtails hang from the mast of the pilot lookout.
 const flag=geom('pilot-swallowtail',()=>mesh([0,0,0,1.51,-.08,.10,.95,-.29,.09,1.40,-.57,.12,0,-.50,0],[0,1,2,0,2,4,2,3,4]));
 part(flag,tx,16.80,tz,1,1,1,pigment(Surface.canvas,'#bc6241'));part(flag,tx,16.18,tz,.79,.8,.8,pigment(Surface.canvas,'#d8bb78'));
 collider(tx,tz,4.72,4.72);
 const gallery=facade(x+5.9,z-2.65,0);
 gallery.b(0,1.49,-.5,5.9,2.98,.41,lime);collider(x+5.9,z-3.15,5.9,.41);
 for(const u of [-2.55,0,2.55]){gallery.b(u,1.37,1.27,.23,2.74,.23,wood);collider(x+5.9+u,z-1.38,.23,.23)}
 gallery.b(0,2.92,.42,6.43,.21,2.65,roof,.15);gallery.b(0,.61,-.05,4.61,.18,.66,wood);
 sign('PILOTS’ COURT  ·  दर्यावर्दी',x+5.9,2.02,z-2.93,3.46,.49,0,'#456967');
 // An island footway meets both shoulders of the existing ferry road.
 let crossing=0,closest=Infinity;
 for(let i=0;i<400;i++){
  const p=loop.getPointAt(i/400),d=Math.hypot(x-p.x,front-p.z);
  if(d<closest){closest=d;crossing=i/400}
 }
 const centre=loop.getPointAt(crossing),tangent=loop.getTangentAt(crossing);
 const normal=new T.Vector2(-tangent.z,tangent.x);
 if(normal.y<0)normal.multiplyScalar(-1);
 function across(d){return [centre.x+d*normal.x,centre.z+d*normal.y]}
 function footway(a,b,w,y){
  const dx=b[0]-a[0],dz=b[1]-a[1],scale=w/(2*Math.hypot(dx,dz)),v=[];
  for(const q of [a,b])for(const side of [-1,1])v.push(q[0]-dz*scale*side,y,q[1]+dx*scale*side);
  const ix=[0,1,2,2,1,3];indexRoadSurface(v,ix);part(mesh(v,ix),0,0,0,1,1,1,pigment(Surface.paving,'#cbb99b'))
 }
 footway([140.8,-223.4],across(4.83),2.35,.071);footway(across(-4.83),[x,front-.6],2.35,.109);
 for(let j=-4;j<=4;j++){const [px,pz]=across(j*.72);box(px,.105,pz,2.12,.012,.26,'#c7bda3',0,Math.atan2(-normal.x,-normal.y))}
 rainTree(146.7,-229.1,6.8);
 const bench=facade(143.4,-230.8,-1.63);bench.b(0,.51,0,2.65,.14,.66,wood);bench.b(0,.83,-.27,2.63,.44,.10,wood);for(const u of [-.96,.96])bench.b(u,.27,0,.16,.53,.52,cap);
 collider(143.4,-230.8,2.65,.66,-1.63);
 const marker=facade(160,-220.1,-.25);marker.b(0,1.13,0,.10,2.26,.10,iron);marker.b(0,1.91,0,2.72,.59,.13,wood);marker.sg('←  REIS MAGOS FORT',0,1.91,.077,2.64,.52,'#46645a');
 sites.push(['Reis Magos Fort',x,z+.72])
}
