/* one robot tester: plays whole games by itself, one after another, and reports each result */
if (!self.NUMP) importScripts('engine.js', 'words.js', 'report.js', 'bot.js');
onmessage = (e) => {
  const d = e.data;
  if (d.bodies) for (const k in d.bodies) if (!NUMP.BODIES[k]) NUMP.BODIES[k] = d.bodies[k];   // characters that came from mods
  if (!d.seed) return;
  const t = Date.now(), c = BOT.randomCase(NUMP.rng(d.seed));
  let res;
  try { res = BOT.play(c); if (res.pass) delete res.log; delete res.lines; }
  catch (err) { res = { crash: String(err && err.stack || err).slice(0, 300), lv: typeof c.lv === 'string' ? c.lv : 'wild', segs: c.lv.segs ? c.lv.segs.join('+') : '', goal: c.lv.goal || 'park', body: c.body, parts: c.parts.join('+') || 'nothing', style: c.style, seed: c.seed }; }
  res.sec = (Date.now() - t) / 1000;
  postMessage(res);
};
