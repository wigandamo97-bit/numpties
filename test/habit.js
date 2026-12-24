// teach a bad habit first, then give good rules: can they unlearn it?
const {train,N}=require('./run.js');
const d=(what,when='any',amt=2)=>({what,side:'do',amt,when}),x=(what,when='any',amt=2)=>({what,side:'dont',amt,when});
const bad=[[d('closer')],[d('closer'),x('fall')],[d('high'),x('fall')]],good=[d('closer'),d('still','nearlight'),x('away')];
const cases=[['flat',true,'car',['wheels'],0],['low',false,'car',['wheels','rockets'],0],['low',false,'duck',['wings'],2],['gap',false,'sofa',['balloon'],1],['flat',true,'bin',['legs'],0]];
const [,,w,mod]=process.argv;let n=0;
for(const k of [1,.5,.25,0]){ if(n++%+mod!==+w)continue; let line=[],sum=0;
 for(const [seg,back,body,parts,b] of cases)for(const seed of [1,2]){const a=train({segs:[seg],back,body,parts,rules:bad[b],quiet:true,seed,rounds:1,gens:200,every:200});const th=Float32Array.from(a.theta,v=>v*k);const o=train({segs:[seg],back,body,parts,rules:good,quiet:true,seed:seed+50,rounds:2,gens:200,every:200,theta:th});const h=o.out.slice(1).map(q=>q.home);sum+=h[1];line.push(h.map(q=>q.toFixed(2)).join('>'));}
 console.log('keep',k,'mean after 2',(sum/10).toFixed(2),line.join('  '));}
