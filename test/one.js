const {N,BOT}=require('./sim.js');const [,,lv,body,parts,max,...says]=process.argv;
const g=new BOT.Game(BOT.LV[lv]?lv:JSON.parse(lv),body,parts?parts.split('+'):[],{seed:5});for(let s of says){const m=s.match(/\*(\d)$/);if(m)s=s.slice(0,-2);const dont=s[0]==='-';g.say(s.replace(/^[-+]/,''),dont?'dont':'do');if(m)g.rules[g.rules.length-1].amt=+m[1];}
console.log(g.rules.map(r=>(r.side==='do'?'+':'-')+r.what+(r.when!=='any'?'@'+r.when:'')+'x'+r.amt).join(' '));
for(let k=0;k<+max;k++){g.practise();console.log(g.log[g.log.length-1]);console.log('   ->',g.rep.line,'|',g.rep.clue);if(g.last.home>=.5)break;if(+max>1)g.follow();}
