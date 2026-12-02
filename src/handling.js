"use strict";
function advanceCar(car,throttle,steer,handbrake,boost,dt){
 const {g,profile}=car,p=g.position,old=car.v;
 const grade=(groundHeight(p.x+Math.sin(g.rotation.y),p.z+Math.cos(g.rotation.y))-groundHeight(p.x,p.z));
 const limit=profile.top*(boost?1.43:1);
 const torque=throttle*old<0?16:throttle>0?profile.pull*(boost?1.78:1)*(1-.63*Math.min(1,Math.abs(old)/limit)):5;
 const ceiling=Math.max(limit,old-dt*3.2);
 let v=T.MathUtils.clamp(old+(throttle*torque-grade*5)*dt,-8,ceiling);
 v=Math.sign(v)*Math.max(0,Math.abs(v)-dt*(.35+(boost?.0054:.009)*v*v+(handbrake?13:0)));
 car.steering=T.MathUtils.damp(car.steering,-steer*profile.turn/(1+Math.abs(v)*.062),8,dt);
 const wheelbase=car.bike?1.4:car.halfLength>3?4.15:2.65;
 const grip=(wet?5.7:8.8)/Math.max(2,Math.abs(v));
 const yawRate=T.MathUtils.clamp(v*Math.tan(car.steering)/wheelbase,-grip,grip);
 const yaw=g.rotation.y+yawRate*dt*(handbrake?1.7:1);
 car.bearing+=ang(car.bearing,yaw)*(1-Math.exp(-dt*(handbrake?2.1:wet?5:9)));
 const x=p.x+Math.sin(car.bearing)*v*dt,z=p.z+Math.cos(car.bearing)*v*dt;
 const wall=vehicleSamples(car,x,z,yaw,staticBlocked);
 if(wall){v=-old*.16;car.bearing=g.rotation.y}
 else{
  const hit=moveChassis(car,x,z,yaw,true);
  if(hit)v=contact(car,hit,v)
 }
 car.v=v;
 car.body.rotation.z=T.MathUtils.damp(car.body.rotation.z,car.steering*v*.009,6,dt);
 car.body.rotation.x=T.MathUtils.damp(car.body.rotation.x,T.MathUtils.clamp((v-old)/dt*.005,-.07,.05),6,dt);
 for(const wheel of car.wheels){wheel.rotation.y=wheel.position.z>0?car.steering:0;wheel.children[0].rotation.x+=v*dt/.38}
 car.brakes.forEach(m=>m.material.emissive.setHex(handbrake||throttle*old<0?0xff3311:0x350500));
}

// The rigid chassis follows both axles and both wheel tracks across a grade.
function seatVehicle(car,dt){
 const {position:p,rotation}=car.g;
 const length=car.bike?.76:car.halfLength>3?2.12:1.30*car.g.scale.z;
 const halfTrack=car.bike?0:car.halfLength>3?1:.89*car.g.scale.x;
 const s=Math.sin(rotation.y),c=Math.cos(rotation.y);
 const sample=(forward,side)=>{
  const x=p.x+s*forward+c*side,z=p.z+c*forward-s*side;
  return contactSurface(x,z)
 };
 const fl=sample(length,-halfTrack),fr=sample(length,halfTrack);
 const bl=sample(-length,-halfTrack),br=sample(-length,halfTrack);
 rotation.order='YXZ';
 const pitch=-Math.atan2((fl+fr-bl-br)*.5,2*length),roll=halfTrack?Math.atan2((fr+br-fl-bl)*.5,2*halfTrack):0;
 const height=(fl+fr+bl+br)*.25-(car.bike?.025:car.halfLength>3?.043:.014);
 const blend=dt?1-Math.exp(-dt*23):1;
 rotation.x+=(pitch-rotation.x)*blend;rotation.z+=(roll-rotation.z)*blend;p.y+=(height-p.y)*blend;
}
