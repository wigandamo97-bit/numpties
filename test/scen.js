// real players, real sentences: each line is one person's go at a lesson. P = press Practise.
const {Game}=require('./sim.js');
const RC=['wheels','rockets'];
const S=[
 // ---- first lesson: car with wheels. Most start by pressing Practise with the rule they were given.
 ['first','car',['wheels'],['P',['do','stop when you get to the light'],['dont','fall off'],'P']],
 ['first','car',['wheels'],['P',['dont','go around it'],'P']],
 ['first','car',['wheels'],['P',['do','stop going round the light'],'P']],
 ['first','car',['wheels'],['P',['dont','go backwards'],'P']],
 ['first','car',['wheels'],['P',['do','stop'],['dont','fall off'],'P']],
 ['first','car',['wheels'],['P',['do','park in the light'],['dont','drive off the edge'],'P']],
 ['first','car',['wheels'],['P',['do','go in the light and stay there'],['dont','leave the light'],'P']],
 ['first','car',['wheels'],['P',['do','slow down when you get close'],['do','stop in the middle'],'P']],
 ['first','car',['wheels'],['P',['do','go straight to the light'],'P']],
 ['first','car',['wheels'],['P',['dont','keep moving'],['dont','fall off'],'P']],
 ['first','car',['wheels'],['P',['do','get in the light and dont move'],['dont','go past it'],'P']],
 ['first','car',['wheels'],['P',['do','stop messing about'],'P']],
 ['first','car',['wheels'],['P',['dont','circle the light'],['do','sit still in the light'],'P']],
 ['first','car',['wheels'],[['do','stop at the light'],['dont','fall off'],'P']],
 ['first','car',['wheels'],['P',['dont','go too fast'],'P',['do','stop on the light'],'P']],
 ['first','car',['wheels'],['P','P',['dont','go round and round'],'P']],
 ['first','car',['wheels'],['P',['do','STOP IN THE LIGHT'],['dont','go off the edge'],'P']],
 ['first','car',['wheels'],['P',['dont','drive around'],'P']],
 ['first','car',['wheels'],['P',['do','go in the light'],['dont','fall off'],'P',['do','stay in it'],'P']],
 ['first','car',['wheels'],['P',['dont','go back and forth'],'P']],
 // ---- the wall: car with wheels and rockets
 ['wall','car',RC,[['do','go to the light'],['do','fly over the wall'],['do','stop at the light'],['dont','fall off'],'P','P?']],
 ['wall','car',RC,[['do','go to the light'],['dont','hit the wall'],'P',['do','go round the wall'],['do','stop when you get there'],'P','P?']],
 ['wall','car',RC,[['do','get to the light'],['do','jump over the wall'],['dont','go backwards'],'P',['do','park in the light'],'P','P?']],
 ['wall','car',RC,[['do','go to the light'],['do','go around the wall'],['do','stop in the light'],['dont','fall off the edge'],'P','P?']],
 ['wall','car',RC,[['do','go to the light'],['do','use your rockets to get over the wall'],['do','land in the light'],['dont','crash'],'P','P?']],
 ['wall','car',RC,[['do','go to the light'],['do','stop at the light'],['dont','go backwards'],'P','P?']],
 ['wall','car',RC,[['do','go to the light'],['dont','fall off'],'P',['do','go up near the wall'],'P',['do','stop when you get to the light'],'P','P?']],
 ['wall','car',RC,[['do','go to the light'],['do','go up near the wall'],['dont','fall off'],'P']],
 ['wall','car',RC,[['do','go to the light'],['do','fly'],['dont','crash into the wall'],'P']],
 ['wall','car',RC,[['do','fly over the wall and land in the light'],['dont','fall off'],'P']],
 ['wall','car',RC,[['do','go to the light'],['dont','touch the wall'],['dont','fall off'],['dont','go backwards'],'P']],
 ['wall','cow',['springs'],[['do','go to the light'],['do','bounce over the wall'],['do','stop at the light'],['dont','fall off'],'P']],
 ['wall','sofa',['balloon'],[['do','float over the wall'],['do','go to the light'],['do','land in the light'],['dont','float away'],'P']],
 ['wall','bin',['legs'],[['do','walk round the wall'],['do','go to the light'],['dont','fall over'],'P']],
 ['wall','duck',['wings'],[['do','fly to the light'],['do','stop in the light'],['dont','hit the wall'],'P']],
 // ---- the gap
 ['gap','car',RC,[['do','go to the light'],['do','use the bridge'],['do','stop at the light'],['dont','fall in the gap'],'P','P?']],
 ['gap','car',RC,[['do','go to the light'],['do','fly over the gap'],['do','stop in the light'],['dont','fall off'],'P','P?']],
 ['gap','car',RC,[['do','go to the light'],['dont','fall off'],'P',['do','stop at the light'],'P','P?']],
 // ---- upstairs
 ['up','car',RC,[['do','go to the light'],['do','go up the stairs'],['do','stop at the light'],['dont','fall off'],'P','P?']],
 ['up','car',RC,[['do','go to the light'],['do','fly up to the top'],['do','stop at the light'],['dont','go backwards'],'P','P?']],
 // ---- the letterbox
 ['hole','car',RC,[['do','go to the light'],['do','fly through the hole'],['do','stop at the light'],['dont','hit the wall'],'P','P?']],
 ['hole','car',RC,[['do','go to the light'],['do','go round the side'],['do','stop at the light'],['dont','fall off'],'P','P?']],
 // ---- sweepers
 ['sweep','car',RC,[['do','go to the light'],['do','jump over the sweepers'],['do','stop at the light'],['dont','touch the sweepers'],'P','P?']],
 ['sweep','car',RC,[['do','go to the light'],['do','stop in the light'],['dont','go backwards'],'P','P?']],
 // ---- sports day
 ['both','car',RC,[['do','go to the light'],['do','fly over everything'],['do','stop at the light'],['dont','fall off'],'P','P?']],
 ['both','car',RC,[['do','go to the light'],['do','stop at the light'],['dont','go backwards'],'P','P?']],
];
const [,,w,mod,from,to]=process.argv;
S.forEach((sc,k)=>{if(k%+mod!==+w||k<(+from||0)||k>=(+to||999))return;const [lv,b,p,steps]=sc,g=new Game(lv,b,p,{seed:k+1});
 let typed=0;for(const st of steps){if(st==='P'){g.practise();typed++;}else if(st==='P?'){}else g.say(st[1],st[0]);}
 let extra=0;while((!g.last||g.last.home<.5)&&extra<4){g.follow();g.practise();extra++;}
 const ok=g.last&&g.last.home>=.5;console.log(`${ok?(extra?'PASS +'+extra+' clue'+(extra>1?'s':''):'PASS'):'FAIL'} #${k} ${lv} | ${steps.filter(s=>typeof s!=='string').map(s=>(s[0]==='do'?'+':'-')+s[1]).join(', ')}\n      board: ${g.board()}\n      ${g.log.join('\n      ')}`);});
