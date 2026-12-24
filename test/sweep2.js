const {train}=require('./run.js');
const d=(what,amt=2,when='any')=>({what,side:'do',amt,when}),x=(what,amt=2,when='any')=>({what,side:'dont',amt,when});
const [,,which,mod]=process.argv.map(Number);
const T=[
 {n:'car+rockets low',segs:['low'],body:'car',parts:['wheels','rockets'],rules:[d('closer'),x('away'),d('high',2,'before'),d('ground',2,'after')]},
 {n:'cow+springs low',segs:['low'],body:'cow',parts:['springs'],rules:[d('closer'),x('away'),d('high',2,'nearwall'),x('fall')]},
 {n:'sofa+balloon low',segs:['low'],body:'sofa',parts:['balloon'],rules:[d('closer'),x('away'),d('high',2,'nearwall'),d('ground',2,'after')]},
];
const cfg=[{},{s0:.12,s1:.06,l0:.05,l1:.025},{s0:.2,s1:.08,l0:.1,l1:.03},{pop:48,gens:80},{pop:96,gens:40},{s0:.16,s1:.05,l0:.09,l1:.02}];
cfg.forEach((c,k)=>{ if(k%mod!==which)return; for(const t of T){const t0=Date.now();const s=[];for(const seed of [1,2,3]){const o=train({...t,...c,quiet:true,seed,every:c.gens||60});s.push(o.out.slice(1).map(q=>q.home.toFixed(2)).join(' '));}
 console.log(JSON.stringify(c),t.n,'|',s.join(' | '),'|',((Date.now()-t0)/3000).toFixed(1)+'s');}});
