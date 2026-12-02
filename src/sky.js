"use strict";
function atmosphere(){
 const uniforms={time:air.time,light:air.day,wet:air.cloud,sunDir:air.sun,sunTint:air.sunColor};
 const skyCode=`
 uniform float time,light,wet;
 uniform vec3 sunDir,sunTint;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 float fb(vec2 p){return .54*noise(p)+.27*noise(p*2.08)+.13*noise(p*4.32)+.06*noise(p*8.7);}
 vec3 skyRadiance(vec3 dir){
  float h=max(.0,dir.y),s=max(.0,dot(dir,sunDir)),low=1.-smoothstep(.04,.54,sunDir.y);
  vec3 horizon=mix(vec3(.45,.79,1.14),vec3(1.63,.68,.31),low*(.34+.66*pow(s,3.)));
  vec3 sky=mix(horizon,vec3(.021,.209,.71),pow(h,.28));
  vec2 p=dir.xz/(h+.17)*2.1+vec2(-time*.005,time*.0016);
  float shape=fb(p),cover=smoothstep(.58-wet*.34,.75-wet*.38,shape);
  vec3 cloud=mix(vec3(.59,.72,.83),vec3(1.42,1.48,1.46),smoothstep(.50,.80,shape));
  sky=mix(sky,cloud,cover*smoothstep(-.08,.1,h));
  sky=mix(sky,vec3(.14,.19,.215)+vec3(.20,.22,.22)*shape,wet*(.57+.4*cover));
  sky=mix(vec3(.009,.016,.036)*(1.+h),sky,light);
  sky+=sunTint*(pow(s,26.)*.34+pow(s,170.)*.5+smoothstep(.99952,.99994,s)*8.)*(1.-wet*.94)*smoothstep(-.09,.045,sunDir.y);
  return sky;
 }`;
 const output='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
 const sky=new T.Mesh(new T.SphereGeometry(740,40,20),new T.ShaderMaterial({
  uniforms,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 v;'+skyCode+'void main(){gl_FragColor=vec4(skyRadiance(normalize(v)),1.);'+output+'}'
 }));
 sky.renderOrder=3;scene.add(sky);
 const waterLevel=-1.57;
 const riverUniforms={...uniforms,creek:{value:0},launch:{value:new T.Vector4()}};
 const waterMat=new T.ShaderMaterial({uniforms:riverUniforms,vertexShader:`varying vec3 wp;
 void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:`varying vec3 wp;uniform float creek,light,wet,time;uniform vec3 sunDir,sunTint;uniform vec4 launch;
 void main(){
  vec2 p=wp.xz;vec3 eye=normalize(cameraPosition-wp);
  float drift=time*(1.-.59*creek),wave=sin(p.x*.46+p.y*.81-drift)+.46*sin(p.y*1.22+drift*.71);
  vec3 n=normalize(vec3(.022*wave*(1.+.30*wet),1.,.042*wave*(1.+.30*wet)));
  float horizon=pow(1.-abs(dot(n,eye)),3.);
  vec3 body=mix(vec3(.039,.21,.237),vec3(.064,.15,.117),creek);
  vec3 c=mix(body,vec3(.29,.53,.63),horizon*.64)+.012*wave;
  c=mix(c,vec3(.12,.22,.24),wet*.52)*(.10+.9*light);
  c+=sunTint*pow(max(0.,dot(reflect(-eye,n),sunDir)),95.)*.49*(1.-wet)*light;
  vec2 delta=p-launch.xy;float behind=-dot(delta,launch.zw)-4.5,side=abs(dot(delta,vec2(-launch.w,launch.z)));
  float wake=(1.-smoothstep(.15,1.15,abs(side-(1.5+max(0.,behind)*.22))))*smoothstep(-1.,2.,behind)*(1.-smoothstep(1.,32.,behind));
  c+=vec3(.44,.55,.49)*wake*(.58+.15*wave)*light;
  gl_FragColor=vec4(c,1.);`+output+'}'});
 const water=new T.Mesh(new T.PlaneGeometry(2100,2100),waterMat);water.rotation.x=-Math.PI/2;water.position.y=waterLevel;water.renderOrder=2;scene.add(water);
 const vertices=[],indices=[];
 for(let i=0;i<=80;i++){const z=-76+2*i,x=creekX(z),w=creekWidth(z)*.96,level=waterLevel+1.05*T.MathUtils.smoothstep(z,-76,-53);
  vertices.push(x-w,level,z,x+w,level,z);if(i){let n=i*2;indices.push(n-2,n,n-1,n-1,n,n+1)}
 }
 const channelMat=new T.ShaderMaterial({vertexShader:waterMat.vertexShader,fragmentShader:waterMat.fragmentShader,uniforms:{...riverUniforms,creek:{value:1}}});scene.add(new T.Mesh(mesh(vertices,indices),channelMat));
 return {refresh(renderer,camera){
  sky.position.copy(camera.position);
  const boat=ferries[0];if(boat)riverUniforms.launch.value.set(boat.position.x,boat.position.z,Math.sin(boat.rotation.y),Math.cos(boat.rotation.y))
 }}
}
