// thousands of ways of saying the same things, with and without typos
const W=require('../site/words.js'),N=require('../site/engine.js');const r=N.rng(2026);
const I=[
 ['F','stop at the light','+still@nearlight',['stop at the light','stop when you get to the light','park in the light','stay in the light','stop','stop moving','wait in the light','sit still in the light','stop when you are in the light','stop inside the circle']],
 ['F','stop circling','-wander',['stop going around it','stop circling','dont go round the light','stop going in circles','dont go round and round','stop driving around','go straight to the light','dont circle the light','stop messing about']],
 ['F','no going back','-away',['dont go backwards','stop going backwards','dont go past the light','dont leave the light','stop reversing','dont go back and forth','dont overshoot']],
 ['F','no falling','-fall',['dont fall off','stop falling off','dont drive off the edge','dont go off the side','dont die','never fall off the edge']],
 ['F','go to the light','+closer',['go to the light','drive to the light','get to the light','head for the light','move towards the light','go towards the goal']],
 ['F','slow down','-fast',['slow down','dont go so fast','go slower','dont go too fast','stop going so fast']],
 ['F','go faster','+fast',['go faster','hurry up','go as fast as you can','be quick']],
 ['W','over the wall','+high@nearwall',['go over the wall','fly over the wall','jump over the wall','get over the wall','hop over it','go up near the wall','jump the wall']],
 ['W','round the wall','+round',['go round the wall','go around it','go round the side','drive around the wall','use the bridge','use the stairs','go up the stairs']],
 ['W','no crashing','-crash',['dont hit the wall','dont touch the wall','stop crashing into the wall','avoid the wall','dont crash','stop hitting the wall']],
 ['W','not too high','-high@highup',['dont go too high','dont fly too high','stop going into space']],
 ['W','not this side','-before',['dont stay on this side','dont wait at the wall','dont hang about on this side']],
 ['W','land in the light','+land@nearlight',['land in the light']],
 ['W','land after','+land@after',['land after the wall','land on the other side']],
 ['W','stay upright','+upright',['stay the right way up','stay upright']],
 ['W','no toppling','-toppled',['dont flip over','dont end up upside down','stop rolling over','dont fall over']],
 ['W','through the hole','+opening',['go through the hole','fly through the hole','use the door','go through the doorway']],
 ['W','stop at the light','+still@nearlight',['stop at the light','stop when you get there','park in the light']],
 ['W','no going back','-away',['dont go backwards','stop going backwards']],
];
const PRE={pos:['','please ','ok ','now ','just ','can you ','make them ','i want them to ','they should ','you need to ','try to ','right '],neg:['','please ','ok ','now ','just ','and ','right ','make them ']},SUF=['',' please',' now',' ok','!!',' you numpties',' lads',' for me'];
const typo=t=>{const w=t.split(' '),ix=w.map((x,i)=>x.length>=5?i:-1).filter(i=>i>=0);if(!ix.length)return null;const i=ix[Math.floor(r()*ix.length)],x=w[i],p=1+Math.floor(r()*(x.length-2)),k=Math.floor(r()*3);
 w[i]=k===0?x.slice(0,p)+x[p+1]+x[p]+x.slice(p+2):k===1?x.slice(0,p)+x.slice(p+1):x.slice(0,p)+x[p]+x.slice(p);return w.join(' ');};
const sig=(t,col,flat)=>W.read(t,col,{flat}).rules.map(q=>(q.side==='do'?'+':'-')+q.what+(q.when!=='any'?'@'+q.when:'')).join(',');
let tot=0,ok=0,ttot=0,tok=0;const rows=[],badCores={};
for(const [ctx,name,want,cores] of I){let a=0,b=0,c=0,d=0;const neg=/^(dont|stop|never|avoid)/.test(cores[0])&&want[0]==='-'||cores.some(x=>/^(dont|stop |never)/.test(x))&&want[0]==='-';
 for(const core of cores)for(const p of (/^(dont|stop|never|avoid|slow)/.test(core)?PRE.neg:PRE.pos))for(const s of SUF){const t=p+core+s;a++;if(sig(t,'do',ctx==='F')===want)b++;else badCores[name+' | '+t]=sig(t,'do',ctx==='F');
   // the same thing typed in the red box without the "don't"
   if(want[0]==='-'&&/^dont /.test(core)){const u=p+core.slice(5)+s;a++;if(sig(u,'dont',ctx==='F')===want)b++;else badCores[name+' | [red box] '+u]=sig(u,'dont',ctx==='F');}
   const ty=typo(t);if(ty){c++;if(sig(ty,'do',ctx==='F')===want)d++;}}
 tot+=a;ok+=b;ttot+=c;tok+=d;rows.push(`${name.padEnd(18)} ${ctx}  clean ${b}/${a} (${(100*b/a).toFixed(0)}%)   with a typo ${d}/${c} (${(100*d/c).toFixed(0)}%)`);}
console.log(rows.join('\n'));console.log(`TOTAL clean ${ok}/${tot} (${(100*ok/tot).toFixed(1)}%)   with a typo ${tok}/${ttot} (${(100*tok/ttot).toFixed(1)}%)`);
const bc=Object.entries(badCores);console.log('clean misses:',bc.length);console.log(bc.slice(0,45).map(e=>'  '+e[0]+'  => '+(e[1]||'(nothing)')).join('\n'));
// rubbish in: must never fall over
let thrown=0,t0=Date.now(),n=0;const junk=['','   ','!!!!','<script>alert(1)</script>','🙂🙂🙂','a'.repeat(5000),'stop '.repeat(800),'DROP TABLE rules;','\\b(?:x','go to the light\n'.repeat(50),'{{o}}','null','undefined','the the the the','light light light','.,;:','and and and','then','but'];
for(let k=0;k<12000;k++){let t=k<junk.length?junk[k]:Array.from({length:1+Math.floor(r()*12)},()=>r()<.5?['go','stop','dont','light','wall','the','and','then','but','off','fly','over','not','never','it','around','in','to','fast','up','??','<b>','🚗',"can't",'STOP'][Math.floor(r()*25)]:String.fromCharCode(32+Math.floor(r()*95)).repeat(1+Math.floor(r()*6))).join(' ');
 try{const q=W.read(t,r()<.5?'do':'dont',{flat:r()<.5});n++;for(const x of q.rules)if(!N.WHAT.includes(x.what)||!N.WHEN.includes(x.when)||![1,2,3].includes(x.amt))thrown++;}catch(e){thrown++;if(thrown<4)console.log('THREW on',JSON.stringify(t.slice(0,60)),String(e).slice(0,100));}}
console.log(`rubbish: ${n} odd inputs read, ${thrown} problems, ${((Date.now()-t0)/n).toFixed(2)} ms each`);
