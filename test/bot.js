// a player who knows nothing: starts with the obvious, then just does whatever the clue says
for(const a of process.argv.slice(6)){const [k,v]=a.split('=');globalThis[k]=+v;}
const {Game}=require('./sim.js');
const B={c:['car',['wheels']],r:['car',['wheels','rockets']],s:['cow',['springs']],b:['sofa',['balloon']],w:['duck',['wings']],l:['bin',['legs']],k:['fridge',['suckers']],n:['toilet',[]],t:['trolley',['wheels']]};
const [,,lvs,bs,w,mod,seeds]=process.argv;let n=0;
for(const lv of lvs.split(','))for(const b of bs.split(''))for(const seed of (seeds||'1').split(',').map(Number)){if(n++%+mod!==+w)continue;const g=new Game(lv,B[b][0],B[b][1],{seed});
 if(lv!=='first'){g.say('go to the light','do');g.say('fall off','dont');}
 let k=0;for(;k<6;k++){g.practise();if(g.last.home>=.5)break;g.follow();}
 console.log(`${g.last.home>=.5?'PASS in '+(k+1):'FAIL'} | ${lv} ${B[b][0]}+${B[b][1]} seed ${seed} | ${g.board()}\n      ${g.log.join('\n      ')}`);}
