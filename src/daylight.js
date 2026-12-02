"use strict";
const shadowCentre=new T.Vector3(),shadowRight=new T.Vector3(),shadowUp=new T.Vector3(),vertical=new T.Vector3(0,1,0);
let lastShadow=-1,lastPhase=-1;
function cityLight(dt,p){
 const phase=solarTime()*Math.PI/440,alt=Math.cos(phase),day=T.MathUtils.smoothstep(alt,-.29,.40);
 const cloud=air.cloud.value=T.MathUtils.damp(air.cloud.value,cloudCover,.62,dt);
 const direction=air.sun.value.set(-.79,.85*alt,-.43+.54*Math.sin(phase)).normalize();
 const warm=1-T.MathUtils.smoothstep(alt,.04,.66);
 sun.color.setRGB(1,.93-.40*warm,.80-.53*warm);
 air.sunColor.value.copy(sun.color);air.day.value=.035+.965*day;air.time.value=time+intro;
 const direct=T.MathUtils.smoothstep(alt,-.035,.22);
 sun.shadow.radius=.92+cloud*2.25;
 sun.castShadow=detail>=0&&direct>.008;
 sun.intensity=direct*(2.55-.44*warm)*(1-.89*cloud);
 hemi.color.setRGB(.70,.83,.99);hemi.groundColor.setRGB(.41,.31,.21);
 hemi.intensity=.14+day*(1.12+cloud*.32);
 const twilight=Math.exp(-Math.pow((alt+.02)/.32,2));
 scene.fog.color.setRGB(.018+day*(.55-.20*cloud)+twilight*.23,.027+day*(.72-.30*cloud)+twilight*.07,.055+day*(.83-.37*cloud));
 scene.fog.density=.00215+.0040*cloud;
 surfaceWeather.value=T.MathUtils.damp(surfaceWeather.value,wet?1:0,wet?.32:.038,dt);
 air.pools.value=T.MathUtils.damp(air.pools.value,wet?1:0,wet?.20:.016,dt);
 windowGlow.value=T.MathUtils.clamp((1-day)*1.32+cloud*.13,0,1);
 const now=time+intro;
 if(now!==lastShadow||phase!==lastPhase||renderer.shadowMap.needsUpdate){
  const span=detail>0?116:96,texel=span/sun.shadow.mapSize.x;
  shadowRight.crossVectors(vertical,direction).normalize();shadowUp.crossVectors(direction,shadowRight);
  shadowCentre.copy(mode==='cover'?camera.position:p);shadowCentre.y+=2;
  const lead=mode==='cover'?20:drive?T.MathUtils.clamp(drive.v*.7,-12,21):9;
  const bearing=drive?drive.g.rotation.y:yaw;
  shadowCentre.x+=Math.sin(bearing)*lead;shadowCentre.z+=Math.cos(bearing)*lead;
  shadowCentre.addScaledVector(shadowRight,Math.round(shadowCentre.dot(shadowRight)/texel)*texel-shadowCentre.dot(shadowRight));
  shadowCentre.addScaledVector(shadowUp,Math.round(shadowCentre.dot(shadowUp)/texel)*texel-shadowCentre.dot(shadowUp));
  sun.target.position.copy(shadowCentre);sun.position.copy(shadowCentre).addScaledVector(direction,86);
  renderer.shadowMap.needsUpdate=true;lastShadow=now;lastPhase=phase
 }
 for(const pool of lightPools){pool.material.opacity=windowGlow.value*windowGlow.value*.70;pool.visible=pool.material.opacity>.006}
 return windowGlow.value
}
function setShadowDetail(){
 renderer.shadowMap.enabled=detail>=0;
 const half=detail>0?58:48;sun.shadow.mapSize.setScalar(detail>0?2048:1536);
 if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 Object.assign(sun.shadow.camera,{left:-half,right:half,top:half,bottom:-half,near:.5,far:164});
 sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true
}
