// every character with every combination of strap-ons, thrown at random courses with wild brains:
// nothing may blow up, vanish, or confuse the clue system
const {N,BOT}=require('./sim.js'),REP=require('../site/report.js'),W=require('../site/words.js');
const [,,w,mod]=process.argv.map(Number),r=N.rng(99+w),P=Object.keys(N.PARTS),subs=[[]];
for(let a=0;a<P.length;a++){subs.push([P[a]]);for(let b=a+1;b<P.length;b++){subs.push([P[a],P[b]]);for(let c=b+1;c<P.length;c++)subs.push([P[a],P[b],P[c]]);}}
const OB=Object.keys(N.SEGS).filter(k=>k!=='flat'),LES=Object.values(BOT.LV),pick=a=>a[Math.floor(r()*a.length)],NT=N.noiseTable();
let runs=0,nan=0,far=0,thrown=0,clues=0,noClue=0,flip=0,over=0,maxSp=0,k=0;const errs=[];
for(const body of Object.keys(N.BODIES))for(const parts of subs){if(k++%mod!==w)continue;for(let rep=0;rep<3;rep++){
 const spec=rep===0?pick(LES):{segs:Array.from({length:1+Math.floor(r()*3)},()=>pick(OB)),back:r()<.3},goal=rep===2?pick(Object.keys(N.GOALS)):'park';
 try{const L=N.makeLevel(spec.segs,{back:spec.back}),B=N.makeBuild(body,parts),c=new N.Crowd(60,L,B),sc=rep===1?2.5:.8;for(let i=0;i<c.brain.length;i++)c.brain[i]=NT[(i*7+runs*131)%NT.length]*sc;
  const rules=[];for(let q=0;q<1+Math.floor(r()*5);q++){const col=r()<.6?'do':'dont';for(const x of W.read(pick(BOT.SAYS[col]).replace('{o}','wall'),col,{flat:spec.segs[0]==='flat'}).rules)if(!rules.some(z=>z.what===x.what&&z.when===x.when&&z.side===x.side)&&rules.filter(z=>z.side===x.side).length<4)rules.push(x);}
  c.start(runs+1);const h=N.trial(c,goal,N.compileRules(rules));runs++;
  for(let i=0;i<60;i++){const v=c.px[i]+c.py[i]+c.pz[i]+c.vx[i]+c.vy[i]+c.vz[i]+c.qw[i]+c.fit[i];if(!isFinite(v))nan++;else{if(c.alive[i]&&(Math.abs(c.px[i])>400||Math.abs(c.pz[i])>400))far++;maxSp=Math.max(maxSp,Math.hypot(c.vx[i],c.vy[i],c.vz[i]));}}
  // follow the clues six times with no training in between: they must stay sane
  const tried=[],seen={};for(let s=0;s<6;s++){const rp=REP.make(c,{rules,L,build:B,goal,practices:s+1,home:Math.round(h*60),noun:spec.segs[0]==='flat'?'light':'wall',tried});clues++;if(!rp.line)noClue++;if(h<.5&&!rp.clue)noClue++;
   if(rp.act&&rp.act.amt){const key=rp.act.amt.slice(0,3).join(':');if(seen[key])flip++;seen[key]=1;}
   if(REP.apply(rules,rp.act,4)&&rp.act.id)tried.push(rp.act.id);for(const sd of ['do','dont'])if(rules.filter(z=>z.side===sd).length>4)over++;for(const z of rules)if(![1,2,3].includes(z.amt)||!N.WHAT.includes(z.what)||!N.WHEN.includes(z.when))over++;}
 }catch(e){thrown++;if(errs.length<5)errs.push(body+'+'+parts.join('+')+' '+spec.segs.join(',')+': '+String(e&&e.stack||e).slice(0,300));}}}
console.log(JSON.stringify({runs,numpties:runs*60,brokenNumbers:nan,flownOffTheMap:far,crashes:thrown,cluesChecked:clues,missingClue:noClue,sameDialTwice:flip,badBoard:over,topSpeed:+maxSp.toFixed(1)}));if(errs.length)console.log(errs.join('\n'));
