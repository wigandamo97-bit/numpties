// can this build win this course with some ordinary set of rules? tries sets in turn, up to 4 practices each
const {train}=require('./run_snap.js');
const d=(what,when='any',amt=2)=>({what,side:'do',amt,when}),x=(what,when='any',amt=2)=>({what,side:'dont',amt,when});
const SETS={
 S1:[d('closer'),d('still','nearlight'),x('away')],
 S2:[d('closer'),d('high','nearwall'),d('still','nearlight'),x('away'),x('fall')],
 S3:[d('closer'),d('round'),d('still','nearlight'),x('away'),x('fall')],
 S4:[d('closer','any',3),d('round'),d('still','nearlight'),x('fall')],
 S5:[d('closer'),d('round'),d('still','nearlight'),x('away')],
 S6:[d('closer'),d('past'),d('still','nearlight'),x('before'),x('fall')],
 S7:[d('closer','any',3),d('high','nearwall'),d('ground','nearlight'),x('away'),x('crash')],
};
const BUILDS=[['trolley',['wheels']],['car',['wheels','rockets']],['cow',['springs']],['sofa',['balloon']],['duck',['wings']],['bin',['legs']],['fridge',['suckers']],['toilet',[]]];
const [,,ls,bs,ss,w,mod,all]=process.argv; let n=0;
for(const lv of ls.split('/'))for(const bi of bs.split('').map(Number)){ if(n++%+mod!==+w)continue; const [body,parts]=BUILDS[bi],back=lv.endsWith('*'),segs=lv.replace('*','').split(',');let won=[],best=0,log=[];
 for(const k of (ss==='all'?['S1','S5','S2','S3','S6','S4','S7']:ss.split(',')) ){const o=train({segs,back,body,parts,rules:SETS[k],quiet:true,seed:3,rounds:3,gens:200,every:200});const h=o.out.slice(1).map(q=>q.home),m=Math.max(...h);best=Math.max(best,m);log.push(k+' '+h.map(q=>q.toFixed(2)).join(' ')+` (p${o.last.past} f${o.last.fell} s${o.last.seen} H${o.last.maxH})`);if(m>=.5){won.push(k);if(all!=='all')break;}}
 console.log(`${lv} ${body}+${parts} best ${best.toFixed(2)} won by ${won.join(',')||'NOTHING'} | ${log.join(' | ')}`);}
