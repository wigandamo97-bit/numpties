// can one rule on its own win this course? tests the likeliest ones on quick learners
const {train,N}=require('./run_snap.js');
const [,,segs,back,w,mod,R]=process.argv;
const d=(what,when='any',amt=2)=>({what,side:'do',amt,when}),x=(what,when='any',amt=2)=>({what,side:'dont',amt,when});
const list=[d('closer'),d('inlight'),d('past'),d('opening'),d('face'),d('still','nearlight'),d('time','nearlight'),d('time','after'),d('still','after'),d('ground','nearlight'),d('upright','nearlight'),d('ground','after'),d('closer','after'),d('closer','nearlight'),
 x('time','farlight'),x('still','farlight'),x('away'),x('before'),x('time'),x('fast','nearlight'),x('away','nearlight'),d('land'),d('land','nearlight'),d('land','after')];
const builds=[['sofa',['balloon']],['duck',['wings']],['car',['wheels','rockets']]];
let n=0;const res=[];
for(const b of builds)for(const r of list){if(n++%+mod!==+w)continue;let best=0;for(const seed of [1,2]){const o=train({segs:segs.split(','),back:back==='1',body:b[0],parts:b[1],rules:[r],quiet:true,seed,rounds:+R||2,gens:150,every:50});for(const q of o.out)best=Math.max(best,q.home);if(best>.5)break;}
 const q=[best,b.join('+'),r.side+' '+r.what+'@'+r.when];res.push(q);if(best>=.05)console.log(q[0].toFixed(2)+' '+q[1]+' '+q[2]);}
console.log('finished',res.length);
