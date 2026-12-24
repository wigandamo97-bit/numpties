require('./shot.js')(async p=>{
  const go=async(b,parts,f)=>{await p.evaluate(([b,parts])=>{NUMPTIES.setBuild(b,parts);NUMPTIES.eye.uz=.42;NUMPTIES.eye.uel=-.12;},[b,parts]);await p.waitForTimeout(3800);await p.screenshot({path:f,clip:{x:0,y:0,width:560,height:640}});};
  await go('christmas.pudding',['springs'],'/tmp/x1.png');await go('christmas.turkey',['wings'],'/tmp/x2.png');await go('christmas.snowman',['wheels'],'/tmp/x3.png');await go('christmas.sprout',['rockets'],'/tmp/x4.png');
  await p.click('#bBuild');await p.waitForTimeout(3500);await p.evaluate(()=>document.querySelector('#dBuild .in').scrollTop=190);await p.waitForTimeout(300);await p.screenshot({path:'/tmp/x5.png'});
},{w:1000,h:640});
