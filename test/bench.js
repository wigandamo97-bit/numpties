const N=require('../site/engine.js');
const L=N.makeLevel(['flat'],{back:true}), B=N.makeBuild('car',['wheels']);
const c=new N.Crowd(128,L,B), R=N.compileRules([{what:'closer',side:'do',amt:2},{what:'away',side:'dont',amt:2},{what:'fall',side:'dont',amt:2}]);
const co=new N.Coach(null,{pop:128}); let t=Date.now();
for(let g=0;g<20;g++){const f=N.evaluate(c,co.mean,co.sig,co.seed,co.gen,0,128,R);co.tell(f);}
console.log('NP',N.NP,'ms per gen',(Date.now()-t)/20,'T',L.T);
