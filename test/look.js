const {train,N}=require('./run.js');
const d=(what,when='any',amt=2)=>({what,side:'do',amt,when}),x=(what,when='any',amt=2)=>({what,side:'dont',amt,when});
for(const b of [['duck',['wings']],['car',['wheels','rockets']],['cow',['springs']],['bin',['legs']]]){
  const segs=['low'],o=train({segs,body:b[0],parts:b[1],rules:[d('closer'),x('away')],quiet:true,seed:1,rounds:3});
  const L=N.makeLevel(segs,{}),B=N.makeBuild(b[0],b[1]),c=new N.Crowd(6,L,B);N.giveBrains(c,o.theta,.045,5);c.start(77);
  const S=Math.round(L.T/N.DT);console.log(b.join('+'),'goal',L.goal.x.toFixed(1),'last',JSON.stringify(o.last));
  for(let s=0;s<S;s++){c.step([]);if(s%90===89)console.log('t',(s/60).toFixed(1),[0,1,2].map(i=>`x${c.px[i].toFixed(1)} y${(c.py[i]-B.hy-B.gear).toFixed(1)} z${c.pz[i].toFixed(1)} v${Math.hypot(c.vx[i],c.vy[i],c.vz[i]).toFixed(1)} up${(1-2*(c.qx[i]**2+c.qz[i]**2)).toFixed(1)} a[${[...c.act.slice(i*6,i*6+5)].map(q=>q.toFixed(1))}]`).join('  |  '));}
}
