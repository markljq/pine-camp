const {chromium}=require('playwright'),assert=require('node:assert')
;(async()=>{
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1280,height:800}})
p.on('pageerror',console.error)
await p.goto(require('url').pathToFileURL(__dirname+'/index.html').href)
for(const [x,y,name] of [[764,539,'小狗'],[725,305,'帐篷'],[595,485,'篝火'],[403,377,'煤油灯'],[313,443,'折叠椅'],[480,415,'露营桌'],[924,466,'炊具'],[1045,445,'背包']]){
await p.mouse.click(x,y)
let actual=await p.locator('#dock [aria-pressed=true]').innerText()
console.log(name,actual);assert.equal(actual,name)
await p.getByTitle('全景',{exact:true}).click()}
await p.mouse.move(620,380);await p.mouse.down();await p.mouse.move(940,420,{steps:10});await p.mouse.up();await p.mouse.wheel(0,-100)
await p.getByTitle('自动旋转').click();await p.waitForTimeout(600);await p.getByTitle('自动旋转').click()
await p.getByTitle('复位视角').click()
}finally{await b.close()}})()
