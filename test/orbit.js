// three sessions of circling the light, then sensible rules: does one more practice cure it?
const {train}=require('./run.js');
const d=(what,when='any',amt=2)=>({what,side:'do',amt,when}),x=(what,when='any',amt=2)=>({what,side:'dont',amt,when});
const bad=[[d('closer'),d('inlight'),x('fall')],[d('closer'),x('fall')]],good=[[d('closer'),d('still','nearlight'),x('fall')],[d('closer'),d('inlight'),d('still','nearlight'),x('fall')],[d('closer'),d('inlight'),x('away'),x('fall')]];
const [,,w,mod]=process.argv;let n=0;
for(const keep of [1,.25,.1])for(const b of [0,1])for(const g of [0,1,2]){if(n++%+mod!==+w)continue;const r=[];for(const seed of [1,2]){let a=train({segs:['flat'],back:true,body:'car',parts:['wheels'],rules:bad[b],quiet:true,seed,rounds:3,gens:200,every:200});const o=train({segs:['flat'],back:true,body:'car',parts:['wheels'],rules:good[g],quiet:true,seed:seed+9,rounds:2,gens:200,every:200,theta:Float32Array.from(a.theta,v=>v*keep)});r.push(a.last.home.toFixed(2)+' then '+o.out.slice(1).map(q=>q.home.toFixed(2)).join('>'));}
 console.log('keep',keep,'habit',b,'new rules',g,'|',r.join(' | '));}
