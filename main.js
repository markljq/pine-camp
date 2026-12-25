import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const $=s=>document.querySelector(s),canvas=$('canvas'),r=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.025,140),ctl=new OrbitControls(cam,canvas)
const V=(...p)=>new T.Vector3(...p),pi=Math.PI,tau=pi*2,{sin,cos}=Math
let seed=54
function rnd(){return (seed=seed*16807%2147483647)/2147483647}
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>put(p,new T.Group(),...a),mat=(color,opts)=>new T.MeshStandardMaterial({color,flatShading:true,...opts}),unlit=color=>new T.MeshBasicMaterial({color})
function mesh(p,g,c,...a){return put(p,new T.Mesh(g,c.isMaterial?c:mat(c),),...a)}
function box(p,c,x,y,z,w,h,d,b=0){return mesh(p,b?new RoundedBoxGeometry(w,h,d,2,b):new T.BoxGeometry(w,h,d),c,x,y,z)}
function cyl(p,c,x,y,z,top,bot,h,n=16){return mesh(p,new T.CylinderGeometry(top,bot,h,n),c,x,y,z)}
function rock(p,c,x,y,z,w,h,d,k=0){let a=mesh(p,new T.DodecahedronGeometry(1,k),c,x,y,z);a.scale.set(w,h,d);return a}
function rod(p,c,a,b,t,s=t,n=9){let A=V(...a),B=V(...b),m=cyl(p,c,...A.clone().lerp(B,.5).toArray(),s,t,A.distanceTo(B),n);m.quaternion.setFromUnitVectors(V(0,1,0),B.sub(A).normalize());return m}
function wire(p,c,pts,t){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),32,t,6),c)}
function geo(v){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return g}
function surface(p,c,rows){let v=[];rows.slice(1).forEach((row,i)=>row.slice(1).forEach((b,j)=>{let a=row[j],d=rows[i][j],e=rows[i][j+1];v.push(...d,...a,...b,...d,...b,...e)}));let m=mesh(p,uvPlanar(geo(v)),c);m.material.side=T.DoubleSide;return m}
const hemi=put(scene,new T.HemisphereLight(0xc2d6ff,0x958399,1)),sun=put(scene,new T.DirectionalLight(0xffdfbc,1),-5,9,4)
// Repeatable textures generated once, so the exported page stays self-contained.
let textureSeed=232
function grain(){textureSeed=textureSeed*16807%2147483647;return textureSeed/2147483647}
function drawn(n,paint,repeat=1){
 const c=document.createElement('canvas');c.width=c.height=n
 paint(c.getContext('2d'),n)
 const tex=new T.CanvasTexture(c)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.setScalar(repeat);tex.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
 return tex
}
function texture(style,repeat=1){
 return drawn(512,(ctx,n)=>{
  ctx.fillStyle='#ddd';ctx.fillRect(0,0,n,n)
  for(let s=4;s<=512;s*=2){
   const tile=document.createElement('canvas');tile.width=tile.height=s
   const t=tile.getContext('2d'),p=t.createImageData(s,s)
   for(let i=0;i<p.data.length;i+=4){p.data[i]=p.data[i+1]=p.data[i+2]=grain()*255;p.data[i+3]=255}
   t.putImageData(p,0,0)
   ctx.globalAlpha=style==='soil'?.27:style==='stone'?.21:.068
   ctx.drawImage(tile,0,0,n,n)
  }
  ctx.globalAlpha=1
  if(style==='linen'){
   for(let i=0;i<n;i+=4){
    ctx.fillStyle='#fff7';ctx.fillRect(i,0,2,n);ctx.fillRect(0,i,n,2)
    ctx.fillStyle='#3928173d';ctx.fillRect(i+2,0,1,n);ctx.fillRect(0,i+2,n,1)
   }
  }else if(style==='wood'||style==='bark'){
   if(style==='bark'){ctx.translate(512,0);ctx.rotate(pi/2)}
   for(let i=0;i<1400;i++){
    let x=grain()*600-88,y=grain()*512,w=grain()*210
    ctx.strokeStyle=grain()<.6?'#47250e4b':'#fff6de45';ctx.lineWidth=.45+grain()**3*3
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+w*.45,y+grain()*10-5,x+w,y+grain()*3);ctx.stroke()
   }
  }else if(style==='soil'){
   for(let i=0;i<10000;i++){
    const x=grain()*n,y=grain()*n,w=.35+grain()**5*3.6
    ctx.fillStyle='#251708ad';ctx.fillRect(x,y,w,w*.72)
    ctx.fillStyle='#fff5d196';ctx.fillRect(x,y-.8,w,.85)
   }
  }
 },repeat)
}
const linen=texture('linen',2),timber=texture('wood'),hide=texture('bark'),granite=texture('stone')
function finish(m,map,depth){m.map=map;m.bumpMap=map;m.bumpScale=depth;m.flatShading=false;return m}
function uvPlanar(g){
 const a=g.attributes.position,uv=[]
 for(let i=0;i<a.count;i++)uv.push(a.getX(i)+a.getY(i)*.43,a.getZ(i)+a.getY(i))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g
}
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.4,far:25})
sun.shadow.mapSize.setScalar(innerWidth<650?1024:2048);sun.shadow.normalBias=.009;sun.shadow.bias=-.00018;sun.shadow.radius=3
scene.fog=new T.Fog(0x435583,7,32)
const sky=mesh(scene,new T.SphereGeometry(96,48,32),new T.ShaderMaterial({side:T.BackSide,uniforms:{clock:{value:0},day:{value:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;uniform float day,clock;
float hash(vec2 p){vec3 b=fract(vec3(p.xyx)*.1031);b+=dot(b,b.yzx+33.33);return fract((b.x+b.y)*b.z);}
float noise(vec2 p){
 vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float clouds(vec2 p){
 float f=0.,w=.54;
 for(int i=0;i<5;i++){f+=w*noise(p);w*=.5;p=mat2(1.72,1.1,-1.1,1.72)*p;}
 return f;
}
void main(){
vec3 d=normalize(v);float h=max(0.,d.y);
vec3 n=mix(vec3(.98,.53,.33),vec3(.29,.37,.61),smoothstep(0.,.135,h));
n=mix(n,vec3(.035,.075,.21),smoothstep(.08,.34,h));
vec3 c=mix(n,mix(vec3(1.,.93,.78),vec3(.19,.61,.94),smoothstep(0.,.48,h)),day);
vec2 uv=d.xz/(h+.055)*1.42+vec2(clock*.009,0.);
float layer=smoothstep(.42,.8,clouds(uv)) * smoothstep(.015,.09,h);
c=mix(c,mix(mix(vec3(.94,.52,.38),vec3(.29,.33,.52),smoothstep(.02,.24,h)),vec3(1.,.97,.89),day),layer*.69);
float a=distance(d,normalize(vec3(-.163,.126,-1.)));
c+=vec3(1.,.77,.49)*(.25*exp(-a*23.)+.14*exp(-a*68.));
gl_FragColor=vec4(mix(c,vec3(1.,.95,.8)-.1*noise(d.xy*297.)*(1.-day),1.-smoothstep(.019,.020,a)),1.);
}`}))
const stars=group(sky)
for(let j=1;j<=3;j++){let pts=[];for(let i=0;i<2400/j;i++){let a=rnd()*tau,h=rnd();pts.push(V(cos(a),h,sin(a)).normalize().multiplyScalar(80))}put(stars,new T.Points(new T.BufferGeometry().setFromPoints(pts),new T.PointsMaterial({size:j*.065,color:0xfff6e4,fog:false,transparent:true,opacity:.72})))}
const land=group(scene),ground=mat(0x6c543e),grass=mat(0x586332),leaf=mat(0x214e42),tips=mat(0x32664e),flowers=mat(0xffce77),bark=mat(0x493125),stone=mat(0x79716a),mountains=[]
finish(ground,texture('soil',27),.018)
finish(bark,hide,.018);finish(stone,granite,.026)
cyl(land,ground,0,-.12,0,55,55,.24,96).receiveShadow=true
for(let j=0;j<3;j++){
 let rows=[[],[],[]],m=new T.MeshBasicMaterial({color:0x293954,fog:false});mountains.push(m)
 for(let i=0;i<=690;i++){let a=i*tau/690,R=34+8*j,h=2+j*1.43+1.3*sin(a*9+j*3)+.65*sin(21*a+j)+.2*sin(66*a)+.12*sin(113*a)+grain()*.19
 ;[[-2,R-6],[h*.65,R-3+rnd()*3],[h,R]].forEach(([y,l],k)=>rows[k].push([sin(a)*l,y,cos(a)*l]))}
 surface(land,m,rows)
}
// Batch static stones, foliage and ground cover by material
let batches=new Map()
function batch(obj,m){obj.updateMatrix();let g=obj.geometry; if(g.index)g=g.toNonIndexed();g.applyMatrix4(obj.matrix);if(!batches.has(m))batches.set(m,[]);let v=batches.get(m);for(let a of g.attributes.position.array)v.push(a);obj.removeFromParent();g.dispose()}
// Layered evergreen boughs. The cutout includes individual twigs and needles.
const needles=drawn(512,(c,n)=>{
 c.lineCap='round'
 function stroke(x,y,X,Y,w,v){
  c.strokeStyle='rgb('+v+','+v+','+v+')';c.lineWidth=w
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 stroke(256,512,256,5,10,108)
 for(let i=0;i<55;i++){
  let s=i%2?1:-1,y=512-i*9.15,l=(.08+y/512)*(.67+grain()*.36)*213
  const X=256+s*l,Y=y-l*(.35+grain()*.55)
  stroke(256,y,X,Y,5,138)
  for(let j=0;j<16;j++){
   let u=j/16,x=256+u*(X-256),z=y+u*(Y-y),q=(1-u*.63)*(21+grain()*57),a=(j%2?.32:1.49)+grain()*.28
   let dx=s*q*cos(a),dy=-q*sin(a)
   stroke(x,z,x+dx,z+dy,4,151+grain()*88)
   for(let k=0;k<8;k++){
    let v=k/8,b=a+(k%2?.76:-.76)
    stroke(x+dx*v,z+dy*v,x+dx*v+s*14*cos(b),z+dy*v-14*sin(b),1.48,170+grain()*85)
   }
  }
 }
})
needles.wrapS=needles.wrapT=T.ClampToEdgeWrapping
const foliage=[[],[]]
for(let m of [leaf,tips])Object.assign(m,{map:needles,side:T.DoubleSide,alphaTest:.205,alphaToCoverage:true})
function pine(x,z,h){
 const near=Math.hypot(x,z)<13
 batch(cyl(land,bark,x,h*.48,z,.004*h,.028*h,h*.96,9),bark)
 const count=near?85:47
 for(let j=0;j<count;j++){
  const u=j/count,a=j*2.4+.45*grain(),dx=sin(a),dz=cos(a)
  const y=h*(.18+.82*u),w=h*(.205-.18*u)*(.72+grain()*.5)
  const slope=(.31-u*.79+grain()*.29),span=w*(near?.49:.73)
  const side=grain()<.32+u*.36?1:0
  for(let k=0;k<(near?2:1);k++){
   let X=x+dx*w,Z=z+dz*w,Y=y-slope*w
   let sx=dz*span*(k?.27:1),sz=-dx*span*(k?.27:1),sy=span*(k?.62:.14)
   let v=foliage[side]
   v.push(x-sx,y-sy,z-sz,x+sx,y+sy,z+sz,X+sx,Y+sy,Z+sz,x-sx,y-sy,z-sz,X+sx,Y+sy,Z+sz,X-sx,Y-sy,Z-sz)
  }
 }
}
for(let i=0;i<415;i++){
 const a=grain()*tau,l=7+grain()*25,x=sin(a)*l,z=cos(a)*l
 if(z>0&&l<13)continue
 pine(x,z,(3+grain()*6)*(Math.abs(x)<.36*l&&z<0?.44:1))
}
for(let s of [-1,1])for(let i=0;i<8;i++)pine(s*(5.65+grain()*1.65),2-i*1.56,6+grain()*6)
foliage.forEach((v,i)=>{
 const g=geo(v),uv=[]
 for(let k=0;k<v.length;k+=18)uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 mesh(land,g,i?tips:leaf)
 v.length=0
})
for(let i=0;i<3900;i++){
 let x=rnd()*26-13,z=rnd()*23-15,l=Math.hypot(x,z),w=.02+rnd()**3*(l<4?.055:.34)
 if(l<4&&rnd()<.68)continue
 batch(rock(land,stone,x,0,z,w,w*.68,w*.82),stone)}
let blades=[]
for(let i=0;i<11000;i++){
 let x=rnd()*21-10.5,z=rnd()*20-13,l=Math.hypot(x,z)
 if(l<3.8+rnd()*.6&&rnd()<.975)continue
 let h=(.07+rnd()*.34)*(l<3.8?.32:1)
 for(let j=0;j<6;j++){let a=rnd()*tau,u=x+rnd()*.18,v=z+rnd()*.18;blades.push(u,0,v,u+.021*sin(a),0,v+.021*cos(a),u+.085*cos(a),h*(.3+.71*rnd()),v-.085*sin(a))}
 if(rnd()<.05&&l<8){
  const y=h*.74
  batch(cyl(land,grass,x,y/2,z,.005,.007,y,4),grass)
  for(let b=0;b<5;b++)batch(rock(land,flowers,x+.026*cos(b*tau/5),y,z+.026*sin(b*tau/5),.026,.019,.024),flowers)
 }}
// Low ferns and scattered pine litter soften the edge of the clearing.
const litter=mat(0x89552e,{side:T.DoubleSide})
const debris=[]
for(let i=0;i<2600;i++){
 let a=grain()*tau,l=grain()*6,x=l*cos(a),z=l*sin(a),b=grain()*tau
 let w=.013+grain()*.07
 debris.push(x,.005,z,x+.012,.005,z+.011,x+w*sin(b),.006,z+w*cos(b))
}
mesh(land,geo(debris),litter)
for(let i=0;i<144;i++){
 let a=grain()*tau,l=4.12+grain()*3.3,x=l*cos(a),z=l*sin(a)
 for(let j=0;j<8;j++){
  let b=j*2.4+i,c=cos(b),s=sin(b),h=.16+grain()*.36
  for(let k=0;k<8;k++){
   const u=k/8,w=h*(1-u*.68)*.135
   const X=x+c*h*u,Z=z+s*h*u,Y=h*(1.84*u-1.24*u*u),v=(k+1)/8,ny=h*(1.84*v-1.24*v*v)
   for(let side of [-1,1]){
    blades.push(X,Y,Z,X+c*h*.067,Y+(ny-Y)*.54,Z+s*h*.067,X+w*(c-s*side),Y+.02,Z+w*(s+c*side))
    blades.push(X,Y,Z,X+.007*side,Y+.007,Z+.004*side,x+c*h*v,ny,z+s*h*v)
   }
  }
 }
}
grass.side=T.DoubleSide;mesh(land,geo(blades),grass)
for(let [m,v] of batches)mesh(land,uvPlanar(geo(v)),m).receiveShadow=true
batches.clear()
const tex=document.createElement('canvas');tex.width=tex.height=128
let ctx=tex.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
;[1,.68,.29,.09,0].forEach((o,i)=>grad.addColorStop(i/4,'rgba(255,255,255,'+o+')'));ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
const fade=new T.CanvasTexture(tex)
function halo(p,x,y,z,size,color,opacity){let o=put(p,new T.Sprite(new T.SpriteMaterial({map:fade,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false})),x,y,z);o.scale.setScalar(size);return o}
// Strips of fine haze behind the clearing
const mist=[]
for(let i=0;i<26;i++){
 const a=i*tau/26,r=11+grain()*5
 const o=halo(land,r*cos(a),.6+grain()*1.6,r*sin(a),1,0x9eadce,.093)
 o.scale.set(8+grain()*5,1.21+grain()*1.05,1)
 mist.push(o)
}
const items=[null]
function item(x,z,yaw,w,d){let g=group(scene,x,0,z);g.rotation.y=yaw;items.push(g)
 let o=mesh(g,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:fade,color:0x100a09,transparent:true,opacity:.93,depthWrite:false}),0,.009,0);o.rotation.x=-pi/2;o.userData.shadow=true;return g}
const metal=mat(0x363940,{metalness:.38,roughness:.47}),gold=mat(0xc58741,{metalness:.32}),wood=mat(0x9e532d),cream=mat(0xffd396),dark=mat(0x352728)

finish(wood,timber,.009);finish(dark,hide,.005);finish(metal,granite,.0015)
metal.roughness=.32;metal.color.setHex(0x53565a)
const tent=item(1.16,-1.94,-.43,7,5),cloth=mat(0xefad60,{emissive:0x391705}),lining=mat(0xbd7340),trim=mat(0x92481f)
finish(cloth,linen,.007);finish(lining,linen,.005)
box(tent,trim,0,.125,0,4.12,.22,2.97,.06)

function canopy(s,z){
 return Array.from({length:27},(_,i)=>{
  const u=i/26,edge=1-(z/1.62)**2
  const fold=(.025*sin(z*12+u*2)+.012*sin(z*27-u*5))*sin(u*pi)+.013*cos(z*17)*u**6
  return [s*2.21*u,3-2.09*u-.21*sin(pi*u)-(.011+.104*u)*edge+fold,z]
 })
}
for(let s of [-1,1]){
 // Match wall tops to the curved flysheet along the whole seam.
 const rear=canopy(s,-1.43).slice(0,24)
 rear.push([s*2,rear.at(-1)[1]-.033,-1.43])
 surface(tent,lining,[rear.map(([x,,z])=>[x,.21,z]),rear])
 const side=Array.from({length:39},(_,i)=>{
  const z=-1.43+2.9*i/38,row=canopy(s,z)
  return V(...row[23]).lerp(V(...row[24]),2*26/2.21-23).toArray()
 })
 surface(tent,cloth,[side.map(([x,,z])=>[x,.21,z]),side])
 const roof=z=>canopy(s,z)
 let rows=Array.from({length:43},(_,i)=>roof(-1.62+i*3.24/42))
 surface(tent,cloth,rows)
 for(let z of [-1.62,1.62])wire(tent,cream,roof(z),.024)
 wire(tent,trim,rows.map(a=>a.at(-1)),.021)
 for(let z of [-1.42,1.42]){
 rod(tent,wood,[s*1.968,0,z],[s*1.968,1.048,z],.031)
 rod(tent,cream,[s*2.15,.95,z],[s*2.84,.08,z*1.25],.011)
 rod(tent,metal,[s*2.83,0,z*1.25],[s*2.88,.19,z*1.25],.024)}
 let curtain=[[[0,3,1.47],[0,3,1.47]],[[0,2.56,1.5],[s*.55,2.33,1.48]],[[s*.68,1.59,1.49],[s*1.38,1.5,1.48]],[[s*1.15,.75,1.5],[s*2,1,1.46]],[[s*1.1,.22,1.49],[s*2,.22,1.46]]]
 surface(tent,cloth,curtain.map(([a,b],j)=>Array.from({length:22},(_,i)=>{
  const u=i/21,p=V(...a).lerp(V(...b),u)
  p.z+=sin(u*pi)*(.028*sin(u*19+j*.71)+.026)*Math.min(1,j)
  return p.toArray()
 })));wire(tent,cream,curtain.slice(1).map(a=>a[0]),.044)
 rod(tent,trim,[s*1.15,.76,1.53],[s*1.43,.86,1.53],.035)
 box(tent,s==1?0x9b4b2b:0x596957,s*.52,.32,0,.98,.22,2.54,.105)
 box(tent,cream,s*.52,.5,-.89,.85,.21,.54,.1)
 box(tent,cream,s*.52,.44,.56,.94,.04,.27,.018)
}
rod(tent,wood,[0,2.98,-1.65],[0,2.98,1.66],.042)
put(tent,new T.PointLight(0xff973d,3,4),0,1.19,.1)
const fire=item(-.34,1.58,0,3.2,3.2),flames=[]
cyl(fire,dark,0,.035,0,.88,.92,.06,24)
const leatherGrain=mat(0x6e3923)
const charred=finish(mat(0x653729),hide,.055)
const woodcut=finish(mat(0xd08a57),timber,.01)
const fireStones=[0x776962,0x635851,0x97857a,0x685c51].map(c=>finish(mat(c),granite,.05))
for(let i=0;i<19;i++){
 const a=tau*i/19
 const m=fireStones[i%4]
 let stone=rock(fire,m,.92*cos(a),.084,.92*sin(a),.159+grain()*.071,.113+grain()*.124,.18,1)
 stone.rotation.set(.46*grain(),a,.33*grain())
 let pos=stone.geometry.attributes.position
 for(let k=0;k<pos.count;k++){
  let p=V().fromBufferAttribute(pos,k)
  p.multiplyScalar(1+.135*sin(p.x*5+i)*cos(p.z*7+p.y*5))
  pos.setXYZ(k,p.x,p.y,p.z)
 }
 stone.geometry.computeVertexNormals()
}
for(let i=0;i<10;i++){
 let a=i*tau/10,u=cos(a),v=sin(a)
 const base=V(u*.831,.193+grain()*.069,v*.831),top=V(u*.115,.48+grain()*.17,v*.115)
 const log=group(fire,...base.toArray()),axis=top.clone().sub(base),h=axis.length()
 log.quaternion.setFromUnitVectors(V(0,1,0),axis.normalize())
 cyl(log,i%2?charred:dark,0,h/2,0,.09,.119,h,14)
 cyl(log,woodcut,0,-.003,0,.104,.104,.008,18)
 for(const t of [.025,.053,.085])hoop(log,leatherGrain,0,-.008,0,t,.0024)
 for(let j=0;j<7;j++){
  let b=j*2.4
  rod(log,j%3?charred:dark,[.113*cos(b),grain()*.18,.113*sin(b)],[.095*cos(b+.074),h*(.42+grain()*.54),.095*sin(b+.074)],.013,.004,5)
 }
}
// Two instanced draws for the coal bed and moving sparks.
const particleMatrix=new T.Matrix4()
function embers(count,color){
 const batch=put(fire,new T.InstancedMesh(new T.DodecahedronGeometry(1),unlit(0xffffff),count))
 for(let i=0;i<count;i++)batch.setColorAt(i,new T.Color(color(i)))
 return batch
}
const coals=embers(50,i=>i%2?0xff4400:0xffad14)
for(let i=0;i<coals.count;i++)coals.setMatrixAt(i,particleMatrix.makeScale(.08,.055,.08).setPosition(rnd()-.5,.136,rnd()-.5))
const flameClock={value:0}
const fireSkin=new T.ShaderMaterial({
 uniforms:{time:flameClock},transparent:true,depthWrite:false,
 vertexShader:`
 varying float level;
 uniform float time;
 void main(){
   level=uv.y;
   vec3 p=position;
   float seed=modelMatrix[3].x*23.+modelMatrix[3].z*41.;
   float f=level*9.-time*6.+seed;
   p.x+=level*(.106*sin(f)+.045*cos(f*1.73)+.062);
   p.z+=level*.081*sin(f*.85);
   p.y*=1.+level*.124*sin(seed+time*7.);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`
 varying float level;
 void main(){
  vec3 c=mix(vec3(1.,.98,.69),vec3(1.,.68,.048),smoothstep(.26,.57,level));
  c=mix(c,vec3(1.,.14,.01),smoothstep(.44,.92,level));
  gl_FragColor=vec4(c,(1.-smoothstep(.4,.97,level))*.68);
 }`
})
for(let i=0;i<28;i++){
 const a=i*2.4,l=i/28*.49,w=.113+grain()*.124,h=(1.8-l*2.16)*(.84+grain()*.32)
 const geo=new T.CylinderGeometry(.001,w,h,10,21,true)
 geo.translate(0,h/2,0)
 const f=mesh(fire,geo,fireSkin,sin(a)*l,.146,cos(a)*l)
 f.renderOrder=2;flames.push(f)
}
const heart=halo(fire,0,.71,0,1.49,0xff9e22,.42);heart.renderOrder=4
const smoke=Array.from({length:9},()=>halo(fire,0,1,0,.46,0xb4aab1,.035))
const light=put(fire,new T.PointLight(0xff9224,15,7,1.65),0,.98,0),flare=halo(fire,0,.87,0,3.75,0xff5d09,.59)
flare.renderOrder=5
const sparks=embers(64,i=>i%3?0xffab31:0xffec97)
sparks.instanceMatrix.setUsage(T.DynamicDrawUsage)
sparks.userData.particle=true
sparks.frustumCulled=false
const lamp=item(-2.42,-.82,0,.9,.8),lantern=group(lamp)
function lathe(p,c,pts){return mesh(p,new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),24),c)}
lathe(lantern,metal,[[0,0],[.2,0],[.199,.044],[.17,.055],[.159,.124],[.1,.17],[.1,.2],[.15,.22],[0,.22]])
lathe(lantern,metal,[[0,.61],[.175,.61],[.18,.65],[.105,.69],[.091,.769],[.12,.78],[.11,.81],[.03,.84],[0,.84]])
lathe(lantern,new T.MeshPhongMaterial({color:0xffdf9c,emissive:0xf77e11,shininess:80,opacity:.23,transparent:true,depthWrite:false}),[[.1,.21],[.165,.29],[.171,.39],[.118,.61]])
for(let y of [.055,.21,.62,.77])cyl(lantern,gold,0,y,0,y>.7?.11:.166,y>.7?.11:.166,.019,28)
for(let s of [-1,1])wire(lantern,metal,[[s*.134,.1,0],[s*.228,.24,0],[s*.194,.56,0],[s*.14,.668,0]],.022)
wire(lantern,gold,[[-.16,.65,0],[-.18,.98,0],[0,1.124,0],[.18,.98,0],[.16,.65,0]],.011)
for(const a of [-.79,.92]){
 const pts=[[.141,.267],[.165,.305],[.172,.389],[.14,.515]].map(([w,y])=>[sin(a)*w,y,cos(a)*w])
 wire(lantern,new T.MeshBasicMaterial({color:0xfff7d5,transparent:true,opacity:.62}),pts,.0046)
}
let wick=lathe(lantern,unlit(0xfff8cc),[[.01,-.63],[.047,-.52],[.063,-.27],[.053,.1],[.017,.64],[0,1]]),shine=halo(lantern,0,.394,0,1.57,0xffad36,.83),bulb=put(lantern,new T.PointLight(0xffb446,2,4),0,.4,.12)
wick.position.y=.395
const chair=item(-2.96,.96,.79,2.55,2.3)
for(let s of [-1,1]){
 for(let k of [-1,1])rod(chair,metal,[s*(.55+k*.036),.03,k*.49],[s*(.55+k*.036),.68,-k*.46],.034)
 rod(chair,metal,[s*.55,.61,-.37],[s*.625,1.56,-.68],.034)
 rod(chair,wood,[s*.57,.8,-.49],[s*.57,.77,.39],.047)
 rod(chair,metal,[s*.55,.42,.12],[s*.57,.76,.34],.025)
 cyl(chair,gold,s*.55,.355,.015,.049,.049,.167).rotation.z=pi/2}
let seat=[[-.68,1.56,.625],[-.53,1.11,.592],[-.39,.64,.55],[.04,.564,.55],[.48,.65,.55]].map(([z,y,w])=>[[-w,y,z],[0,y-.09,z-.024],[w,y,z]])
surface(chair,finish(mat(0xe1ae73),linen,.007),seat.map(([a,b,c],j)=>Array.from({length:21},(_,i)=>{
 const p=V(...a).lerp(V(...c),i/20)
 p.y-=.09*(1-(i/10-1)**2)
 p.z-=(.024+cos(i*1.4+j)*.009)*sin(pi*i/20)
 return p.toArray()
})))
for(let i of [0,2])wire(chair,cream,seat.map(a=>a[i]),.023)
for(let row of [seat[0],seat[4]])wire(chair,cream,row,.023)
const table=item(-2.58,-.87,.05,3.4,2)
const boards=[0xb36f45,0xc78652].map(c=>finish(mat(c),timber,.006))
for(let i=0;i<7;i++)box(table,boards[i%2],0,.914,(i-3)*.146,2.05,.078,.14,.016)
for(let s of [-1,1])for(let k of [-1,1])rod(table,metal,[s*.86,.026,k*(.423+s*.032)],[-s*.69,.89,k*(.423+s*.032)],.03)
function mug(p,x,y,z){let g=group(p,x,y,z);cyl(g,cream,0,.115,0,.114,.101,.23);cyl(g,dark,0,.232,0,.1,.1,.005);wire(g,cream,[[.096,.179,0],[.186,.173,0],[.187,.063,0],[.096,.054,0]],.017)}
mug(table,.774,.955,.228);cyl(table,cream,.566,.979,-.194,.221,.16,.046)
const pot=item(2.42,1.13,-.21,2.3,2)
for(let s of [-1,1])for(let k of [-1,1])rod(pot,metal,[s*.57,.012,k*.45],[s*.43,.56,k*.31],.024)
for(let j=-3;j<=3;j++)rod(pot,metal,[-.51,.56,j*.11],[.51,.56,j*.11],.023)
cyl(pot,metal,0,.165,0,.24,.27,.33);cyl(pot,gold,0,.36,0,.16,.125,.09)
cyl(pot,unlit(0xff7921),0,.461,0,.14,.17,.12)
lathe(pot,metal,[[0,.58],[.31,.58],[.389,.65],[.406,.97],[.43,1],[.397,1.038],[.29,1.08],[0,1.11]])
cyl(pot,gold,0,1.129,0,.071,.051,.076)
wire(pot,metal,[[-.413,.96,0],[-.382,1.29,0],[0,1.52,0],[.382,1.29,0],[.413,.96,0]],.021)
for(let s of [-1,1])rock(pot,gold,s*.399,.966,0,.052,.052,.05)
mug(pot,.683,0,.205)
const pack=item(3.81,-.06,-.68,2.6,1.9),olive=mat(0x777347)
finish(olive,linen,.008)
box(pack,olive,0,.598,0,1.01,1.19,.62,.17)
box(pack,wood,0,.372,.346,.84,.53,.264,.08)
box(pack,0xa65a2c,0,1,.08,1.06,.41,.693,.119)
rod(pack,0xbd874a,[-.655,1.284,0],[.655,1.284,0],.185)
for(let s of [-1,1]){
 box(pack,olive,s*.52,.43,0,.23,.647,.44,.08)
 box(pack,dark,s*.3,.665,.46,.084,1.02,.058,.023)
 box(pack,dark,s*.3,.748,.498,.122,.115,.028,.01)
 rod(pack,dark,[s*.27,1.284,0],[s*.35,1.284,0],.195)
 wire(pack,wood,[[s*.25,1.06,-.28],[s*.35,.78,-.524],[s*.31,.18,-.29]],.056)}

// Shiba, local +Z points toward the nose. Keep the paws grounded as the spine tilts.
// Small hardware, stitching and camping supplies
function hoop(parent,m,x,y,z,radius,tube,angle=pi/2){
 const ring=mesh(parent,new T.TorusGeometry(radius,tube,6,36),m,x,y,z)
 ring.rotation.x=angle;return ring
}
const cord=mat(0xdbc19a),copper=mat(0xb65e36,{metalness:.42,roughness:.35})
const thread=mat(0xe2c39c),leather=finish(mat(0x834426),hide,.004)
function badge(parent,x,y,z,scale){
 const b=group(parent,x,y,z)
 b.scale.setScalar(scale)
 box(b,leather,0,0,0,.235,.122,.014,.006)
 for(let i=0;i<2;i++){
  let x=-.026+.064*i
  wire(b,cord,[[x-.053,-.029,.009],[x,.025-i*.015,.009],[x+.053,-.029,.009]],.004)
 }
 return b
}
for(const s of [-1,1]){
 // Stitching, pole fittings, tension adjustment and quilted sleeping bags
 for(const z of [-1.42,1.42]){
  cyl(tent,gold,1.968*s,1.018,z,.039,.039,.054)
  box(tent,leather,s*2.557,.443,z*1.147,.108,.045,.05,.009).rotation.z=-s*.89
  hoop(tent,copper,s*2.833,.113,z*1.25,.043,.01,0)
 }
 for(const z of [-.87,.87]){
  const pts=canopy(s,z).map(([x,y,z])=>[x,y+.007,z])
  wire(tent,trim,pts,.009)
 }
 const quilt=finish(mat(s===1?0xb75534:0x44695a),linen,.004)
 for(let i=0;i<8;i++)box(tent,quilt,s*.52,.418,-.53+i*.218,.943,.119,.236,.059)
 for(const z of [.53,.59,.74])box(tent,cream,s*.52,.477,z,.928,.018,.032,.006)
 wire(tent,cream,[[s*.97,.435,.96],[s*.98,.466,.6],[s*.98,.457,-.54]],.011)
 for(const x of [.27,.55,.79])rock(tent,cord,x*s,.599,-.89,.025,.009,.025)
}
wire(tent,cord,[[0,2.55,1.57],[.017,2.4,1.59],[.004,2.3,1.58]],.009)
hoop(tent,gold,0,2.53,1.57,.04,.009,0)
cyl(tent,gold,0,2.306,1.58,.013,.019,.052)
const innerGlow=halo(tent,0,1.13,-.93,2.44,0xff8526,.36)
wire(tent,dark,[[-1.18,1.64,-1.29],[0,1.43,-1.29],[1.18,1.64,-1.29]],.009)
for(let i=-4;i<=4;i++){
 const x=i*.26,y=1.427+.15*x*x
 cyl(tent,metal,x,y-.027,-1.29,.021,.021,.062)
 rock(tent,unlit(0xffebb3),x,y-.069,-1.29,.034,.046,.034,1)
 halo(tent,x,y-.069,-1.26,.42,0xff9325,.74)
}
badge(chair,0,1.313,-.582,1.06).rotation.x=-.3
for(let s of [-1,1]){
 wire(chair,thread,seat.map(row=>{let [x,y,z]=row[s>0?2:0];return [x*.94,y+.003,z+.009]}),.006)
 for(const k of [-1,1]){
  cyl(chair,dark,(.55+.036*k)*s,.035,.49*k,.048,.06,.066)
  cyl(table,metal,.86*s,.03,(.423+s*.032)*k,.047,.057,.056)
  rock(chair,gold,.57*s,.821,k*.311,.018,.016,.018)
 }
 for(let j=0;j<7;j++)cyl(table,gold,s*.927,.953,(j-3)*.146,.012,.013,.006,8)
 rod(table,gold,[0,.505,s*.348],[0,.505,s*.498],.042)
 box(table,metal,s*.925,.85,0,.06,.064,1.02,.01)
}
const kettle=group(table,-.569,.957,-.062)
lathe(kettle,copper,[[0,0],[.171,0],[.203,.045],[.187,.224],[.143,.262],[.163,.28],[.11,.31],[0,.315]])
hoop(kettle,gold,0,.271,0,.156,.011)
cyl(kettle,metal,0,.331,0,.042,.031,.042)
wire(kettle,metal,[[-.176,.22,0],[-.196,.39,0],[0,.496,0],[.18,.39,0],[.176,.22,0]],.015)
rod(kettle,copper,[-.139,.107,0],[-.317,.298,0],.079,.04)
hoop(kettle,gold,-.315,.296,0,.041,.007)
for(let i=0;i<3;i++){
 const bun=rock(table,0xd68b3c,.462+.104*i,1.047,-.194,.051,.046,.114,1)
 bun.rotation.y=i*.16
}
for(const [p,x,y,z] of [[pot,.683,0,.205],[table,.774,.955,.228]]){
 hoop(p,metal,x,y+.23,z,.112,.009)
 hoop(p,metal,x,y+.022,z,.103,.007)
}
for(let i=0;i<14;i++){
 let a=tau*i/14
 box(lantern,dark,.099*cos(a),.723,.099*sin(a),.019,.041,.016,.005).rotation.y=-a
}
for(let s of [-1,1]){
 wire(lantern,gold,[[.117*s,.222,.077],[.108*s,.29,.13],[0,.423,.175],[-.097*s,.59,.09],[-.11*s,.621,.055]],.005)
 rock(lantern,gold,s*.175,.643,0,.029,.029,.031,1)
}
rod(lantern,gold,[0,.147,.086],[0,.147,.188],.016)
rod(lantern,copper,[0,.147,.18],[0,.147,.209],.038)
cyl(lantern,gold,0,.247,0,.063,.078,.049)
cyl(lantern,dark,0,.285,0,.024,.03,.037)
for(const y of [.044,.182,.638,.78])hoop(lantern,gold,0,y,0,y>.7?.117:y<.09?.202:y>.6?.18:.108,.007)
for(const y of [.647,.972,1.013])hoop(pot,metal,0,y,0,y<.7?.38:.419,.014)
hoop(pot,copper,0,.261,0,.248,.014)
rod(pot,gold,[0,.233,.2],[0,.233,.308],.027)
rod(pot,leather,[0,.233,.303],[0,.233,.346],.056)
for(let s of [-1,1]){
 rod(pot,metal,[s*.51,.55,-.376],[s*.51,.55,.376],.023)
 for(let j of [-1,1])rock(pot,gold,s*.437,.556,j*.305,.038,.034,.036,1)
}
for(let i=0;i<16;i++){
 let a=tau*i/16
 cyl(pot,unlit(0xffc36b),.161*cos(a),.472,.161*sin(a),.001,.018,.106)
}
halo(pot,0,.48,0,.72,0xff6321,.65)
const steam=Array.from({length:10},()=>halo(pot,0,1.14,0,.25,0xfff2db,.09))
badge(pack,0,1.016,.436,1.19)
box(pack,leather,0,.574,.47,.805,.133,.049,.023)
wire(pack,cord,[[-.375,.535,.499],[0,.517,.5],[.375,.535,.499]],.006)
for(let s of [-1,1]){
 box(pack,leather,s*.526,.695,0,.232,.139,.475,.061)
 box(pack,wood,s*.302,.688,.494,.071,.969,.021,.01)
 for(let j of [-1,1]){
  box(pack,gold,s*.302+j*.055,.748,.52,.014,.122,.019,.005)
  box(pack,gold,s*.302,.748+j*.058,.52,.114,.014,.019,.005)
 }
 for(let i=0;i<4;i++)rock(pack,dark,s*.302,.282+i*.094,.506,.01,.012,.005)
 const spiral=[]
 for(let i=0;i<=60;i++){
  let a=i*.31,l=.015+i*.00253
  spiral.push([s*.66,1.284+l*sin(a),l*cos(a)])
 }
 wire(pack,leather,spiral,.009)
}
wire(pack,dark,[[-.188,1.194,-.18],[-.145,1.384,-.208],[.145,1.384,-.208],[.188,1.194,-.18]],.027)

const actions=$('#actions'),mix=$('#mix'),love=$('#love')
let commandDog,petHead
const dog=item(0,0,0,1.16,1.98)
// A single indexed sweep. The two fur colours share a ring instead of
// meeting at the open ends of two tubes with unrelated tangents.
function curledTail(parent,coat,bib){
 const curve=new T.CatmullRomCurve3([
  V(0,-.054,.048),V(0,.028,-.054),V(0,.135,-.152),
  V(0,.291,-.122),V(0,.367,.012),V(0,.301,.158),
  V(0,.231,.168),V(0,.181,.123)
 ])
 const g=new T.BufferGeometry(),points=[],uv=[],indices=[]
 const steps=56,n=18,tip=.057,split=39
 function ring(center,dir,radius,u){
  const first=points.length/3
  for(let j=0;j<n;j++){
   const a=j*tau/n
   points.push(radius*cos(a),center.y+radius*sin(a)*dir.z,center.z-radius*sin(a)*dir.y)
   uv.push(u,.5+.5*cos(a))
   if(first){
    const p=first+j,q=first+(j+1)%n
    indices.push(p-n,q-n,p,p,q-n,q)
   }
  }
 }
 for(let i=0;i<=steps;i++){
  const t=i/steps
  const radius=.084+.009*sin(t*pi)-.027*T.MathUtils.smoothstep(t,.52,1)
  ring(curve.getPointAt(t),curve.getTangentAt(t),radius,t)
 }
 const end=curve.getPointAt(1),dir=curve.getTangentAt(1)
 for(let i=1;i<6;i++){
  const a=i*pi/12
  ring(end.clone().addScaledVector(dir,tip*sin(a)),dir,tip*cos(a),1+.06*sin(a))
 }
 const last=points.length/3-n
 for(const [base,center,reverse] of [[0,curve.getPointAt(0),true],[last,end.addScaledVector(dir,tip),false]]){
  const pole=points.length/3
  points.push(...center.toArray());uv.push(reverse?0:1.06,.5)
  for(let j=0;j<n;j++){
   const a=base+j,b=base+(j+1)%n
   if(reverse)indices.push(pole,b,a)
   else indices.push(pole,a,b)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 const seam=split*n*6
 g.addGroup(0,seam,0)
 g.addGroup(seam,indices.length-seam-n*3,1)
 g.addGroup(indices.length-n*3,n*3,0)
 const curl=mesh(parent,g,coat)
 curl.material=[coat,bib];curl.name='CurledTail';curl.castShadow=curl.receiveShadow=true
}
function makePup(){
 const coat=mat(0xe68a3e,{emissive:0x261005}), bib=mat(0xffefd0,{emissive:0x261c12})
 const ink=mat(0x1c1110), scarf=mat(0xdb3025,{emissive:0x340404})
 const body=group(dog), head=group(dog), tail=group(body)
 const kerchief=group(head,0,-.174,.103)
 const clothPanel=group(kerchief,0,.174,-.103)
 rock(body,coat,0,0,0,.225,.237,.451,1).name='Torso'
 rock(body,bib,0,-.063,.082,.208,.192,.369,1)
 rock(body,bib,0,.02,.27,.209,.245,.197,1)
 finish(coat,hide,.002);finish(bib,linen,.001);finish(scarf,linen,.005)
 rock(head,coat,0,.015,0,.276,.245,.238,1)
 rock(head,bib,0,-.078,.053,.268,.168,.218,1)
 rock(head,bib,0,-.063,.214,.141,.102,.122,1)
 for(let s of [-1,1]){
  for(let j=0;j<3;j++)rock(head,ink,s*(.065+j*.017),-.065-(j%2)*.016,.317-j*.012,.005,.005,.005,1)
  wire(clothPanel,scarf,[[0,-.377,.14],[s*.096,-.261,.125],[s*.152,-.19,.12]],.006)
  rock(head,coat,s*.214,.002,-.014,.068,.101,.115,2)
 }
 hoop(clothPanel,gold,0,-.264,.167,.034,.006,0)
 rock(head,ink,0,-.019,.32,.057,.038,.034,1)
 const tongue=rock(head,0xff8980,0,-.155,.278,.044,.069,.022,1)
 wire(head,ink,[[-.089,-.102,.286],[-.055,-.121,.306],[0,-.098,.326],[.055,-.121,.306],[.089,-.102,.286]],.009)
 const legs=[],eyes=[],ears=[]
 for(const s of [-1,1]){
  const ear=group(head,s*.165,.154,-.018)
  cyl(ear,coat,0,.092,0,.014,.127,.243,5).scale.z=.72
  surface(ear,0x993f32,[[[-.071,.024,.078],[.071,.024,.078]],[[0,.188,.032],[0,.188,.032]]])
  ears.push(ear)
  const eye=group(head,.121*s,.038,.211)
  rock(eye,ink,0,0,0,.034,.04,.021,1)
  rock(eye,unlit(0xffffff),-.008,.013,.017,.009,.01,.006)
  rock(head,bib,.127*s,.112,.183,.038,.018,.018,1)
  eyes.push(eye)
  for(const front of [true,false]){
   let upper=rock(dog,coat,0,0,0,1,1,1,1)
   let lower=cyl(dog,bib,0,0,0,.077,.061,1,10)
   let paw=rock(dog,bib,0,0,0,.081,.062,.112,1)
   legs.push({s,front,upper,lower,paw})
  }
 }
 rock(head,scarf,0,-.188,-.038,.235,.074,.216,1)
 surface(clothPanel,scarf,[[[-.17,-.177,.105],[.17,-.177,.105]],[[0,-.393,.136],[0,-.393,.136]]])
 rock(clothPanel,gold,0,-.264,.16,.034,.034,.015,1)
 curledTail(tail,coat,bib)
 const smooth=x=>T.MathUtils.smoothstep(x,0,1)
 const up=V(0,1,0),delta=V(),goal=V(),hip=V(),foot=V(),knee=V()
 function segment(o,a,b,width){
  o.position.lerpVectors(a,b,.5)
  const d=delta.subVectors(b,a)
  if(width)o.scale.set(width,d.length()*.5+.074,width*1.13)
  else o.scale.y=d.length()
  o.quaternion.setFromUnitVectors(up,d.normalize())
 }
 // Roll the skeleton around its spine without rotating the ground shadow.
 const spine=group(dog,0,.28,0),rig=group(spine,0,-.28,0)
 rig.add(...dog.children.filter(o=>o!==spine&&!o.userData.shadow))
 const contactMeshes=[]
 rig.traverse(o=>{if(o.isMesh)contactMeshes.push(o)})
 // During a roll the support point moves from paws to shoulder, back and
 // shoulder again. Solve that height from mesh vertices only while rolling.
 function groundRoll(){
  spine.updateMatrixWorld(true)
  let floor=Infinity
  for(const o of contactMeshes){
   if(!o.visible)continue
   const m=o.matrixWorld.elements,p=o.geometry.attributes.position.array
   for(let i=0;i<p.length;i+=3)floor=Math.min(floor,m[1]*p[i]+m[5]*p[i+1]+m[9]*p[i+2]+m[13])
  }
  spine.position.y-=floor
 }
 petHead=head
 let manual='',age=0,limit=0,sit=0,pet=0,blend=0,roll=0,queued='',rise=0
 commandDog=kind=>{
  if(manual==='roll'&&age<2.32){queued=kind;return}
  manual=kind;age=0;limit={pet:3.4,sit:9,roll:2.8,stand:6}[kind]
  dog.userData.command=kind
 }
 const random=(a,b)=>a+Math.random()*(b-a)
 let action='idle',elapsed=0,duration=random(3,5),queue=[],clock=0,loops=1
 function next(){
  if(!queue.length){
   queue=['run','stretch','sleep']
   for(let i=2;i>0;i--){let j=Math.floor(Math.random()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]]}
  }
  action=action==='idle'?queue.pop():'idle'
  loops=Math.random()<.24?2:1
  duration={idle:random(2.5,5),run:loops*random(4.3,5.2)+1.4,stretch:random(3.2,4.2),sleep:random(8,15)}[action]
  elapsed=0
 }
 return dt=>{
  clock+=dt
  if(actions.hidden)age+=dt
  if(manual&&age>=limit){
   manual='';dog.userData.command=''
   if(queued){const todo=queued;queued='';commandDog(todo)}
   if(action!=='run'){action='idle';elapsed=0;duration=random(2,4)}
  }
  const approach=(value,target,rate)=>T.MathUtils.damp(value,target,rate,dt)
  blend=approach(blend,manual?1:0,10)
  sit=approach(sit,manual==='sit'?1:0,6)
  rise=T.MathUtils.clamp(rise+(manual==='stand'?1.47:-1.94)*dt,0,1)
  const stand=smooth(rise)
  dog.userData.lift=.215*stand
  pet=approach(pet,manual==='pet'?1:0,8)
  const tuck=manual==='roll'?smooth(age/.58)*smooth((2.77-age)/.61):0
  roll=manual==='roll'?tau*smooth((age-.54)/1.65):0
  spine.rotation.z=roll
  spine.position.set(-.17*sin(roll),.28,0)
  love.hidden=pet<.15
  if(!manual&&actions.hidden)elapsed+=dt
  if(elapsed>=duration)next()
  const edge=Math.min(elapsed,duration-elapsed)
  const sleep=action==='sleep'?smooth(edge/1.25)*(1-blend):0
  const bow=action==='stretch'?smooth(edge/.94)*(1-blend):0
  const run=action==='run'?smooth(edge/.65)*(1-blend):0
  // Ramp speed at the start and finish, keeping the steps tied to distance.
  const ramp=.32
  const travel=x=>x<0?0:x<ramp?x*x/(2*ramp):x-ramp/2
  const length=duration-1.4
  const progress=action==='run'?(travel(elapsed-.7)-travel(elapsed-.7-length+ramp))/(length-ramp):0
  const a=.34+tau*loops*progress
  const phase=progress*loops*tau*10
  dog.position.set(-.34+1.57*cos(a),0,1.58+1.53*sin(a))
  dog.rotation.y=-a-.58*(1-run)
  const breath=sin(clock*2.6)*.009
  const height=.435+breath+.034*run*cos(phase*2)-.17*sleep-.071*bow-.114*sit-.177*tuck
  body.position.set(0,height,0)
  body.rotation.x=.461*bow-.56*sit+.046*run*sin(phase)
  tail.position.set(0,.123,-.317)
  tail.rotation.set(-.23*sleep,0,(.38+.22*run+.5*pet)*sin(clock*8)*(1-sleep)*(1-tuck)+sleep*1.42+sit*.87)
  head.position.set(0,.691+breath-.402*sleep-.398*bow-.045*sit-.275*tuck+.03*pet*cos(clock*7)+.035*run*cos(phase*2-.42),.356-.139*sit+.098*tuck+.174*sleep+.217*bow)
  head.rotation.set(.11*bow+.18*sleep+.036*sin(clock*3),(.21*sin(clock*1.49)+.16)*(1-sleep-run-bow),.12*sin(clock*1.7)*(1-sleep-run)+.14*sleep)
  head.rotation.z+=pet*(.28+.1*sin(clock*6))
  head.rotation.x-=.24*pet
  // Keep the weight over the hind paws while the chest rises.
  const sway=.014*sin(clock*2.9),bob=.012*sin(clock*3.65)
  body.position.lerp(goal.set(sway,.638+breath,-.23),stand)
  body.rotation.x=T.MathUtils.lerp(body.rotation.x,-1.405+.018*sin(clock*2.9),stand)
  head.position.lerp(goal.set(sway*1.6,1.082+breath,-.105),stand)
  head.rotation.x-=.09*stand
  // Turn the curl outwards at the extremes of a wag, clear of the rump.
  tail.rotation.x-=.36*Math.abs(sin(tail.rotation.z))+.12*stand
  tail.rotation.z+=stand*.62
  eyes.forEach(e=>{
   e.scale.y=1-.93*Math.max(sleep,pet,smooth((cos(clock*1.87)-.983)/.017))
   e.children[1].visible=e.scale.y>.25
  })
  // Fold the neckerchief back under the chin when the dog lies down.
  kerchief.rotation.x=1.35*Math.max(sleep,bow,tuck)+.29*sit
  tongue.visible=sleep<.15&&bow<.5&&tuck<.3
  ears.forEach((e,i)=>e.rotation.z=(i?1:-1)*(-.22-.53*sleep-.94*tuck+.073*sin(clock*6+i)))
  for(const {s,front,upper,lower,paw} of legs){
   const dir=front?1:-1,x=.132*s
   const step=phase+(s*dir>0?pi:0)
   hip.set(x,height-dir*.117*bow+dir*.121*sit,.254*dir-.054*sit)
   foot.set(x,.062+.135*run*Math.max(0,sin(step)),dir*.266-.211*run*cos(step)+(front?.44*bow+.363*sleep:.24*sleep-.065*bow))
   foot.z+=front?.047*sit:.265*sit
   foot.y+=tuck*(.106+.041*sin(age*11+dir))
   foot.x+=s*.05*tuck
   knee.lerpVectors(hip,foot,.49)
   knee.z-=dir*(.04+.084*run*Math.max(0,sin(step))+.079*sleep)
   knee.x+=s*(.053*sleep+.057*sit);if(!front){knee.y+=.068*sit;knee.z+=.086*sit}
   if(front){
    // Elbows stay beside the rib cage, wrists forward, toes curled down.
    hip.lerp(goal.set(s*.16+sway,.839+breath,-.124),stand)
    knee.lerp(goal.set(s*.182+sway,.674+breath,-.047),stand)
    foot.lerp(goal.set(s*.133+sway,.748+bob+s*.013,.139),stand)
   }else{
    hip.lerp(goal.set(s*.132,.394+breath,-.273),stand)
    knee.lerp(goal.set(s*.148,.224,-.175),stand)
    foot.lerp(goal.set(x,.062,-.266),stand)
   }
   segment(upper,hip,knee,front?.088:.115);segment(lower,foot,knee)
   paw.rotation.x=front?stand*(1.22+.06*sin(clock*4+s)):0
   paw.position.copy(foot);paw.position.z+=.034
   if(front)paw.position.y-=.061*stand
  }
  if(roll>0&&roll<tau)groundRoll()
 }
}
const dogPortraitLight=put(dog,new T.PointLight(0xffd1a2,0,3),-.92,1.52,1.13)
const animateDog=makePup()
animateDog(0)
const dogShape=new T.DodecahedronGeometry(1,3)
dog.traverse(o=>{
 if(o.geometry?.type==='DodecahedronGeometry'){o.geometry.dispose();o.geometry=dogShape}
})

for(const root of items.slice(1))root.traverse(o=>{
 if(o.isMesh&&o.material.isMeshStandardMaterial&&!o.material.transparent){
  o.castShadow=true;o.receiveShadow=true
 }
})
// Batch static parts that share a material, leaving articulated parts separate.
function combineParts(parent){
 const pools=new Map()
 for(const o of parent.children){
  if(!o.isMesh||!o.material.isMeshStandardMaterial||o.material.transparent||!o.geometry.attributes.uv)continue
  if(!pools.has(o.material))pools.set(o.material,[])
  pools.get(o.material).push(o)
 }
 for(const [material,parts] of pools){
  if(parts.length<3)continue
  const geos=parts.map(part=>{
   part.updateMatrix()
   const g=part.geometry.index?part.geometry.toNonIndexed():part.geometry.clone()
   g.applyMatrix4(part.matrix)
   for(const key of Object.keys(g.attributes))if(!['position','normal','uv'].includes(key))g.deleteAttribute(key)
   return g
  })
  const data=mergeGeometries(geos)
  if(data){
   parent.remove(...parts)
   const joined=mesh(parent,data,material);joined.castShadow=joined.receiveShadow=true
  }
  geos.forEach(g=>g.dispose())
 }
}
// Flatten the log assemblies before batching, preserving the local rotations.
for(const log of fire.children.filter(o=>o.isGroup)){
 for(const part of [...log.children])fire.attach(part)
 log.removeFromParent()
}
for(const p of [tent,table,chair,pack,pot,lantern,kettle,fire])combineParts(p)
const paths=[
'M2 20L11 4l11 16H2M8 20l4-7 4 7M18 7l2-4 3 6h-4M21 9v4',
'M2 20L12 4l10 16H2M6 20l6-10 6 10M12 10v10M9 2l3 2 3-2',
'M12 22C3 22 1 13 8 8q-1 4 2 4 4-5 1-10c8 4 13 19 1 20ZM12 22q-5-2 0-7 5 5 0 7',
'M6 21h12l-2-4H8l-2 4ZM8 17Q4 13 8 8h8q4 5 0 9M6 8l3-3h6l3 3M8 6Q6 1 12 1t4 5M12 11v3',
'M3 4h11l3 10H6L3 4ZM6 14h15l-6 4-9-4ZM6 21l15-7M10 16l9 5',
'M2 7l13-3 7 4-14 3-6-4ZM4 9l14 12M18 10L6 21M21 9v9M3 8v10',
'M4 10h16v7q0 4-4 4H8q-4 0-4-4ZM2 13h2m16 0h2M3 8h18M6 8q6-6 12 0M11 4h2',
'M8 5q0-4 4-4t4 4M5 21V9q0-4 4-4h6q4 0 4 4v12H5ZM5 10H2v9h3m14 0h3v-9h-3M8 21v-7h8v7M5 9h14M9 8v3m6-3v3',
'M12 21v-9Q1 13 3 4q9 0 9 8 0-10 10-10 0 10-10 10M6 21h12',
'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
'M4 21L16 9M6 19Q-1 6 21 3q1 20-15 16Z',
'M12 1v22M9 3l3 3 3-3M9 21l3-3 3 3M2 6l20 12M2 18L22 6M3 10l3-2V5m12 0v3l3 2M3 14l3 2v3m12 0v-3l3-2',
'M21 14A9 9 0 0 1 10 3a9.4 9.4 0 1 0 11 11Z',
'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
'M3 12a9 9 0 1 0 3-7L3 8M3 3v5h5',
'M7 7C-1 9 0 17 12 17s13-8 5-10M9 14l3 3-3 3M12 3v8',
'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 6v4',
'M5 17Q12 4 19 17C21 24 14 20 12 20S3 24 5 17ZM4 9a1.8 2.5 0 1 0 .1 0M9 3a1.8 2.6 0 1 0 .1 0M15 3a1.8 2.6 0 1 0 .1 0M20 9a1.8 2.5 0 1 0 .1 0']
const icon=n=>'<svg viewBox="0 0 24 24"><path d="'+paths[n]+'"/></svg>'
function buttons(id,names,icons,fn,labels=true){let p=$(id);return names.map((name,i)=>{let b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);b.innerHTML=icon(icons[i])+(labels?name:'');b.onclick=()=>fn(i,b);p.append(b);if(p.tagName!='NAV')b.className='single';return b})}
function active(arr,i){arr.forEach((b,k)=>b.setAttribute('aria-pressed',k==i))}
let selected=0,season=1,day=0
const dock=buttons('#dock',['全景','帐篷','篝火','煤油灯','折叠椅','露营桌','炊具','背包','小狗'],[0,1,2,3,4,5,6,7,17],focusItem)
const seasons=buttons('#season',['春','夏','秋','冬'],[8,9,10,11],i=>{season=i;weather()})
const times=buttons('#time',['白天','夜晚'],[9,12],i=>{day=1-i;weather()},false)
buttons('#full',['切换全屏'],[13],()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen(),false)
buttons('aside',['自动旋转','复位视角'],[15,14],(i,b)=>{if(i)frame();else{ctl.autoRotate=!ctl.autoRotate;b.setAttribute('aria-pressed',ctl.autoRotate)}},false)
const drift=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(1200*3).map(()=>rnd()*20-10),3)),new T.PointsMaterial({size:.061,fog:false,map:fade,transparent:true,depthWrite:false}))
scene.add(drift)
function weather(){
 active(times,1-day);active(seasons,season);litter.visible=season!==3
 let colors=[[0x727d45,0x9bc34b,0x226149,0x549e54,0xff91be],[0xa78765,0x7c943f,0x1b503e,0x366b51,0xffc34c],[0x95532d,0xce792d,0x913218,0xe47821,0xffc637],[0xe6f2ff,0xc4e6fa,0x587589,0xe8f5ff,0xffffff]][season]
 ;[ground,grass,leaf,tips,flowers].forEach((m,i)=>m.color.setHex(colors[i]))
 drift.material.color.setHex([0xff9abc,0xffed73,0xff8123,0xffffff][season])
 drift.geometry.setDrawRange(0,[310,125,265,1200][season])
 drift.material.size=[.145,.089,.18,.12][season]
 sky.material.uniforms.day.value=day;stars.visible=!day
 hemi.intensity=day?1.45:.56;sun.intensity=day?2.64:.68
 sun.color.setHex(day?0xffe6c5:0x9ebfff)
 mountains.forEach((m,i)=>m.color.setHex((day?[0x598198,0x809ead,0xa5bcc8]:[0x253658,0x394a71,0x685f82])[i]))
 scene.fog.color.setHex(day?0xb2d2e2:0x344774)
 scene.fog.far=day?36:31
}
ctl.enableDamping=true;ctl.enablePan=false;ctl.maxPolarAngle=1.55;ctl.autoRotateSpeed=1.1
const campsitePositions=items.map(g=>g?.position.clone())
function focusItem(i){
 selected=i;active(dock,i)
 items.forEach((g,j)=>{if(!j)return;g.visible=!i||i==j;if(g!==dog){g.position.copy(campsitePositions[j]);if(i===j)g.position.set(0,0,0)}})
 lamp.position.y=i?0:.956
 if(!i)items.slice(1).forEach(g=>g.updateMatrixWorld(true))
 love.hidden=true
 const gesture=matchMedia('(pointer:coarse)').matches?'长按':'右键'
 $('#hint').innerHTML=icon(16)+'拖动旋转<i></i>'+(dog.visible?gesture+'小狗互动':'缩放查看')+'<i></i>'+(i?'点击全景返回':'点击单独查看')
 frame()
}
function frame(){
 let aspect=innerWidth/innerHeight,dist,target
 ctl.enableDamping=false;ctl.update();ctl.enableDamping=true
 if(!selected){dist=9.55;cam.zoom=Math.min(innerHeight<670?.88:1,aspect/1.29);target=V(0,1.23,0);cam.position.set(0,1.23+dist*.151,dist)}
 else{
 cam.zoom=Math.min(innerHeight<670?.8:1,aspect/.98)
 let g=items[selected],b=new T.Box3()
 g.updateWorldMatrix(true,true);g.traverse(o=>{if(o.isMesh&&!o.userData.shadow&&!o.userData.particle)b.expandByObject(o,true)})
 target=b.getCenter(V());dist=b.getSize(V()).length()*1.68
 if(selected==2){target.y=.86;dist=5.1}
 if(g===dog){target.copy(dog.position);target.y=.55+dog.userData.lift;dist=2.9}
 if(selected==1)dist*=.8;target.y-=dist*.042
 cam.position.copy(target).addScaledVector(V(g===dog?-.31:.24,.22,1).normalize(),dist)
 }
 cam.updateProjectionMatrix();ctl.target.copy(target);ctl.minDistance=dist*.33;ctl.maxDistance=Math.max(dist*1.35,5);ctl.update()
}
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setPixelRatio(Math.min(devicePixelRatio,1.65));r.setSize(innerWidth,innerHeight);frame()}
onresize=resize;weather();focusItem(0);resize()
const pickMeshes=[]
for(const root of items.slice(1))root.traverse(o=>{
 if(o.isMesh&&!o.userData.shadow&&!o.userData.particle){
  o.userData.ownerIndex=items.indexOf(root)
  pickMeshes.push(o)
 }
})
let start,hoverEvent,ray=new T.Raycaster()
function pick(e){
 cam.updateMatrixWorld();dog.updateMatrixWorld();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 return ray.intersectObjects(pickMeshes,false)[0]?.object.userData.ownerIndex||0
}
actions.querySelector('strong').insertAdjacentHTML('afterbegin',icon(17))
const sound=document.createElement('button')
sound.className='single';sound.title='营地声音';sound.setAttribute('aria-label','营地声音')
$('.tools').insertBefore(sound,$('#full'))
const tracks=[$('#music'),$('#fire')],sliders=[$('#tune'),$('#crackle')]
let muted=false,started=false,context,gains=[]
function levels(){
 tracks.forEach((track,i)=>{
  const volume=muted?0:sliders[i].valueAsNumber/100
  if(gains[i])gains[i].gain.setTargetAtTime(volume,context.currentTime,.04)
  else track.volume=volume
 })
 const audible=started&&!muted&&sliders.some(s=>s.valueAsNumber)
 sound.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z '+(audible?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m-6 0 6-6')+'"/></svg>'
 $('#mute').textContent=muted?'恢复声音':'全部静音'
}
function startSound(){
 if(muted||document.hidden)return
 if(!context&&window.AudioContext){
  context=new AudioContext()
  gains=tracks.map(track=>{
   const gain=context.createGain()
   gain.gain.value=0;track.volume=1
   context.createMediaElementSource(track).connect(gain).connect(context.destination)
   return gain
  })
 }
 if(context?.state==='suspended')context.resume().catch(()=>{})
 started=true;levels()
 tracks.forEach(track=>{if(track.paused)track.play().catch(e=>{
  if(e.name!=='AbortError'){started=false;levels()}
 })})
}
levels()
sound.onclick=()=>{mix.hidden=!mix.hidden;sound.setAttribute('aria-expanded',!mix.hidden);startSound()}
$('#mute').onclick=()=>{muted=!muted;if(muted)tracks.forEach(t=>t.pause());else startSound();levels()}
sliders.forEach(s=>s.oninput=()=>{muted=false;startSound()})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)tracks.forEach(t=>t.pause())
 else if(started)startSound()
})
function closeActions(){actions.hidden=true}
function showActions(e){
 if(!dog.visible)return
 mix.hidden=true;actions.hidden=false
 actions.style.left=Math.max(8,Math.min(e.clientX+10,innerWidth-actions.offsetWidth-8))+'px'
 actions.style.top=Math.max(8,Math.min(e.clientY-actions.offsetHeight/2,innerHeight-actions.offsetHeight-8))+'px'
}
actions.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>{
 commandDog(['pet','sit','roll','stand'][i]);closeActions()
})
document.addEventListener('pointerdown',e=>{
 if(!actions.contains(e.target))closeActions()
 if(!mix.contains(e.target)&&!sound.contains(e.target))mix.hidden=true
 if(!started&&e.button===0)startSound()
},true)
let hold,held=false,suppressTap=false
// Touch browsers may synthesize a click on the menu under the released finger.
document.addEventListener('pointerdown',()=>{suppressTap=false},true)
document.addEventListener('click',e=>{
 if(suppressTap&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();suppressTap=false}
},true)
const dogHit=e=>dog.visible&&(items[selected]===dog||items[pick(e)]===dog)
canvas.oncontextmenu=e=>{
 e.preventDefault()
 if(dogHit(e)||held){
  if(e.pointerType==='touch'){held=true;suppressTap=true}
  startSound();showActions(e)
 }
}
canvas.onpointerdown=e=>{
 clearTimeout(hold);start=null
 held=false
 if(e.button!==0||!e.isPrimary)return
 start=[e.clientX,e.clientY]
 if(e.pointerType!=='mouse'&&dogHit(e))hold=setTimeout(()=>{held=true;showActions(e)},520)
}
canvas.onpointercancel=()=>{clearTimeout(hold);start=null}
canvas.onpointerup=e=>{
 clearTimeout(hold)
 if(held&&e.pointerType!=='mouse'){suppressTap=true;e.preventDefault()}
 if(e.button===0&&!held&&!selected&&start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<5){
  const i=pick(e);if(i)focusItem(i)
 }
 start=null
}
canvas.onpointermove=e=>{
 if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>8)clearTimeout(hold)
 hoverEvent=!e.buttons&&!selected&&e.pointerType==='mouse'?e:null
 if(!hoverEvent)canvas.style.cursor=e.buttons?'grabbing':'grab'
}
onkeydown=e=>{
 if(e.key=='Escape'){
  if(!actions.hidden||!mix.hidden){closeActions();mix.hidden=true}
  else focusItem(0)
 }
}
const cut=new T.Plane()
r.localClippingEnabled=true
for(let m of [leaf,tips,bark])m.clippingPlanes=[cut]
const previousDog=V(),dogDelta=V()
let last=0
r.setAnimationLoop(ms=>{
 let t=ms*.001,dt=Math.min(.08,t-last);last=t
 if(dog.visible){
  dogPortraitLight.intensity=items[selected]===dog&&!day?3.1:0
  const old=previousDog.copy(dog.position),oldLift=dog.userData.lift
  animateDog(dt)
  if(items[selected]===dog){
   const shift=dogDelta.subVectors(dog.position,old)
   shift.y+=dog.userData.lift-oldLift
   cam.position.add(shift);ctl.target.add(shift)
  }
 }
 ctl.update(dt)
 if(hoverEvent){canvas.style.cursor=!selected&&pick(hoverEvent)?'pointer':'grab';hoverEvent=null}
 if(dog.visible&&!love.hidden){
  cam.updateMatrixWorld()
  const point=petHead.getWorldPosition(V());point.y+=.41;point.project(cam)
  love.style.left=(point.x+1)*innerWidth*.5+'px'
  love.style.top=(1-point.y)*innerHeight*.5+'px'
 }
 cut.normal.set(-cam.position.x,0,-cam.position.z).normalize();cut.constant=5.1;sky.position.copy(cam.position)
 sky.material.uniforms.clock.value=t
 mist.forEach((o,i)=>{o.material.opacity=(day?.044:.107)+.026*sin(t*.28+i);o.position.y=1.07+.39*sin(i*32+t*.143)})
 let pulse=sin(t*12)+.6*sin(t*19.45)+.42*sin(t*33)
 if(fire.visible){
 flameClock.value=t
 smoke.forEach((o,i)=>{
  let u=(t*.32+i/9)%1
  o.position.set(.17*sin(u*6+i)*u+.39*u*u,1.18+u*1.75,.064*cos(i+u*5))
  o.scale.setScalar(.38+u*.84);o.material.opacity=.064*sin(u*pi)
 })
 light.intensity=(day?8:18)+pulse*1.6;flare.material.opacity=.55+pulse*.033
 flames.forEach((f,i)=>{f.scale.y=.96+.18*sin(t*7+i*4)+.085*sin(t*14+i);f.rotation.z=.115*sin(t*5+i)+.069*cos(t*4);f.rotation.y=.33*sin(t*6+i)})
 for(let i=0;i<sparks.count;i++){
  const k=(t*(.31+i%7*.05)+i*.618)%1,w=.014*(1-k)
  sparks.setMatrixAt(i,particleMatrix.makeScale(w,2.43*w,w).setPosition(
   .26*sin(i*42)+.19*sin(i+k*7)+k*k*.42,.48+k*(1.05+i%9*.145),cos(i*12)*.35))
 }
 sparks.instanceMatrix.needsUpdate=true
 }
 if(lamp.visible){lantern.rotation.z=.014*sin(t*1.6);wick.scale.y=.155+.016*pulse;wick.rotation.z=.093*sin(t*8);bulb.intensity=2.32+.16*pulse;shine.material.opacity=(day?.46:.8)+.065*sin(t*9)}
 if(pot.visible)steam.forEach((o,i)=>{
  let u=(t*.51+i*.1)%1
  o.position.set(.243+.105*sin(u*7+i)*u+.17*u*u,1.05+u*.83,.143+.043*cos(i+u*5))
  o.scale.set(.088+.26*u,.27+.26*u,1);o.material.opacity=.19*sin(u*pi)
 })
 innerGlow.material.opacity=.31+.014*pulse
 let pos=drift.geometry.attributes.position
 for(let i=0;i<drift.geometry.drawRange.count;i++){
 let y=pos.getY(i),x=pos.getX(i)
 if(season==1)y=.7+sin(t+i)*.49+(i%6)*.23
 else y-=dt*(.42+.12*(i%5))
 pos.setY(i,y<0?9:y);pos.setX(i,x>10?-10:x+dt*(.25+.31*sin(t+i)))}
 pos.needsUpdate=true;r.render(scene,cam)
})
