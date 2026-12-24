const {train}=require('./run.js');
const d=(what,when='any',amt=2)=>({what,side:'do',amt,when}),x=(what,when='any',amt=2)=>({what,side:'dont',amt,when});
const builds=[['car',['wheels','rockets']],['cow',['springs']],['sofa',['balloon']],['duck',['wings']],['bin',['legs']],['toilet',['rockets']]];
const cfg=JSON.parse(process.argv[2]||'{}'),gens=+process.argv[3]||150,R=+process.argv[4]||3;
let sum=[0,0,0],n=0;
for(const b of builds){const s=[];for(const seed of [1,2]){const o=train({segs:['low'],body:b[0],parts:b[1],rules:[d('closer'),x('away'),d('still','nearlight')],quiet:true,seed,rounds:R,gens,every:gens,...cfg});const L=o.last;o.out.slice(1).forEach((q,i)=>sum[i]+=q.home);n++;s.push(o.out.slice(1).map(q=>q.home.toFixed(2)).join(' ')+` p${L.past} f${L.fell} s${L.seen}`);}
 console.log(b.join('+'),'|',s.join(' | '));}
console.log('NH',process.env.NH||10,process.argv[2],'mean home per round',sum.map(q=>(q/n).toFixed(2)).join(' '));
