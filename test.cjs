const {chromium}=require('playwright')
;(async()=>{
let b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1280,height:800}})
p.on('pageerror',console.error);p.on('console',m=>console.log(m.text().slice(0,400)))
await p.goto(require('url').pathToFileURL(__dirname+'/index.html').href)
async function shot(n){await p.waitForTimeout(500);await p.screenshot({path:n+'.jpg',quality:88})}
await shot('home')
if(process.argv[2]){
for(let n of ['冬','白天','煤油灯','帐篷','秋','折叠椅','炊具','露营桌','春','背包','篝火','全景']){await p.getByTitle(n,{exact:true}).click({timeout:8000});if(['煤油灯','帐篷','全景'].includes(n))await shot(n)}
await p.setViewportSize({width:390,height:844});await shot('mobile')
}
}finally{await b.close()}})()
