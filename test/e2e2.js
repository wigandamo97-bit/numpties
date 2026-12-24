// the first lesson exactly as a new player meets it: Practise, read the note, take the clue, Practise again
require('./shot.js')(async p=>{
  const st=()=>p.evaluate(()=>({m:NUMPTIES.G.mode,home:document.getElementById('sHome').textContent,line:document.getElementById('rLine').textContent,won:document.getElementById('won').open,board:NUMPTIES.G.rules.map(r=>(r.side==='do'?'+':'-')+r.what+(r.when!=='any'?'@'+r.when:'')).join(' ')}));
  const run=async tag=>{await p.click('#practise',{force:true});for(let k=0;k<500;k++){await p.waitForTimeout(400);const s=await st();if(s.m==='after'||(k>20&&s.m==='idle')){await p.waitForTimeout(700);const e=await st();console.log(tag,JSON.stringify(e));await p.screenshot({path:`/tmp/g_${tag}.png`});return e;}}};
  await run('1');
  await p.click('#clue');await p.waitForTimeout(200);console.log('clue:',await p.textContent('#rLine'),'| button shown:',await p.isVisible('#doit'));await p.screenshot({path:'/tmp/g_clue.png'});
  await p.click('#doit');await p.waitForTimeout(300);console.log(JSON.stringify(await st()));
  let e=await run('2');if(e.won)await p.click('#wNext');await p.waitForTimeout(600);
  // the wall, typed the way he might
  const say=async(t,b)=>{await p.fill('#words',t);await p.click(b);await p.waitForTimeout(200);const h=await p.textContent('#hear');if(h)console.log('  heard note:',h);};
  await say('go to the light','#addDo');await say('stop going around it','#addDo');await say('fall off','#addDont');console.log(JSON.stringify(await st()));
  e=await run('3');if(!e.won){await p.click('#clue');await p.waitForTimeout(200);console.log('clue:',await p.textContent('#rLine'));if(await p.isVisible('#doit'))await p.click('#doit');e=await run('4');}
},{w:1100,h:680});
