const shot=require('./shot.js');
shot(async p=>{
  await p.evaluate(()=>{const d=document.querySelector('dialog[open]');if(d)d.close();});
  await p.click('#bHelp');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/r0.png'});
  await p.click('#bRobots');await p.waitForTimeout(300);
  console.log('open:',await p.evaluate(()=>document.getElementById('dRobots').open),'|',await p.textContent('#rSay'));
  await p.click('#rGo');const t=Date.now();
  await p.waitForFunction(()=>window.ROBOTS.scores.n+window.ROBOTS.scores.crash>=2,null,{timeout:560000,polling:2000});
  console.log('2 games in',Math.round((Date.now()-t)/1000),'s',JSON.stringify(await p.evaluate(()=>{const s=window.ROBOTS.scores;return {n:s.n,pass:s.pass,crash:s.crash,errs:s.errs,by:s.by};})));
  console.log(await p.textContent('#rSay'),'|',await p.textContent('#rRate'));
  await p.screenshot({path:'/tmp/r1.png'});
  await p.click('#rCopy');await p.waitForTimeout(200);console.log((await p.inputValue('#rText')).slice(0,600));
  await p.click('#rGo');console.log('running after stop:',await p.evaluate(()=>window.ROBOTS.running),await p.textContent('#rGo'));
  await p.evaluate(()=>document.getElementById('dRobots').close());
  console.log('saved:',await p.evaluate(()=>JSON.parse(localStorage.getItem('numpties.robots.v1')).n));
},{w:1280,h:800}).catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1);});
