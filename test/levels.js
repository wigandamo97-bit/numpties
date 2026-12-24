// which builds can finish which obstacles, with ordinary rule sets?
const {train}=require('./run_snap.js');
const d=(what,when='any',amt=2)=>({what,side:'do',amt,when}),x=(what,when='any',amt=2)=>({what,side:'dont',amt,when});
const builds=[['car',['wheels']],['car',['wheels','rockets']],['cow',['springs']],['sofa',['balloon']],['duck',['wings']],['bin',['legs']],['sofa',[]],['fridge',['suckers']]];
const [,,ls,w,mod,ks,R]=process.argv;
const sets={A:[d('closer'),x('away'),d('still','nearlight')],J:[d('closer'),d('opening'),x('away'),x('fall'),d('still','nearlight')],K:[d('closer'),d('opening'),d('still','nearlight')],L:[d('opening'),d('past'),x('fall'),d('closer','after'),d('still','nearlight')]};
let n=0;for(const segs of ls.split('/'))for(const b of builds)for(const k of ks.split('')){if(n++%+mod!==+w)continue;const o=train({segs:segs.split(','),body:b[0],parts:b[1],rules:sets[k],quiet:true,seed:1,rounds:+R||3,gens:200,every:200});const L=o.last;
 console.log(segs,b.join('+'),k,'|',o.out.slice(1).map(q=>q.home.toFixed(2)).join(' ')+` p${L.past} f${L.fell} s${L.seen} H${L.maxH} c${L.crash}`);}
