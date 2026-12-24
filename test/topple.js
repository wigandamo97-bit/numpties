// can each build physically stay on its back or side if it stops trying? (brain = zeros)
const {N}=require('./sim.js');const L=N.makeLevel(['low'],{}),g=L.goal;
const rows=[],R0=N.compileRules([]);
for(const body of Object.keys(N.BODIES))for(const part of [null,...Object.keys(N.PARTS)]){const B=N.makeBuild(body,part?[part]:[]),c=new N.Crowd(2,L,B);c.start(1);
 const res=[];for(const [nm,q] of [['side',[Math.SQRT1_2,0,0,Math.SQRT1_2]],['side2',[0,0,Math.SQRT1_2,Math.SQRT1_2]],['back',[1,0,0,0]],['back2',[0,0,1,0]]]){c.start(1);
  for(let i=0;i<2;i++){c.px[i]=g.x+(i?.8:-.8);c.pz[i]=g.z;c.py[i]=g.y+Math.max(B.hx,B.hy,B.hz)+.6;c.vx[i]=c.vy[i]=c.vz[i]=c.wx[i]=c.wy[i]=c.wz[i]=0;c.qx[i]=q[0];c.qy[i]=q[1];c.qz[i]=q[2];c.qw[i]=q[3];}
  for(let s=0;s<240;s++)c.step(R0);const uy=1-2*(c.qx[0]**2+c.qz[0]**2);res.push(nm+':'+(uy<.3?'stays':'RIGHTS')+'('+uy.toFixed(1)+',lt'+c.lightT[0].toFixed(1)+')');}
 rows.push((body+'+'+(part||'nothing')).padEnd(28)+res.join(' '));}
console.log(rows.join('\n'));
