"use strict";
const creekX=z=>99+5*Math.sin(z*.032);
function creekWidth(z){return z<=52?3.7:3.7*(1-T.MathUtils.smoothstep(z,52,91))}
function panjimGround(){
 let v=[],ix=[],col=[];
 for(let j=0;j<=101;j++){
  let z=-77+j*2,w=creekWidth(z),x=creekX(z);
  let cross=[[-205,-.04],[x-w-1.3,-.04],[x-w,-.51],[x-w*.68,-2.1],[x+w*.68,-2.1],[x+w,-.51],[x+w+1.3,-.04],[205,-.04]];
  for(let i=0;i<8;i++){let [px,y]=cross[i];v.push(px,w>.08?y:-.04,z);let c=new T.Color(i===3||i===4?'#746c50':i===2||i===5?'#958269':'#a29d77');col.push(c.r,c.g,c.b);if(j&&i){let n=j*8+i;ix.push(n-1,n,n-9,n,n-8,n-9)}}
 }
 let g=mesh(v,ix,col);let uv=[];for(let i=0;i<v.length;i+=3)uv.push(v[i]/5,v[i+2]/5);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 let m=new T.Mesh(g,new T.MeshStandardMaterial({map:groundImage,vertexColors:true,side:T.DoubleSide}));m.receiveShadow=true;scene.add(m)
}
function bridgeX(z){
 const [x,start]=node(6,0);
 return T.MathUtils.lerp(x,149.04,T.MathUtils.clamp((start-z)/(start+207),0,1));
}
function bridgeHeight(z){return 4.2*T.MathUtils.smoothstep(-z,60,109)*(1-T.MathUtils.smoothstep(-z,167,207))}
function mandoviBridge(){
 const a=[bridgeX(-64),-64],end=[bridgeX(-207),-207],verts=[],strips=[[],[],[],[],[]];let prev=a;
 for(let i=1;i<=32;i++){let z=a[1]+(end[1]-a[1])*i/32,x=bridgeX(z),p=[x,z],h=bridgeHeight(z),old=bridgeHeight(prev[1]),dz=z-prev[1],dx=x-prev[0],length=Math.hypot(dx,dz);
 let yaw=Math.atan2(dx,dz),tilt=-Math.atan2(h-old,length);
 const segment=[prev,p];segment.width=11.8;roads.push(segment);box((x+prev[0])/2,(h+old)/2-.38,(z+prev[1])/2,11.8,.77,length+.04,'#968e7c',tilt,yaw);
 if(i===1)deckSection(prev[0],prev[1],old);
 deckSection(x,z,h);
 if(i%2===0)box((x+prev[0])/2,(h+old)/2+.127,(z+prev[1])/2,.13,.015,2.6,cream,tilt,yaw);prev=p
 }
 function deckSection(x,z,h){
  // All transverse sections share vertices with the next. The curb toes,
  // asphalt and parapet caps follow the same rising profile.
  const rise=T.MathUtils.smoothstep(-z,64,77)*T.MathUtils.smoothstep(z,-207,-198);
  for(const [offset,height] of [[-5.96,.92],[-5.57,.94],[-5.39,.106],[5.39,.106],[5.57,.94],[5.96,.92]])verts.push(x+offset,h+.07+(height-.07)*rise,z);
  const n=verts.length/3-6;
  if(n)for(let k=0;k<5;k++){const j=n+k;strips[k].push(j-6,j-5,j,j-5,j+1,j)}
 }
 for(let k=0;k<5;k++)part(mesh(verts,strips[k]),0,0,0,1,1,1,k===2?pigment(Surface.asphalt,'#656665'):k%2?'#918775':'#beb3a1');
 for(let z of [-103,-137,-171]){let x=bridgeX(z);for(let s of [-1,1]){
 beam([x+s*5.5,-1.7,z],[x+s*1.7,26,z],.92,pigment(Surface.lime,'#dbd5c0'));
 for(let k=1;k<=6;k++)for(let dir of [-1,1]){let zz=z+dir*k*2.65;beam([x+s*2,25-k*.4,z],[bridgeX(zz)+s*5.55,bridgeHeight(zz)+.66,zz],.108,pigment(Surface.metal,'#b0ab97'))}
 }box(x,21.5,z,4.9,.71,.88,cream)}
 const yaw=Math.atan2(bridgeX(-180)-bridgeX(-80),-100);
 for(const z of [-76,-101,-135,-170,-197]){
  const h=bridgeHeight(z),f=facade(bridgeX(z),z,yaw);
  const grade=Math.atan((bridgeHeight(z-1)-bridgeHeight(z+1))/2);
  for(const offset of [-.095,.095])f.b(0,h+.128,offset,10.72,.023,.052,pigment(Surface.metal,'#8d8b7f'),-grade);
  f.b(0,h+.121,0,10.74,.021,.14,'#434540',-grade);
  for(const side of [-1,1]){
   f.b(side*5.18,h+.132,.61,.35,.035,.85,pigment(Surface.metal,'#4d504b'),-grade);
   for(let j=-2;j<=2;j++)f.b(side*5.18,h+.153,.61+j*.15,.34,.014,.040,'#8b8a7c',-grade);
   f.b(side*5.62,h+1.02,-.4,.22,.14,.12,'#d0a65b')
  }
 }
 street(end,[165,-212])
}
function streetscape(a,b,boulevard){
 let dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx);
 const pos=(u,v)=>[a[0]+dx*u/l-dz*v/l,a[1]+dz*u/l+dx*v/l];
 const piece=(u,v,y,w,h,d,c)=>{let [x,z]=pos(u,v);box(x,y,z,w,h,d,c,0,yaw)};
 if(boulevard){
  const boardingBay=junctionKey(a)===junctionKey(node(2,0));
  const rails=boardingBay?[[22,l-14]]:[[10,l-14]];
  for(const [start,end] of rails){
   if(end<=start)continue;
   const centre=(start+end)/2;
   for(let u=start;u<=end;u+=.52)piece(u,-5.87,.72,.042,.91,.043,'#354846');
   for(const y of [.44,1.15])piece(centre,-5.87,y,end-start,.057,.063,'#394d49');
   const [x,z]=pos(centre,-5.87);collider(x,z,end-start,.14,yaw)
  }
 }
 if(l>27&&!boulevard){let [x,z]=pos(l*.55,-7.1);streetLamp(x,z,yaw,Math.round(a[0])%2===0);
   }
 if(!boulevard)for(let u of [7.5])for(let k=-4;k<=4;k++){const tint=['#b0ac9e','#c1baaa','#a5a599'][Math.abs(k)%3];piece(u-.46,k*.96,.086,.94,.014,.36,tint);piece(u+.54,k*.96,.086,.83,.014,.35,tint)};
}
function institute(x,z,a,title,floors){
 let f=facade(x,z,a),w=28,d=8.3,h=floors*3.25;collider(x,z,w,d,a);
 f.b(0,h/2,0,w,h,d,'#d1c4a8');
 for(let j=0;j<floors;j++){
  let y=j*3.25;f.b(0,y+2.93,0,w+.6,.34,d+.78,cream);
  for(let i=-3;i<=3;i++){let u=i*3.85;f.b(u,y+1.76,4.18,3.23,1.62,.08,'#58747a');f.b(u,y+1.76,4.27,.075,1.62,.07,cream);f.b(u,y+.82,4.32,3.46,.13,.47,stone)}
 }
 for(let side of [-1,1]){let [sx,sz]=f.pos(side*w*.5,0),wall=facade(sx,sz,a+side*Math.PI/2);for(let j=0;j<floors;j++)for(let k of [-1,1]){wall.b(k*1.95,j*3.25+1.76,.06,2.85,1.6,.13,'#60797b');wall.b(k*1.95,j*3.25+1.76,.16,.075,1.6,.08,cream);wall.b(k*1.95,j*3.25+2.7,.23,3.28,.13,.66,cream)}}
 f.b(-9,h*.52,4.65,4.6,h*1.06,1.4,'#b18662');for(let j=0;j<9;j++)f.b(-11+j*.48,h*.52,5.48,.13,h*1.06,.33,'#eee0c2');
 f.b(3,3.08,5.64,14,.31,3.65,cream);for(let u of [-2.9,8.9])f.b(u,1.54,7.18,.37,3.08,.37,stone);
 f.sg(title,3,3.52,5.68,13,.78);f.b(7,h+.69,-1,4.2,1.38,3.5,'#b7ae9d')
}
function campal(x,z,a){
 let f=facade(x,z,a);
 f.b(0,.09,0,31,.18,9.4,'#9caa78');
 for(let side of [-1,1]){
 f.b(side*9,.38,4.76,13.8,.76,.4,'#b39360');
 for(let k=0;k<32;k++)f.b(side*(2.3+k*.426),1.13,4.76,.044,.88,.06,'#354742');
 f.b(side*9,1.51,4.76,13.8,.07,.085,'#43524b');
 for(let u of [3,9,15])f.b(side*u,.94,4.76,.50,1.88,.54,cream)
 }
 for(let u of [-10,-3,6,13]){let [xx,zz]=f.pos(u,-1);palm(xx,zz,9+(u%3))}
 f.b(0,.46,-1,3.4,.92,2.8,stone);f.b(0,2.2,-1,.97,2.7,.9,'#b4a891');f.sg('CAMPAL GARDEN',-9,.57,5.01,5.6,.55);
}
const creekCrossings=[];
function canalBridges(){
 for(let j=0;j<4;j++){let a=node(4,j),b=node(5,j),t=.6;
  for(let n=0;n<4;n++)t=(creekX(a[1]+(b[1]-a[1])*t)-a[0])/(b[0]-a[0]);
  let x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,yaw=-Math.atan2(b[1]-a[1],b[0]-a[0]);
  creekCrossings.push({x,z,yaw});
  let f=facade(x,z,yaw);f.b(0,-.43,0,15,.95,12.5,stone);
  for(let side of [-1,1]){f.b(0,.64,side*6.05,15,.18,.25,cream);for(let k=-7;k<=7;k++)f.b(k,.37,side*6.05,.14,.68,.16,stone)}
 }
}
function inCreek(x,z,r){
 if(z< -76||z>89||Math.abs(x-creekX(z))>creekWidth(z)+r)return false;
 return !creekCrossings.some(b=>Math.abs((x-b.x)*Math.sin(b.yaw)+(z-b.z)*Math.cos(b.yaw))<5.85-r)
}
function waitingRoom(x,z,a){
 let f=facade(x,z,a);f.b(0,.10,0,7.4,.20,2.25,stone);
 for(let u of [-3,0,3])f.b(u,1.5,-.86,.13,2.85,.16,'#45544e');
 f.b(0,2.94,.05,7.45,.19,2.76,'#53776f');f.b(-1,.63,-.35,3.8,.14,.64,wood);
 f.b(1.87,1.58,-.83,1.82,1.63,.09,cream);f.sg('PANAJI   •   BUS',0,2.74,1.43,5.4,.4);
 collider(x,z,6.4,1.3,a)
}
// A continuous bank backs the ferry settlement. Frequencies vary separately
// across and inland from the river to avoid a row of identical hill profiles.
function northShore(x){
 // Keep the far-bank terrain beyond the island's tidal channel.
 const inlet=T.MathUtils.smoothstep(x,-83,-23)*(1-T.MathUtils.smoothstep(x,192,248));
 return -240+10*Math.sin(x*.015)+4*Math.sin(x*.039)-32*inlet
}
function oppositeBank(){
 const v=[],idx=[],col=[],uv=[],nx=112,nz=47;
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  let x=-580+i*10,z=northShore(x)-j*5,t=j/nz;
  let rolling=23+15*Math.sin(x*.014+t*1.9)+7*Math.sin(x*.033-t*2.7)+2.3*Math.sin(x*.084+j*.27);
  let y=-2.1+3.05*T.MathUtils.smoothstep(j,0,4)+rolling*T.MathUtils.smoothstep(j,4,33);
  v.push(x,y,z);uv.push(x/8,z/8);
  let c=new T.Color(j<3?'#bcac84':'#769167').multiplyScalar(.92+.13*Math.sin(x*.077+z*.115));col.push(c.r,c.g,c.b);
  if(i&&j){let k=j*(nx+1)+i;idx.push(k-1,k-nx-2,k,k,k-nx-2,k-nx-1)}
 }
 let g=mesh(v,idx,col);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));let m=new T.Mesh(g,new T.MeshStandardMaterial({map:groundImage,vertexColors:true,side:T.DoubleSide}));m.receiveShadow=true;m.layers.enable(1);scene.add(m);
 // Canopy silhouettes follow the actual cross-section of each inland ridge.
 for(const row of [6,16,28]){
  const crowns=[],tri=[],t=row/nz;
  for(let i=0;i<=960;i++){
   const x=-480+i*.99,z=northShore(x)-row*5;
   const hill=23+15*Math.sin(x*.014+t*1.9)+7*Math.sin(x*.033-t*2.7)+2.3*Math.sin(x*.084+row*.27);
   const y=.95+hill*T.MathUtils.smoothstep(row,4,33);
   const h=2.9+1.05*Math.sin(i*.32)+1.08*Math.cos(i*.128)+.37*Math.sin(i*.81)+.19*Math.cos(i*1.87);
   crowns.push(x,y-4.0,z,x,y+h,z+1.4*Math.sin(i*.49));if(i){let k=i*2;tri.push(k-2,k-1,k,k,k-1,k+1)}
  }
  const belt=new T.Mesh(mesh(crowns,tri),new T.MeshLambertMaterial({color:row===6?'#61795a':row===16?'#70856d':'#849782',side:T.DoubleSide}));
  belt.layers.enable(1);scene.add(belt)
 }
}
