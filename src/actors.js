"use strict";
function sculpt(parent,g,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){return part(g,x,y,z,w,h,d,c,rx,ry,rz,parent)}
// Bake rigid pieces per actor into a vertex-coloured mesh. Limbs retain their pivots.
const paint=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.65});
function bake(group,exclude=[]){let vertices=[],normals=[],colors=[];for(let m of [...group.children]){if(!m.isMesh||exclude.includes(m))continue;m.updateMatrix();let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);let p=g.attributes.position.array,n=g.attributes.normal.array,c=m.material.color;for(let i=0;i<p.length;i+=3){vertices.push(p[i],p[i+1],p[i+2]);normals.push(n[i],n[i+1],n[i+2]);colors.push(c.r,c.g,c.b)}group.remove(m);m.material.dispose();g.dispose()}let geo=new T.BufferGeometry();for(let [key,a] of [['position',vertices],['normal',normals],['color',colors]])geo.setAttribute(key,new T.Float32BufferAttribute(a,3));let baked=new T.Mesh(geo,paint);group.add(baked)}
// The character is articulated from rigid parts. Keep the original primitive
// indices and fetch just the owning joint in both the colour and depth passes.
const personPaint=paint.clone(),personDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
for(const mat of [personPaint,personDepth])mat.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader
  .replace('#include <skinbase_vertex>','mat4 jointMatrix=bindMatrixInverse*getBoneMatrix(skinIndex.x)*bindMatrix;')
  .replace('#include <skinnormal_vertex>','objectNormal=mat3(jointMatrix)*objectNormal;')
  .replace('#include <skinning_vertex>','transformed=(jointMatrix*vec4(transformed,1.)).xyz;')
};
function bindPerson(root){
 root.updateMatrixWorld(true);
 const bones=[],pieces=[];let count=0;
 root.traverse(node=>{if(node.isBone)bones.push(node);if(node.isMesh){pieces.push(node);count+=node.geometry.attributes.position.count}});
 const positions=new Float32Array(count*3),normals=new Float32Array(count*3),colors=new Float32Array(count*3);
 const joints=new Uint8Array(count*4),weights=new Uint8Array(count*4),indices=[];
 let first=0;
 for(const piece of pieces){
  const geo=piece.geometry.clone().applyMatrix4(piece.matrixWorld),bone=bones.indexOf(piece.parent);
  const n=geo.attributes.position.count,tint=piece.material.color;
  positions.set(geo.attributes.position.array,first*3);normals.set(geo.attributes.normal.array,first*3);
  if(geo.index){for(const i of geo.index.array)indices.push(first+i)}
  else for(let i=0;i<n;i++)indices.push(first+i);
  for(let j=first;j<first+n;j++){
   joints[j*4]=bone;weights[j*4]=255;tint.toArray(colors,j*3)
  }
  piece.removeFromParent();piece.material.dispose();geo.dispose();first+=n
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(positions,3));geometry.setAttribute('normal',new T.BufferAttribute(normals,3));
 geometry.setAttribute('color',new T.BufferAttribute(colors,3));geometry.setIndex(indices);
 geometry.setAttribute('skinIndex',new T.Uint8BufferAttribute(joints,4));geometry.setAttribute('skinWeight',new T.Uint8BufferAttribute(weights,4,true));
 const body=new T.SkinnedMesh(geometry,personPaint);
 body.boundingSphere=new T.Sphere(new T.Vector3(0,.86,0),1.34);body.customDepthMaterial=personDepth;
 root.add(body);body.bind(new T.Skeleton(bones))
}
function shell(parent,rings,col){let pos=[],idx=[];rings.forEach(([z,w,lo,hi],i)=>{for(let [x,y] of [[-w*.88,lo],[-w,lo+.11],[-w*.97,hi-.08],[-w*.8,hi],[w*.8,hi],[w*.97,hi-.08],[w,lo+.11],[w*.88,lo]])pos.push(x,y,z);if(i)for(let k=0;k<8;k++){let a=(i-1)*8+k,b=(i-1)*8+(k+1)%8;idx.push(a,b,a+8,b,b+8,a+8)}});for(let end of [0,rings.length-1]){let base=pos.length/3;pos.push(...pos.slice(end*24,end*24+24));for(let i=1;i<7;i++){if(end)idx.push(base,base+i+1,base+i);else idx.push(base,base+i,base+i+1)}}let m=new T.Mesh(mesh(pos,idx),new T.MeshStandardMaterial({color:col,side:T.DoubleSide,roughness:.38,metalness:.22}));parent.add(m);return m}
function car(x,z,yaw,color,van=false,type=van?'estate':'saloon'){let g=new T.Group();let b=(...a)=>sculpt(g,cube,...a),el=(...a)=>sculpt(g,sphere,...a);
 const finishParts=bodywork(g,type,color);
 for(let s of [-1,1]){for(let z of [-.83,.38])b(s*.927,.916,z,.034,.039,.19,'#9fa8a3');el(s*.985,1.09,.69,.26,.15,.235,color);b(s*.899,.52,-.01,.07,.055,2.58,'#435154')}
 let wheels=[];for(let side of [-1,1])for(let z of [-1.34,1.28]){
 const pivot=new T.Group(),rim=new T.Group();pivot.position.set(side*.89,.4,z);pivot.add(rim);wheels.push(pivot);
 sculpt(rim,cylinder,0,0,0,.77,.24,.77,'#222722',0,0,Math.PI/2);
 sculpt(rim,cylinder,side*.13,0,0,.51,.038,.51,'#515858',0,0,Math.PI/2);
 for(let k=0;k<5;k++){let a=k*Math.PI/5;sculpt(rim,cube,side*.157,0,0,.025,.052,.44,'#ccc9b9',a)}
 bake(rim);
 }
 let brakes=[];for(let s of [-1,1]){el(s*.59,.80,2.137,.42,.14,.075,'#fff0c0');brakes.push(el(s*.57,.79,-2.184,.46,.103,.065,'#a82f24'))}b(0,.59,2.115,.64,.18,.04,'#324241');el(0,.42,-2.124,1.49,.155,.186,'#394345');el(0,.42,2.075,1.45,.12,.16,'#465151');
 for(let side of [-1,1]){b(side*.92,.77,-.01,.016,.48,.023,'#516764');b(side*.818,1.06,-.22,.05,.048,1.74,'#cfcebd')}
 if(type==='sport'){
  el(0,.55,-2.16,1.28,.17,.08,'#293838');b(0,.764,-2.18,1.39,.05,.045,'#822d23');
  for(let side of [-1,1]){b(side*.52,.80,-2.17,.41,.057,.07,'#ce5945');b(side*.6,.408,-2.21,.21,.099,.085,'#596664');b(side*.94,.41,0,.085,.13,2.64,'#384748')}
  el(0,1.04,-1.83,1.6,.067,.33,color);for(let side of [-1,1])b(side*.54,.95,-1.82,.06,.2,.15,'#323934')}
 // Recessed intakes, bumper details and lamp inserts distinguish the fleet.
 const grille=type==='sport'?.92:type==='compact'?.71:1.12;
 b(0,.65,2.142,grille,.22,.065,'#252e31');
 for(let i=0;i<4;i++)b(0,.574+i*.048,2.18,grille*.91,.014,.013,i===3?'#b7c0bd':'#667479');
 b(0,.48,2.17,.48,.106,.029,'#e1ddcf');
 b(0,.55,-2.196,1.2,.14,.045,'#343c40');
 for(const side of [-1,1]){
  const height=type==='compact'?.073:.034;
  b(side*.64,.819,2.167,.26,height,.027,'#f2f2e1');
  b(side*.71,.477,2.127,.21,.075,.058,'#474f50');
  b(side*.63,.765,-2.217,.24,.035,.017,'#dc8a6f');
  b(side*.64,.488,-2.179,.20,.026,.035,'#a94638')
 }
 if(van){
  b(0,1.04,-1.38,1.50,.12,.88,'#353b37');
  for(const row of [-.93,.06])for(const side of [-1,1]){
   const x=side*.40;
   tailored(g,x,.94,row,[[0,.245,.12],[.09,.265,.13],[.33,.251,.104],[.425,.210,.088],[.445,.17,.071]],'#4c4e47');
   for(const rail of [-.068,.068])b(x+rail,1.406,row,.022,.10,.024,'#8f9590');
   tailored(g,x,1.408,row,[[0,.12,.060],[.029,.146,.075],[.143,.147,.073],[.18,.118,.057]],'#545650')
  }
  b(0,1.073,-1.36,1.45,.054,.63,'#454943');
  for(const side of [-1,1])b(side*.728,1.087,-.47,.085,.13,2.22,'#424944');
  for(const s of [-1,1]){
   b(s*.55,1.91,-.49,.055,.055,1.38,'#5c6869');for(const zz of [-1.09,.1])b(s*.55,1.86,zz,.08,.09,.12,'#414849');
   const lens=shell(g,[[-.043,.187,-.054,.053],[-.025,.220,-.076,.078],[.033,.226,-.073,.072]],'#672922');
   lens.position.set(s*.635,.811,-2.146);
   brakes.push(b(s*.637,.825,-2.192,.303,.048,.014,'#ac332a'));
   b(s*.681,.774,-2.193,.188,.025,.015,'#bb6442');b(s*.507,.782,-2.194,.065,.044,.014,'#c6bdb2')

  }
  b(0,1.011,-1.91,1.51,.035,.058,'#334240');b(-.16,1.12,-1.89,.59,.025,.030,'#353d38',0,0,.13);
  b(0,1.80,-1.60,.49,.036,.042,'#8f3429');
  b(0,.705,-2.183,.67,.18,.041,'#4f5755');b(0,.819,-2.178,.34,.035,.041,'#8b9189')
 }
 let plateCanvas=document.createElement('canvas');plateCanvas.width=160;plateCanvas.height=38;let ink=plateCanvas.getContext('2d');ink.fillStyle='#e7e5db';ink.fillRect(0,0,160,38);ink.fillStyle='#315876';ink.fillRect(0,0,12,38);ink.fillStyle='#27322f';ink.font='bold 24px sans-serif';ink.fillText('GA 07 '+(3261+Math.round(Math.abs(x)*11)),17,29,138);
 let plateMap=new T.CanvasTexture(plateCanvas);plateMap.colorSpace=T.SRGBColorSpace;let plate=new T.Mesh(new T.PlaneGeometry(van?.60:.53,van?.145:.123),new T.MeshBasicMaterial({map:plateMap}));plate.position.set(0,van?.702:.603,van?-2.208:-2.224);plate.rotation.y=Math.PI;g.add(plate);
 bake(g,[...brakes,...finishParts,plate]);const body=g;g=new T.Group();g.add(body,...wheels);
 if(type==='compact')g.scale.set(.95,1,.85);
 g.position.set(x,.09+groundHeight(x,z),z);g.rotation.y=yaw;g.traverse(m=>{m.castShadow=true;m.receiveShadow=true});scene.add(g);return {g,body,brakes,wheels,v:0,bearing:yaw,steering:0,profile:{top:type==='sport'?39:van?24:30,pull:type==='sport'?15:van?8:11,turn:van?.47:type==='compact'?.64:.55},name:({sport:'Corsa GT',compact:'Bairro Compact',saloon:'Luz Saloon',estate:'Touring Estate'})[type]}}
let castIndex=0;
function person(x,z,shirt){
 const id=castIndex++,g=new T.Group(),skin=['#a66c4a','#995f40','#b17a56','#88593f'][id%4];
 const cloth=['#394d54','#5a5050','#646954','#384958'][id%4],longHair=id%3===2,legs=[],arms=[],shoes=[];
 function joint(parent,x,y,z){const bone=new T.Bone();bone.position.set(x,y,z);parent.add(bone);return bone}
 function oval(parent,x,y,z,w,h,d,col,tilt=0){return sculpt(parent,sphere,x,y,z,w,h,d,col,tilt)}
 const pelvis=joint(g,0,.835,0),torso=joint(pelvis,0,.052,0),head=joint(torso,0,.59,.004);
 tailored(pelvis,0,-.077,0,[[0,.136,.095],[.040,.176,.119],[.108,.18,.123],[.174,.157,.105]],cloth);
 tailored(torso,0,0,0,[[0,.175,.115],[.055,.186,.129],[.16,.163,.121],[.32,.187,.14],[.422,.225,.139],[.48,.21,.12],[.52,.083,.081]],shirt);
 tailored(torso,0,.46,0,[[0,.073,.072],[.13,.07,.066]],skin);
 tailored(head,0,0,0,[[0,.06,.071],[.024,.087,.097],[.067,.106,.108],[.12,.117,.119],[.168,.12,.122],[.218,.115,.119],[.252,.096,.103],[.273,.048,.064]],skin);
 oval(head,0,.127,.116,.039,.076,.052,skin,.16);
 for(let side of [-1,1]){
  oval(head,side*.116,.126,-.003,.039,.06,.031,skin);
  oval(head,side*.046,.153,.112,.042,.013,.013,'#443831');
  oval(head,side*.049,.174,.109,.058,.011,.011,'#42342c');
 }
 oval(head,0,.073,.111,.059,.01,.012,'#8a5649');
 oval(head,0,.216,-.015,.244,.143,.232,'#342d29');oval(head,0,.154,-.073,.21,.165,.105,'#342d29');
 if(longHair){oval(head,0,.06,-.094,.208,.225,.083,'#352c29');oval(head,.028,.003,-.129,.11,.11,.09,'#352c29')}
 for(let side of [-1,1]){
  let hip=joint(pelvis,side*.086,0,0),knee=joint(hip,0,-.418,.004);
  tailored(hip,0,-.435,0,[[0,.069,.075],[.11,.08,.096],[.25,.096,.112],[.39,.101,.117],[.448,.086,.10]],cloth);
  tailored(knee,0,-.394,0,[[0,.062,.063],[.09,.064,.066],[.26,.078,.081],[.39,.071,.075]],cloth);
  const shoe=joint(knee,0,-.397,0);shoes.push(shoe);
  oval(shoe,0,0,.048,.154,.123,.269,'#4c4137');
  oval(shoe,0,-.024,.103,.154,.085,.179,'#665445');
  sculpt(shoe,cube,0,-.052,.039,.143,.028,.234,'#b9ac91');
  let shoulder=joint(torso,side*.205,.412,.003),elbow=joint(shoulder,side*.019,-.26,.006);
  tailored(shoulder,0,-.268,0,[[0,.047,.05],[.09,.057,.061],[.19,.068,.075],[.252,.068,.068]],skin);
  tailored(shoulder,0,-.165,0,[[0,.068,.069],[.102,.079,.083],[.182,.07,.069],[.214,.031,.042]],shirt);
  tailored(elbow,0,-.213,0,[[0,.033,.039],[.075,.04,.049],[.163,.051,.057],[.219,.047,.049]],skin);
  oval(elbow,0,-.242,.015,.071,.106,.054,skin);
  legs.push([hip,knee]);arms.push([shoulder,elbow]);
 }
 if(id%3===2){tailored(torso,0,-.21,0,[[0,.23,.155],[.12,.199,.147],[.25,.184,.128]],shirt)}
 else{sculpt(torso,cube,.075,.315,.133,.079,.075,.012,shirt);for(let j=0;j<4;j++)oval(torso,0,.2+j*.072,.138,.012,.012,.012,'#cfbc9e')}
 if(id%6===1){
  for(let side of [-1,1]){oval(head,side*.049,.151,.124,.083,.042,.011,'#554c40');sculpt(head,cube,side*.095,.15,.074,.008,.008,.085,'#554c40')}
  sculpt(head,cube,0,.157,.126,.031,.008,.008,'#695844')
 }
 if(id%6===4){
  tailored(torso,0,.035,-.115,[[0,.109,.047],[.035,.15,.077],[.241,.145,.079],[.31,.115,.052]],'#71584b');
  for(let side of [-1,1])sculpt(torso,cube,side*.123,.308,.102,.031,.296,.019,'#725e50',0,0,side*.12)
 }
 if(id%6===3){
  tailored(torso,0,-.08,0,[[0,.201,.145],[.09,.19,.14],[.29,.17,.13]],shirt);
  sculpt(torso,cube,.072,.30,.136,.073,.37,.018,'#c7ae83',0,0,-.36);
 }
 if(!id){
  tailored(head,0,.175,-.014,[[0,.111,.111],[.034,.128,.132],[.091,.113,.115],[.115,.071,.068]],'#332d28');
  for(let j=0;j<7;j++){let a=j*.86;oval(head,.089*Math.sin(a),.214+.018*Math.sin(a*2),-.022+.081*Math.cos(a),.089,.099,.075,j%2?'#3c332b':'#463a30',-.25)}
  tailored(torso,0,-.012,0,[[0,.185,.13],[.043,.19,.135],[.075,.185,.130]],'#4c7477');
  sculpt(torso,cube,0,.39,-.136,.30,.017,.010,'#477176');
  oval(torso,.1,.107,-.135,.21,.22,.095,'#796449');sculpt(torso,cube,.035,.29,-.125,.028,.42,.02,'#705a41',0,0,-.48);sculpt(torso,cube,-.034,.29,.132,.029,.42,.019,'#725c43',0,0,.48)}
 for(let side of [-1,1])sculpt(torso,cube,side*.051,.476,.078,.074,.061,.024,shirt,.22,0,side*.52);
 bindPerson(g);
 g.position.set(x,.13,z);g.scale.setScalar(!id?1:.94+(id%5)*.025);g.traverse(m=>{m.castShadow=true;m.receiveShadow=true});scene.add(g);
 const gait=!id?plantedGait(g,legs,shoes,pelvis,torso,head,arms):null;
 return {g,gait,ride(){if(gait)gait.reset();shoes.forEach(s=>s.rotation.set(0,0,0));torso.rotation.x=.12;legs.forEach(([h,k])=>{h.rotation.x=-1;k.rotation.x=1.24});arms.forEach(([s,e])=>{s.rotation.x=-.8;e.rotation.x=-.48})},animate(t,strength){
  legs.forEach(([h,k],i)=>{let phase=t+i*Math.PI;h.rotation.x=Math.sin(phase)*strength;k.rotation.x=.045+Math.max(0,-Math.cos(phase))*.99*strength});
  arms.forEach(([s,e],i)=>{s.rotation.x=-Math.sin(t+i*Math.PI)*strength*.73;e.rotation.x=-.16-strength*.32});torso.rotation.x=strength*.07;torso.rotation.y=Math.sin(t)*strength*.085;head.rotation.y=-torso.rotation.y*.62+Math.sin(t*.19+id)*strength*.19;head.rotation.z=Math.sin(t*.51)*strength*.025;g.position.y=.095+Math.abs(Math.cos(t))*.035*strength
 }}
}

function coach(x,z,a,delivery=false){
 const vehicle=car(x,z,a,'#c8964b',true),body=vehicle.body;
 body.clear();
 const b=(...args)=>sculpt(body,cube,...args);
 b(0,.72,0,2.18,.83,6.65,'#a65d39');b(0,1.77,0,2.14,1.45,6.55,'#efe1b9');
 for(let side of [-1,1]){
  for(let j=0;j<(delivery?1:7);j++){let zz=2.64-j*.87;b(side*1.078,1.96,zz,.044,.84,.76,'#48616a');b(side*1.108,2.03,zz,.024,.034,.74,'#b8b6a4')}
  b(side*1.087,1.33,0,.042,.12,6.52,'#355957');b(side*1.1,.55,0,.044,.09,6.42,'#d1c9b2');
 }
 b(0,1.99,3.29,1.92,.84,.06,'#4a6570');b(0,2.45,0,2.26,.19,6.79,delivery?'#766750':'#aa6940');b(0,1.98,3.35,.06,.83,.06,'#e6d8b1');
 b(0,.82,3.34,.92,.4,.06,'#394849');for(let j=0;j<4;j++)b(0,.7+j*.079,3.38,.87,.025,.026,'#c7bca1');
 for(let side of [-1,1]){b(side*.77,.89,3.34,.37,.23,.06,'#ffedbf');b(side*.81,.82,-3.35,.27,.22,.06,'#b6422e')}
 bake(body);vehicle.brakes=[];vehicle.wheels.forEach(w=>{w.position.x*=1.12;w.position.z*=1.62;w.scale.setScalar(1.14)});
 Object.assign(vehicle,{name:delivery?'Market Carrier':'Panaji Minibus',halfLength:3.35,halfWidth:1.1,profile:{top:22,pull:6.4,turn:.41}});
 return vehicle;
}
function twoWheeler(x,z,a,motorcycle){
 let vehicle=car(x,z,a,'#485c53');vehicle.body.clear();
 for(let wheel of vehicle.wheels)vehicle.g.remove(wheel);vehicle.wheels=[];
 let body=vehicle.body,colour=motorcycle?'#874a36':'#689d99',b=(...args)=>sculpt(body,cube,...args),e=(...args)=>sculpt(body,sphere,...args);
 for(let zz of [-.75,.78]){
  let pivot=new T.Group(),wheel=new T.Group();sculpt(wheel,cylinder,0,0,0,.57,.13,.57,'#292e2d',0,0,Math.PI/2);sculpt(wheel,cylinder,0,0,0,.36,.145,.36,'#b8b8a9',0,0,Math.PI/2);bake(wheel);pivot.position.set(0,.31,zz);pivot.add(wheel);vehicle.g.add(pivot);vehicle.wheels.push(pivot)
 }
 e(0,.55,-.35,.58,.62,.93,colour);b(0,.77,-.29,.46,.16,.77,'#493e35');b(0,.37,.22,.44,.1,.77,'#49524d');b(0,.73,.58,.35,.84,.15,colour,.20);b(0,1.07,.6,.68,.07,.09,'#586663');e(0,1.08,.68,.25,.22,.18,'#fff0c8');if(motorcycle)e(0,.77,.14,.47,.38,.55,colour);
 for(const side of [-1,1]){
  b(side*.105,.55,.73,.048,.50,.05,'#737e78',-.17);
  b(side*.20,.48,-.56,.051,.33,.058,'#6a756d',.39);
  e(side*.28,.59,-.44,.13,.27,.65,colour);
  b(side*.35,1.08,.60,.15,.056,.06,'#363a34');
  b(side*.27,1.22,.61,.029,.28,.028,'#9daba6',0,0,-side*.26);
  e(side*.31,1.36,.60,.14,.098,.07,'#545e58');
 }
 e(0,.60,.78,.31,.12,.54,colour);e(0,1.09,.59,.38,.22,.21,colour);
 e(0,1.09,.707,.257,.15,.044,'#e9ddbc');
 e(0,.77,-.43,.46,.12,.74,'#494137');b(0,.60,-.82,.28,.105,.052,'#963f32');
 b(0,.50,-.86,.25,.104,.027,'#dcccab');
 bake(body);Object.assign(vehicle,{brakes:[],name:motorcycle?'Konkan 250':'Bairro Scooter',halfLength:1.04,halfWidth:.35,profile:{top:motorcycle?32:18,pull:motorcycle?11:6,turn:.7},bike:true});
 return vehicle;
}
// Elliptical cross-sections describe cloth and limbs with controlled silhouettes.
function tailored(parent,x,y,z,rings,c){
 let v=[],ix=[];for(let i=0;i<rings.length;i++){const [h,w,d]=rings[i];for(let n=0;n<12;n++){let a=n*Math.PI/6;v.push(Math.sin(a)*w,h,Math.cos(a)*d);if(i){let k=i*12+n,q=i*12+(n+1)%12;ix.push(k-12,q-12,k,q-12,q,k)}}}
 let m=new T.Mesh(mesh(v,ix),new T.MeshStandardMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);parent.add(m);
}

function plantedGait(g,legs,shoes,pelvis,torso,head,arms){
 const feet=legs.map(()=>({x:0,z:0,fromX:0,fromZ:0,toX:0,toZ:0,swing:false}));
 let phase=0,weight=0,ready=false;
 function pose(dx,dz,dt,jump){
  const p=g.position,s=Math.sin(g.rotation.y),c=Math.cos(g.rotation.y),dist=Math.hypot(dx,dz),speed=dist/dt;
  const run=T.MathUtils.smoothstep(speed,2.1,4.6),stride=1.40+run*.84,stance=.54-run*.20;
  const vx=dist>1e-6?dx/dist:s,vz=dist>1e-6?dz/dist:c;
  weight=T.MathUtils.damp(weight,Math.min(1,speed/.85),9,dt);
  phase+=dist/stride;
  const bob=-(.016+.021*run)*weight*Math.cos(phase*Math.PI*4),lift=(.080+.17*run)*weight;
  pelvis.position.y=.835+bob-.037*weight;torso.rotation.set(.028+.105*run,.11*weight*Math.sin(phase*Math.PI*2),.024*weight*Math.cos(phase*Math.PI*2));
  head.rotation.y=-torso.rotation.y*.7;head.rotation.x=-torso.rotation.x*.58;
  for(let i=0;i<2;i++){
   const [hip,knee]=legs[i],foot=feet[i],side=hip.position.x,hx=p.x+c*side,hz=p.z-s*side;
   const cycle=(phase+i*.5)%1,swing=cycle>stance,progress=Math.max(0,(cycle-stance)/(1-stance));
   if(!ready||Math.hypot(foot.x-hx,foot.z-hz)>2.3){foot.x=hx;foot.z=hz;foot.swing=false}
   if(swing&&!foot.swing||!ready){
    foot.fromX=foot.x;foot.fromZ=foot.z;
    foot.toX=hx+s*stride*.24;foot.toZ=hz+c*stride*.24
   }
   if(swing&&dist>.00001){
    const ease=progress*progress*(3-2*progress);
    // The body travels another half stride during swing.
    foot.toX=hx+vx*stride*(stance*.5+(1-progress)*(1-stance));
    foot.toZ=hz+vz*stride*(stance*.5+(1-progress)*(1-stance));
    foot.x=T.MathUtils.lerp(foot.fromX,foot.toX,ease);foot.z=T.MathUtils.lerp(foot.fromZ,foot.toZ,ease)
   }
   if(weight<.55){foot.x=T.MathUtils.damp(foot.x,hx,9,dt);foot.z=T.MathUtils.damp(foot.z,hz,9,dt)}
   foot.swing=swing;
   const forward=(foot.x-hx)*s+(foot.z-hz)*c,across=(foot.x-hx)*c-(foot.z-hz)*s;

   const ground=contactSurface(foot.x,foot.z),ankle=ground+.071+lift*Math.sin(progress*Math.PI)+jump;
   const down=g.position.y+pelvis.position.y-ankle,r=T.MathUtils.clamp(Math.hypot(down,forward),.33,.8145);
   hip.rotation.x=-Math.atan2(forward,down)-Math.acos(T.MathUtils.clamp((.418**2+r*r-.397**2)/(.836*r),-1,1));
   knee.rotation.x=Math.PI-Math.acos(T.MathUtils.clamp((.418**2+.397**2-r*r)/(2*.418*.397),-1,1));
   hip.rotation.z=Math.atan2(across,down);shoes[i].rotation.set(-hip.rotation.x-knee.rotation.x+.18*weight*Math.sin(progress*Math.PI*2),0,-hip.rotation.z);
   const [shoulder,elbow]=arms[i];shoulder.rotation.x=(.37+.31*run)*weight*Math.cos(cycle*Math.PI*2);elbow.rotation.x=-.19-.79*run-.09*weight
  }
  ready=true
 }
 return {pose,reset(){ready=false;phase=weight=0}}
}
