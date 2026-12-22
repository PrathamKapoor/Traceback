import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
const read=path=>readFileSync(path,'utf8')
const css=read('style.css').replace(/url\((assets\/[^)]+)\)/g,(_,file)=>
  'url(data:font/'+(file.endsWith('woff2')?'woff2':'woff')+';base64,'+readFileSync(file).toString('base64')+')')
const code=['graph','policy','agent','scene','instrument','terrain','atlas','appearance','explore','app'].map(name=>
  read('src/'+name+'.mjs').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
const licenses=['dm-sans','dm-mono','inter'].map(name=>read('assets/'+name+'-OFL.txt')).join('\n')
const html=read('index.html')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace('<script type="module" src="src/app.mjs"></script>',()=>'<script type="module">'+code+'</script>')
  .replace('</body>',()=>'\n<!--\n'+licenses+'\n-->\n</body>')
mkdirSync('dist',{recursive:true})
writeFileSync('dist/Traceback.html',html)
writeFileSync('dist/index.html',html)
