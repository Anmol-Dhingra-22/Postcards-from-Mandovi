"use strict";
let buildingDatum=null;
let seed=1711;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296), pick=a=>a[Math.floor(rand()*a.length)];
const scene=new T.Scene(), groups=new Map(), solids=[], roads=[], sites=[];
const geometries=new Map(), dummy=new T.Object3D(), material=new T.MeshStandardMaterial({roughness:.86,envMapIntensity:.35,side:T.DoubleSide});
// A shared repeatable grain adds limewash, asphalt aggregate and paving joints
// in world space, so longer blocks retain the same texel density as short ones.
const grain=new Uint8Array(128*128*4);for(let i=0;i<grain.length;i+=4){let n=80+Math.random()*150;grain[i]=grain[i+1]=grain[i+2]=n;grain[i+3]=255}
const grainMap=new T.DataTexture(grain,128,128);grainMap.wrapS=grainMap.wrapT=T.RepeatWrapping;grainMap.generateMipmaps=true;grainMap.minFilter=T.LinearMipMapLinearFilter;grainMap.magFilter=T.LinearFilter;grainMap.needsUpdate=true;
const asphaltMap=new T.TextureLoader().load(roadPhotograph);
asphaltMap.wrapS=asphaltMap.wrapT=T.RepeatWrapping;asphaltMap.anisotropy=4;
const surfaceWeather={value:0},windowGlow={value:0};
// The instance carries its surface independently of tint. Shared geometry and
// spatial batches therefore survive a change of paint, rain or time of day.
const Surface=Object.freeze({plain:0,asphalt:1,lime:2,laterite:3,tile:4,wood:5,glass:6,metal:7,paving:8,covered:9,gutter:10,leaf:11,canvas:12,litGlass:13});
const pigment=(kind,tint)=>({kind,tint});
const air={sun:{value:new T.Vector3(-.65,.68,-.34).normalize()},sunColor:{value:new T.Color()},cloud:{value:0},time:{value:0},day:{value:1},pools:{value:0}};
material.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,{roadImage:{value:asphaltMap},fineGrain:{value:grainMap},film:surfaceWeather,pooled:air.pools,dusk:windowGlow,breeze:air.time,squall:air.cloud,dayFill:air.day});
 shader.vertexShader='attribute vec2 surfaceData; varying vec2 surfaceId; varying vec3 worldArt,localArt,faceArt; uniform float breeze,squall;\n'+shader.vertexShader.replace('#include <project_vertex>',`
 surfaceId=surfaceData;
 worldArt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 faceArt=normalize(mat3(instanceMatrix)*normal);
 localArt=(instanceMatrix*vec4(transformed,0.)).xyz;
 if(surfaceId.x==11. || surfaceId.x==12.){
  float sway=sin(breeze*1.7+worldArt.z*.53+worldArt.x*.21)*(.018+squall*.045);
  transformed.x+=sway*clamp(position.y+.55,0.,1.)/max(.3,length(instanceMatrix[0].xyz));
 }
 #include <project_vertex>`);
 shader.fragmentShader='varying vec2 surfaceId; varying vec3 worldArt,localArt,faceArt; uniform sampler2D roadImage,fineGrain; uniform float film,pooled,dusk,dayFill;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float kind=surfaceId.x;
 vec2 uvM=abs(faceArt.y)>.65?worldArt.xz:vec2(abs(faceArt.x)>.72?worldArt.z:worldArt.x,worldArt.y);
 float grit=texture2D(fineGrain,uvM*.65).r-.60;
 float mottle=texture2D(fineGrain,uvM*.008).r-.60;
 float liquid=film;
 if(kind==1.){
  float asphalt=texture2D(roadImage,uvM*.19).r;
  liquid*=smoothstep(-.33,.25,mottle+grit*.13);
  diffuseColor.rgb*=mix(.49,1.5,asphalt)*mix(1.,.49,liquid);
 }else if(kind==2.){
  float splash=1.-smoothstep(.18,.88+2.*mottle,worldArt.y-surfaceId.y);
  float drip=texture2D(fineGrain,uvM*vec2(.056,.003)).r;
  float seep=texture2D(fineGrain,uvM*vec2(.029,.0035)).r;
  diffuseColor.rgb*=1.+grit*.23+mottle*.45-splash*(.13+.42*drip);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.76,.79,.68),smoothstep(.56,.84,seep)*(.48+.32*film));
  diffuseColor.rgb*=1.-film*.08;
 }else if(kind==3. || kind==8. || kind==9.){
  vec2 tile=uvM/(kind==3.?vec2(.51,.235):vec2(.65,.46));
  tile.x+=mod(floor(tile.y),2.)*.5;
  vec2 d=(.5-abs(fract(tile)-.5))/max(fwidth(tile),vec2(.004));
  float joint=1.-smoothstep(.2,1.25,min(d.x,d.y));
  liquid*=kind==9.?.10:.76;
  diffuseColor.rgb*=(1.-joint*.28+grit*(kind==3.?.61:.22)+mottle*.39)*mix(1.,.65,liquid);
 }else if(kind==4.){
  float flute=sin(uvM.x*27.+uvM.y*11.);
  diffuseColor.rgb*=1.+grit*.22+mottle*.36+.065*flute/(1.+length(fwidth(uvM))*18.);
 }else if(kind==5.){
  diffuseColor.rgb*=.87+.23*texture2D(fineGrain,uvM*vec2(.21,.009)).r;
 }else if(kind==10.){
  liquid=pooled*clamp(.77+mottle,0.,1.);
  diffuseColor.rgb*=mix(.87,.32,liquid);
 }else if(kind!=6. && kind!=13.)diffuseColor.rgb*=1.+grit*.14;
 `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 if(kind==1.||kind==8.||kind==9.||kind==10.)roughnessFactor=mix(.91,.115,liquid);
 else if(kind==6.||kind==13.)roughnessFactor=.18;
 else if(kind==7.)roughnessFactor=.38;
 else if(kind==4.)roughnessFactor=mix(.71,.38,film);
 else if(kind==2.||kind==3.)roughnessFactor=.94;
 `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 if(kind==1.||kind==3.||kind==2.){
  float relief=grit*(kind==3.?.005:.0017);
  vec3 qx=dFdx(vViewPosition),qy=dFdy(vViewPosition);
  vec3 sx=cross(qy,normal),sy=cross(normal,qx);
  float det=dot(qx,sx);
  normal=normalize(normal-sign(det)*(dFdx(relief)*sx+dFdy(relief)*sy)/max(abs(det),.0001));
 }`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 if(kind==13.)totalEmissiveRadiance+=vec3(1.15,.57,.21)*dusk;
 `).replace('#include <opaque_fragment>',`if((kind==1. || kind==8. || kind==10.) && liquid>.01){
   float grazing=pow(1.-abs(dot(normal,normalize(vViewPosition))),4.);
   outgoingLight+=vec3(.19,.27,.30)*(.08+.92*dayFill)*grazing*liquid;
 }
 #include <opaque_fragment>`);
 // The edge of the local shadow map crosses the deck during the drive.
 // Blend the outer strip into the distant ambient shading.
 shader.fragmentShader=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',
  T.ShaderChunk.shadowmap_pars_fragment.replace('return shadow;',`
   vec2 border=min(shadowCoord.xy,1.-shadowCoord.xy);
   return mix(1.,shadow,smoothstep(0.,.115,min(border.x,border.y)));
  `));
};
function geom(key,fn){if(!geometries.has(key))geometries.set(key,fn());return geometries.get(key)}
function part(g,x,y,z,w,h,d,color,rx=0,ry=0,rz=0,parent=null){
 dummy.position.set(x,y+(parent?0:(buildingDatum??groundHeight(x,z))),z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();
 if(parent){let m=new T.Mesh(g,new T.MeshStandardMaterial({color:color.tint??color,roughness:.57}));m.applyMatrix4(dummy.matrix);parent.add(m);return m}
 // Paint, paving and flush joints receive light but add nothing to the depth pass.
 const flat=g===cube&&h<.16&&y<.34&&Math.abs(rx)+Math.abs(rz)<.04;
 const casts=!flat&&color.kind!==Surface.asphalt&&color.kind!==Surface.paving&&color.kind!==Surface.gutter&&color.kind!==Surface.covered;
 let k=g.uuid+':'+Math.floor(x/60)+':'+Math.floor(z/60)+':'+Number(casts);
 if(!groups.has(k))groups.set(k,{g,casts,a:[]});groups.get(k).a.push([dummy.matrix.clone(),new T.Color(color.tint??color),color.kind??Surface.plain,buildingDatum??groundHeight(x,z)]);
}
function finish(){
 for(const {g,a,casts} of groups.values()){
  const batch=new T.BufferGeometry();
  batch.setIndex(g.index);
  for(const [name,attr] of Object.entries(g.attributes))batch.setAttribute(name,attr);
  batch.setAttribute('surfaceData',new T.InstancedBufferAttribute(new Float32Array(a.flatMap(entry=>entry.slice(2))),2));
  const m=new T.InstancedMesh(batch,g===streetLeaves.geo?streetLeaves.mat:material,a.length);
  a.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)});
  m.computeBoundingBox();if(m.boundingBox.min.z< -65 && m.boundingBox.max.z> -470)m.layers.enable(1);m.castShadow=casts;m.receiveShadow=true;scene.add(m)
 }
 groups.clear()
}
const cube=geom('box',()=>new T.BoxGeometry()),sphere=geom('ball',()=>new T.SphereGeometry(.5,12,9)),cylinder=geom('cyl',()=>new T.CylinderGeometry(.5,.56,1,12));
const box=(...a)=>part(cube,...a),ball=(...a)=>part(sphere,...a),pole=(...a)=>part(cylinder,...a);
function beam(a,b,r,c){let v=new T.Vector3(...b).sub(new T.Vector3(...a)),rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()),'YXZ');pole((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,v.length(),r,c,rot.x,rot.y,rot.z)}
function mesh(pos,idx,colors){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g}
function sign(label,x,y,z,w,h,angle,bg='#294842'){let cv=document.createElement('canvas');cv.width=512;cv.height=96;let c=cv.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,512,96);c.strokeStyle='#e1ca9b';c.lineWidth=3;c.strokeRect(6,6,500,84);c.fillStyle='#fff0ce';c.font='bold 49px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(label,256,49,475);let tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx}));m.position.set(x,y+(buildingDatum??groundHeight(x,z)),z);m.rotation.y=angle;scene.add(m)}
function collider(x,z,w,d,a=0){solids.push({x,z,w:w/2,d:d/2,c:Math.cos(a),s:Math.sin(a)})}
