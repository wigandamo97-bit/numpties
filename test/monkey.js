// a monkey presses everything: random buttons, random typing, random dialogs. Nothing may throw or lock up.
const shot=require('./shot.js'),fs=require('fs'),path=require('path');const [,,seedArg,stepsArg,mode]=process.argv;let sd=+seedArg||1;const r=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;},pick=a=>a[Math.floor(r()*a.length)];
const SAY=['go to the light','stop when you get to the light','fly over the wall','dont fall off','spin','do a backflip','asdf qwer','','go round and round the light','stop','jump over it and then stop in the light','GO FASTER!!!','dont','the','use the stairs','go through the hole','slow down near the light','<b>hi</b>','stay in the air','park upside down in the light','go up','dont go too high','land nicely','be a good boy'];
const mobile=mode==='phone';
shot(async p=>{
  const steps=+stepsArg||300,did={};let stuck=0,pr=0;
  for(let k=0;k<steps;k++){
    const a=r();let what='';
    try{
      if(a<.2){const t=pick(SAY);await p.evaluate(t=>{const d=document.querySelector('dialog[open]');if(d)return;const w=document.getElementById('words');w.value=t;w.dispatchEvent(new Event('input',{bubbles:true}));},t);const b=pick(['#addDo','#addDont','enter']);what='type+'+b;if(!(await p.$('dialog[open]'))){if(b==='enter')await p.press('#words','Enter',{timeout:1500});else await p.click(b,{timeout:1500});}}
      else if(a<.24){what='escape';await p.keyboard.press('Escape');}
      else if(a<.3){what='select';await p.evaluate(x=>{const d=document.querySelector('dialog[open]')||document;const s=[...d.querySelectorAll('select')].filter(e=>e.offsetParent);if(!s.length)return;const e=s[Math.floor(x*s.length)];e.selectedIndex=Math.floor(x*97)%e.options.length;e.dispatchEvent(new Event('change',{bubbles:true}));},r());}
      else{const id=await p.evaluate(x=>{const d=document.querySelector('dialog[open]')||document;const b=[...d.querySelectorAll('button,input[type=checkbox],[role=button]')].filter(e=>e.offsetParent&&!e.disabled&&!['rGo','mic','rClear'].includes(e.id));if(!b.length)return null;const e=b[Math.floor(x*b.length)];e.setAttribute('data-mk','1');return e.id||e.className||e.textContent.trim().slice(0,20);},r());
        what='click '+id;if(id!==null){await p.click('[data-mk="1"]',{timeout:1500,force:r()<.3}).catch(e=>{what+=' (missed)';});await p.evaluate(()=>document.querySelectorAll('[data-mk]').forEach(e=>e.removeAttribute('data-mk')));if(/practise/.test(id))pr++;}}
      did[what.split(' ')[0]+' '+(what.split(' ')[1]||'')]=(did[what.split(' ')[0]+' '+(what.split(' ')[1]||'')]||0)+1;
      await p.waitForTimeout(r()<.1?900:60);
      const ok=await Promise.race([p.evaluate(()=>{const o=[...document.querySelectorAll('dialog[open]')].length;return {o,rules:window.NUMPTIES.G.rules.length,over:document.documentElement.scrollWidth>innerWidth+2};}),new Promise(z=>setTimeout(()=>z(null),8000))]);
      if(!ok){stuck++;console.log('PAGE LOCKED UP after',what);break;}
      if(ok.o>1)console.log('TWO DIALOGS OPEN after',what);if(ok.rules>8)console.log('TOO MANY RULES',ok.rules,'after',what);if(ok.over&&!did.over){did.over=1;console.log('SIDEWAYS SCROLL after',what);}
    }catch(e){console.log('step',k,what,String(e.message).slice(0,120));}
  }
  await p.screenshot({path:`/tmp/monkey_${mode||'pc'}.png`});
  console.log(`${mode||'pc'}: ${steps} random presses, practices started about ${pr}, lock-ups ${stuck}, kinds of press ${Object.keys(did).length}`);
},{w:mobile?390:1280,h:mobile?844:800,mobile,init:null}).catch(e=>{console.log('FAIL',e.message.slice(0,300));});
