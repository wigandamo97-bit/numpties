const shot=require('./shot.js');
(async()=>{
 await shot(async p=>{await p.screenshot({path:'/tmp/m0.png'});
  await p.evaluate(()=>{NUMPTIES.setBuild('duck',['wings']);NUMPTIES.startLevel(NUMPTIES.LEVELS[1]);NUMPTIES.addRules([{side:'do',what:'closer',when:'any',amt:2,text:'go to the light'},{side:'do',what:'high',when:'nearwall',amt:3,text:"go up when you're near the wall"},{side:'dont',what:'fall',when:'any',amt:2,text:'fall off'}]);});
  await p.waitForTimeout(3500);await p.screenshot({path:'/tmp/m1.png'});
  await p.evaluate(()=>window.scrollTo(0,420));await p.waitForTimeout(500);await p.screenshot({path:'/tmp/m2.png'});
  const w=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);console.log('width',w);
 },{w:390,h:844,dpr:2,mobile:true});
})();
