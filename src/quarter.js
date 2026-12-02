"use strict";
// Distance to the union of carriageways gives the branch streets a shared
// rounded kerb. The same triangles are indexed for feet and wheel contacts.
let quarterMargin;
function quarterPavements(){
 const nearby=roads.filter(([[x,z]])=>x> -211&&x< -106&&z>165&&z<267);
 function margin(x,z){
  let nearest=100;
  for(const road of nearby){
   const [[ax,az],[bx,bz]]=road,dx=bx-ax,dz=bz-az,t=T.MathUtils.clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1);
   nearest=Math.min(nearest,Math.hypot(x-ax-t*dx,z-az-t*dz)-(road.width||11)/2)
  }return nearest
 }
 quarterMargin=margin;
 function clip(points,level,above){
  const out=[];
  for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length],inside=above?a[2]>=level:a[2]<=level,next=above?b[2]>=level:b[2]<=level;
   if(inside)out.push(a);
   if(inside!==next){const t=(level-a[2])/(b[2]-a[2]);out.push([T.MathUtils.lerp(a[0],b[0],t),T.MathUtils.lerp(a[1],b[1],t),level])}
  }return out
 }
 const bands=[
  [-.36,.04,.195,.18,pigment(Surface.gutter,'#605e52')],
  [.04,.12,.18,.337,pigment(Surface.laterite,'#a99b83')],
  [.12,.38,.337,.344,pigment(Surface.plain,'#cabaa0')],
  [.38,5.2,.344,.365,pigment(Surface.paving,'#b09b83')]
 ].map(([lo,hi,y0,y1,color])=>({lo,hi,y0,y1,color,v:[],ix:[]}));
 const grid=[];
 for(let i=0;i<=64;i++){
  grid[i]=[];for(let j=0;j<=74;j++){
   const x=-192+i*1.05,z=178+j*1.05;grid[i][j]=[x,z,margin(x,z)];
   if(!i||!j)continue;
   const a=grid[i-1][j-1],b=grid[i][j-1],c=grid[i][j],d=grid[i-1][j];
   for(const tri of [[a,d,b],[b,d,c]])for(const band of bands){
    if(tri.every(p=>p[2]<band.lo)||tri.every(p=>p[2]>band.hi))continue;
    const poly=clip(clip(tri,band.lo,true),band.hi,false),start=band.v.length/3;
    for(const [X,Z,s] of poly)band.v.push(X,groundHeight(X,Z)+T.MathUtils.lerp(band.y0,band.y1,(s-band.lo)/(band.hi-band.lo)),Z);
    for(let k=2;k<poly.length;k++)band.ix.push(start,start+k-1,start+k)
   }
  }
 }
 for(const {v,ix,color} of bands){indexRoadSurface(v,ix);part(mesh(v,ix),0,0,0,1,1,1,color)}
}
const quarterShops=[];
function miramarUse(x,z){
 if(x< -132&&x> -142&&z>201&&z<222)return z<211?'bakery':'records';
 if(x< -130&&x> -140&&z>223&&z<231)return 'house';
 if(x< -158&&x> -169&&z>218&&z<226)return 'grocer';
 return ''
}
function shopLetter(f,v,width,name,local,base){
 const [x,z]=f.pos(0,v);
 paintedPanel(x,3.30+base-groundHeight(x,z),z,f.angle,width,.85,(c,w,h)=>{
  c.fillStyle='#204842';c.fillRect(0,0,w,h);c.strokeStyle='#cfb378';c.lineWidth=2;c.strokeRect(4,4,w-8,h-8);
  c.fillStyle='#fae6b5';c.textBaseline='middle';c.textAlign='center';c.font='bold '+Math.round(h*.43)+'px Georgia';c.fillText(name,w*.5,h*.38,w*.94);
  c.font=Math.round(h*.29)+'px sans-serif';c.fillText(local,w*.5,h*.78,w*.89)
 })
}
function miramarFront(f,use,w,v,base){
 const shop=use!=='house',woodwork=pigment(Surface.wood,use==='records'?'#31544c':'#72543a'),metal=pigment(Surface.metal,'#55665c');
 const ivory=pigment(Surface.lime,'#e1cea8'),plinth=pigment(Surface.laterite,'#875740');
 const width=w-.30;
 if(!shop){
  const gate=0;f.sg('CASA  •  18',-w*.31,2.73,v+.25,1.03,.29,'#3d5965');
  for(const s of [-1,1]){
   f.b(s*(w*.25+.43),.67,v+2.75,w*.5-.9,.77,.40,plinth);
   f.b(s*(w*.25+.43),1.09,v+2.75,w*.5-.83,.12,.47,ivory);
   collider(...f.pos(s*(w*.25+.43),v+2.75),w*.5-.9,.43,f.angle);
   f.b(s*.99,.88,v+2.75,.38,1.17,.46,ivory);
   for(let k=0;k<5;k++)f.b(s*1.14,.48+k*.12,v+1.98,.075,.042,1.38,metal)
  }
  f.b(gate,.34,v+1.38,1.85,.18,2.86,pigment(Surface.covered,'#b89d77'));return
 }
 f.b(0,.18,v+1.48,w+.46,.46,3.23,pigment(Surface.covered,'#b99e7f'));
 const apron=[[-w*.5-.23,v-.135],[w*.5+.23,v-.135],[-w*.5-.23,v+3.095],[w*.5+.23,v+3.095]].flatMap(([u,vv])=>{const [x,z]=f.pos(u,vv);return [x,base+.41,z]});
 indexRoadSurface(apron,[0,2,1,1,2,3]);
 f.b(0,.414,v+.13,width,.045,.7,pigment(Surface.laterite,'#b68562'));
 // Deep open shop bays. Timber jambs and the counter interrupt the warm back wall.
 for(const s of [-1,1]){
  f.b(s*(width*.5-.21),1.61,v-.27,.42,2.75,1.67,ivory);
  f.b(s*(width*.5-.53),1.58,v-.98,.24,2.38,.36,woodwork);
 }
 f.b(0,1.70,v-1.06,width-.55,2.69,.12,pigment(Surface.lime,'#967852'));
 f.b(.55,2.71,v-.90,width*.58,.18,.16,pigment(Surface.litGlass,'#d3b68a'));
 f.b(.55,2.84,v-.63,width*.61,.065,.62,woodwork);
 f.b(0,2.98,v-.25,width,.16,1.7,woodwork);
 f.b(-width*.31,1.56,v-.97,1.35,2.27,.11,woodwork);
 for(let row=0;row<3;row++){
  const sy=.87+row*.56;f.b(.64,sy,v-.50,width*.55,.105,.75,woodwork);
  for(let k=0;k<9;k++){
   const u=.64+(k-4)*width*.054,goods=['#ac6940','#c7a15f','#7a8462','#75473a'];
   if(use==='records')f.b(u,sy+.16,v-.37,.26,.29,.18,goods[(k+row)%4],-.14);
   else if(use==='bakery'){const [x,z]=f.pos(u,v-.39+.065*Math.cos(k*5+row));ball(x,sy+.16,z,.39,.205,.29,goods[(row+k)%2],0,k*.48);f.b(u,sy+.243,v-.39,.16,.012,.039,'#cfa675',-.14)}
   else f.b(u,sy+.16,v-.39,.22,.23+(k%3)*.04,.24,goods[(k+row)%4])
  }
 }
 collider(...f.pos(.72,v+.30),width*.53,.65,f.angle);
 f.b(.72,.72,v+.30,width*.53,.68,.65,woodwork);f.b(.72,1.09,v+.30,width*.55,.09,.74,ivory);
 for(let k=0;k<6;k++)f.b(.72+(k-2.5)*width*.083,.73,v+.65,.035,.57,.045,ivory);
 // A side-on blade can be read while walking along the arcade.
 if(use==='bakery'){
  const sideF=facade(...f.pos(-w*.39,v+1.89),f.angle+Math.PI/2);
  sideF.b(0,3.69,0,1.22,.68,.12,woodwork);sideF.sg('PÃO',0,3.69,.071,1.17,.60,'#764936');
  f.b(-w*.39,4.18,v+1.33,.07,.07,1.68,metal);
  f.b(-w*.39,4.01,v+2.07,.05,.32,.05,metal)
 }
 f.b(0,3.30,v+.30,w+.17,1.0,.29,woodwork);
 const titles={records:['MONSOON RECORDS','संगीत घर'],bakery:['PADARIA  FERNANDES','फेर्नांडिस बेकरी'],grocer:['COSTA STORES','कोस्ता स्टोअर्स']};
 shopLetter(f,v+.46,width,...titles[use],base);
 const depth=2.55,c1=use==='grocer'?'#99623c':use==='records'?'#437168':'#a66542';
 for(let i=0;i<16;i++){
  const u=(i-7.5)*w/16,c=pigment(Surface.canvas,i%4<2?c1:'#d5c398');
  f.b(u,2.79,v+1.49,w/16+.002,.085,depth,c,.143);
  f.b(u,2.50,v+2.74,w/16+.002,.24,.066,c)
 }
 f.b(0,2.54,v+2.68,w+.16,.13,.14,woodwork);
 for(const u of [-w*.47,w*.47]){
  f.b(u,1.52,v+2.60,.14,2.32,.14,woodwork);
  f.b(u,.53,v+2.60,.28,.30,.28,plinth);f.b(u,2.35,v+2.21,.11,.12,.95,metal,.48);
  collider(...f.pos(u,v+2.60),.17,.17,f.angle)
 }
 const [x,z]=f.pos(0,v+.4);quarterShops.push({x,z,a:f.angle,base});
 // Shoe-polished step, gutter and downpipe staining directly under its shoe.
 f.b(w*.47,1.57,v+.30,.10,2.47,.11,metal);f.b(w*.47,.61,v+.28,.30,.46,.045,plinth);
 f.b(w*.47,2.95,v+1.37,.115,.115,2.35,metal);
 const [lx,lz]=f.pos(0,v+2.9);lampPool(lx,lz,.43,5.6,3.65)
}
function quarterFittings(){
 quarterPavements();quarterShops.forEach(shopPuddle);tyreMist();
 const span=[[-141.4,199.0],[-143.0,212.0],[-139.5,227.7]];
 for(const [x,z] of span){pole(x,2.95,z,.15,5.9,.15,pigment(Surface.wood,'#605144'));pole(x,5.98,z,.17,.23,.17,pigment(Surface.metal,'#b5ab8f'));collider(x,z,.18,.18)}
 for(let i=1;i<span.length;i++){
  const a=span[i-1],b=span[i];let prev=[a[0],6.06,a[1]],datum=groundHeight(...a);buildingDatum=0;
  prev[1]+=datum;
  for(let j=1;j<=6;j++){const t=j/6,x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t),next=[x,6.06+groundHeight(x,z)-.45*Math.sin(t*Math.PI),z];beam(prev,next,.045,'#514b3e');prev=next}
  buildingDatum=null
 }
 for(const [x,z,h] of [[-157.9,210,8.4],[-155.8,222.5,9],[-153,231.9,7.3],[-153.7,194.0,6.5]]){
  rainTree(x,z,h);
  const pit=contactSurface(x,z)-groundHeight(x,z);
  box(x,pit+.012,z,1.48,.027,1.54,'#6c624a');
  for(const side of [-1,1])box(x+side*.78,pit+.026,z,.10,.077,1.64,'#998b70');
 }
 // Project both inlets onto the channel, then align the slots with its tangent.
 for(const point of [[-155.95,212],[-153.6,224]]){
  let [x,z]=point,gx=0,gz=0;
  for(let i=0;i<3;i++){
   gx=(quarterMargin(x+.05,z)-quarterMargin(x-.05,z))/.1;
   gz=(quarterMargin(x,z+.05)-quarterMargin(x,z-.05))/.1;
   const offset=(quarterMargin(x,z)+.16)/(gx*gx+gz*gz||1);x-=gx*offset;z-=gz*offset
  }
  const f=facade(x,z,Math.atan2(-gz,gx)),y=contactSurface(x,z)-groundHeight(x,z);
  f.b(0,y+.008,0,.29,.023,.98,pigment(Surface.metal,'#403e35'));
  for(let k=-3;k<=3;k++)f.b(0,y+.028,k*.12,.29,.016,.044,pigment(Surface.metal,'#8e8979'))
 }
 // Patch follows the underground branch serving the shops.
 const f=facade(-150.6,218,.15);f.b(0,.184,0,.49,.016,8.5,pigment(Surface.asphalt,'#615e58'));
 const apt=facade(-176,207,1.2);
 apt.b(6,.18,7.6,6.3,.34,7.1,pigment(Surface.paving,'#a79c89'));
 for(const u of [2.7,9.3]){apt.b(u,.72,9,.45,1.44,.53,pigment(Surface.laterite,'#96694d'));apt.b(u,1.48,9,.53,.10,.62,'#d4c5a8')}
}

function leafSprays(){
 // A compound rain-tree leaf on a transparent local atlas. The same cutout
 // supplies the visible silhouette and the alpha-tested directional shadow.
 const atlas=document.createElement('canvas');atlas.width=256;atlas.height=192;
 const ctx=atlas.getContext('2d');
 ctx.lineCap='round';ctx.lineWidth=2.3;ctx.strokeStyle='#878b61';
 ctx.beginPath();ctx.moveTo(14,157);ctx.quadraticCurveTo(123,100,243,27);ctx.stroke();
 for(let k=0;k<10;k++)for(const side of [-1,1]){
  const t=(k+.5)/10,x=24+207*t,y=153-119*t;
  const size=27+36*Math.sin(t*Math.PI),dx=size*(side>0?.95:-.13),dy=size*(side>0?.26:-1.0);
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.lineWidth=1.65;ctx.stroke();
  for(let j=1;j<=7;j++)for(const sign of [-1,1]){
   const q=j/8,cx=x+dx*q,cy=y+dy*q,r=3.9+2.0*Math.sin(q*Math.PI);
   ctx.fillStyle=['#e1e0b8','#c4ceaa','#efebc2','#b9bf97'][(j+k+(sign+1))%4];
   ctx.beginPath();ctx.ellipse(cx-dy/size*sign*r*.67,cy+dx/size*sign*r*.67,r*1.12,r*.46,Math.atan2(dy,dx)+sign*.87,0,Math.PI*2);ctx.fill()
  }
 }
 const tx=new T.CanvasTexture(atlas);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;
 const mat=new T.MeshLambertMaterial({map:tx,alphaTest:.32,side:T.DoubleSide});mat.alphaToCoverage=true;
 mat.onBeforeCompile=shader=>{
  shader.uniforms.breeze=air.time;shader.uniforms.squall=air.cloud;
  shader.vertexShader='uniform float breeze,squall;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed.x+=(.012+.029*squall)*uv.x*sin(breeze*1.45+instanceMatrix[3].x+position.z*2.);
  `)
 };
 const v=[],uv=[],ix=[];
 for(let j=0;j<124;j++){
  const a=j*2.399963,h=1-2*(j+.5)/124,r=Math.sqrt(1-h*h)*(.72+.28*Math.abs(Math.sin(j*1.7)));
  const x=r*Math.cos(a),z=r*Math.sin(a),y=h*.81+.08*Math.sin(j);
  const dx=Math.cos(a+.64)*.78,dz=Math.sin(a+.64)*.78,wx=-dz*.46,wz=dx*.46;
  const tilt=.16+.34*Math.sin(j*2.7),base=v.length/3;
  v.push(x-wx,y-tilt,z-wz,x+wx,y+tilt,z+wz,x+dx+wx,y+tilt-.21,z+dz+wz,x+dx-wx,y-tilt-.21,z+dz-wz);
  uv.push(0,0,0,1,1,1,1,0);ix.push(base,base+1,base+2,base,base+2,base+3)
 }
 const geo=mesh(v,ix);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return {geo,mat}
}

const shopLamp=new T.SpotLight(0xffb365,0,10,.96,.69,1.4);
shopLamp.castShadow=true;shopLamp.shadow.mapSize.set(256,256);shopLamp.shadow.bias=-.0012;shopLamp.shadow.camera.near=.14;
scene.add(shopLamp,shopLamp.target);
function shopPuddle(shop){
 const {x,z,a,base}=shop,s=Math.sin(a),c=Math.cos(a);
 let d=1;while(d<15&&quarterMargin(x+s*d,z+c*d)>.0)d+=.10;
 const px=x+s*d,pz=z+c*d;
 const u={film:air.pools,dusk:windowGlow,t:air.time,axis:{value:new T.Vector2(s,c)},shop:{value:new T.Vector3(x,base,z)}};
 const mat=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
  vertexShader:'varying vec3 wp;varying vec2 local;void main(){local=position.xy;wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',
  fragmentShader:`varying vec3 wp;varying vec2 local;uniform float film,dusk,t;uniform vec2 axis;uniform vec3 shop;
  void main(){
   float edge=1.-smoothstep(.66,1.,length(local/vec2(2.35,.23))+.08*sin(local.x*6.)+.07*sin(local.x*11.-local.y*9.));
   if(edge*film<.02)discard;
   vec3 ray=reflect(normalize(wp-cameraPosition),normalize(vec3(.023*sin(wp.z*13.+t*3.),1.,.015*sin(wp.x*17.+t*2.))));
   float den=dot(ray.xz,axis);float dist=dot(shop.xz-wp.xz,axis)/min(-.001,den);
   vec3 hit=wp+ray*dist-shop;float across=dot(hit.xz,vec2(axis.y,-axis.x));
   float opening=(1.-smoothstep(2.1,2.6,abs(across)))*smoothstep(.38,.7,hit.y)*(1.-smoothstep(2.3,2.72,hit.y))*step(.0,dist)*step(den,-.001);
   vec3 col=mix(vec3(.17,.24,.26)*(.95-.68*dusk),vec3(1.4,.58,.18),opening*dusk);
   gl_FragColor=vec4(col,edge*film*.82);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
 const pool=new T.Mesh(new T.PlaneGeometry(4.8,.49),mat);pool.rotation.order='YXZ';pool.rotation.set(-Math.PI/2,a,0);
 pool.position.set(px,contactSurface(px,pz)+.012,pz);scene.add(pool)
}
const tyreSpray=new T.Group();
function tyreMist(){
 const pos=[],fade=[];
 for(let i=0;i<48;i++){const side=i%2?1:-1,t=(i>>1)/24;
  pos.push(side*(.86+.24*t+.11*Math.sin(i*18)),.12+.40*Math.sin(t*Math.PI)+(i%5)*.023,-1.33-t*2.6);fade.push((1-t)*.73)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('fade',new T.Float32BufferAttribute(fade,1));
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:air.time,power:{value:0}},vertexShader:`attribute float fade;uniform float t,power;varying float a;
 void main(){vec3 p=position;p.y+=.10*sin(t*17.+p.z*21.);p.z+=.16*sin(t*16.+p.x*27.);vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;gl_PointSize=clamp(19./-mv.z,1.,6.);a=fade*power;}`,
 fragmentShader:`varying float a;void main(){gl_FragColor=vec4(.61,.70,.70,(1.-smoothstep(.1,.5,length(gl_PointCoord-.5)))*a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 tyreSpray.add(new T.Points(geo,mat));scene.add(tyreSpray)
}
function shopWeather(dt,p){
 let best=null,near=27;
 for(const shop of quarterShops){const d=Math.hypot(p.x-shop.x,p.z-shop.z);if(d<near){near=d;best=shop}}
 shopLamp.visible=!!best&&windowGlow.value>.08;
 if(shopLamp.visible){
  const {x,z,a,base}=best,s=Math.sin(a),c=Math.cos(a);
  shopLamp.position.set(x-s*.45,base+2.58,z-c*.45);shopLamp.target.position.set(x+s*2.7,base+.38,z+c*2.7);
  shopLamp.intensity=windowGlow.value*25
 }
 tyreSpray.visible=!!drive&&surfaceWeather.value>.17&&Math.abs(drive.v)>4;
 if(tyreSpray.visible){
  tyreSpray.position.copy(p);tyreSpray.quaternion.copy(drive.g.quaternion);
  tyreSpray.children[0].material.uniforms.power.value=surfaceWeather.value*Math.min(.59,Math.abs(drive.v)*.032)
 }
}
