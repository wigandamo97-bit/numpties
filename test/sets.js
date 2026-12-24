const {train}=require('./run.js');
const d=(what,when='any',amt=2)=>({what,side:'do',amt,when}),x=(what,when='any',amt=2)=>({what,side:'dont',amt,when});
const which=+process.argv[2],mod=+process.argv[3],segs=(process.argv[4]||'low').split(','),pick=(process.argv[5]||'ABCDEFG').split(''),R=+(process.argv[6]||3);
const builds=[['car',['wheels','rockets']],['cow',['springs']],['sofa',['balloon']],['duck',['wings']],['bin',['legs']],['car',['wheels']],['toilet',['rockets']]];
const sets={
 A:[d('closer'),x('away'),d('still','nearlight')],
 B:[d('closer'),d('still','nearlight')],
 C:[d('closer'),d('high','nearwall'),d('past'),d('still','nearlight')],
 D:[d('closer'),d('opening'),x('fall'),d('still','nearlight')],
 E:[d('closer'),x('away'),x('fall'),d('still','nearlight')],
 F:[d('past'),d('still','nearlight'),x('fall')],
 G:[d('closer'),x('away'),d('still','nearlight','3')],
};
sets.G[2].amt=3;
let n=0;for(const b of builds)for(const k of pick){ if(n++%mod!==which)continue; const s=[];for(const seed of [1,2]){const o=train({segs,body:b[0],parts:b[1],rules:sets[k],quiet:true,seed,rounds:R});const L=o.last;s.push(o.out.slice(1).map(q=>q.home.toFixed(2)).join(' ')+` p${L.past} f${L.fell} H${L.maxH} s${L.seen}`);}
 console.log(b.join('+'),k,'|',s.join(' | '));}
