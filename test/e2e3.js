require('./shot.js')(async p=>{
  const st=()=>p.evaluate(()=>({m:NUMPTIES.G.mode,home:document.getElementById('sHome').textContent,line:document.getElementById('rLine').textContent,won:document.getElementById('won').open,board:NUMPTIES.G.rules.map(r=>(r.side==='do'?'+':'-')+r.what+(r.when!=='any'?'@'+r.when:'')+(r.amt!==2?'x'+r.amt:'')).join(' ')}));
  const run=async tag=>{await p.click('#practise',{force:true});for(let k=0;k<600;k++){await p.waitForTimeout(400);const s=await st();if(s.m==='after'||(k>20&&s.m==='idle')){await p.waitForTimeout(900);const e=await st();console.log(tag,JSON.stringify(e));await p.screenshot({path:`/tmp/h_${tag}.png`});return e;}}};
  const say=async(t,b)=>{await p.fill('#words',t);await p.click(b);await p.waitForTimeout(200);const h=await p.textContent('#hear');if(h)console.log('  note:',h);};
  const clue=async()=>{await p.click('#clue');await p.waitForTimeout(200);console.log('  clue:',await p.textContent('#rLine'));if(await p.isVisible('#doit'))await p.click('#doit');};
  await run('L1a');await say('stop going around it','#addDo');let e=await run('L1b');if(!e.won){await clue();e=await run('L1c');}
  if(e.won){await p.screenshot({path:'/tmp/h_won.png'});await p.click('#wNext');}await p.waitForTimeout(800);await p.screenshot({path:'/tmp/h_wall.png'});
  await say('go to the light','#addDo');await say('fly over the wall','#addDo');await say('dont fall off','#addDo');
  e=await run('L2a');for(let k=0;k<3&&!e.won;k++){await clue();e=await run('L2'+'bcd'[k]);}
  if(e.won)await p.click('#wStay');await p.click('#bLevel');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/h_levels.png'});await p.click('#lvs button:nth-child(4)');await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/h_up.png'});
},{w:1100,h:680});
