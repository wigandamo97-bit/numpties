const shot=require('./shot.js');
shot(async p=>{
  await p.evaluate(()=>{const d=document.querySelector('dialog[open]');if(d)d.close();});
  // Go wild: one wall, goal = stay in the air, plain car with wheels
  await p.click('#bWild');await p.waitForTimeout(300);
  await p.evaluate(()=>{const s=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));};s('slot0','low');s('slot1','');s('slot2','');s('wGoal','air');});
  console.log('tip:',await p.textContent('#wTip'));await p.click('#wGo');await p.waitForTimeout(500);
  await p.evaluate(()=>window.NUMPTIES.setBuild('car',['wheels']));
  console.log('goal shown:',await p.textContent('#goal'),'| build:',await p.textContent('#tBuild'));
  await p.fill('#words','go to the light');await p.click('#addDo');await p.waitForTimeout(300);
  await p.click('#practise',{force:true});
  for(let k=0;k<300;k++){await p.waitForTimeout(500);const m=await p.evaluate(()=>window.NUMPTIES.G.mode);if(m==='after')break;}
  await p.waitForTimeout(1200);console.log('report:',await p.textContent('#rLine'));
  await p.click('#clue');await p.waitForTimeout(200);console.log('clue:',await p.textContent('#rLine'),'| button:',await p.textContent('#doit'),'hidden',await p.evaluate(()=>document.getElementById('doit').hidden));
  await p.click('#doit');await p.waitForTimeout(400);console.log('build dialog open:',await p.evaluate(()=>document.getElementById('dBuild').open));await p.screenshot({path:'/tmp/strap.png'});
  await p.evaluate(()=>document.getElementById('dBuild').close());
  // upside goal text
  await p.click('#bWild');await p.waitForTimeout(300);await p.evaluate(()=>{const e=document.getElementById('wGoal');e.value='upside';e.dispatchEvent(new Event('change',{bubbles:true}));});console.log('upside tip:',await p.textContent('#wTip'));
  await p.evaluate(()=>{const e=document.getElementById('wGoal');e.value='sky';e.dispatchEvent(new Event('change',{bubbles:true}));});console.log('sky tip:',await p.textContent('#wTip'));await p.keyboard.press('Escape');
  // robots: one game
  await p.click('#bHelp');await p.waitForTimeout(200);await p.click('#bRobots');await p.click('#rGo');const t=Date.now();
  await p.waitForFunction(()=>window.ROBOTS.scores.n+window.ROBOTS.scores.crash>=1,null,{timeout:400000,polling:2000});
  console.log('robot game in',Math.round((Date.now()-t)/1000),'s',JSON.stringify(await p.evaluate(()=>{const s=window.ROBOTS.scores;return {n:s.n,pass:s.pass,crash:s.crash,errs:s.errs};})));
  await p.click('#rGo');await p.screenshot({path:'/tmp/r2.png'});
},{w:1280,h:800}).catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1);});
