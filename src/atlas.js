"use strict";
let marker=null,miniBase;
function drawMap(canvas,pos,angle,full,found){let c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,scale=full?.61:2.3,cx=full?0:pos.x,cz=full?123:pos.z;let X=x=>(x-cx)*scale+w/2,Y=z=>(z-cz)*scale+h/2;
 if(full)paintAtlasBase(c,w,h,X,Y,scale);
 else{
  if(!miniBase){miniBase=document.createElement('canvas');miniBase.width=1430;miniBase.height=1980;
   paintAtlasBase(miniBase.getContext('2d'),miniBase.width,miniBase.height,x=>(x+355)*scale,z=>(z+300)*scale,scale)}
  c.fillStyle='#88ada7';c.fillRect(0,0,w,h);c.drawImage(miniBase,X(-355),Y(-300))
 }
 if(full){c.fillStyle='#446c69';c.font='italic 22px Georgia';c.fillText('Mandovi River',X(-75),Y(-127))}
 const labels=[];for(let [name,x,z] of sites){c.fillStyle=found.has(name)?'#b05532':'#435f51';c.beginPath();c.arc(X(x),Y(z),full?4:3,0,7);c.fill();if(full){c.font='bold 13px Georgia';let ax=X(x),ay=Y(z)-8;c.lineWidth=3;c.strokeStyle='#f5ecd5';let width=c.measureText(name).width,lx=Math.min(w-width-3,Math.max(3,ax-25));while(labels.some(b=>Math.abs(b.y-ay)<14&&lx<b.x+b.w+4&&lx+width>b.x-4))ay+=15;labels.push({x:lx,y:ay,w:width});if(Math.abs(ay-Y(z))>14){c.save();c.strokeStyle='#887c60';c.lineWidth=.7;c.beginPath();c.moveTo(ax,Y(z));c.lineTo(lx+8,ay-4);c.stroke();c.restore()}c.strokeText(name,lx,ay);c.fillText(name,lx,ay)}}
 if(marker){c.strokeStyle='#a53a28';c.lineWidth=3;c.beginPath();c.arc(X(marker.x),Y(marker.z),7,0,7);c.stroke()}c.save();c.translate(X(pos.x),Y(pos.z));c.rotate(-angle+Math.PI);c.fillStyle='#162e32';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(0,-10);c.lineTo(6,7);c.lineTo(0,4);c.lineTo(-6,7);c.closePath();c.fill();c.stroke();c.restore();c.fillStyle='#294742';c.font='bold 14px sans-serif';c.fillText('N ↑',8,18)}
function pin(ev,cv){let r=cv.getBoundingClientRect();marker={x:((ev.clientX-r.left)*cv.width/r.width-cv.width/2)/.61,z:((ev.clientY-r.top)*cv.height/r.height-cv.height/2)/.61+123}}

function paintAtlasBase(c,w,h,X,Y,scale){
 c.fillStyle='#88ada7';c.fillRect(0,0,w,h);c.fillStyle='#d7d0b1';c.fillRect(X(-205),Y(-77),410*scale,203*scale);c.fillRect(X(142),Y(-227),43*scale,28*scale);c.beginPath();c.ellipse(X(83),Y(-226),115*scale,34*scale,0,0,Math.PI*2);c.fill();
 c.beginPath();c.moveTo(X(193),Y(122));for(let z=122;z<=508;z+=4)c.lineTo(X(shore(z)),Y(z));c.lineTo(X(193),Y(508));c.fill();
 c.fillStyle='#d7d0b1';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);for(let x=600;x>=-600;x-=10)c.lineTo(X(x),Y(northShore(x)));c.closePath();c.fill();
 c.fillStyle='#88ada7';c.beginPath();for(let z=-77;z<=91;z+=4)c.lineTo(X(creekX(z)-creekWidth(z)),Y(z));for(let z=91;z>=-77;z-=4)c.lineTo(X(creekX(z)+creekWidth(z)),Y(z));c.fill();
 c.fillStyle='#bcb594';for(const o of solids){if(o.w<2||o.d<2)continue;c.save();c.translate(X(o.x),Y(o.z));c.rotate(-Math.atan2(o.s,o.c));c.fillRect(-o.w*scale,-o.d*scale,o.w*2*scale,o.d*2*scale);c.restore()}
 // Taleigão Green and its central wicket strip.
 c.fillStyle='#78945b';c.fillRect(X(-71.5),Y(421),49*scale,34*scale);
 c.strokeStyle='#eef0d1';c.lineWidth=1;c.beginPath();
 c.ellipse(X(-47),Y(438),22*scale,15*scale,0,0,Math.PI*2);c.stroke();
 c.fillStyle='#dec599';c.fillRect(X(-48.5),Y(428.5),3*scale,19*scale);
 c.lineCap='round';function street(a,b,width,color){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(X(a[0]),Y(a[1]));c.lineTo(X(b[0]),Y(b[1]));c.stroke()}for(const road of roads)street(...road,(road.width||9)*.76*scale,'#a49d81');for(const road of roads)street(...road,(road.width||9)*.56*scale,'#f9f0d9');
}
