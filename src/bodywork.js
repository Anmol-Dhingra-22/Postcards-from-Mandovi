"use strict";
// Continuous transverse sections give the doors a shoulder, the bonnet a crown
// and the fenders real wheel openings. All dimensions are in metres.
function bodywork(group,type,colour){
 const estate=type==='estate',sport=type==='sport';
 const surface=(geometry,material)=>{const m=new T.Mesh(geometry,material);group.add(m);return m};
 const enamel=new T.MeshPhysicalMaterial({color:colour,metalness:.48,roughness:.24,clearcoat:1,clearcoatRoughness:.13,side:T.DoubleSide});
 const glass=new T.MeshPhysicalMaterial({color:'#486575',metalness:.14,roughness:.18,clearcoat:1,transparent:estate,opacity:estate?.58:1,depthWrite:!estate,side:T.FrontSide});
 streetReflection(enamel,.32);streetReflection(glass,.68);
 function loft(start,end,section,mat,n=64){
  let v=[],ix=[],stride=0;
  for(let i=0;i<=n;i++){let z=start+(end-start)*i/n,points=section(z);stride=points.length;
   points.forEach(([x,y],j)=>{v.push(x,y,z);if(i){let k=i*stride+j,next=i*stride+(j+1)%stride;ix.push(k-stride,k,next,next,next-stride,k-stride)}})}
  for(let endIndex of [0,n*stride])for(let j=1;j<stride-1;j++)ix.push(endIndex,endIndex+j,endIndex+j+1);
  return surface(mesh(v,ix),mat)
 }
 function contour(z){
  let t=z/2.18,w=.938-.145*Math.pow(Math.abs(t),5);
  let h=1.015+.045*Math.cos(z*1.4)-.15*Math.pow(Math.abs(t),4)+.038*Math.exp(-((z-1.3)**2)/.21);
  let dz=Math.min(Math.abs(z+1.34),Math.abs(z-1.28)),arch=dz<.455?.385+Math.sqrt(.455**2-dz**2):.355;
  let half=[[0,h+.049],[w*.54,h+.038],[w*.83,h+.022],[w*.94,h],[w*.99,h-.04],[w,h-.088],[w*.989,Math.max(arch+.027,h-.24)],[w*.962,arch],[w*.79,arch-.01],[w*.77,.33],[0,.33]];
  return [...half,...half.slice(1,-1).reverse().map(([x,y])=>[-x,y])]
 }
 const panels=loft(-2.18,2.13,contour,enamel);
 let rear=estate?-1.89:sport?-1.64:-1.53,front=1.06,top=estate?1.77:sport?1.48:1.62;
 const roofH=z=>Math.min(T.MathUtils.smoothstep(z,rear,rear+(estate?.33:.76)),1-T.MathUtils.smoothstep(z,.12,front));
 function cabin(z){let q=roofH(z),h=1.012+(top-1.012)*q,w=.806-.175*q;
  return [[0,h+.055],[w*.74,h+.041],[w,h],[w+.036,h-.035],[.818,1.012],[-.818,1.012],[-w-.036,h-.035],[-w,h],[-w*.74,h+.041]]}
 const glazing=loft(rear,front,cabin,glass,46);
 function tube(points,radius,mat){let path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return surface(new T.TubeGeometry(path,Math.max(10,points.length*2),radius,6,false),mat)}
 const trim=new T.MeshStandardMaterial({color:'#263334'});
 const details=[panels,glazing];let roofRear=rear+(estate?.33:.76);
 const roof=loft(roofRear,.12,z=>{let h=top+.025;return [[-.64,h],[-.5,h+.07],[0,h+.084],[.5,h+.07],[.64,h],[.56,h-.01],[-.56,h-.01]]},enamel,8);details.push(roof);
 for(let s of [-1,1]){
  for(let [lo,hi] of [[rear,roofRear],[.12,front]]){let pts=[];for(let j=0;j<=9;j++){let z=lo+(hi-lo)*j/9,q=roofH(z);pts.push([s*(.806-.175*q),1.025+(top-1.012)*q,z])}details.push(tube(pts,estate&&lo===rear?.055:.032,enamel))}
  if(estate)details.push(tube([[s*.819,1.017,-1.17],[s*.667,top-.035,-1.19]],.041,enamel));
  details.push(tube([[s*.821,1.016,-.4],[s*.66,top,-.4]],.046,trim));
  for(let z of [-1.34,1.28]){let pts=[];for(let j=0;j<=18;j++){let t=Math.PI*j/18;pts.push([s*.919,.382+.45*Math.sin(t),z+.45*Math.cos(t)])}details.push(tube(pts,.026,enamel))}
 }
 // All lofts and tubes are already expressed in chassis coordinates.
 const grouped=new Map();
 for(const piece of details){
  if(!grouped.has(piece.material))grouped.set(piece.material,[]);
  grouped.get(piece.material).push(piece)
 }
 const result=[];
 for(const pieces of grouped.values()){
  const first=pieces[0];result.push(first);if(pieces.length===1)continue;
  const vertices=[],normals=[],indices=[];
  for(const piece of pieces){
   const geo=piece.geometry,offset=vertices.length/3;
   for(const v of geo.attributes.position.array)vertices.push(v);
   for(const n of geo.attributes.normal.array)normals.push(n);
   for(const n of geo.index.array)indices.push(offset+n);
   geo.dispose();if(piece!==first)piece.removeFromParent()
  }
  const merged=new T.BufferGeometry();
  merged.setAttribute('position',new T.Float32BufferAttribute(vertices,3));merged.setAttribute('normal',new T.Float32BufferAttribute(normals,3));merged.setIndex(indices);first.geometry=merged
 }
 return result
}

// A few nearby façade planes supply directional colour and window bands to
// moving bodywork. The reflected ray is evaluated per pixel in world space.
const carFacades=Array.from({length:4},()=>new T.Vector4(0,-2000,0,1));
const carWalls=Array.from({length:4},()=>new T.Vector4());
const carTints=Array.from({length:4},()=>new T.Color());
let lastProbeX=Infinity,lastProbeZ=Infinity;
function sampleCarDistrict(x,z){
 if(Math.hypot(x-lastProbeX,z-lastProbeZ)<3)return;
 lastProbeX=x;lastProbeZ=z;
 const near=residentialLots.map(l=>({l,d:(l.x-x)**2+(l.z-z)**2})).filter(e=>e.d<58**2).sort((a,b)=>a.d-b.d);
 for(let i=0;i<4;i++){
  const l=near[i]?.l;if(!l){carWalls[i].set(0,0,0,0);continue}
  const s=Math.sin(l.angle),c=Math.cos(l.angle),h=groundHeight(l.x,l.z);
  carFacades[i].set(l.x+s*(l.depth-2.8)/2,l.z+c*(l.depth-2.8)/2,s,c);
  carWalls[i].set(l.width*.5,h,h+(l.wallHeight||5),1);carTints[i].set(l.tint||'#cba789')
 }
}
function streetReflection(mat,amount){
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{wallPlanes:{value:carFacades},wallBounds:{value:carWalls},wallColors:{value:carTints},airDay:air.day,overcast:air.cloud,solar:air.sun,solarTint:air.sunColor});
  shader.vertexShader='varying vec3 bodyWorld;\n'+shader.vertexShader.replace('#include <project_vertex>','bodyWorld=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
  shader.fragmentShader='varying vec3 bodyWorld;uniform vec4 wallPlanes[4],wallBounds[4];uniform vec3 wallColors[4],solar,solarTint;uniform float airDay,overcast;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 eye=normalize(cameraPosition-bodyWorld);
   vec3 normW=inverseTransformDirection(normal,viewMatrix);
   vec3 ray=reflect(-eye,normW);
   vec3 sky=mix(vec3(.74,.85,.88),vec3(.11,.38,.72),smoothstep(-.04,.82,ray.y));
   sky=mix(sky,vec3(.35,.41,.44),overcast*.8);
   vec3 env=mix(vec3(.16,.16,.135),sky,smoothstep(-.12,.09,ray.y));
   float best=90.;
   for(int i=0;i<4;i++){
    vec4 plane=wallPlanes[i],bounds=wallBounds[i];float den=dot(ray.xz,plane.zw);
    if(bounds.w>0. && den<-.035){
     float t=dot(plane.xy-bodyWorld.xz,plane.zw)/den;
     vec3 hit=bodyWorld+ray*t;float u=dot(hit.xz-plane.xy,vec2(plane.w,-plane.z));
     if(t>.01 && t<best && abs(u)<bounds.x && hit.y>bounds.y && hit.y<bounds.z){
      best=t;vec2 pane=abs(fract(vec2(u/2.8,(hit.y-bounds.y)/3.2))-.5);
      float glazing=1.-smoothstep(.19,.29,max(pane.x,pane.y));
      env=mix(wallColors[i]*(.58+.65*max(dot(plane.zw,solar.xz),0.)),vec3(.18,.24,.24),glazing);
     }
    }
   }
   env=env*(.10+.9*airDay)+solarTint*pow(max(dot(ray,solar),0.),125.)*2.4*airDay*(1.-overcast);
   float fresnel=pow(1.-max(0.,dot(normW,eye)),3.);
   outgoingLight=mix(outgoingLight,env,${amount.toFixed(2)}*(.52+.48*fresnel));
   #include <opaque_fragment>`)
 };
 mat.customProgramCacheKey=()=>String(amount)
}
