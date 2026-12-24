require('./shot.js')(async p=>{
  const st=()=>p.evaluate(()=>({m:NUMPTIES.G.mode,t:+NUMPTIES.crowd.t.toFixed(1),gen:NUMPTIES.job?NUMPTIES.job.c.done:null,line:document.getElementById('line').textContent,home:document.getElementById('sHome').textContent,lv:document.getElementById('tLevel').textContent,won:document.getElementById('won').open}));
  const say=async(t,b)=>{await p.fill('#words',t);await p.click(b);};
  const run=async(tag,shots)=>{const t0=Date.now();await p.click('#practise',{force:true});let go=0;for(let k=0;k<400;k++){await p.waitForTimeout(300);const s=await st();if(s.m==='practice'&&shots&&k===14)await p.screenshot({path:`/tmp/e_${tag}_p.png`});if(s.m==='go'){if(!go){go=1;console.log(tag,'practice took',((Date.now()-t0)/1000).toFixed(1)+'s');}if(shots)for(const q of shots)if(s.t>q&&!run['x'+tag+q]){run['x'+tag+q]=1;await p.screenshot({path:`/tmp/e_${tag}_${q}.png`});}}if(s.m==='after'||(go&&s.m==='idle')){await p.waitForTimeout(900);console.log(tag,JSON.stringify(await st()));await p.screenshot({path:`/tmp/e_${tag}_end.png`});break;}}};
  await run('L1a',null);
  await say('go backwards','#addDont');await say('stop when you get to the light','#addDo');await run('L1b',[2.2,3.6]);
  const w=await p.evaluate(()=>document.getElementById('won').open);console.log('won dialog',w);if(!w){await run('L1c',null);}
  if(await p.evaluate(()=>document.getElementById('won').open))await p.click('#wNext');await p.waitForTimeout(800);console.log(JSON.stringify(await st()),await p.textContent('#tBuild'));
  await say('go to the light','#addDo');await say('go backwards','#addDont');await say('stop when you get to the light','#addDo');await run('L2a',[1.6,2.2,2.8,3.6]);
  if(!(await p.evaluate(()=>document.getElementById('won').open)))await run('L2b',[2.4]);
},{w:960,h:600});
