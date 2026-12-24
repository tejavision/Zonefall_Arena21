const fs=require('node:fs'),path=require('node:path');
const root=__dirname;
const html=fs.readFileSync(path.join(root,'web-template.html'),'utf8');
let css=fs.readFileSync(path.join(root,'zonefall.css'),'utf8');
const lobby='data:image/jpeg;base64,'+fs.readFileSync(path.join(root,'assets/lobby.jpg')).toString('base64');
css=css.split('assets/lobby.jpg').join(lobby);
const platform=fs.readFileSync(path.join(root,'platform.js'),'utf8');
const art=fs.readFileSync(path.join(root,'zonefall-art.js'),'utf8');
const js=fs.readFileSync(path.join(root,'zonefall.js'),'utf8');
const output=html
 .replace('<link rel="stylesheet" href="zonefall.css">',()=>'<style>'+css+'</style>')
 .replace('<script src="platform.js"></script>',()=>'<script>'+platform+'</script>')
 .replace('<script src="zonefall-art.js"></script>',()=>'<script>'+art+'</script>')
 .replace('<script src="zonefall.js"></script>',()=>'<script>'+js+'</script>');
fs.writeFileSync(path.join(root,'Play-Zonefall.html'),output);
console.log('Built self-contained Play-Zonefall.html', (output.length/1024).toFixed(0)+' KB');
