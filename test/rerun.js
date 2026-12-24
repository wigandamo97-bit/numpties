// plays chosen games again on today's code: node test/rerun.js <file> <k of n> <n> [goal filter]
const {N,BOT}=require('./sim.js'),fs=require('fs');const [,,file,k,n,out]=process.argv;
const rows=fs.readFileSync(file,'utf8').trim().split('\n').map(l=>JSON.parse(l)).filter(r=>!r.pass&&!r.crash);
rows.forEach((r,i)=>{if(i%+n!==+k)return;const lv=r.lv==='wild'?{segs:r.segs.split('+'),goal:r.goal,back:false}:r.lv;const res=BOT.play({lv,body:r.body,parts:r.parts==='nothing'?[]:r.parts.split('+'),style:r.style,seed:r.seed});
 fs.appendFileSync(out,JSON.stringify({was:r.home,lv:r.lv,goal:r.goal,body:r.body,parts:r.parts,style:r.style,pass:res.pass,practices:res.practices,home:res.home,typed:res.typed,board:res.board,log:res.log})+'\n');});
