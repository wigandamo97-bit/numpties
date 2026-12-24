require('./shot.js')(async p=>{
  const T=async(t,b)=>{await p.fill('#words',t);await p.click(b);await p.waitForTimeout(500);return p.evaluate(()=>({rules:NUMPTIES.G.rules.map(r=>`${r.side} ${r.what} ${r.when} x${r.amt}`),hear:document.getElementById('hear').textContent,box:document.getElementById('words').value}));};
  console.log(await T('be more like my nan at a wedding','#addDo'));console.log(await T('blargh wibble','#addDont'));console.log(await T('sing the bad one','#addDo'));
  console.log('prompt sample:',(await p.evaluate(()=>window.__asked[0])).slice(-230));
},{w:1000,h:700,init:`window.__asked=[];window.claude={use:async n=>n==='sample'?{json:async q=>{window.__asked.push(q);if(/nan/.test(q))return {rules:[{side:'do',what:'twirl',when:'any',amt:2},{side:'dont',what:'toppled',when:'any',amt:1},{side:'do',what:'<img src=x onerror=alert(1)>',when:'any',amt:2}],say:''};if(/blargh/.test(q))return {rules:[],say:'Is that Welsh?'};throw {code:'rate_limited'};}}:null};`});
