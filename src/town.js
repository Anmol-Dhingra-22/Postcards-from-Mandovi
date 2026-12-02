"use strict";
const cols=[-156,-102,-47,8,62,117,165],rows=[-54,-10,36,83];
function node(i,j){return [cols[i]+Math.sin(j*1.7+i)*(j===1?14:5),rows[j]+Math.sin(i*1.3+j*.7)*(j===2?11:6)]}
const cream='#f8e6c5',stone='#8c8270',wood=pigment(Surface.wood,'#543f30'),roof=pigment(Surface.tile,'#ae5134'),leaf='#537a45';
function strip(a,b,w,h,color,y=0){let dx=b[0]-a[0],dz=b[1]-a[1];box((a[0]+b[0])/2,y+h/2,(a[1]+b[1])/2,Math.hypot(dx,dz),h,w,color,0,-Math.atan2(dz,dx))}
function street(a,b){roads.push([a,b]);strip(a,b,11,.07,pigment(Surface.asphalt,'#676867'));let n=Math.floor(Math.hypot(a[0]-b[0],a[1]-b[1])/8);for(let k=1;k<n;k++){if(a[0]>35&&a[0]<114&&Math.abs(a[1]+11)<6&&Math.abs(b[1]+11)<8)continue;let p=t=>a.map((v,i)=>v+(b[i]-v)*t);strip(p((k-.17)/n),p((k+.17)/n),.12,.015,'#cfc5a6',.08)}}
const arch=geom('arch',()=>{let s=new T.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(.5,.65);s.absellipse(0,.65,.5,.35,0,Math.PI,false,0);s.closePath();return new T.ShapeGeometry(s)});
function facade(x,z,a){let c=Math.cos(a),s=Math.sin(a);let pos=(u,v)=>[x+c*u+s*v,z-s*u+c*v];return {pos,angle:a,b:(u,y,v,w,h,d,col,tilt=0)=>{let [X,Z]=pos(u,v);box(X,y,Z,w,h,d,col,tilt,a)},ar:(u,y,v,w,h,col)=>{let [X,Z]=pos(u,v);part(arch,X,y,Z,w,h,1,col,0,a)},sg:(str,u,y,v,w,h,bg)=>{let [X,Z]=pos(u,v);sign(str,X,y,Z,w,h,a,bg)}}}
const names=['PÃO DA CASA','MONSOON RECORDS','CASA ROSA','TEA & TIFFIN','MIRAMAR STORES','AZULEJOS','CAFÉ LUZ','KOKUM CORNER','MERCADO','RUA DO SOL'];
let count=0,lastHouseTint;
function house(...args){housingQueue.push(args)}
function erectHouse(x,z,a,w,d,tall,shop){
 const base=groundHeight(x,z);
 buildingDatum=base;
 try{if(z>122)box(x,-.61,z,w+.34,1.32,d+.34,stone,0,a);buildHouse(x,z,a,w,d,tall,shop)}
 finally{buildingDatum=null}
}
function buildHouse(x,z,a,w,d,tall,shop){let f=facade(x,z,a),h=tall?7:4.2,v=d/2,c=pick(['#c98c42','#cb7264','#85aba3','#789db3','#d59991','#dfbc68','#b2b98c','#efdfbb']),sh=pick(['#395e59','#555e74','#734b39']);collider(x,z,w,d,a);const use=miramarUse(x,z),customShop=use&&use!=='house';lastHouseTint=c;c=pigment(Surface.lime,c);sh=pigment(Surface.wood,sh);const heritage=x>49&&x<97&&z>-35&&z<48;
 if(customShop){f.b(0,h/2,-.61,w,h,d-1.22,c);f.b(0,(h+2.92)/2,v-.61,w,h-2.92,1.22,c)}else if(heritage){
  // Leave physical recesses between piers, with doors set into the back wall.
  f.b(0,h/2,-.31,w,h,d-.62,c);
  const bays=Math.max(2,Math.floor(w/3.2)),bay=w/bays;
  for(let k=0;k<=bays;k++){const end=k===0||k===bays;f.b(k*bay-w/2+(k===0?.24:k===bays?-.24:0),1.5,v-.30,end?.48:.93,3,.60,c)}
  f.b(0,(h+3)/2,v-.3,w,h-3,.60,c);heritageFront(f,w,h,v,sh)
 }else f.b(0,h/2,0,w,h,d,c);f.b(0,.33,0,w+.18,.64,d+.18,stone);f.b(0,h-.12,0,w+.35,.27,d+.35,cream);
 if(tall && Math.sin(x)>.1){
  const [tx,tz]=f.pos(-w*.33,-d*.28);pole(tx,h+d*.15+1.0,tz,1.28,1.6,1.28,'#454b46');
  for(let level of [.39,.78,1.17])pole(tx,h+d*.15+level,tz,1.33,.07,1.33,'#62665e');
  if(!customShop){f.b(w*.32,3.36,v+.37,1.05,.65,.54,'#d0c8ad');for(let n=0;n<6;n++)f.b(w*.32,3.16+n*.075,v+.66,.79,.026,.04,'#666d62')}
 }
 // Downpipes, eave brackets and blue ceramic friezes break up the plaster.
 f.b(w*.46,h*.48,v+.19,.09,h*.94,.12,'#706956');
 f.b(0,h-.51,v+.085,w,.15,.09,'#698b94');
 for(let u=-w*.45;u<w*.47;u+=.83){f.b(u,h-.49,v+.15,.22,.12,.07,cream);f.b(u,h-.2,v+.22,.12,.3,.39,wood)}
 if(tall){f.b(-w*.29,h+.83,-d*.17,.62,1.5,.67,cream);f.b(-w*.29,h+1.59,-d*.17,.83,.16,.86,roof)}
 for(let side of [-1,1]){f.b(0,h+d*.095,side*d*.26,w+.9,.23,d*.56+.4,roof,side*.36);for(let j=0;j<w;j+=.47)f.b(j-w/2,h+d*.095+.13,side*d*.26,.07,.06,d*.56+.38,'#c3754c',side*.36)}
 const gable=geom('gable',()=>mesh([0,0,-.5,0,.19,0,0,0,.5],[0,1,2]));for(let side of [-1,1]){let [gx,gz]=f.pos(side*w*.5,0);part(gable,gx,h,gz,1,d,d,c,0,a)}
 if(count%4===1&&customShop){for(let j=0;j<9;j++)rand()}
 if(count%4===1&&!customShop){let [gx,gz]=f.pos(w*.39,v+.63);pole(gx,.32,gz,.58,.62,.58,'#a65b3e');for(let j=0;j<9;j++){let k=j*2.4;ball(gx+Math.cos(k)*.32,.72+rand()*.47,gz+Math.sin(k)*.32,.54,.54,.48,j%3?'#607d42':'#b94e78')}}
 f.b(0,h+d*.19,0,w+.9,.24,.32,'#cf8155');for(let u of [-w/2+.22,w/2-.22])f.b(u,h/2,v+.04,.46,h,.14,cream);
 let bays=Math.max(2,Math.floor(w/3.2));for(let row=0;row<(tall?2:1);row++)for(let i=0;i<bays;i++){if(customShop&&!row)continue;let u=(i+.5)*w/bays-w/2,y=row?4.26:.68,isDoor=!row&&i===Math.floor(bays/2);if(isDoor)y=.15;const recess=heritage&&!row?.58:0;v-=recess;let H=isDoor?2.8:1.93;f.ar(u,y-.07,v+.09,1.87,H+.26,cream);f.ar(u,y,v+.11,1.49,H,'#32474a');f.b(u,y+H*.36,v+.14,1.34,H*.69,.07,isDoor?wood:pigment((i+row+Math.floor(x))%3===0?Surface.litGlass:Surface.glass,'#648186'));f.b(u,y+H*.43,v+.2,.075,H*.83,.08,cream);f.b(u,y+H*.58,v+.2,1.37,.075,.08,cream);for(let k of [-1,1]){f.b(u+k*.94,y+.72,v+.1,.42,1.42,.12,sh);for(let l=0;l<5;l++)f.b(u+k*.94,y+.25+l*.22,v+.18,.36,.046,.05,'#30463e')}f.b(u,y-.1,v+.16,1.98,.14,.39,cream);v+=recess}
 for(let side of [-1,1]){let [sx,sz]=f.pos(side*w*.5,0),sf=facade(sx,sz,a+side*Math.PI/2);for(let j of [-1,1]){let u=j*d*.23;sf.ar(u,1.12,.06,1.43,1.72,cream);sf.ar(u,1.23,.08,1.17,1.48,sh);for(let n=0;n<5;n++)sf.b(u,1.36+n*.18,.1,1.06,.065,.08,'#415450');sf.b(u,1.09,.12,1.54,.13,.29,cream)}}
 if(heritage){f.sg('RUA DE OURÉM',-w*.35,2.47,v+.025,1.12,.27,'#37597a');
  const shades=['#536b60','#695449'];for(let u of [-w*.28,w*.28]){f.b(u,2.96,v+.12,1.8,.18,.29,shades[0]);f.b(u,2.84,v+.09,1.67,.07,.20,shades[1])}}
 if(tall){f.b(0,customShop?4.01:3.73,v+.57,w*.78,.2,1.35,cream);f.b(0,4.66,v+1.17,w*.78,.09,.08,wood);for(let j=-w*.38;j<w*.39;j+=.45)f.b(j,4.2,v+1.17,.07,.83,.07,wood)}
 if(use)miramarFront(f,use,w,v,groundHeight(x,z));if(shop&&use)count++;if(shop&&!use){f.b(0,.15,v+.7,w*.88,.045,1.4,'#bda58c');const [lx,lz]=f.pos(0,v+1.4);lampPool(lx,lz,.24,4.1,3.2);f.sg(names[count++%names.length],0,3.24,v+.22,w*.78,.71);for(let j=0;j<12;j++)f.b((j-5.5)*w*.075,2.66,v+.72,w*.076,.1,1.42,j%2?cream:sh,.21)}
}
const palmCrown=geom('crown',()=>{let p=[],idx=[];function tri(a,b,c){let i=p.length/3;p.push(...a,...b,...c);idx.push(i,i+1,i+2)}for(let l=0;l<16;l++){let a=l*2.4,len=3.4+rand()*1.9,up=1+rand()*2;let point=t=>[Math.sin(a)*len*t,up*Math.sin(t*2.9)-t*t*1.5,Math.cos(a)*len*t];for(let j=0;j<19;j++){let t=j/19,b=point(t),next=point(t+.07);for(let s of [-1,1]){let width=(.18+.65*Math.sin(t*3.14))*s;tri(b,next,[next[0]+Math.cos(a)*width+Math.sin(a)*.35,next[1]-.34,next[2]-Math.sin(a)*width+Math.cos(a)*.35])}}}return mesh(p,idx)});
function palm(x,z,h){let lean=rand()*1.8;for(let i=0;i<5;i++)beam([x+lean*(i/5)**2,h*i/5,z],[x+lean*((i+1)/5)**2,h*(i+1)/5,z],.43-i*.047,'#84785b');for(let j=1;j<15;j++){let t=j/16;pole(x+lean*t*t,h*t,z,.445-t*.22,.053,.445-t*.22,'#746950')}
 part(palmCrown,x+lean,h,z,1,1,1,pigment(Surface.leaf,pick(['#52793a','#668648','#486b3c'])),0,rand()*6);collider(x,z,.5,.5)}
const foliage=geom('broadleaf',()=>{
 let v=[],ix=[];for(let i=0;i<87;i++){
  let a=i*2.39996,h=1-2*i/87,r=Math.sqrt(1-h*h),l=.84+.16*Math.sin(i*12.41),x=r*Math.cos(a)*l,y=h*l,z=r*Math.sin(a)*l;
  for(let n=0;n<3;n++){let t=a+n*2.1,dx=Math.sin(t)*.38,dz=Math.cos(t)*.38,k=v.length/3;
   v.push(x-.12*dz,y+.07,z+.12*dx,x+dx*.4-dz*.36,y+.11,z+dz*.4+dx*.36,x+dx*1.5,y-.14,z+dz*1.5,x+dx*.45+dz*.36,y+.02,z+dz*.45-dx*.36);
   ix.push(k,k+1,k+2,k,k+2,k+3)}
 }return mesh(v,ix)
});
let streetLeaves;
function rainTree(x,z,h){
 if(!streetLeaves)streetLeaves=leafSprays();
 let bark='#706652';beam([x,0,z],[x+.32,h*.57,z],.63,bark);collider(x,z,.73,.73);
 for(let k=0;k<7;k++){let a=k*2.4,span=h*(.33+(k%3)*.077),dx=Math.sin(a)*span,dz=Math.cos(a)*span,y=h*(.75+(k%4)*.07);
 beam([x+.23,h*.41,z],[x+dx*.64,y-1.3,z+dz*.64],.32,bark);beam([x+dx*.64,y-1.3,z+dz*.64],[x+dx,y,z+dz],.18,bark);
 const spread=2.2+.47*Math.sin(x+k*2.8),shade=['#46603d','#627d46','#71894c','#526d42'];
 for(let j=0;j<3;j++){const a2=a+j*2.15,bx=x+dx+Math.cos(a2)*1.35,bz=z+dz+Math.sin(a2)*1.35,by=y+.54*Math.sin(k+j);
  beam([x+dx*.67,y-1.15,z+dz*.67],[bx,by,bz],.105,bark);
  part(streetLeaves.geo,bx,by,bz,spread,1.05+.17*j,spread*.88,pigment(Surface.leaf,shade[(j+k)%4]),0,a2)
 }
 }
}
function tree(x,z){
 // Coordinate seeds keep a row reproducible while changing its crown silhouette.
 const seed=Math.abs(Math.sin(x*31.71+z*17.13)*13579),u=seed%1;
 const family=Math.floor(seed)%3,spread=[1.63,.84,1.22][family]*(.82+.37*u);
 const height=[1.03,1.25,.89][family]*(.85+.32*u),tilt=.35*Math.sin(seed);
 const bark=['#665c4a','#746b56','#6f6250'][family];
 beam([x,0,z],[x+tilt,3.45*height,z],.48,bark);
 for(let k=0;k<4;k++){const a=k*2.4+seed,dx=Math.sin(a)*1.21*spread,dz=Math.cos(a)*1.21*spread,h=(4.15+rand()*.96)*height;
 beam([x+tilt*.7,2.15*height,z],[x+dx,h,z+dz],.22,bark);
 ball(x+dx,h,z+dz,2.52*spread,2.36*height,2.65*spread,['#48643e','#405d45','#566c3e'][family]);
 part(foliage,x+dx,h,z+dz,1.78*spread,1.48*height,1.73*spread,pigment(Surface.leaf,pick([['#759053','#698049','#63834c'],['#567b55','#648b61','#63825a'],['#809452','#899a5d','#71894e']][family])),0,a)
 }collider(x,z,.7,.7)
}

// A fishing village follows the curve of the north bank. Sample one centreline
// for the road surface, lane paint, verge planting and both maps.
function buildHeadland(){
 const land=new T.CylinderGeometry(.5,.52,1,96).scale(230,3,68),pos=land.attributes.position,uv=land.attributes.uv;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i);
  if(Math.abs(land.attributes.normal.getY(i))>.5)uv.setXY(i,x/5,z/5);
  else uv.setXY(i,Math.atan2(x/115,z/34)*14,pos.getY(i)/3)
 }
 const island=new T.Mesh(land,new T.MeshStandardMaterial({color:'#bbc0a0',map:groundImage,roughness:.98}));
 island.position.set(83,-1.51,-226);island.receiveShadow=true;scene.add(island);
 const knots=[[165,-213],[139,-213],[108,-219],[82,-210],[48,-207],[17,-214],[-9,-225],[7,-240],[45,-247],[81,-237],[109,-243],[145,-241],[169,-231]];
 const curve=new T.CatmullRomCurve3(knots.map(([x,z])=>new T.Vector3(x,0,z)),true);
 const left=[],right=[],verts=[],indices=[];
 for(let i=0;i<=120;i++){
  const t=i/120,p=curve.getPointAt(t),dir=curve.getTangentAt(t),edge=new T.Vector3(-dir.z,0,dir.x);
  left.push(p.clone().addScaledVector(edge,3.6));right.push(p.clone().addScaledVector(edge,-3.6));
  for(const q of [left[i],right[i]])verts.push(q.x,.09,q.z);
  if(i){let j=i*2;indices.push(j-2,j,j-1,j-1,j,j+1);const prev=curve.getPointAt((i-1)/120);roads.push([[prev.x,prev.z],[p.x,p.z]]);
   if(i%3===0)strip([prev.x,prev.z],[p.x,p.z],.12,.012,'#c9bda0',.09)}
  if(i%7===2){let q=p.clone().addScaledVector(edge,-5.2);pole(q.x,.54,q.z,.18,1.08,.18,cream);box(q.x,.89,q.z,.2,.14,.2,'#674734')}
 }
 indexRoadSurface(verts,indices);
 part(mesh(verts,indices),0,0,0,1,1,1,pigment(Surface.asphalt,'#686661'));
 for(const edge of [left,right]){
  const v=[],ix=[];
  for(let i=0;i<edge.length;i++){
   const q=edge[i],p=curve.getPointAt(i/120),width=q.z< -237?1.28:.79;
   const dx=(q.x-p.x)/3.6,dz=(q.z-p.z)/3.6;
   v.push(q.x,.078,q.z,q.x+dx*width,.066,q.z+dz*width);
   if(i){const k=i*2;ix.push(k-2,k,k-1,k-1,k,k+1)}
  }
  indexRoadSurface(v,ix);part(mesh(v,ix),0,0,0,1,1,1,pigment(Surface.paving,'#bbab8d'))
 }
 for(let [x,z,a] of [[21,-224,.4],[45,-222,.05],[63,-228,-.2],[94,-227,.2],[127,-226,.1]])house(x,z,a,8,5,false,false);
 for(let [x,z] of [[10,-228],[37,-229],[58,-218],[76,-226],[103,-229],[134,-222]])palm(x,z,7.8);
 pole(-14,3,-228,3.1,6,3.1,cream);pole(-14,6.5,-228,2.9,1,2.9,'#a2503a');pole(-14,7.65,-228,2,1.35,2,'#57747a');pole(-14,8.4,-228,2.8,.28,2.8,wood);collider(-14,-228,3.2,3.2);
 sites.push(['Pilot Light',-11,-225],['Netmakers’ Bend',47,-210]);
 reisMagosFort(curve);
}
function buildTown(){panjimGround();for(let j=0;j<4;j++)for(let i=0;i<7;i++){if(i<6)connectTown(i,j,i+1,j);if(j<3)connectTown(i,j,i,j+1,i===1&&j===1?[-79,17]:i===4&&j===2?[44,64]:null)}

 makeTownRoads();marketFrontages();
 for(let j=0;j<4;j++)for(let i=0;i<6;i++){let a=node(i,j),b=node(i+1,j),dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),theta=-Math.atan2(dz,dx);for(let side of [-1,1]){if(!j&&side===-1)continue;let off=(t,v)=>[a[0]+dx*t-dz/L*v,a[1]+dz*t+dx/L*v];let front=theta+(side>0?Math.PI:0);
 if(j===0&&i===2){campal(...off(.5,14),front);continue}
 if(j===0&&i===3||j===1&&i===5||j===2&&i===0){institute(...off(.5,side*14),front,j===0?'MANDOVI PUBLIC LIBRARY':j===1?'PATTO TRANSIT OFFICE':'DISTRICT HEALTH CENTRE',j===1?5:3);continue}
 if(j===2&&i===2&&side===-1){immaculate(...off(.5,-19));continue}if(j===1&&i===3&&side===1){marketHall(...off(.5,14),theta+Math.PI);continue}for(let k=0;k<3;k++){let t=.22+.28*k,[x,z]=off(t,side*(13+rand()*1.3));if(Math.abs(x-creekX(z))<10&&z<91)continue;house(x,z,theta+(side>0?Math.PI:0),9+rand()*3,8+rand()*2,rand()>.42,(i+j+k)%3===0)}let [x,z]=off(.37,side*(i===4&&j===1?10.2:8.48));if(rand()<.55)palm(x,z,6+rand()*3);else tree(x,z)}}
 for(let x of [-137,-81,-17,41,119])rainTree(x,-65.8,8.6+rand()*2.5);
 for(let x=-184;x<190;x+=13){if(x<128||x>167)palm(x,-68,8+rand()*3);if(Math.abs(x-bridgeX(-76))>6.5)box(x,.92,-76,.42,1.8,.42,cream);if(Math.abs(x+6.5-bridgeX(-76))>12.8)box(x+6.5,.97,-76,13,.14,.12,stone);if(x%2===0){benchShadows.push([x,-70,3.6,1.35]);box(x,.61,-70,2.7,.16,.65,wood);box(x,.99,-70.28,2.7,.65,.12,wood);for(let s of [-1,1])pole(x+s,.28,-70,.13,.56,.13,stone);collider(x,-70,2.7,.7)}}
 for(let [x,w] of [[-53.5,298],[152.5,100]]){box(x,-.067,-65,w,.16,25,'#c8b99f');const lo=x-w/2,hi=x+w/2,axis=bridgeX(-77.4);for(const [u,v] of [[lo,Math.min(hi,axis-6.2)],[Math.max(lo,axis+6.2),hi]])if(v>u)box((u+v)/2,-1,-77.4,v-u,2,.7,stone)}
 // A shaded produce market and tiled garden bandstand give the inland streets distinct destinations.
 for(let i=0;i<3;i++){let x=49+i*4.1,z=23;box(x,.77,z,3.4,.24,1.65,wood);for(let side of [-1,1]){pole(x+side*1.52,1.34,z,.105,2.64,.105,wood);box(x,2.67,z+side*.56,3.85,.16,1.28,i%2?'#a85542':'#668978',side*.24)}stallGoods(i,x,z);collider(x,z,3.4,1.65)}
 pole(112,.2,100,8,.4,8,stone);for(let j=0;j<8;j++){let a=j*Math.PI/4;pole(112+3.2*Math.cos(a),1.9,100+3.2*Math.sin(a),.24,3.4,.24,cream)}part(geom('pavilion',()=>new T.ConeGeometry(.5,1,8)),112,4.45,100,9,2.1,9,roof);
 for(let x=-95;x<115;x+=50){box(x,.24,-81,3,.42,10,wood);for(let dz of [-77,-84])for(let side of [-1,1])pole(x+side*1.4,-.4,dz,.29,2.5,.29,wood)}
 for(let i=0;i<80;i++){let x=rand()*390-195,z=102+rand()*22;if(Math.abs(x+157)>10&&Math.abs(x-121)>10)tree(x,z)}
 // A cable-stayed crossing links the quay to the ferry turning circle.
 buildingDatum=0;mandoviBridge();buildingDatum=null;
 box(164,-.57,-213,43,1.1,28,'#a8aa7c');box(165,.02,-211,23,.1,15,'#6a6a63');house(151,-217,.9,6,5,false,false);palm(177,-218,9);
 for(let side of [-1,1]){let x=side*199;box(x,.61,23,.68,1.22,198,'#aa8466');collider(x,23,.68,198);for(let z=-69;z<122;z+=9){tree(x-side*(2+rand()*3),z);box(x,1.28,z,1,2.56,1,cream)}for(let k=0;k<12;k++)ball(side*(side<0?490+rand()*40:270+rand()*40),-9,k*33-150,90,30+rand()*40,108,'#789378')}
 oppositeBank();
 for(let i=0;i<14;i++){let x=rand()*320-160,z=-92-rand()*85;ball(x,-1.32,z,6,.98,1.65,pick(['#a85b43','#497977','#495e78']));pole(x,1.18,z,.08,5,.08,wood);let g=geom('sail',()=>mesh([0,0,0,0,4,0,2.2,.35,0],[0,1,2]));part(g,x,-.95,z,1,1,1,cream,0,rand())}
 creekLanding();cityWayfinding();warningSign(44,244,-1.9,'bend');warningSign(37,-14.8,-1.6,'crossing');cricketBoard();bridgeGateway();canalBridges();waitingRoom(139,-70,0);marina();tramWires();crossing(3,1);ferry();buildHeadland();buildCoast();// Small adjoining plots flanking the creek leave the water itself open.
 for(const [u,v,w] of [[82,-22,7],[89,-21,6.4],[66,3,6.8],[74,4,7.1],[55,2,6.1]])house(u,v,v<0?-.102:3.04,w,5.6,true,false);
 constructHousing();quarterFittings();sites.push(['Mandovi Promenade',-22,-69],['Ferry Landing',165,-211],['Church Square',churchCentre.x,churchCentre.z+15],['Fontainhas Lanes',65,-5],['Palm Gardens',117,91],['Market Cross',62,34],['West Esplanade',-152,-54]);finish()}
