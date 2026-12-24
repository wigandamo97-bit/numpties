const {train}=require('./run.js');
const d=(what,amt=2,when='any')=>({what,side:'do',amt,when}),x=(what,amt=2,when='any')=>({what,side:'dont',amt,when});
const which=+process.argv[2];
const base={segs:['low'],body:'car',parts:['wheels','rockets'],rules:[d('closer'),x('away'),d('high',2,'before'),d('ground',2,'after')]};
const cfg=[[64,.12,.05],[128,.12,.05],[64,.12,.08],[64,.2,.08],[128,.2,.08],[64,.08,.04]];
cfg.forEach(([pop,sig,lr],k)=>{ if(k%2!==which)return; const budget=128*90; const gens=Math.round(budget/pop);
  const t=Date.now(); let s=[];for(const seed of [1,2]){const o=train({...base,pop,sig,lr,gens,every:Math.round(gens/5),quiet:true,seed});s.push(o.out.map(q=>q.home.toFixed(2)+'/'+q.past.toFixed(2)).join(' '));}
  console.log('pop',pop,'sig',sig,'lr',lr,'gens',gens,'ms',Date.now()-t,'home/past:',s.join(' | '));});
