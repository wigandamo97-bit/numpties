const {N}=require('./sim.js');
const cases=[['first',['flat'],'car',['wheels']],['both',['low','gap'],'cow',['springs']],['wild3',['tall','door','tunnel'],'car',['rockets']]];
for(const [nm,segs,b,p] of cases){const L=N.makeLevel(segs,{}),B=N.makeBuild(b,p),c=new N.Crowd(64,L,B),R=N.compileRules([{what:'closer',side:'do',amt:2,when:'any'},{what:'fall',side:'dont',amt:2,when:'any'},{what:'still',side:'do',amt:2,when:'nearlight'}]);
const co=new N.Coach(null,{pop:64});let t=Date.now();for(let g=0;g<10;g++){const f=N.evaluate(c,co.mean,co.sig,co.seed,co.gen,0,64,R);co.tell(f);}
console.log(nm,'ms per gen',(Date.now()-t)/10,'T',L.T,'boxes',L.boxes?L.boxes.length:'?','=> practice s',((Date.now()-t)/10*200/1000).toFixed(1));}
