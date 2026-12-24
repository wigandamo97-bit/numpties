// sensible rules, capable and incapable builds: can the trick goals be learned at all? node test/trick.js <goal> <k> <n>
const {N,BOT}=require('./sim.js');const [,,goal,k,n]=process.argv;
const builds=[['car',['rockets']],['duck',['wings']],['sofa',['balloon']],['cow',['springs']],['car',['wheels']],['bin',['legs']],['fridge',['suckers']],['toilet',[]],['trolley',['springs','legs']],['fridge',['rockets']]];
const RULES={dizzy:[['go to the light','do'],['get dizzy','do'],['stop when you get to the light','do'],['fall off','dont']],upside:[['go to the light','do'],['stop when you get to the light','do'],['end up on your back near the light','do',3],['fall off','dont']],
 sky:[['go to the light','do'],['touch the sky','do'],['stop when you get to the light','do'],['fall off','dont']]};
const courses=[['low'],['low','gap']];let idx=0;
for(const segs of courses)for(const [b,p] of builds){if(idx++%+n!==+k)continue;if(goal==='sky'&&!p.some(x=>['rockets','wings','balloon'].includes(x)))continue;
 const g=new BOT.Game({segs,goal},b,p,{seed:11});for(const [t,c,a] of RULES[goal]){g.say(t,c);if(a)g.rules[g.rules.length-1].amt=a;}
 const out=[];for(let q=0;q<4;q++){g.practise();out.push(Math.round(g.last.home*60)+(g.last.fresh?'f':''));if(g.last.home>=.5)break;g.follow();}
 console.log(goal,segs.join('+').padEnd(8),(b+'+'+(p.join('+')||'nothing')).padEnd(22),'home per practice:',out.join(' > '),'|',g.rep.line.slice(0,70),'|',g.rules.map(r=>(r.side==='do'?'+':'-')+r.what+(r.when!=='any'?'@'+r.when:'')+(r.amt!==2?'x'+r.amt:'')).join(' '));}
