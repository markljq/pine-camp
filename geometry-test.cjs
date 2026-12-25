// Inject pose controls into the test build only.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const src=fs.readFileSync('main.js','utf8')
 .replace('clock+=dt',`if(window.sample){
  const p=window.sample
  action=p.auto;elapsed=p.time;duration=6;loops=1;clock=p.clock
  manual=p.command;age=p.age;limit=12
  sit=+(manual==='sit');pet=+(manual==='pet');rise=+(manual==='stand');blend=+!!manual
  dt=0
 }
 clock+=dt`)
 .replace('let last=0',`window.audit=()=>{
  const calls=r.info.render.calls,minima={},gaps=[]
  let count=0,clearance=Infinity,closest
  const nodes=[]
  dog.traverse(o=>{if(o.isMesh&&!o.userData.shadow)nodes.push(o)})
  const check=(auto,time,command='',age=0,clock=time)=>{
   window.sample={auto,time,command,age,clock};animateDog(0);dog.updateMatrixWorld(true)
   count++
   const curl=dog.getObjectByName('CurledTail')
   if(curl){
    const local=dog.getObjectByName('Torso').matrixWorld.clone().invert().multiply(curl.matrixWorld),point=V()
    const pos=curl.geometry.attributes.position
    for(let j=18*39;j<pos.count;j++){
     if(j===pos.count-2)continue
     point.fromBufferAttribute(pos,j).applyMatrix4(local)
     if(point.length()<clearance){clearance=point.length();closest=[command||auto,clock]}
    }
   }
   for(const [i,o] of nodes.entries()){
    const pos=o.geometry.attributes.position,m=o.matrixWorld.elements
    let low=Infinity
    for(let j=0;j<pos.count;j++)low=Math.min(low,m[1]*pos.getX(j)+m[5]*pos.getY(j)+m[9]*pos.getZ(j)+m[13])
    const name=o.name||o.geometry.type+i
    if(!minima[name]||low<minima[name][0])minima[name]=[+low.toFixed(4),command||auto,+clock.toFixed(2)]
   }
  }
  for(let i=0;i<52;i++){
   const t=i*6/52
   check('run',t);check('sleep',t);check('stretch',t)
   for(const cmd of ['sit','pet','stand','roll'])check('idle',0,cmd,t*.46,t)
  }
  const surface=dog.getObjectByName('CurledTail')
  if(surface){
   const edges=new Map(),idx=surface.geometry.index.array
   for(let i=0;i<idx.length;i+=3)for(let j=0;j<3;j++){
    const a=idx[i+j],b=idx[i+(j+1)%3],key=Math.min(a,b)+':'+Math.max(a,b)
    edges.set(key,(edges.get(key)||0)+1)
   }
   for(const [key,n] of edges)if(n!==2)gaps.push(key)
  }
  window.sample={auto:'idle',command:'',age:0,time:0,clock:0}
  window.profile=(a)=>{focusItem(8);cam.position.copy(ctl.target).add(V(2.43*sin(a),.32,2.43*cos(a)));ctl.update()}
  return {calls,count,clearance,closest,lowest:Object.entries(minima).sort((a,b)=>a[1][0]-b[1][0]).slice(0,12),gaps:gaps.length,tail:!!surface}
 }
 let last=0`)
;(async()=>{
 const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:940,height:680}})
 p.on('pageerror',e=>console.error(e.message))
 const js=require('esbuild').buildSync({stdin:{contents:src,resolveDir:__dirname},bundle:true,minify:true,write:false}).outputFiles[0].text
 await p.setContent(fs.readFileSync('template.html','utf8').replace('/*APP*/',()=>js))
 await p.waitForTimeout(550)
 const results=await p.evaluate(()=>window.audit())
 console.log(JSON.stringify(results))
 for(const [n,a] of [['profile',.65],['rear',2.26]]){
  await p.evaluate(a=>window.profile(a),a)
  await p.waitForTimeout(350)
  await p.screenshot({path:n+'.jpg',quality:94})
 }
 assert(results.tail&&results.gaps===0,'Tail must be a closed mesh')
 assert(results.clearance>1,"Tail tip intersects the torso")
 assert(results.lowest[0][1][0]>=-.001,'Dog geometry penetrates the ground')
 }finally{await b.close()}
})()
