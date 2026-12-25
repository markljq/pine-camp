const fs=require('fs'),{chromium}=require('playwright'),assert=require('node:assert')
;(async()=>{
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:660}})
 p.on('pageerror',e=>{throw e})
 const src=fs.readFileSync('main.js','utf8').replace('clock+=dt','if(window.pose){({action,elapsed,duration,loops}=window.pose);dt=0;window.appliedPose=window.pose}clock+=dt;')
 const js=require('esbuild').buildSync({stdin:{contents:src,resolveDir:__dirname},bundle:true,minify:true,write:false}).outputFiles[0].text
 await p.setContent(fs.readFileSync('template.html','utf8').replace('/*APP*/',()=>js))
 await p.getByTitle('小狗',{exact:true}).click()
 for(const [action,elapsed] of [['idle',1],['sleep',3],['stretch',2],['run',1.55],['run',2.77],['run',3.89]]){
  await p.evaluate(pose=>window.pose=pose,{action,elapsed,duration:6,loops:1})
  await p.waitForFunction(()=>window.appliedPose===window.pose)
  await p.screenshot({path:action+elapsed+'.jpg'})
 }
 await p.setViewportSize({width:360,height:780})
 assert(await p.evaluate(()=>document.querySelector('#dock').getBoundingClientRect().left>=0))
 await p.screenshot({path:'dog-mobile.jpg'})
}finally{await b.close()}})()
