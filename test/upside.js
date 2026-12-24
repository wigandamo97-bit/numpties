const {N,BOT}=require('./sim.js');const strict={n:0};
const cases=[['car',['rockets']],['sofa',[]],['christmas.snowman',['wheels']],['cow',['springs']]];
const which=process.argv[2]?[cases[+process.argv[2]]]:cases;
for(const [b,p] of which){let st=0,rl=0,side=0;
 N.GOALS.upside.done=(c,i)=>{const uy=1-2*(c.qx[i]**2+c.qz[i]**2);if(c.lightT[i]>=.8&&uy<-.4)st++;if(uy<.3&&c.contact[i])side++;return c.lightT[i]>=.8&&uy<.3;};
 const g=new BOT.Game({segs:['low'],goal:'upside'},b,p,{seed:7});g.say('go to the light','do');g.say('stop when you get to the light','do');g.say('end up on your back near the light','do');g.rules[g.rules.length-1].amt=3;
 for(let k=0;k<3;k++){st=0;side=0;g.practise();console.log(b,p.join('+'),'practice',k+1,'relaxed home',g.last.home,'strict hits',st,'toppled-on-ground ticks',side,'|',g.rep.line,'|',g.rep.clue);if(g.last.home>=.5)break;g.follow();}}
