"use strict";
// The estuary opens to the west. Two roads through the palm belt reconnect to
// the southern edge of town, allowing a continuous shore-to-ridge circuit.
function shore(z){return -215-47*Math.sin((z-125)/85)}
function groundHeight(x,z){
 if(z<=122)return Math.abs(x-bridgeX(z))<6.1?bridgeHeight(z):0;
 const blend=T.MathUtils.smoothstep(z,122,180);
 const hill=34*Math.exp(-((x-79)**2/8200+(z-274)**2/6200));
 const rise=hill+3.2*Math.sin(z*.038)*T.MathUtils.smoothstep(x,-170,-40);
 const field=Math.hypot((x+47)/35,(z-438)/24);
 const fieldBlend=1-T.MathUtils.smoothstep(field,1,1.65);
 return blend*T.MathUtils.lerp(Math.max(-.42,rise),.75,fieldBlend);
}
function coastInside(x,z,r){return z>120&&z<506-r&&x>shore(z)+r&&x<193-r}
function terrainRoad(points,width,style){
 const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)));
 const samples=[0],v=[],idx=[],vLines=[],iLines=[];let prev;
 for(let k=1;k<points.length;k++){
  const a=points[k-1],b=points[k],steps=Math.max(3,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.7));
  for(let j=1;j<=steps;j++)samples.push((k-1+j/steps)/(points.length-1));
 }
 const gatewayRays=style==='coast'?townStreets.filter(r=>r.style==='gateway').map(r=>r.ends[0]):null;
 const endPoint=(i,t,side,offset)=>{
  const ray=gatewayRays&&(i===0?gatewayRays[0]:i===samples.length-1?gatewayRays[1]:null);
  if(ray)return junctionEdge(ray,i===0?-side:side,offset);
  const p=curve.getPoint(samples[i]);return [p.x+t.z*(width/2+offset)*side,p.z-t.x*(width/2+offset)*side]
 };
 if(gatewayRays)for(let i=samples.length-2;i>0;i--){
  const q=curve.getPoint(samples[i]);if(gatewayRays.some(r=>Math.hypot(q.x-r.p[0],q.z-r.p[1])<12))samples.splice(i,1)
 }
 const n=samples.length-1;
 for(let i=0;i<=n;i++){
  const p=curve.getPoint(samples[i]),t=curve.getTangent(samples[i]);
  for(const s of [-1,1]){const [x,z]=endPoint(i,t,s,0);v.push(x,groundHeight(x,z)+(gatewayRays&&(i===0||i===n)?.07:.17),z)}
  if(i){let k=i*2;idx.push(k-2,k,k-1,k-1,k,k+1);let segment=[[prev.x,prev.z],[p.x,p.z]];segment.width=width;roads.push(segment);
   if(i%5===0&&style!=='local'){
    for(const q of [prev,p])for(const side of [-1,1]){
     let x=q.x+t.z*.062*side,z=q.z-t.x*.062*side;
     vLines.push(x,groundHeight(x,z)+.235,z)
    }
    let k=vLines.length/3-4;iLines.push(k,k+2,k+1,k+1,k+2,k+3)
   }}
  prev=p;
 }
 const centreline=samples.map(t=>{const p=curve.getPoint(t);return [p.x,p.z]});
 if(style==='coast'||style==='circuit')shuttleRoads[style]=centreline;
 edgeRibbon(curve,samples,width,style,endPoint,!!gatewayRays);
 indexRoadSurface(v,idx);
 part(mesh(v,idx),0,0,0,1,1,1,pigment(Surface.asphalt,'#676867'));part(mesh(vLines,iLines),0,0,0,1,1,1,'#d9cda9');
 return centreline;
}
function buildCoast(){
 const v=[],idx=[],colors=[],nx=80,nz=92;
 for(let j=0;j<=nz;j++){
  let z=122+j*386/nz,edge=shore(z);
  for(let i=0;i<=nx;i++){
   let x=edge-6+(199-edge)*i/nx,y=groundHeight(x,z)-.08-Math.max(0,edge-x)*.38;
   v.push(x,y,z);let sand=T.MathUtils.smoothstep(x-edge+Math.sin(z*.11)*3,13,32);
   let color=new T.Color('#d7bf8b').lerp(new T.Color('#809458'),sand).multiplyScalar(.92+.12*rand());colors.push(color.r,color.g,color.b);
   if(i&&j){let k=j*(nx+1)+i;idx.push(k-1,k,k-nx-2,k,k-nx-1,k-nx-2)}
  }
 }
 let geo=mesh(v,idx,colors),uv=[];for(let i=0;i<v.length;i+=3)uv.push(v[i]/5,v[i+2]/5);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));let land=new T.Mesh(geo,new T.MeshStandardMaterial({map:groundImage,vertexColors:true,side:T.DoubleSide}));land.receiveShadow=true;scene.add(land);
 terrainRoad([node(0,3),[-159,122],[-177,153],[-197,190],[-217,239],[-218,277],[-190,308],[-116,326],[-41,330],[18,346],[83,340],[142,300],[157,233],[142,181],[122,134],node(5,3)],10,'coast');
 terrainRoad([[-177,153],[-120,165],[-72,185],[-37,225],[2,245],[48,251],[76,266],[53,285],[59,309],[83,340]],7,'ridge');
 terrainRoad([[-218,277],[-157,262],[-117,234],[-85,209],[-72,185]],6.5);
 terrainRoad([[59,309],[45,314],[27,318],[12,323],[-7,319],[-23,320],[-41,330]],6.6,'village');
 southernQuarter();cashewGrove();southernInfill();schoolVillage();
 for(const [x,z,a] of [[-196,221,-1.8],[-198,238,-1.7],[-183,260,-.9],[-167,276,-.7],[-115,183,2.8],[-87,174,-.35],[16,265,2.8],[43,236,-.35],[142,245,1.4],[125,280,1.2]])house(x,z,a,10,7,rand()>.55,rand()>.5);
 for(let z=136;z<363;z+=7)if(z<232||z>252)palm(shore(z)+8+rand()*5,z,6+rand()*4);
 for(let j=0;j<90;j++){let x=-60+rand()*190,z=150+rand()*196;if((x>-76&&x<-31&&z>206&&z<238)||(x>44&&x<84&&z>280&&z<341))continue;if(roads.some(([a])=>Math.hypot(a[0]-x,a[1]-z)<10))continue;tree(x,z)}
 // Stacked fishing skiffs and sailcloth shades mark the beach access.
 for(let i=0;i<4;i++){
  let z=211+i*11,x=shore(z)+5;
  let hull=new T.Group();shell(hull,[[-2.9,.20,.03,.51],[-1.7,.70,.06,.64],[1.35,.75,.06,.65],[3.15,.10,.12,.76]],i%2?'#af6846':'#4c827e');
  for(let j of [-1.4,0,1.4])sculpt(hull,cube,0,.58,j,1.23,.10,.26,wood);
  bake(hull);hull.position.set(x,.06,z);hull.rotation.set(.07,-.65,-.15);scene.add(hull);collider(x,z,1.5,5.5,-.65)
 }
 for(let z of [244,257,276]){let x=shore(z)+17;for(let side of [-1,1])pole(x+side*2.35,1.4,z,.14,2.8,.14,wood);
 box(x,2.64,z,5.2,.09,3.4,'#cba879',.14);box(x,.51,z,3.7,.19,.66,wood);collider(x,z,3.7,.66)}
 // Open-sided lookout with a tiled canopy and a view across the estuary.
 const x=83,z=273;pole(x,.23,z,9,.46,9,stone);for(let i=0;i<8;i++){let a=i*Math.PI/4;pole(x+3.65*Math.cos(a),2,z+3.65*Math.sin(a),.27,3.7,.27,cream)}
 part(geom('ridgeRoof',()=>new T.ConeGeometry(.5,1,8)),x,4.8,z,10,2.1,10,roof);
 sites.push(['Miramar Beach',-217,248],['Cashew Ridge',77,270],['Orchard Road',0,245],['Bambolim Road',150,230]);
}

// Index the rendered road ribbon by cell. Contacts use the same triangles
// as the asphalt, including banked sections and overlapping junction pieces.
const roadSurfaceGrid=new Map();
function indexRoadSurface(vertices,indices){
 for(let i=0;i<indices.length;i+=3){
  const [a,b,c]=indices.slice(i,i+3).map(n=>n*3);
  const x=vertices[a],y=vertices[a+1],z=vertices[a+2];
  const ux=vertices[b]-x,uz=vertices[b+2]-z,vx=vertices[c]-x,vz=vertices[c+2]-z,det=ux*vz-uz*vx;
  if(Math.abs(det)<1e-8)continue;
  const face={x,y,z,ax:vz/det,az:-vx/det,bx:-uz/det,bz:ux/det,dy1:vertices[b+1]-y,dy2:vertices[c+1]-y};
  for(let ix=Math.floor(Math.min(x,x+ux,x+vx)/4);ix<=Math.floor(Math.max(x,x+ux,x+vx)/4);ix++)
   for(let iz=Math.floor(Math.min(z,z+uz,z+vz)/4);iz<=Math.floor(Math.max(z,z+uz,z+vz)/4);iz++){
    const key=ix*4096+iz;if(!roadSurfaceGrid.has(key))roadSurfaceGrid.set(key,[]);roadSurfaceGrid.get(key).push(face)
   }
 }
}
function contactSurface(x,z){
 const ground=groundHeight(x,z),cell=roadSurfaceGrid.get(Math.floor(x/4)*4096+Math.floor(z/4));
 let h;
 if(z>122)h=ground+(pavingHeight(x,z)||-.08);
 else if(z< -64&&z>=-207&&Math.abs(x-bridgeX(z))<5.4)h=ground+.106;
 else if(z< -195)h=x>153.5&&x<176.5&&z> -218.5&&z< -203.5?.07:-.01;
 else h=z<=-52.5&&z>=-77.5?.013:-.04;
 if(cell)for(const f of cell){
  const dx=x-f.x,dz=z-f.z,u=f.ax*dx+f.az*dz,v=f.bx*dx+f.bz*dz;
  if(u>=-.0001&&v>=-.0001&&u+v<=1.0001)h=Math.max(h,f.y+u*f.dy1+v*f.dy2)
 }
 return h
}
