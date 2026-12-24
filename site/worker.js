/* one practice worker: plays its share of the crowd as fast as it can and reports the scores */
if (!self.NUMP) importScripts('engine.js');
let crowd = null, R = null, a = 0, b = 0;
onmessage = (e) => {
  const d = e.data;
  if (d.type === 'setup') {
    a = d.a; b = d.b;
    if (d.def) NUMP.BODIES[d.body] = d.def;              // characters that came from a mod
    R = NUMP.compileRules(d.rules);
    crowd = new NUMP.Crowd(b - a, NUMP.makeLevel(d.segs, d.opt), NUMP.makeBuild(d.body, d.parts));
    postMessage({ ready: 1 });
  } else if (d.type === 'gen') postMessage({ gen: d.gen, a, fit: NUMP.evaluate(crowd, d.mean, d.sig, d.seed, d.gen, a, b, R) });
};
