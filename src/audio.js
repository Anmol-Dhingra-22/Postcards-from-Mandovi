"use strict";
let ctx,master,engine,motor,ambient,wind,filter,gearTone,nextBird=0;
function initAudio(){
 if(ctx)return;ctx=new AudioContext();master=ctx.createGain();master.gain.value=.35;master.connect(ctx.destination);
 motor=ctx.createGain();motor.gain.value=0;filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=210;filter.Q.value=.55;filter.connect(motor).connect(master);
 engine=ctx.createOscillator();engine.type='sawtooth';engine.connect(filter);engine.start();gearTone=ctx.createOscillator();gearTone.type='triangle';gearTone.connect(filter);gearTone.start();
 let buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),data=buffer.getChannelData(0),last=0;
 for(let i=0;i<data.length;i++){last=(last+.05*(Math.random()*2-1))/1.05;data[i]=last*2.4}
 ambient=ctx.createBufferSource();ambient.buffer=buffer;ambient.loop=true;wind=ctx.createGain();ambient.connect(wind).connect(master);ambient.start();
}
function audioState(on,driving,speed){
 if(!ctx)return;let now=ctx.currentTime,p=active().position,shoreline=p.z>125&&p.x<shore(p.z)+75,load=keys.has('KeyW')||keys.has('ArrowUp');
 let v=Math.abs(speed),gear=Math.min(5,1+Math.floor(v/7)),rpm=780+v/(gear*.56+.48)*230+(load?340:0);
 master.gain.setTargetAtTime(on*.51,now,.12);motor.gain.setTargetAtTime(driving?(load?.12:.074):0,now,.13);
 engine.frequency.setTargetAtTime(rpm/37,now,.09);gearTone.frequency.setTargetAtTime(rpm/73,now,.1);filter.frequency.setTargetAtTime(145+rpm*.074+(load?100:0),now,.12);
 wind.gain.setTargetAtTime(wet?.95:shoreline?.67+.33*Math.sin(time*.65):.24+v*.008,now,.4);
 if(on&&!wet&&!driving&&time>nextBird){nextBird=time+4+Math.random()*6;let bird=ctx.createOscillator(),volume=ctx.createGain();bird.frequency.setValueAtTime(1950,now);bird.frequency.exponentialRampToValueAtTime(3180,now+.1);bird.frequency.exponentialRampToValueAtTime(2400,now+.19);volume.gain.setValueAtTime(.001,now);volume.gain.exponentialRampToValueAtTime(.043,now+.045);volume.gain.exponentialRampToValueAtTime(.001,now+.2);bird.connect(volume).connect(master);bird.start(now);bird.stop(now+.21);bird.onended=()=>{bird.disconnect();volume.disconnect()}}
}
