if(process.env.NH)globalThis.NUMP_NH=+process.env.NH;
if(process.env.PD)globalThis.NUMP_PD=+process.env.PD;
const N=require('../site/engine.js');
function train({segs,back,goalZ,body='car',parts=['wheels'],rules,rounds=3,gens=60,pop=64,s0,s1,l0,l1,theta,seed=1,every=60,quiet,goal='park',quirk,T}){
  const L=N.makeLevel(segs,{back,goalZ,T}),B=N.makeBuild(body,parts),R=N.compileRules(rules);
  const c=new N.Crowd(pop,L,B),mk=(th,k)=>new N.Coach(th,{pop,s0,s1,l0,l1,gens,seed:seed*100+k}),show=new N.Crowd(100,L,B);
  let co=mk(theta,0);
  const rep=(g)=>{N.giveBrains(show,co.mean,quirk??.045,g+3);show.start(1000+g);const h=N.trial(show,goal,[]);
    const s=(f)=>{let q=0;for(let i=0;i<100;i++)q+=f(i);return q/100};
    const o={gen:g,home:h,fell:s(i=>show.fell[i]),seen:s(i=>show.seen[i]),prog:+s(i=>show.prog[i]).toFixed(1),abs:+s(i=>show.absProg[i]).toFixed(1),crash:+s(i=>show.crashN[i]).toFixed(1),maxH:+s(i=>show.maxH[i]).toFixed(1),air:+s(i=>show.airAll[i]).toFixed(1),still:+s(i=>show.stillT[i]).toFixed(1),back:+s(i=>show.backT[i]).toFixed(1),past:s(i=>show.passed[i]),flips:+s(i=>show.flips[i]).toFixed(1)};
    if(!quiet)console.log(JSON.stringify(o));return o;};
  const out=[rep(0)];
  for(let k=0;k<rounds;k++){if(k)co=mk(co.mean,k);for(let g=1+k*gens;g<=(k+1)*gens;g++){const f=N.evaluate(c,co.mean,co.sig,co.seed,co.gen,0,pop,R);co.tell(f);if(g%every===0)out.push(rep(g));}}
  return {theta:co.mean,out,last:out[out.length-1]};
}
module.exports={train,N};
if(require.main===module){
  const d=(what,amt=2,when='any')=>({what,side:'do',amt,when}),x=(what,amt=2,when='any')=>({what,side:'dont',amt,when});
  const sets={ 'closer':[d('closer')], 'closer+away':[d('closer'),x('away')], 'closer+away+fall':[d('closer'),x('away'),x('fall')], 'inlight':[d('inlight')], 'closer+inlight+fall':[d('closer'),d('inlight'),x('fall')]};
  for(const k in sets){console.log('==',k);train({segs:['flat'],back:true,rules:sets[k],gens:120,every:30});}
}
