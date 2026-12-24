// robot players, random everything. node test/soak.js <seed> <minutes> <outfile> [tricks]
const {BOT,N}=require('./sim.js'),fs=require('fs');const [,,seed,mins,out,mode]=process.argv,r=N.rng(+seed),end=Date.now()+ +mins*60000;
while(Date.now()<end){let c=BOT.randomCase(r);if(mode==='tricks'){while(typeof c.lv==='string'||c.lv.goal==='park')c=BOT.randomCase(r);}if(mode==='both'){while(c.lv!=='both')c=BOT.randomCase(r);}const t=Date.now();let res;try{res=BOT.play(c);}catch(e){res={crash:String(e&&e.stack||e).slice(0,400),lv:c.lv,body:c.body,parts:c.parts.join('+'),style:c.style,seed:c.seed};}
 res.sec=Math.round((Date.now()-t)/1000);fs.appendFileSync(out,JSON.stringify(res)+'\n');}
