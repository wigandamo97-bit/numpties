// use it like a person: type things, press buttons, open every menu
require('./shot.js')(async p=>{
  const T=async(t,btn)=>{await p.fill('#words',t);await p.click(btn);await p.waitForTimeout(150);return p.evaluate(()=>({rules:NUMPTIES.G.rules.map(r=>`${r.side} ${r.what} ${r.when} x${r.amt} "${r.text}"`),hear:document.getElementById('hear').textContent}));};
  console.log(await T('dont fal of the egde','#addDo'));console.log(await T('go backwards','#addDont'));console.log(await T('make me a cup of tea','#addDo'));console.log(await T('stop when u get to the lihgt!!','#addDo'));
  await p.screenshot({path:'/tmp/t1.png'});
  await p.click('#dos .amt');await p.selectOption('#donts select','nearlight');await p.click('#donts .x');console.log(await p.evaluate(()=>NUMPTIES.G.rules.map(r=>`${r.side} ${r.what} ${r.when} x${r.amt}`)));
  await p.click('#bBuild');await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/t2.png'});await p.click('#bodies button:nth-child(3)');await p.click('#parts button:nth-child(4)');await p.click('#bGo');await p.waitForTimeout(400);console.log(await p.textContent('#tBuild'));
  await p.click('#bLevel');await p.waitForTimeout(400);await p.screenshot({path:'/tmp/t3.png'});await p.click('#wDice');await p.waitForTimeout(100);await p.selectOption('#slot0','tall');await p.selectOption('#slot1','tunnel');await p.selectOption('#slot2','door');await p.selectOption('#wGoal','flips');await p.click('#wGo');await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/t4.png'});
  await p.click('#practise');await p.waitForTimeout(200);console.log('empty board:',await p.textContent('#hear'));
},{w:1280,h:800});
