/* NUMPTIES robot testers: play the game with no screen, the same way the page does.
   Used by the test scripts and by the "Robot testers" panel in the game. */
(function (root) {
'use strict';
const N = root.NUMP, W = root.WORDS, REP = root.REPORT;
const LV = { first: { segs: ['flat'], back: true }, wall: { segs: ['low'] }, gap: { segs: ['gap'] }, up: { segs: ['up'] }, hole: { segs: ['hole'] }, sweep: { segs: ['sweep'] }, both: { segs: ['low', 'gap'] } };
const nounOf = segs => { const s = segs.filter(k => k !== 'flat'); if (!s.length) return 'light'; const n = new Set(s.map(k => REP.NOUN[k])); return n.size > 1 ? 'obstacles' : [...n][0]; };

class Game {
  constructor(lv, body, parts, o) {
    o = o || {}; const spec = typeof lv === 'string' ? LV[lv] : lv; this.id = typeof lv === 'string' ? lv : 'wild'; this.segs = spec.segs; this.goal = spec.goal || 'park'; this.noun = nounOf(spec.segs);
    this.L = N.makeLevel(spec.segs, { back: spec.back }); this.B = N.makeBuild(body, parts || []);
    this.rules = this.id === 'first' ? [{ side: 'do', what: 'closer', when: 'any', amt: 2, text: 'go to the light', fixed: true }] : [];
    this.mean = new Float32Array(N.NP); this.gens = 0; this.n = 0; this.key = ''; this.seed = o.seed || 1; this.log = []; this.tried = []; this.lines = []; this.gensPer = o.gens || 200;
  }
  say(t, col) {
    const r = W.read(t, col, { flat: this.noun === 'light' });
    for (const q of r.rules) { const same = this.rules.find(z => z.what === q.what && z.when === q.when && z.side === q.side); if (same) { same.amt = Math.max(same.amt, q.amt); continue; } if (this.rules.filter(z => z.side === q.side).length >= 4) { this.log.push('FULL ' + q.side); continue; } this.rules.push(q); }
    if (!r.rules.length) this.log.push('NOT UNDERSTOOD: ' + t); return this;
  }
  set(rules) { this.rules = rules; return this; }
  practise() {
    if (!this.rules.some(r => r.side === 'do')) { this.log.push('BLOCKED: needs a do'); this.blocked = true; return this; }
    const key = JSON.stringify(this.rules.map(r => [r.side, r.what, r.when, r.amt])); let changed = !!this.key && key !== this.key; if (changed || !this.key) this.sameFails = 0; if ((this.sameFails || 0) >= 2) { changed = true; this.sameFails = 0; } this.key = key;
    const R = N.compileRules(this.rules), c = new N.Crowd(64, this.L, this.B), force = (this.stale || 0) >= 2 && this.n > 0, ses = new N.Session(this.mean, changed && !force, { seed: this.seed * 1000 + this.n + 1, force, gens: this.gensPer, wipe: !!this.last && this.last.fell >= .7 });
    while (!ses.finished) { const q = ses.ask(); ses.tell(N.evaluate(c, q.mean, q.sig, q.seed, q.gen, 0, 64, R)); }
    this.mean = Float32Array.from(ses.mean); this.fresh = ses.fresh; this.gens += this.gensPer; this.n++;
    const show = new N.Crowd(60, this.L, this.B); N.giveBrains(show, this.mean, .045 + .17 * Math.exp(-this.gens / 45), this.seed * 77 + this.n); show.start(this.seed * 999 + this.n);
    const h = N.trial(show, this.goal, R), s = f => { let q = 0; for (let i = 0; i < 60; i++) q += f(i); return +(q / 60).toFixed(2); };
    let bad = 0; for (let i = 0; i < 60; i++) if (!isFinite(show.px[i] + show.py[i] + show.pz[i] + show.fit[i])) bad++; this.bad = (this.bad || 0) + bad;
    this.last = { home: +h.toFixed(2), fell: s(i => show.fell[i]), seen: s(i => show.seen[i]), past: s(i => show.passed[i]), lap: s(i => show.lapD[i]), H: s(i => show.maxH[i]) };
    this.sameFails = h >= .5 ? 0 : (this.sameFails || 0) + 1; this.stale = h >= .5 || ses.fresh ? (h >= .5 ? 0 : 1) : (this.stale || 0) + 1;
    this.rep = REP.make(show, { rules: this.rules, L: this.L, build: this.B, goal: this.goal, practices: this.n, home: Math.round(h * 60), noun: this.noun, tried: this.tried, same: this.sameFails }); this.lines.push(this.rep.line);
    this.log.push(`practice ${this.n}${changed ? (this.fresh ? ' (fresh start)' : ' (kept)') : ''}: home ${this.last.home} (fell ${this.last.fell} seen ${this.last.seen} past ${this.last.past} lap ${this.last.lap} H ${this.last.H})`); return this;
  }
  follow() { const st = this.rep && this.rep.act && this.rep.act.strap; if (st && !(this.strapped >= 2)) { const p = st.find(k => !this.B.parts.includes(k)); if (p) { this.B = N.makeBuild(this.B.body, (this.B.parts.length < 3 ? this.B.parts : this.B.parts.slice(0, 2)).concat(p)); this.mean = new Float32Array(N.NP); this.gens = 0; this.key = ''; this.sameFails = 0; this.stale = 0; this.tried = []; this.strapped = (this.strapped || 0) + 1; this.log.push('   -> ' + this.rep.line + ' | strapped on ' + p); return this; } }
    const ok = REP.apply(this.rules, this.rep && this.rep.act, 4); if (ok && this.rep.act.id) this.tried.push(this.rep.act.id); this.log.push('   -> ' + (this.rep ? this.rep.line + ' | ' + this.rep.clue : '') + (ok ? '' : ' (nothing to change)')); return this; }
  board() { return this.rules.map(r => `${r.side === 'do' ? '+' : '-'}${r.what}${r.when !== 'any' ? '@' + r.when : ''}${r.amt !== 2 ? 'x' + r.amt : ''}`).join(' '); }
}

/* the things real people type, good ideas and daft ones alike */
const SAYS = { do: ['go to the light', 'get to the light', 'stop when you get to the light', 'park in the light', 'stay in the light', 'go as fast as you can', 'go up near the {o}', 'fly over the {o}', 'jump over the {o}', 'go round the side', 'get past the {o}', 'stay the right way up', 'land in the light', 'fly', 'bounce', 'do a backflip', 'spin', 'go straight to the light', 'slow down near the light', 'look at the light', 'go in the light', 'go up', 'use your rockets', 'touch the floor near the light'],
  dont: ['fall off', 'go backwards', 'hit the {o}', 'go too high', 'go round and round the light', 'hang about on this side', 'stand still', 'take ages', 'end up on your back', 'go too fast', 'go near the edge', 'crash', 'fly', 'spin', 'leave the light', 'touch the floor'] };
const BODIES = () => Object.keys(N.BODIES), PARTS = Object.keys(N.PARTS), OBST = Object.keys(N.SEGS).filter(k => k !== 'flat'), STYLES = ['clue', 'clue', 'chatty', 'chatty', 'stubborn'];
function randomCase(r) {
  const pick = a => a[Math.floor(r() * a.length)], lesson = r() < .6, parts = PARTS.slice().sort(() => r() - .5).slice(0, r() < .12 ? 0 : r() < .6 ? 1 : r() < .9 ? 2 : 3);
  const lv = lesson ? pick(Object.keys(LV)) : { segs: Array.from({ length: 1 + Math.floor(r() * 3) }, () => pick(OBST)), back: r() < .2, goal: r() < .65 ? 'park' : pick(['flips', 'air', 'sky', 'dizzy', 'upside']) };
  return { lv, body: pick(BODIES()), parts, style: pick(STYLES), seed: 1 + Math.floor(r() * 1e6) };
}
// one whole go at a level. Returns what happened, in a form that is easy to add up.
function play(c, o) {
  o = o || {}; const g = new Game(c.lv, c.body, c.parts, { seed: c.seed, gens: o.gens }), r = N.rng(c.seed * 31 + 7), pick = a => a[Math.floor(r() * a.length)], noun = g.noun === 'light' || g.noun === 'obstacles' ? 'wall' : g.noun, max = o.max || 6;
  if (c.style === 'clue') { if (g.id !== 'first') { g.say('go to the light', 'do'); g.say('fall off', 'dont'); } }
  else { const n = 2 + Math.floor(r() * 3); if (g.id !== 'first' && r() < .8) g.say('go to the light', 'do'); for (let k = 0; k < n; k++) { const col = r() < .6 ? 'do' : 'dont'; g.say(pick(SAYS[col]).replace('{o}', noun), col); } if (!g.rules.some(q => q.side === 'do')) g.say('go to the light', 'do'); }
  const typed = g.board(); let k = 0, again = c.style === 'stubborn';
  for (; k < max; k++) { g.practise(); if (g.blocked || g.last.home >= .5) break; if (again) { again = false; continue; } g.follow(); }
  const pass = !!g.last && g.last.home >= .5;
  return { lv: g.id, segs: g.segs.join('+'), goal: g.goal, body: c.body, parts: c.parts.join('+') || 'nothing', style: c.style, seed: c.seed, pass, practices: pass ? k + 1 : max, first: g.lines[0] || '', lines: g.lines, home: g.last ? g.last.home : 0, typed, board: g.board(), bad: g.bad || 0, strapped: g.strapped || 0, log: g.log };
}
root.BOT = { Game, play, randomCase, LV, SAYS };
if (typeof module !== 'undefined' && module.exports) module.exports = root.BOT;
})(typeof globalThis !== 'undefined' ? globalThis : self);
