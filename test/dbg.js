require('./shot.js')(async p=>{
  p.on('pageerror',e=>console.log('FULL',e.stack));
  p.on('worker',w=>console.log('worker',w.url()));
  await p.click('#practise',{force:true});await p.waitForTimeout(6000);
  console.log(await p.evaluate(()=>({m:NUMPTIES.G.mode,gen:NUMPTIES.job&&NUMPTIES.job.c.done,w:NUMPTIES.job&&NUMPTIES.job.workers.length,done:NUMPTIES.job&&NUMPTIES.job.done})));
},{w:700,h:500});
