"use strict";
// Draw lettering at the aspect ratio of the board so it stays legible obliquely.
function paintedPanel(x,y,z,angle,width,height,paint){
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=Math.round(768*height/width);
 paint(canvas.getContext('2d'),canvas.width,canvas.height);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const panel=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.12}));
 panel.position.set(x,groundHeight(x,z)+y,z);panel.rotation.y=angle;scene.add(panel)
}
function lettering(c,label,x,y,font,color){
 c.fillStyle=color;c.font=font;c.textBaseline='middle';c.fillText(label,x,y)
}
function routeBoard(x,z,angle,lines){
 const f=facade(x,z,angle),width=5.4,h=lines.length*1.02+.28;
 for(const u of [-2.1,2.1]){f.b(u,1.9,0,.10,3.8,.10,'#737975');collider(...f.pos(u,0),.16,.16)}
 f.b(0,2.55+h/2,0,width,h,.14,'#63766b');
 const [px,pz]=f.pos(0,.081);
 paintedPanel(px,2.55+h/2,pz,angle,width,h,(c,w,H)=>{
  c.fillStyle='#165246';c.fillRect(0,0,w,H);c.strokeStyle='#f1efdc';c.lineWidth=5;c.strokeRect(9,9,w-18,H-18);
  lines.forEach(([arrow,name,local],i)=>{const y=24+i*(H-32)/lines.length;
   lettering(c,arrow,26,y+53,'bold 79px sans-serif','#fff6db');
   lettering(c,local,132,y+28,'43px sans-serif','#ecf3dd');
   lettering(c,name,132,y+83,'600 63px sans-serif','#fff9e7')})
 })
}
function roadsideDisc(x,z,a,type){
 pole(x,1.22,z,.078,2.44,.078,'#7c827e');collider(x,z,.14,.14);
 paintedPanel(x,2.47,z,a,1.13,1.13,(c,w,h)=>{
  const circle=(r,col)=>{c.beginPath();c.arc(w/2,h/2,r,0,Math.PI*2);c.fillStyle=col;c.fill()};
  circle(w*.49,'#b63c32');circle(w*.425,type==='parking'?'#254d78':'#f8f3df');
  if(type==='parking'){c.strokeStyle='#b63c32';c.lineWidth=49;c.beginPath();c.moveTo(137,133);c.lineTo(631,635);c.stroke()}
  else{c.textAlign='center';lettering(c,type,w/2,h*.54,'bold 338px sans-serif','#282d2b')}
 })
}
function bendMarker(x,z,a,right){
 const f=facade(x,z,a);f.b(0,.82,0,.12,1.65,.12,'#d3c3a6');
 paintedPanel(x,1.65,z,a,1.24,.94,(c,w,h)=>{
  c.fillStyle='#f2c441';c.fillRect(0,0,w,h);if(!right){c.translate(w,0);c.scale(-1,1)}
  c.fillStyle='#212a29';c.beginPath();c.moveTo(98,34);c.lineTo(365,34);c.lineTo(651,h/2);c.lineTo(365,h-34);c.lineTo(98,h-34);c.lineTo(383,h/2);c.fill()
 })
}
function cityWayfinding(){
 const way=interpolateRoad(node(5,0),node(6,0),.43);
 routeBoard(way[0],way[1]-8.7,-Math.PI/2+.09,[['←','Atal Setu','अटल सेतू'],['→','Patto','पाटो']]);
 routeBoard(53,-47,1.5,[['←','Fontainhas','फोंतैन्यस'],['↑','Campal','कांपाल']]);
 routeBoard(-149,114,0,[['↑','Panaji','पणजी']]);
 roadsideDisc(35,-66.4,-1.45,'40');roadsideDisc(137,-63.4,-1.5,'parking');
 roadsideDisc(45,-20.3,-1.56,'30');roadsideDisc(-30,39,1.58,'parking');
 roadsideDisc(122,91,Math.PI,'30');
}
function cricketBoard(){
 const x=-55,z=452,a=-.35,f=facade(x,z,a);
 for(const u of [-3.2,3.2])f.b(u,2,0,.22,4,.22,'#625744');
 f.b(0,3.18,0,7.25,2.92,.18,'#46554c');
 for(const side of [0,Math.PI]){let [px,pz]=f.pos(0,side?-.102:.102);
 paintedPanel(px,3.18,pz,a+side,7.15,2.8,(c,w,h)=>{
  c.fillStyle='#25443b';c.fillRect(0,0,w,h);c.strokeStyle='#d5c9a5';c.lineWidth=3;c.strokeRect(9,9,w-18,h-18);
  c.textAlign='center';lettering(c,'TALEIGÃO  GREEN',w/2,54,'bold 51px Georgia','#f4e3bc');
  c.fillRect(31,96,w-62,2);['RUNS','WKTS','OVERS'].forEach((t,i)=>{const xx=(i+.5)*w/3;
   lettering(c,t,xx,132,'27px sans-serif','#ddd9bd');c.fillStyle='#182e28';c.fillRect(xx-77,159,154,109);
   lettering(c,['084','3','16.2'][i],xx,218,'bold 73px monospace','#f7ecd2')})
 })}
}
function stallGoods(i,x,z){
 const f=facade(x,z,0);
 for(const side of [-1,1])for(const back of [-1,1])f.b(side*1.41,.34,back*.61,.11,.68,.12,wood);
 f.b(-.71,.23,.1,1.14,.43,.81,'#936a45');
 for(let k=0;k<4;k++)f.b(-.71,.09+k*.096,.522,1.17,.065,.038,'#be976e');
 f.b(0,.025,0,3.86,.05,1.83,'#bda58c');f.b(0,2.49,.12,.65,.08,.27,'#e0bf87');lampPool(x,z+.70,.087,3.5,2.2);
 for(let k of [-1,1]){f.b(0,1,k*.66,3.03,.16,.085,'#a38356');f.b(k*1.49,1,0,.085,.16,1.38,'#a38356')}
 for(let j=0;j<18;j++){
  const u=(j%6-2.5)*.46,v=(Math.floor(j/6)-1)*.39;
  if(i===0){ball(x+u,1.12,z+v,.44,.42,.42,'#9a714c');ball(x+u+.075,1.31,z+v,.045,.021,.045,'#4a3829')}
  if(i===1){ball(x+u,1.09,z+v,.45,.11,.16,'#8eaaa7');ball(x+u+.21,1.1,z+v,.13,.038,.15,'#748e88');ball(x+u-.13,1.13,z+v+.052,.034,.027,.034,'#263c3c')}
  if(i===2){ball(x+u,1.12,z+v,.39,.26,.35,'#c58e53');f.b(u,1.242,v,.16,.015,.035,'#f0cd95')}
 }
 paintedPanel(x,1.78,z+.71,0,2.85,.55,(c,w,h)=>{c.fillStyle=['#41584b','#385569','#83543d'][i];c.fillRect(0,0,w,h);
 c.textAlign='center';lettering(c,['Tender Coconuts','Fresh Bangda','Pão do Dia'][i],w/2,h*.51,'italic bold 75px Georgia','#ffeac4');c.strokeStyle='#e7c79a';c.lineWidth=3;c.strokeRect(8,7,w-16,h-14)})
}
const benchShadows=[];
function contactShadows(actors){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,1,32,32,32);
 g.addColorStop(0,'rgba(0,0,0,.66)');g.addColorStop(.49,'rgba(0,0,0,.41)');g.addColorStop(1,'rgba(0,0,0,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const geo=new T.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);
 const marks=new T.InstancedMesh(geo,mat,actors.length+benchShadows.length);
 marks.frustumCulled=false;marks.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(marks);
 function stamp(i,x,y,z,a,w,d){
  dummy.position.set(x,y,z);dummy.rotation.set(0,a,0,'YXZ');dummy.scale.set(w,1,d);dummy.updateMatrix();marks.setMatrixAt(i,dummy.matrix)
 }
 benchShadows.forEach(([x,z,w,d],i)=>stamp(actors.length+i,x,.16,z,0,w,d));
 return ()=>{actors.forEach(([g,w,d],i)=>{
  const {x,z}=g.position;const y=contactSurface(x,z)+.012;
  stamp(i,x,y,z,g.rotation.y,g.visible?w:0,d);
  if(z>122||z< -60&&Math.abs(x-bridgeX(z))<6){
   const a=g.rotation.y,s=Math.sin(a),c=Math.cos(a);
   const grade=(groundHeight(x+s,z+c)-groundHeight(x-s,z-c))*.5;
   const cross=(groundHeight(x+c,z-s)-groundHeight(x-c,z+s))*.5;
   dummy.rotation.x=-Math.atan(grade);dummy.rotation.z=Math.atan(cross);dummy.updateMatrix();marks.setMatrixAt(i,dummy.matrix)
  }
 });marks.instanceMatrix.needsUpdate=true}
}
function heritageFront(f,w,h,v,shirt){
 const span=w*.82;
 // A continuous tiled gallery keeps individual bays cool on the creek lane.
 f.b(0,3.34,v+.68,span,.16,1.45,'#614b3c');f.b(0,3.53,v+.68,span+.23,.17,1.67,roof,.13);
 for(let u=-span/2;u<span/2;u+=.24)f.b(u,3.61,v+.67,.065,.075,1.69,'#c47b52',.13);
 for(const u of [-span*.46,0,span*.46]){
  f.b(u,1.69,v+1.25,.14,3.26,.14,shirt);f.b(u,.24,v+1.25,.3,.47,.32,cream);
  f.b(u,3.01,v+.98,.14,.16,.81,wood,.47);
 }
 f.b(0,.17,v+.47,span,.24,1.8,'#b79b7c');
 for(let u=-span*.46;u<=span*.46;u+=1.31){f.b(u,.29,v+.33,.72,.026,.63,'#c6ac8b')}
}
function edgeRibbon(curve,samples,width,style,endPoint,joinsTown){
 const n=samples.length-1;
 for(const side of [-1,1]){
  const verts=[],indices=[];
  for(let i=0;i<=n;i++){
   const p=curve.getPoint(samples[i]),t=curve.getTangent(samples[i]);
   const sand=style==='coast'&&p.x<-165,outer=sand?1.45+.41*Math.sin(i*.65):.86+.24*Math.sin(p.z*.24+p.x*.11);
   for(const edge of [0,outer]){
    const [x,z]=endPoint(i,t,side,edge);verts.push(x,groundHeight(x,z)+(joinsTown&&(i===0||i===n)?.069:.117),z)
   }
   if(i){let k=2*i;indices.push(k-2,k,k-1,k-1,k,k+1)}
   if(style==='ridge'&&i%5===0&&p.x>0){
    const x=p.x+t.z*(width/2+.85)*side,z=p.z-t.x*(width/2+.85)*side;
    pole(x,.43,z,.17,.84,.17,'#ebe3c9');pole(x,.65,z,.18,.19,.18,'#373d39')
   }
  }
  part(mesh(verts,indices),0,0,0,1,1,1,style==='coast'?'#bdaf8d':'#a08369')
 }
}
function warningSign(x,z,a,kind){
 pole(x,1.32,z,.09,2.64,.09,'#697771');
 paintedPanel(x,2.56,z,a,1.47,1.36,(c,w,h)=>{
  function triangle(m,color){c.beginPath();c.moveTo(w/2,m);c.lineTo(w-m,h-m);c.lineTo(m,h-m);c.closePath();c.fillStyle=color;c.fill()}
  triangle(6,'#aa342e');triangle(66,'#fff2d8');
  c.strokeStyle=c.fillStyle='#212b2a';c.lineWidth=31;c.lineCap='round';c.lineJoin='round';c.beginPath();
  if(kind==='bend'){c.moveTo(296,515);c.lineTo(296,446);c.quadraticCurveTo(296,402,385,395);c.quadraticCurveTo(464,391,438,307);c.stroke()}
  else{c.arc(415,289,25,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(398,339);c.lineTo(365,409);c.lineTo(431,453);c.lineTo(450,513);c.moveTo(366,412);c.lineTo(306,511);c.moveTo(395,346);c.lineTo(434,389);c.lineTo(476,396);c.moveTo(389,341);c.lineTo(341,356);c.lineTo(312,397);c.stroke();
   for(let i=0;i<4;i++)c.fillRect(239+i*78,537,49,14)}
 })
}
function creekLanding(){
 const z=-33,bank=creekX(z)-creekWidth(z);
 // A break between the galleries leads to the old waterside washing steps.
 strip([bank-4,-16.2],[bank-4,z],1.95,.12,'#bb9d83');
 for(let i=0;i<6;i++)box(bank-1.2+i*.44,.15-i*.18-.45,z,.48,.90,4.65,'#9a8d76');
 for(const end of [-1,1]){pole(bank-2,.57,z+end*2.4,.24,1.15,.24,cream);box(bank-3,.62,z+end*2.4,2,.095,.13,wood)}
 sign('CAIS DE OURÉM',bank-4,1.51,-18.9,2.08,.47,-.77,'#395b76');pole(bank-4,.74,-18.95,.085,1.48,.085,stone);
}
