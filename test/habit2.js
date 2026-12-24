const {Game}=require('./sim.js');
const d=(what,when='any',amt=2)=>({side:'do',what,when,amt}),x=(what,when='any',amt=2)=>({side:'dont',what,when,amt}),c=d('closer');
const SC={
 H1:['first','car',['wheels'],[[c],[c,x('wander')]]],
 H2:['first','car',['wheels'],[[c],[c,d('still','nearlight'),x('fall')]]],
 H3:['first','car',['wheels'],[[c],[c],[c,x('away')]]],
 H4:['first','car',['wheels'],[[c,d('inlight'),x('fall')],[c,d('inlight'),d('still','nearlight'),x('fall')]]],
 H5:['first','car',['wheels'],[[c],[c,x('fast')],[c,x('fast'),d('still','nearlight')]]],
 H6:['wall','car',['wheels','rockets'],[[c,d('still','nearlight'),x('away')],[c,d('still','nearlight'),d('high','nearwall'),x('away')]]],
 H7:['wall','car',['wheels','rockets'],[[c,x('crash','any',3)],[c,d('high','nearwall'),d('still','nearlight'),x('crash','any',3)]]],
 H8:['wall','car',['wheels','rockets'],[[c,d('high'),x('fall')],[c,d('high','nearwall'),d('still','nearlight'),x('fall')]]],
};
const [,,w,mod,keeps]=process.argv;let n=0;
for(const k in SC)for(const keep of keeps.split(',').map(Number)){if(n++%+mod!==+w)continue;const [lv,b,p,steps]=SC[k];const res=[];for(const seed of [1,2]){const g=new Game(lv,b,p,{keep,seed});const h=[];for(const r of steps){g.set(r).practise();h.push(g.last.home);}res.push(h.join('>'));}
 console.log(k,'keep',keep,'|',res.join(' | '));}
