const {train}=require('./run.js');
const d=(what,when='any',amt=2)=>({what,side:'do',amt,when}),x=(what,when='any',amt=2)=>({what,side:'dont',amt,when});
const builds=[['car',['wheels','rockets']],['cow',['springs']],['sofa',['balloon']],['duck',['wings']],['bin',['legs']],['toilet',['rockets']]];
const segs=(process.argv[2]||'low').split(','),w=+process.argv[3],mod=+process.argv[4],gens=+process.argv[5]||200,R=+process.argv[6]||3;
const sets={A:[d('closer'),x('away'),d('still','nearlight')],H:[d('closer'),x('away'),d('still','nearlight'),d('ground','nearlight')],I:[d('closer'),d('high','nearwall'),x('before'),x('fall'),d('still','nearlight')],J:[d('closer'),d('opening'),x('away'),x('fall'),d('still','nearlight')]};
let n=0;for(const b of builds)for(const k in sets){if(n++%mod!==w)continue;const s=[];for(const seed of [1,2]){const o=train({segs,body:b[0],parts:b[1],rules:sets[k],quiet:true,seed,rounds:R,gens,every:gens});const L=o.last;s.push(o.out.slice(1).map(q=>q.home.toFixed(2)).join(' ')+` p${L.past} f${L.fell} s${L.seen}`);}
 console.log(b.join('+'),k,'|',s.join(' | '));}
