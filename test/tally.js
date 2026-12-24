const fs=require('fs');const rows=process.argv.slice(2).flatMap(f=>fs.existsSync(f)?fs.readFileSync(f,'utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l)):[]);
const n=rows.length,crash=rows.filter(r=>r.crash),ok=rows.filter(r=>!r.crash),pass=ok.filter(r=>r.pass);
const pct=(a,b)=>b?(100*a/b).toFixed(0)+'%':'-';
console.log(`playthroughs ${n} | crashes ${crash.length} | broken numbers ${ok.reduce((a,r)=>a+(r.bad||0),0)} | passed ${pass.length} (${pct(pass.length,ok.length)}) | practices run ${ok.reduce((a,r)=>a+r.practices,0)} | avg ${Math.round(ok.reduce((a,r)=>a+r.sec,0)/Math.max(1,ok.length))}s each`);
const grp=(key,f=ok)=>{const g={};for(const r of f){const k=key(r);(g[k]=g[k]||[]).push(r);}return Object.entries(g).sort((a,b)=>b[1].length-a[1].length);};
const line=(k,v)=>`  ${String(k).padEnd(26)} ${String(v.length).padStart(3)} played  ${pct(v.filter(r=>r.pass).length,v.length).padStart(4)} passed  first try ${pct(v.filter(r=>r.pass&&r.practices===1).length,v.length).padStart(4)}  avg practices to pass ${(v.filter(r=>r.pass).reduce((a,r)=>a+r.practices,0)/Math.max(1,v.filter(r=>r.pass).length)).toFixed(1)}`;
const park=ok.filter(r=>r.goal==='park');
console.log('BY LESSON (park goal)');for(const [k,v] of grp(r=>r.lv==='wild'?'go wild':r.lv,park))console.log(line(k,v));
console.log('BY GOAL');for(const [k,v] of grp(r=>r.goal))console.log(line(k,v));
console.log('BY PLAYER');for(const [k,v] of grp(r=>r.style,park))console.log(line(k,v));
console.log('BY STRAP-ON (park goal, any build that has it)');const parts={};for(const r of park)for(const p of r.parts.split('+'))(parts[p]=parts[p]||[]).push(r);for(const k in parts)console.log(line(k,parts[k]));
console.log('BY CHARACTER (park goal)');for(const [k,v] of grp(r=>r.body,park))console.log(line(k,v));
const dist={};for(const r of park.filter(r=>r.pass))dist[r.practices]=(dist[r.practices]||0)+1;console.log('practices needed to pass (park):',JSON.stringify(dist),'never:',park.filter(r=>!r.pass).length);
const lines={};for(const r of ok)for(const l of r.lines||[]){const k=l.replace(/^\d+ of them|^All of them|^Most of them|^\d+ got/,'N').replace(/\d+(\.\d+)?/g,'#');lines[k]=(lines[k]||0)+1;}
const L=Object.entries(lines).sort((a,b)=>b[1]-a[1]);console.log('different things the report said:',L.length);console.log(L.slice(0,40).map(e=>'  '+String(e[1]).padStart(4)+'  '+e[0]).join('\n'));
if(process.env.FAILS){console.log('FAILED RUNS');for(const r of ok.filter(r=>!r.pass&&(process.env.FAILS==='all'||r.goal==='park')).slice(0,+process.env.N||30))console.log(`  ${r.lv} ${r.segs} goal ${r.goal} | ${r.body}+${r.parts} | ${r.style} | typed: ${r.typed} | ended: ${r.board} | last home ${r.home}`);}
if(crash.length)console.log(crash.slice(0,5).map(c=>JSON.stringify(c)).join('\n'));
