const fs=require('fs')
const js=require('esbuild').buildSync({entryPoints:['main.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
let page=fs.readFileSync('template.html','utf8').replace('/*APP*/',()=>js)
for(const name of ['music','fire']){
 page=page.replace('src="'+name+'.mp3"',()=> 'src="data:audio/mpeg;base64,'+fs.readFileSync(name+'.mp3').toString('base64')+'"')
}
fs.writeFileSync('index.html',page)
