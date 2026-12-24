const shot=require('./shot.js');
(async()=>{
 await shot(async p=>{
  const go=async(b,parts,lv,f)=>{await p.evaluate(([b,parts,lv])=>{NUMPTIES.setBuild(b,parts);NUMPTIES.startLevel(NUMPTIES.LEVELS[lv]);NUMPTIES.eye.uz=.8;},[b,parts,lv]);await p.waitForTimeout(3500);await p.screenshot({path:f});};
  await go('cow',['rockets'],1,'/tmp/l1.png');await go('sofa',['balloon'],2,'/tmp/l2.png');await go('fridge',['legs'],3,'/tmp/l3.png');await go('duck',['wings'],4,'/tmp/l4.png');await go('toilet',['springs'],5,'/tmp/l5.png');
 },{w:1280,h:760});
})();
