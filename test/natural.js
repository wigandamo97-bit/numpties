const {train}=require('./run.js');
const d=(what,when='any',amt=2)=>({what,side:'do',amt,when}),x=(what,when='any',amt=2)=>({what,side:'dont',amt,when});
const c=d('closer');
const S={'fall off':[c,x('fall')],'STOP + fall off':[c,d('still','nearlight'),x('fall')],'go backwards / past it':[c,x('away')],'past it + fall off':[c,x('away'),x('fall')],'too fast near light + fall':[c,x('fast','nearlight'),x('fall')],'too fast + fall':[c,x('fast'),x('fall')],'in the light + fall':[c,d('inlight'),x('fall')],'STOP + too fast':[c,d('still','nearlight'),x('fast')],'STOP big + fall':[c,d('still','nearlight',3),x('fall')],'STOP + past it':[c,d('still','nearlight'),x('away')],'STOP + fall big':[c,d('still','nearlight'),x('fall','any',3)],'STOP + edge':[c,d('still','nearlight'),x('edge')]};
const [,,w,mod,seg,body,parts,only]=process.argv;let n=0;
for(const k in S){if(only&&!only.split(',').includes(k))continue;if(n++%+mod!==+w)continue;const s=[];for(const seed of [1,2,3,4]){const o=train({segs:[seg||'flat'],back:(seg||'flat')==='flat',body:body||'car',parts:(parts||'wheels').split('+'),rules:S[k],quiet:true,seed,rounds:1,gens:200,every:200});s.push(o.out.slice(1).map(q=>q.home.toFixed(2)).join('>')+` f${o.last.fell} s${o.last.seen}`);}
 console.log(k.padEnd(30),s.join('  |  '));}
