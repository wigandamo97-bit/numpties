const {train}=require('./run.js');
const d=(what,amt=2,when='any')=>({what,side:'do',amt,when}),x=(what,amt=2,when='any')=>({what,side:'dont',amt,when});
const sets={'closer':[d('closer')],'inlight':[d('inlight')],'still@near':[d('still',2,'nearlight')],'closer+away':[d('closer'),x('away')],'closer+still@near':[d('closer'),d('still',2,'nearlight')],'closer+still@near+fall':[d('closer'),d('still',2,'nearlight'),x('fall')],'inlight+still@near':[d('inlight'),d('still',2,'nearlight')],'closer, time':[d('closer'),x('time')]};
for(const k in sets){console.log('==',k);train({segs:['flat'],back:true,rules:sets[k],gens:60,every:20});}
