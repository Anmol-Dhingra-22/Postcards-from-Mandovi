"use strict";
const signals=[],ferries=[];
function marketHall(x,z,a){
 const f=facade(x,z,a),w=29;
 f.b(0,4.4,0,w,8.8,8.3,'#bd875d');collider(x,z,w,8.3,a);
 f.b(0,4.2,4.9,w+.7,.31,2.5,cream);
 for(let i=-3;i<=3;i++){
  let u=i*4;f.ar(u,.18,4.18,3.4,3.65,cream);f.ar(u,.21,4.21,2.98,3.38,'#514c3f');
  f.b(u,1.24,4.24,2.62,2.05,.12,'#62776d');
  for(let j=0;j<8;j++)f.b(u,.4+j*.235,4.32,2.6,.037,.04,'#435e55');
  f.b(u-1.72,2,5.82,.3,4,.32,cream);f.b(u-1.72,.29,5.82,.59,.58,.56,stone);
  f.ar(u,5.22,4.19,1.93,2.76,cream);f.ar(u,5.38,4.23,1.62,2.4,'#425d61');
  f.b(u,6.42,4.28,.09,2,.06,cream);f.b(u,6.57,4.28,1.52,.09,.06,cream);
 }
 f.b(0,8.66,0,w+.65,.32,8.8,cream);
 for(let side of [-1,1])f.b(0,9.47,side*2.18,w+1,.24,4.87,roof,side*.32);
 f.b(0,5.02,5.87,13,.87,.26,cream);f.sg('MERCADO MUNICIPAL',0,5.05,6.03,12.7,.72);
}
function crossing(i,j){
 const [x,z]=node(i,j);for(let axis=0;axis<2;axis++){
  let px=x+(axis?6:-6),pz=z+6;pole(px,1.9,pz,.14,3.8,.14,'#44504b');
  box(px,3.4,pz,.45,1.05,.43,'#263531');collider(px,pz,.35,.35);
  let lamps=[];for(let k=0;k<2;k++){let lens=new T.Mesh(new T.SphereGeometry(.142,8,6),new T.MeshBasicMaterial());lens.position.set(px,3.61-k*.4,pz+(axis?0:.21));if(axis)lens.position.x+=.21;scene.add(lens);lamps.push(lens)}
  signals.push({x,z,axis,lamps,key:junctionKey([x,z])});
 }
}
function ferry(){
 let g=new T.Group();shell(g,[[-6,1.12,.1,1.05],[-5,2,.04,1.2],[3.9,2,.04,1.2],[6.4,.36,.34,1.33]],'#3d6164');
 let b=(...a)=>sculpt(g,cube,...a);
 b(0,1.18,-.4,3.72,.19,9.4,'#b19c76');b(0,1.87,2.9,2.66,1.53,2.25,'#eee1bd');b(0,2.13,4.05,2.35,.65,.09,'#526d75');
 for(let s of [-1,1]){for(let j=-4;j<=2;j+=2)b(s*1.65,2,j,.1,1.7,.1,'#ded2ba');b(s*1.71,1.69,-.7,.09,.1,8.8,'#ded2ba')}
 b(0,2.89,-.7,3.82,.14,8.9,'#aa633d');bake(g);scene.add(g);g.position.set(-24,-1.55,-118);ferries.push(g);
}
function updateHarbour(t){
 for(const s of signals){let green=((Math.floor(t/10)+s.axis)%2)===0;s.lamps[0].material.color.setHex(green?0x391e19:0xff4d29);s.lamps[1].material.color.setHex(green?0x75ec90:0x18372f)}
 for(const g of ferries){g.position.set(-24+77*Math.sin(t*.021),-1.55+.085*Math.sin(t*.95),-133+15*Math.cos(t*.021));g.rotation.set(.012*Math.sin(t*.76),Math.atan2(77*Math.cos(t*.021),-15*Math.sin(t*.021)),.014*Math.cos(t*.81))}
}
function tramWires(){
 for(let [z,from,to] of [[-63,-134,148],[1,-139,120]]){
  for(let x=from;x<to;x+=32){pole(x,3.7,z,.19,7.4,.19,'#72634e');box(x,7.1,z,.17,.13,1.35,'#483e34');collider(x,z,.22,.22);
   for(let side of [-1,1]){let zz=z+side*.46;
    pole(x,7.28,zz,.14,.24,.14,'#b0ac91');
    if(x+32>=to)continue;
    for(let k=0;k<4;k++){let h=t=>7.36-.63*Math.sin(t*Math.PI);beam([x+k*8,h(k/4),zz],[x+(k+1)*8,h((k+1)/4),zz],.029,'#383c39')}
   }
  }
 }
}
const lightPools=[];
function lampPool(x,z,y=.18,w=9,h=11){
 const map=geomLight();let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));
 m.rotation.x=-Math.PI/2;m.position.set(x,groundHeight(x,z)+y,z);scene.add(m);lightPools.push(m)
}
let glowTexture;
function geomLight(){
 if(glowTexture)return glowTexture;let cv=document.createElement('canvas');cv.width=cv.height=64;let c=cv.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'rgba(255,199,108,.84)');g.addColorStop(.5,'rgba(255,180,75,.31)');g.addColorStop(1,'rgba(255,175,73,0)');c.fillStyle=g;c.fillRect(0,0,64,64);glowTexture=new T.CanvasTexture(cv);return glowTexture
}
function marina(){
 const x=82;
 box(x,-.02,-85,1.95,.34,16,wood);box(x,-.02,-92,30,.34,2.15,wood);
 for(let j=-2;j<=2;j++){
  let px=x+j*6.6;pole(px,-.42,-93,.25,2.55,.25,'#73634c');
  let g=new T.Group();shell(g,[[-2.4,.27,0,.58],[-1.4,.87,-.12,.74],[1.1,.86,-.11,.71],[2.8,.09,0,.83]],j%2?'#c4b599':'#3f686d');
  for(let i=0;i<3;i++)sculpt(g,cube,0,.55,i-.95,1.2,.09,.27,'#947553');
  sculpt(g,cylinder,0,2.83,.38,.064,5.6,.064,wood);bake(g);g.position.set(px,-1.34,-96.3);g.rotation.y=.14*j;scene.add(g);
 }
 sites.push(['Doca Marina',82,-72])
}
