import * as T from 'three'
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
function surface(p,c,rows){let v=[];rows.slice(1).forEach((row,i)=>row.slice(1).forEach((b,j)=>{let a=row[j],d=rows[i][j],e=rows[i][j+1];v.push(...d,...a,...b,...d,...b,...e)}));let m=mesh(p,geo(v),c);m.material.side=T.DoubleSide;return m}
const hemi=put(scene,new T.HemisphereLight(0xc2d6ff,0x958399,1)),sun=put(scene,new T.DirectionalLight(0xffdfbc,1),-5,9,4)
scene.fog=new T.Fog(0x435583,7,32)
const sky=mesh(scene,new T.SphereGeometry(96,48,32),new T.ShaderMaterial({side:T.BackSide,uniforms:{day:{value:0}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;uniform float day;
void main(){
vec3 d=normalize(v);float h=max(0.,d.y);
vec3 n=mix(vec3(.98,.53,.33),vec3(.29,.37,.61),smoothstep(0.,.135,h));
n=mix(n,vec3(.035,.075,.21),smoothstep(.08,.34,h));
vec3 c=mix(n,mix(vec3(1.,.93,.78),vec3(.19,.61,.94),smoothstep(0.,.48,h)),day);
float a=distance(d,normalize(vec3(-.163,.126,-1.)));
c+=vec3(1.,.77,.49)*(.25*exp(-a*23.)+.14*exp(-a*68.));
gl_FragColor=vec4(mix(c,vec3(1.,.95,.8),1.-smoothstep(.019,.020,a)),1.);
}`}))
const stars=group(sky)
for(let j=1;j<=3;j++){let pts=[];for(let i=0;i<2400/j;i++){let a=rnd()*tau,h=rnd();pts.push(V(cos(a),h,sin(a)).normalize().multiplyScalar(80))}put(stars,new T.Points(new T.BufferGeometry().setFromPoints(pts),new T.PointsMaterial({size:j*.065,color:0xfff6e4,fog:false,transparent:true,opacity:.72})))}
const land=group(scene),ground=mat(0x6c543e),grass=mat(0x586332),leaf=mat(0x214e42),tips=mat(0x32664e),flowers=mat(0xffce77),bark=mat(0x493125),stone=mat(0x79716a),mountains=[]
cyl(land,ground,0,-.12,0,55,55,.24,96)
for(let j=0;j<3;j++){
 let rows=[[],[],[]],m=mat(0x293954,{fog:false});mountains.push(m)
 for(let i=0;i<=200;i++){let a=i*tau/200,R=34+8*j,h=2+j*1.43+1.3*sin(a*9+j*3)+.65*sin(21*a+j)+rnd()*.53
 ;[[-2,R-6],[h*.65,R-3+rnd()*3],[h,R]].forEach(([y,l],k)=>rows[k].push([sin(a)*l,y,cos(a)*l]))}
 surface(land,m,rows)
}
// Batch static stones, foliage and ground cover by material
let batches=new Map()
function batch(obj,m){obj.updateMatrix();let g=obj.geometry; if(g.index)g=g.toNonIndexed();g.applyMatrix4(obj.matrix);if(!batches.has(m))batches.set(m,[]);let v=batches.get(m);for(let a of g.attributes.position.array)v.push(a);obj.removeFromParent();g.dispose()}
function pine(x,z,h){
 batch(cyl(land,bark,x,h*.43,z,.025*h,.043*h,h*.86,7),bark)
 for(let j=0;j<7;j++){
 let y=h*(.15+j*.112),w=h*(.202-.019*j),v=[],pts=[]
 for(let i=0;i<16;i++){let a=i*tau/16+j*1.2,l=w*(i%2?.69:1)*(.82+.28*rnd());pts.push([x+l*sin(a),y+w*(i%2?.29:rnd()*.2),z+l*cos(a)])}
 pts.forEach((p,i)=>v.push(...p,...pts[(i+1)%16],x,y+w*1.64,z))
 let m=j%2?leaf:tips; m.side=T.DoubleSide;batch(mesh(land,geo(v),m),m)
 }}
for(let i=0;i<360;i++){let a=rnd()*tau,l=7+rnd()*24,x=sin(a)*l,z=cos(a)*l;if(z>0&&l<13)continue;pine(x,z,(2+rnd()*6)*(Math.abs(x)<6&&z<0?.42:1))}
for(let s of [-1,1])for(let i=0;i<7;i++)pine(s*(5.6+rnd()*2),2-i*1.5,5+rnd()*5)
for(let i=0;i<3900;i++){
 let x=rnd()*26-13,z=rnd()*23-15,l=Math.hypot(x,z),w=.02+rnd()**3*(l<4?.055:.34)
 if(l<4&&rnd()<.68)continue
 batch(rock(land,stone,x,0,z,w,w*.68,w*.82),stone)}
let blades=[]
for(let i=0;i<11000;i++){
 let x=rnd()*21-10.5,z=rnd()*20-13,l=Math.hypot(x,z)
 if(l<3.8+rnd()*.6&&rnd()<.975)continue
 let h=(.07+rnd()*.34)*(l<3.8?.32:1)
 for(let j=0;j<6;j++){let a=rnd()*tau,u=x+rnd()*.18,v=z+rnd()*.18;blades.push(u,0,v,u+.045*sin(a),0,v+.045*cos(a),u+.12*cos(a),h*rnd(),v-.12*sin(a))}
 if(rnd()<.064)batch(rock(land,flowers,x,h*.66,z,.045,.048,.044),flowers)}
grass.side=T.DoubleSide;mesh(land,geo(blades),grass)
for(let [m,v] of batches)mesh(land,geo(v),m)
batches.clear()
const tex=document.createElement('canvas');tex.width=tex.height=128
let ctx=tex.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
;[1,.68,.29,.09,0].forEach((o,i)=>grad.addColorStop(i/4,'rgba(255,255,255,'+o+')'));ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
const fade=new T.CanvasTexture(tex)
function halo(p,x,y,z,size,color,opacity){let o=put(p,new T.Sprite(new T.SpriteMaterial({map:fade,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false})),x,y,z);o.scale.setScalar(size);return o}
const items=[null]
function item(x,z,yaw,w,d){let g=group(scene,x,0,z);g.rotation.y=yaw;items.push(g)
 let o=mesh(g,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:fade,color:0x100a09,transparent:true,opacity:.93,depthWrite:false}),0,.009,0);o.rotation.x=-pi/2;o.userData.shadow=true;return g}
const metal=mat(0x363940,{metalness:.38,roughness:.47}),gold=mat(0xc58741,{metalness:.32}),wood=mat(0x844323),cream=mat(0xffd396),dark=mat(0x352728)

const tent=item(1.16,-1.94,-.43,7,5),cloth=mat(0xefad60,{emissive:0x391705}),lining=mat(0xbd7340),trim=mat(0x92481f)
box(tent,trim,0,.125,0,4.12,.22,2.97,.06)
box(tent,lining,0,.54,-1.43,4,.94,.05)
surface(tent,lining,[[[-2,1,-1.43],[2,1,-1.43]],[[0,3,-1.43],[0,3,-1.43]]])
for(let s of [-1,1]){
 box(tent,cloth,2*s,.55,0,.06,.94,2.92)
 const roof=z=>[[0,3,z],[s*.6,2.32,z],[s*1.41,1.53,z],[s*2.21,.91,z]]
 let rows=[-1.62,-1.45,-.85,0,.85,1.45,1.62].map(z=>roof(z).map(([x,y])=>[x,y-.105*(1-(z/1.62)**2),z]))
 surface(tent,cloth,rows)
 for(let z of [-1.62,1.62])wire(tent,cream,roof(z),.024)
 wire(tent,trim,rows.map(a=>a[3]),.021)
 for(let z of [-1.42,1.42]){
 rod(tent,wood,[s*2,0,z],[s*2,1.1,z],.035)
 rod(tent,cream,[s*2.15,.95,z],[s*2.84,.08,z*1.25],.011)
 rod(tent,metal,[s*2.83,0,z*1.25],[s*2.88,.19,z*1.25],.024)}
 let curtain=[[[0,3,1.47],[0,3,1.47]],[[0,2.56,1.5],[s*.55,2.33,1.48]],[[s*.68,1.59,1.49],[s*1.38,1.5,1.48]],[[s*1.15,.75,1.5],[s*2,1,1.46]],[[s*1.1,.22,1.49],[s*2,.22,1.46]]]
 surface(tent,cloth,curtain);wire(tent,cream,curtain.slice(1).map(a=>a[0]),.044)
 rod(tent,trim,[s*1.15,.76,1.53],[s*1.43,.86,1.53],.035)
 box(tent,s==1?0x9b4b2b:0x596957,s*.52,.32,0,.98,.22,2.54,.105)
 box(tent,cream,s*.52,.5,-.89,.85,.21,.54,.1)
 box(tent,cream,s*.52,.44,.56,.94,.04,.27,.018)
}
rod(tent,wood,[0,2.98,-1.65],[0,2.98,1.66],.042)
put(tent,new T.PointLight(0xff973d,3,4),0,1.19,.1)
const fire=item(-.34,1.58,0,3.2,3.2),flames=[]
cyl(fire,dark,0,.035,0,.88,.92,.06,24)
for(let i=0;i<17;i++){let a=tau*i/17;rock(fire,i%2?stone:0x584943,.9*cos(a),.105,.9*sin(a),.2,.15+rnd()*.12,.19).rotation.y=a}
for(let i=0;i<10;i++){let a=i*tau/10,u=cos(a),v=sin(a);rod(fire,i%2?wood:dark,[u*.81,.155,v*.81],[u*.115,.48+rnd()*.17,v*.115],.118,.088)
rod(fire,0xc08047,[u*.81,.155,v*.81],[u*.82,.15,v*.82],.092)}
for(let i=0;i<36;i++)rock(fire,unlit(i%2?0xff4400:0xffad14),rnd()-.5,.15,rnd()-.5,.08,.055,.08)
for(let i=0;i<24;i++){
 let a=i*2.4,l=i/24*.46,w=.12+rnd()*.114,h=(1.49-l*2)*(.65+rnd()*.6)
 let f=group(fire,sin(a)*l,.25,cos(a)*l);flames.push(f)
 for(let j=0;j<3;j++){
 let shape=new T.CylinderGeometry(.002,w*(1-j*.14),h*(1-j*.205),7,6)
 shape.translate(0,h*(1-j*.205)/2,0)
 let pos=shape.attributes.position
 for(let k=0;k<pos.count;k++){let y=pos.getY(k)/h;pos.setX(k,pos.getX(k)+.105*y*sin(y*7+a)+j*.035*sin(a));pos.setZ(k,pos.getZ(k)+j*.035*cos(a))}
 let o=mesh(f,shape,new T.MeshBasicMaterial({color:[0xff4205,0xffa008,0xffee86][j],transparent:true,depthWrite:false,opacity:[.39,.66,.92][j]}));o.renderOrder=j+1
 }}
const light=put(fire,new T.PointLight(0xff9224,15,7,1.65),0,.98,0),flare=halo(fire,0,.87,0,3.75,0xff5d09,.59)
flare.renderOrder=5
const sparks=Array.from({length:64},(_,i)=>rock(fire,unlit(i%3?0xffab31:0xffec97),0,0,0,.009,.026,.009))
const lamp=item(-2.42,-.82,0,.9,.8),lantern=group(lamp)
function lathe(p,c,pts){return mesh(p,new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),24),c)}
lathe(lantern,metal,[[0,0],[.2,0],[.199,.044],[.17,.055],[.159,.124],[.1,.17],[.1,.2],[.15,.22],[0,.22]])
lathe(lantern,metal,[[0,.61],[.175,.61],[.18,.65],[.105,.69],[.091,.769],[.12,.78],[.11,.81],[.03,.84],[0,.84]])
lathe(lantern,new T.MeshBasicMaterial({color:0xffde87,opacity:.31,transparent:true,depthWrite:false}),[[.1,.21],[.165,.29],[.171,.39],[.118,.61]])
for(let y of [.055,.21,.62,.77])cyl(lantern,gold,0,y,0,y>.7?.11:.166,y>.7?.11:.166,.019,28)
for(let s of [-1,1])wire(lantern,metal,[[s*.134,.1,0],[s*.228,.24,0],[s*.194,.56,0],[s*.14,.668,0]],.022)
wire(lantern,gold,[[-.16,.65,0],[-.18,.98,0],[0,1.124,0],[.18,.98,0],[.16,.65,0]],.011)
let wick=rock(lantern,unlit(0xfff5c4),0,.378,0,.075,.156,.075,1),shine=halo(lantern,0,.394,0,1.57,0xffad36,.83),bulb=put(lantern,new T.PointLight(0xffb446,2,4),0,.4,.12)
const chair=item(-2.96,.96,.79,2.55,2.3)
for(let s of [-1,1]){
 for(let k of [-1,1])rod(chair,metal,[s*.55,.03,k*.49],[s*.55,.68,-k*.46],.034)
 rod(chair,metal,[s*.55,.61,-.37],[s*.625,1.56,-.68],.034)
 rod(chair,wood,[s*.57,.8,-.49],[s*.57,.77,.39],.047)
 rod(chair,metal,[s*.55,.42,.12],[s*.57,.76,.34],.025)
 cyl(chair,gold,s*.55,.355,0,.055,.055,.084).rotation.z=pi/2}
let seat=[[-.68,1.56,.625],[-.53,1.11,.592],[-.39,.64,.55],[.04,.564,.55],[.48,.65,.55]].map(([z,y,w])=>[[-w,y,z],[0,y-.09,z-.024],[w,y,z]])
surface(chair,0xe1ae73,seat)
for(let i of [0,2])wire(chair,cream,seat.map(a=>a[i]),.023)
for(let row of [seat[0],seat[4]])wire(chair,cream,row,.023)
const table=item(-2.58,-.87,.05,3.4,2)
for(let i=0;i<7;i++)box(table,i%2?0xaf6636:0x965127,0,.914,(i-3)*.146,2.05,.078,.14,.016)
for(let s of [-1,1])for(let k of [-1,1])rod(table,metal,[s*.86,.02,k*.43],[-s*.69,.89,k*.43],.03)
function mug(p,x,y,z){let g=group(p,x,y,z);cyl(g,cream,0,.115,0,.114,.101,.23);cyl(g,dark,0,.232,0,.1,.1,.005);wire(g,cream,[[.096,.179,0],[.186,.173,0],[.187,.063,0],[.096,.054,0]],.017)}
mug(table,.58,.955,.13);cyl(table,cream,.29,.979,-.18,.221,.16,.046)
const pot=item(2.42,1.13,-.21,2.3,2)
for(let s of [-1,1])for(let k of [-1,1])rod(pot,metal,[s*.57,.012,k*.45],[s*.43,.56,k*.31],.024)
for(let j=-3;j<=3;j++)rod(pot,metal,[-.51,.56,j*.11],[.51,.56,j*.11],.023)
cyl(pot,metal,0,.165,0,.24,.27,.33);cyl(pot,gold,0,.36,0,.16,.125,.09)
cyl(pot,unlit(0xff7921),0,.461,0,.14,.17,.12)
lathe(pot,metal,[[0,.58],[.31,.58],[.389,.65],[.406,.97],[.43,1],[.397,1.038],[.29,1.08],[0,1.11]])
cyl(pot,gold,0,1.129,0,.071,.051,.076)
wire(pot,metal,[[-.413,.96,0],[-.382,1.29,0],[0,1.52,0],[.382,1.29,0],[.413,.96,0]],.021)
for(let s of [-1,1])rock(pot,gold,s*.399,.966,0,.052,.052,.05)
mug(pot,.57,0,.26)
const pack=item(3.81,-.06,-.68,2.6,1.9),olive=mat(0x777347)
box(pack,olive,0,.598,0,1.01,1.19,.62,.17)
box(pack,wood,0,.372,.346,.84,.53,.264,.08)
box(pack,0xa65a2c,0,1,.08,1.06,.41,.693,.119)
rod(pack,0xbd874a,[-.655,1.284,0],[.655,1.284,0],.185)
for(let s of [-1,1]){
 box(pack,olive,s*.52,.43,0,.23,.647,.44,.08)
 box(pack,dark,s*.3,.665,.46,.084,1.02,.058,.023)
 box(pack,gold,s*.3,.748,.498,.122,.115,.028,.01)
 rod(pack,dark,[s*.27,1.284,0],[s*.35,1.284,0],.195)
 wire(pack,wood,[[s*.25,1.06,-.28],[s*.35,.78,-.524],[s*.31,.18,-.29]],.056)}

// Shiba, local +Z points toward the nose. Keep the paws grounded as the spine tilts.
const dog=item(0,0,0,1.16,1.98)
function makePup(){
 const coat=mat(0xe68a3e,{emissive:0x261005}), bib=mat(0xffefd0,{emissive:0x261c12})
 const ink=mat(0x1c1110), scarf=mat(0xdb3025,{emissive:0x340404})
 const body=group(dog), head=group(dog), tail=group(dog)
 rock(body,coat,0,0,0,.225,.237,.451,1)
 rock(body,bib,0,-.063,.082,.208,.192,.369,1)
 rock(body,bib,0,.02,.27,.209,.245,.197,1)
 rock(head,coat,0,.015,0,.276,.245,.238,1)
 rock(head,bib,0,-.078,.053,.268,.168,.218,1)
 rock(head,bib,0,-.063,.214,.141,.102,.122,1)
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
 surface(head,scarf,[[[-.17,-.177,.105],[.17,-.177,.105]],[[0,-.393,.136],[0,-.393,.136]]])
 rock(head,gold,0,-.264,.16,.034,.034,.015,1)
 wire(tail,coat,[[0,0,0],[0,.111,-.14],[0,.273,-.112],[0,.313,.021],[0,.266,.111]],.086)
 wire(tail,bib,[[0,.263,.11],[0,.194,.117],[0,.164,.061]],.074)
 const smooth=x=>T.MathUtils.smoothstep(x,0,1)
 const up=V(0,1,0)
 function segment(o,a,b,width){
  o.position.lerpVectors(a,b,.5)
  const d=b.clone().sub(a)
  if(width)o.scale.set(width,d.length()*.5+.074,width*1.13)
  else o.scale.y=d.length()
  o.quaternion.setFromUnitVectors(up,d.normalize())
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
  clock+=dt;elapsed+=dt
  if(elapsed>=duration)next()
  const edge=Math.min(elapsed,duration-elapsed)
  const sleep=action==='sleep'?smooth(edge/1.25):0
  const bow=action==='stretch'?smooth(edge/.94):0
  const run=action==='run'?smooth(edge/.65):0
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
  const height=.435+breath+.034*run*cos(phase*2)-.202*sleep-.071*bow
  body.position.y=height
  body.rotation.x=.461*bow+.046*run*sin(phase)
  tail.position.set(0,height+.097+.146*bow,-.32)
  tail.rotation.set(-.23*sleep,0,(.38+.22*run)*sin(clock*(8))*(1-sleep)+sleep*1.42)
  head.position.set(0,.691+breath-.426*sleep-.398*bow+.035*run*cos(phase*2-.42),.356+.174*sleep+.217*bow)
  head.rotation.set(.11*bow+.18*sleep+.036*sin(clock*3),(.21*sin(clock*1.49)+.16)*(1-sleep-run-bow),.12*sin(clock*1.7)*(1-sleep-run)+.14*sleep)
  eyes.forEach(e=>{
   e.scale.y=1-.93*Math.max(sleep,smooth((cos(clock*1.87)-.983)/.017))
   e.children[1].visible=e.scale.y>.25
  })
  tongue.visible=sleep<.15&&bow<.5
  ears.forEach((e,i)=>e.rotation.z=(i?1:-1)*(-.22-.53*sleep+.073*sin(clock*6+i)))
  for(const {s,front,upper,lower,paw} of legs){
   const dir=front?1:-1,x=.132*s
   const step=phase+(s*dir>0?pi:0)
   const hip=V(x,height-dir*.117*bow,.254*dir)
   const foot=V(x,.058+.135*run*Math.max(0,sin(step)),dir*.266-.211*run*cos(step)+(front?.44*bow+.363*sleep:.24*sleep-.065*bow))
   const knee=hip.clone().lerp(foot,.49)
   knee.z-=dir*(.04+.084*run*Math.max(0,sin(step))+.079*sleep)
   knee.x+=s*.053*sleep
   segment(upper,hip,knee,front?.088:.115);segment(lower,foot,knee)
   paw.position.copy(foot);paw.position.z+=.034
  }
 }
}
const dogPortraitLight=put(dog,new T.PointLight(0xffd1a2,0,3),-.92,1.52,1.13)
const animateDog=makePup()
animateDog(0)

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
 active(times,1-day);active(seasons,season)
 let colors=[[0x727d45,0x9bc34b,0x226149,0x549e54,0xff91be],[0x735841,0x7c943f,0x124537,0x29654d,0xffc34c],[0x95532d,0xce792d,0x913218,0xe47821,0xffc637],[0xe6f2ff,0xc4e6fa,0x33596a,0xe8f5ff,0xffffff]][season]
 ;[ground,grass,leaf,tips,flowers].forEach((m,i)=>m.color.setHex(colors[i]))
 drift.material.color.setHex([0xff9abc,0xffed73,0xff8123,0xffffff][season])
 drift.geometry.setDrawRange(0,[310,125,265,1200][season])
 drift.material.size=[.145,.089,.18,.12][season]
 sky.material.uniforms.day.value=day;stars.visible=!day
 hemi.intensity=day?2.06: .68;sun.intensity=day?2.24:.46
 sun.color.setHex(day?0xffe6c5:0x9ebfff)
 mountains.forEach((m,i)=>m.color.setHex((day?[0x598198,0x809ead,0xa5bcc8]:[0x253457,0x414974,0x665e80])[i]))
 scene.fog.color.setHex(day?0xb2d2e2:0x344774)
 scene.fog.far=day?36:31
}
ctl.enableDamping=true;ctl.enablePan=false;ctl.maxPolarAngle=1.55;ctl.autoRotateSpeed=1.1
function focusItem(i){
 selected=i;active(dock,i)
 items.forEach((g,j)=>{if(!j)return;g.visible=!i||i==j;g.children[0].visible=true})
 lamp.position.y=i?0:.956
 $('#hint').innerHTML=icon(16)+'拖动旋转<i></i>缩放查看<i></i>'+(i?'点击全景返回':'点击单独查看')
 frame()
}
function frame(){
 let aspect=innerWidth/innerHeight,dist,target
 ctl.enableDamping=false;ctl.update();ctl.enableDamping=true
 if(!selected){dist=9.55;cam.zoom=Math.min(innerHeight<670?.88:1,aspect/1.29);target=V(0,1.23,0);cam.position.set(0,1.23+dist*.151,dist)}
 else{
 cam.zoom=Math.min(innerHeight<670?.8:1,aspect/.98)
 let g=items[selected],b=new T.Box3()
 g.updateWorldMatrix(true,true);g.traverse(o=>{if(o.isMesh&&!o.userData.shadow&&!sparks.includes(o))b.expandByObject(o,true)})
 target=b.getCenter(V());dist=b.getSize(V()).length()*1.68
 if(selected==2){target.y=.86;dist=5.1}
 if(g===dog){target.copy(dog.position);target.y=.55;dist=2.9}
 if(selected==1)dist*=.8;target.y-=dist*.042
 cam.position.copy(target).addScaledVector(V(g===dog?-.31:.24,.22,1).normalize(),dist)
 }
 cam.updateProjectionMatrix();ctl.target.copy(target);ctl.minDistance=dist*.33;ctl.maxDistance=Math.max(dist*1.35,5);ctl.update()
}
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setPixelRatio(Math.min(devicePixelRatio,1.65));r.setSize(innerWidth,innerHeight);frame()}
onresize=resize;weather();focusItem(0);resize()
let start,ray=new T.Raycaster()
function pick(e){
 cam.updateMatrixWorld();items.slice(1).forEach(g=>g.updateMatrixWorld());ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 let hit=ray.intersectObjects(items.slice(1),true).find(h=>h.object.isMesh&&!h.object.userData.shadow)
 if(!hit)return 0;let o=hit.object;while(o.parent!==scene)o=o.parent;return items.indexOf(o)
}
canvas.onpointerdown=e=>start=[e.clientX,e.clientY]
canvas.onpointerup=e=>{if(!selected&&start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<5){let i=pick(e);if(i)focusItem(i)}}
canvas.onpointermove=e=>canvas.style.cursor=e.buttons?'grabbing':!selected&&pick(e)?'pointer':'grab'
onkeydown=e=>{if(e.key=='Escape')focusItem(0)}
const cut=new T.Plane()
r.localClippingEnabled=true
for(let m of [leaf,tips,bark])m.clippingPlanes=[cut]
let last=0
r.setAnimationLoop(ms=>{
 let t=ms*.001,dt=Math.min(.08,t-last);last=t
 if(dog.visible){
  dogPortraitLight.intensity=items[selected]===dog&&!day?3.1:0
  const old=dog.position.clone()
  animateDog(dt)
  if(items[selected]===dog){
   const shift=dog.position.clone().sub(old)
   cam.position.add(shift);ctl.target.add(shift)
  }
 }
 ctl.update(dt);cut.normal.set(-cam.position.x,0,-cam.position.z).normalize();cut.constant=5.1;sky.position.copy(cam.position)
 let pulse=sin(t*12)+.6*sin(t*19.45)+.42*sin(t*33)
 light.intensity=20+pulse*1.6;flare.material.opacity=.55+pulse*.033
 flames.forEach((f,i)=>{f.scale.y=.96+.18*sin(t*7+i*4)+.085*sin(t*14+i);f.rotation.z=.115*sin(t*5+i)+.069*cos(t*4);f.rotation.y=.33*sin(t*6+i)})
 sparks.forEach((o,i)=>{let k=(t*(.31+i%7*.05)+i*.618)%1;o.position.set(.26*sin(i*42)+.19*sin(i+k*7)+k*k*.42,.48+k*(1.05+i%9*.145),cos(i*12)*.35);o.scale.setScalar(.023*(1-k));o.scale.y*=2.43})
 lantern.rotation.z=.014*sin(t*1.6);wick.scale.y=.155+.016*pulse;bulb.intensity=2.32+.16*pulse;shine.material.opacity=(day?.46:.8)+.065*sin(t*9)
 let pos=drift.geometry.attributes.position
 for(let i=0;i<drift.geometry.drawRange.count;i++){
 let y=pos.getY(i),x=pos.getX(i)
 if(season==1)y=.7+sin(t+i)*.49+(i%6)*.23
 else y-=dt*(.42+.12*(i%5))
 pos.setY(i,y<0?9:y);pos.setX(i,x>10?-10:x+dt*(.25+.31*sin(t+i)))}
 pos.needsUpdate=true;r.render(scene,cam)
})
