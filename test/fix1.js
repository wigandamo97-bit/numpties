// after a first practice with only "go to the light", does ONE sensible fix cure the circling?
for(const a of process.argv.slice(2)){const [k,v]=a.split('=');globalThis[k]=+v;}
const {Game}=require('./sim.js');
const d=(what,when='any',amt=2)=>({side:'do',what,when,amt}),x=(what,when='any',amt=2)=>({side:'dont',what,when,amt}),c=d('closer');
const FIX={away:[c,x('away')],stop:[c,d('still','nearlight'),x('fall')],wander:[c,x('wander')],slow:[c,x('fast','nearlight'),x('fall')],inlight:[c,d('inlight'),x('fall')]};
const tot={},first=[];
for(const seed of [1,2,3,4,5,6]){const g=new Game('first','car',['wheels'],{seed});g.practise();first.push(g.last.home);const m=g.mean,key=g.key,gens=g.gens;
 for(const k in FIX){const h=new Game('first','car',['wheels'],{seed});h.mean=m;h.key=key;h.gens=gens;h.n=1;h.set(FIX[k]).practise();(tot[k]=tot[k]||[]).push(h.last.home);}}
console.log(process.argv.slice(2).join(' ')||'defaults','| first practice',first.join(' '));for(const k in tot)console.log('  ',k.padEnd(8),tot[k].join(' '),' pass',tot[k].filter(v=>v>=.5).length+'/6');
