const http=require('http'),fs=require('fs'),path=require('path');let chromium;try{({chromium}=require('playwright'));}catch(e){({chromium}=require('/opt/npm-tools/node_modules/playwright'));}
const root=path.join(__dirname,'../site'),V=path.join(__dirname,'../vendor');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const srv=http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();}else{r.writeHead(200,{'content-type':types[path.extname(f)]||'text/plain'});r.end(d);}});});
const b64=f=>fs.readFileSync(path.join(V,'fonts',f)).toString('base64');
let css='';try{css=(()=>{return [500,700,800].map(w=>`@font-face{font-family:"Baloo 2";font-weight:${w};src:url(data:font/woff2;base64,${b64(`baloo-2/files/baloo-2-latin-${w}-normal.woff2`)})}`).join('')+`@font-face{font-family:"Patrick Hand";font-weight:400;src:url(data:font/woff2;base64,${b64('patrick-hand/files/patrick-hand-latin-400-normal.woff2')})}`;})();}catch(e){}
module.exports=async function(fn,{w=1280,h=800,dpr=1,mobile=false,init}={}){
  await new Promise(r=>srv.listen(0,r));const port=srv.address().port;
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dpr,isMobile:mobile,hasTouch:mobile});const p=await ctx.newPage();const errs=[];
  p.on('pageerror',e=>errs.push('pageerror '+e.message+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&!/deprecated|GPU stall|swiftshader|GL Driver/i.test(m.text()))errs.push(m.type()+' '+m.text())});
  await p.route('**/three.min.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(V,'package/build/three.min.js'))}));await p.route('**/fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:css}));
  if(process.env.QUICK)await p.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(root,'game.js'),'utf8').replace('GENS = 200','GENS = '+process.env.QUICK)}));
  if(init)await p.addInitScript(init);
  await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(1500);
  try{await fn(p);}finally{console.log(errs.length?errs.slice(0,8).join('\n'):'no page errors');await b.close();srv.close();}
};
