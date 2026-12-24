require('./shot.js')(async p=>{
  const st=()=>p.evaluate(()=>({m:NUMPTIES.G.mode,t:+NUMPTIES.crowd.t.toFixed(1),gen:NUMPTIES.job&&NUMPTIES.job.c.done,w:NUMPTIES.job&&NUMPTIES.job.workers.length,line:document.getElementById('line').textContent,home:document.getElementById('sHome').textContent,rep:document.getElementById('rLine').textContent}));
  await p.click('#practise');for(let k=0;k<7;k++){await p.waitForTimeout(3000);const s=await st();console.log(JSON.stringify(s));if(k===1||k===3)await p.screenshot({path:`/tmp/p${k}.png`});if(s.m!=='practice')break;}
  for(let k=0;k<60;k++){const s=await st();if(s.m==='after')break;if(k===5)await p.screenshot({path:'/tmp/p_go.png'});if(k===14)await p.screenshot({path:'/tmp/p_go2.png'});await p.waitForTimeout(1500);}
  await p.waitForTimeout(600);console.log(JSON.stringify(await st()));await p.screenshot({path:'/tmp/p_after.png'});
});
