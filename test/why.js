const {train,N}=require('./run.js');
const d=(what,when='any',amt=2)=>({what,side:'do',amt,when}),x=(what,when='any',amt=2)=>({what,side:'dont',amt,when});
const [,,body,parts,seg,which]=process.argv;
const S={S4:[d('closer','any',3),d('round'),d('still','nearlight'),x('fall')],S5:[d('closer'),d('round'),d('still','nearlight'),x('away')],R:[d('round'),d('closer','after'),d('still','nearlight'),x('toppled')]}[which];
for(const seed of [1,2]){
 const o=train({segs:[seg],body,parts:parts.split('+'),rules:S,quiet:true,seed,rounds:3,gens:200,every:200});
 const L=N.makeLevel([seg],{}),B=N.makeBuild(body,parts.split('+')),c=new N.Crowd(60,L,B);N.giveBrains(c,o.theta,.045,5);c.start(77);
 const T=Math.round(L.T/N.DT),snap=[];
 for(let s=0;s<T;s++){c.step([]);if(s%120===119){let up=0,sp=0,past=0,al=0,x=0,z=0;for(let i=0;i<60;i++)if(c.alive[i]){al++;up+=(1-2*(c.qx[i]**2+c.qz[i]**2))>.7;sp+=Math.hypot(c.vx[i],c.vz[i]);past+=c.px[i]>L.doors[0].x;x+=c.px[i];z+=c.pz[i];}snap.push(`t${((s+1)/60).toFixed(0)} alive${al} up${(up/al).toFixed(2)} v${(sp/al).toFixed(1)} past${(past/al).toFixed(2)} x${(x/al).toFixed(1)} z${(z/al).toFixed(1)}`);}}
 console.log(which,'home',o.out.slice(1).map(q=>q.home).join(' '),'crash',o.last.crash,'back',o.last.back);console.log('  '+snap.join('\n  '));}
