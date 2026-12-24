const shot=require('./shot.js');
shot(async p=>{
  await p.evaluate(()=>{const d=document.querySelector('dialog[open]');if(d)d.close();});
  await p.click('#bWild');await p.waitForTimeout(300);
  await p.evaluate(()=>{const s=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));};s('slot0','low');s('slot1','');s('slot2','');s('wGoal','sky');});
  console.log('tip:',await p.textContent('#wTip'));await p.click('#wGo');await p.waitForTimeout(500);
  await p.evaluate(()=>window.NUMPTIES.setBuild('car',['rockets']));
  console.log('chips:',await p.evaluate(()=>[...document.querySelectorAll('#ideas button')].map(b=>b.textContent).join(' | ')),'| hint:',await p.getAttribute('#words','placeholder'));
  await p.fill('#words','go to the light');await p.click('#addDo');await p.fill('#words','touch the sky');await p.click('#addDo');await p.fill('#words','get dizzy');await p.click('#addDo');await p.waitForTimeout(300);
  console.log('board:',await p.evaluate(()=>[...document.querySelectorAll('#doList .rule, #dos .rule, .rule')].map(b=>b.textContent.replace(/\s+/g,' ').slice(0,90)).join(' || ')));
  await p.click('#practise',{force:true});
  for(let k=0;k<300;k++){await p.waitForTimeout(500);const m=await p.evaluate(()=>window.NUMPTIES.G.mode);if(m==='after')break;}
  await p.waitForTimeout(1200);console.log('report:',await p.textContent('#rLine'),'| home',await p.evaluate(()=>window.NUMPTIES.G.rules.length));
  await p.screenshot({path:'/tmp/sky.png'});
},{w:1280,h:800}).catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1);});
