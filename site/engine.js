/* NUMPTIES engine: physics, senses, brains, biscuits and practice.
   Plain script. The page, the practice workers and the Node tests all load this same file. */
(function (root) {
'use strict';

const DT = 1 / 60, CTRL = 3, DTC = DT * CTRL, G = 13;
const NI = 24, NH = root.NUMP_NH !== undefined ? root.NUMP_NH : 0, NO = 6;
const NP = NI * NH + NH + NH * NO + NO + NI * NO;      // hidden layer plus a direct route from senses to muscles
const RAD = Math.PI * 2;
const STILLV = root.NUMP_STILLV || 7, REGAIN = root.NUMP_REGAIN !== undefined ? root.NUMP_REGAIN : .35;                    // slowing down starts to pay well before they have stopped

/* ---------- small random helpers (same numbers in every worker) ---------- */
function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let NOISE = null;
function noiseTable() {
  if (NOISE) return NOISE;
  const r = rng(777), n = 1 << 18;
  NOISE = new Float32Array(n);
  for (let i = 0; i < n; i += 2) {
    const u = Math.sqrt(-2 * Math.log(1 - r())), v = RAD * r();
    NOISE[i] = u * Math.cos(v); NOISE[i + 1] = u * Math.sin(v);
  }
  return NOISE;
}

/* ---------- what they are, and what is strapped on ---------- */
// half sizes in metres, and how much oomph parts have on something this heavy
const BODIES = {
  car:     { name: 'Car',          hx: .84, hy: .32, hz: .45, pw: 1.0 },
  sofa:    { name: 'Sofa',         hx: .50, hy: .42, hz: .90, pw: 1.0 },
  cow:     { name: 'Cow',          hx: .78, hy: .44, hz: .37, pw: .95 },
  bin:     { name: 'Wheelie bin',  hx: .40, hy: .72, hz: .40, pw: 1.05 },
  trolley: { name: 'Shopping trolley', hx: .68, hy: .52, hz: .42, pw: 1.1 },
  toilet:  { name: 'Toilet',       hx: .48, hy: .55, hz: .36, pw: 1.05 },
  duck:    { name: 'Rubber duck',  hx: .55, hy: .52, hz: .46, pw: 1.15 },
  fridge:  { name: 'Fridge',       hx: .42, hy: .95, hz: .45, pw: .9 },
};
const PARTS = {
  wheels:  { name: 'Wheels' },
  legs:    { name: 'Legs' },
  rockets: { name: 'Rockets' },
  springs: { name: 'Springs' },
  wings:   { name: 'Wings' },
  balloon: { name: 'Balloon' },
  suckers: { name: 'Suckers' },
};

function makeBuild(body, parts) {
  const b = BODIES[body] || BODIES.car, P = {};
  for (const k in PARTS) P[k] = parts.includes(k);
  const B = { body, parts: parts.slice(), hx: b.hx, hy: b.hy, hz: b.hz, pw: b.pw, P };
  B.I = (2 / 9) * (b.hx * b.hx + b.hy * b.hy + b.hz * b.hz) * 1.15 + .06;
  const pts = [];
  for (const x of [-b.hx, 0, b.hx]) for (const z of [-b.hz, b.hz]) pts.push(x, -b.hy, z, 0);
  for (const x of [-b.hx, b.hx]) for (const z of [-b.hz, b.hz]) pts.push(x, b.hy, z, 0);
  // ground gear sits under the four corners
  const gear = P.legs ? .42 : P.wheels ? .24 : P.springs ? .34 : P.suckers ? .16 : 0;
  B.gear = gear;
  if (gear) {
    const gx = B.gx = Math.max(.46, b.hx * (P.wheels && !P.legs ? .74 : .7)), gz = B.gz = Math.max(.42, b.hz * .92);
    for (const x of [gx, -gx]) for (const z of [-gz, gz]) pts.push(x, -b.hy - gear, z, x > 0 ? 1 : 2);
  }
  B.pts = Float64Array.from(pts); B.np = pts.length / 4;
  B.rad = len(b.hx, b.hy + gear, b.hz) + .05;
  B.flop = !(P.wheels || P.legs || P.springs);
  B.low = Math.max(0, b.hy + gear - .34);                 // tall things carry their weight low, so setting off doesn't tip them over
  return B;
}

/* ---------- courses ---------- */
const W = 18, START = 12, SEG = 10, END = 11;
const SEGS = {
  flat:    { name: 'Nothing' },
  low:     { name: 'Low wall' },
  tall:    { name: 'Tall wall' },
  gap:     { name: 'Big gap' },
  hole:    { name: 'Letterbox' },
  door:    { name: 'Doorway' },
  up:      { name: 'Stairs up' },
  tunnel:  { name: 'Low tunnel' },
  sweep:   { name: 'Sweepers' },
};

function makeLevel(segs, opt) {
  opt = opt || {};
  const boxes = [], movers = [], doors = [], h = W / 2;
  const add = (x0, x1, y0, y1, z0, z1, kind) => boxes.push({ x0, x1, y0, y1, z0, z1, kind: kind || 'floor' });
  const wall = (x0, x1, y0, y1, z0, z1) => add(x0, x1, y0, y1, z0, z1, 'wall');
  // a padded rail along the edge, so the way round is narrow but fair
  const rail = (x0, x1, y, side) => add(x0, x1, y, y + .55, side > 0 ? h - .26 : -h, side > 0 ? h : -h + .26, 'rail');
  let x = 0, y = 0, fx = 0;                     // fx: where the current floor slab starts
  const floorTo = (x1) => { if (x1 > fx) add(fx, x1, y - 1.2, y, -h, h); fx = x1; };
  x = START;
  segs.forEach((s, k) => {
    const c = x + SEG / 2, side = 1;                  // the way round is always on the same side, so nobody has to zig-zag
    if (s === 'low' || s === 'tall') {
      const H = s === 'low' ? 2 : 4.4, g = 3.9;
      const z0 = side > 0 ? -h : -h + g, z1 = side > 0 ? h - g : h;
      wall(c - .6, c + .6, y, y + H, z0, z1); rail(c - 3.4, c + 3.4, y, side);
      doors.push({ x: c, y: y + H + 1.1, z: null, side: side * (h - g / 2 - .1), top: y + H, base: y });
    } else if (s === 'gap') {
      floorTo(c - 2.6);
      const g = 3.7, z0 = side > 0 ? h - g : -h;
      add(c - 2.6, c + 2.6, y - .8, y, z0, z0 + g, 'bridge'); rail(c - 3.6, c + 3.6, y, side); add(c - 2.6, c + 2.6, y, y + .55, side > 0 ? z0 : z0 + g - .26, side > 0 ? z0 + .26 : z0 + g, 'rail');
      fx = c + 2.6;
      doors.push({ x: c, y: y + 1.6, z: null, side: side * (h - g / 2), top: y, base: y, gap: true });
    } else if (s === 'hole') {
      const g = 3.9, z0 = side > 0 ? -h : -h + g, z1 = side > 0 ? h - g : h, hw = 2.1, y0 = y + 1.7, y1 = y + 4.1, H = 6;
      wall(c - .5, c + .5, y, y0, z0, z1);
      wall(c - .5, c + .5, y1, y + H, z0, z1);
      wall(c - .5, c + .5, y0, y1, z0, -hw);
      wall(c - .5, c + .5, y0, y1, hw, z1); rail(c - 3.4, c + 3.4, y, side);
      doors.push({ x: c, y: (y0 + y1) / 2, z: 0, side: side * (h - g / 2 - .1), top: y + H, base: y, hole: [y0, y1, -hw, hw] });
    } else if (s === 'door') {
      const hw = 1.7, H = 5, dh = 3;
      wall(c - .5, c + .5, y, y + H, -h, -hw);
      wall(c - .5, c + .5, y, y + H, hw, h);
      wall(c - .5, c + .5, y + dh, y + H, -hw, hw);
      doors.push({ x: c, y: y + 1.3, z: 0, side: 0, top: y + H, base: y, hole: [y, y + dh, -hw, hw] });
    } else if (s === 'up') {
      const H = 2.4, n = 12, sw = 5, z0 = side > 0 ? h - sw : -h;
      floorTo(c + 1);
      for (let i = 0; i < n; i++) add(c + 1 - (n - i) * .5, c + 1, y + i * H / n, y + (i + 1) * H / n, z0, z0 + sw, 'stair');
      add(c + 1, c + 1.8, y - 1.2, y + H, -h, h); y += H; fx = c + 1.8;        // solid front, so nobody drives in underneath
      doors.push({ x: c + 1, y: y + 1.2, z: null, side: side * (h - sw / 2), top: y, base: y - H, stairs: true });
    } else if (s === 'tunnel') {
      wall(c - 3, c + 3, y + 2.3, y + 5.5, -h, h);
      doors.push({ x: c - 3, y: y + 1, z: null, side: null, top: y + 5.5, base: y, hole: [y, y + 2.3, -h, h] });
    } else if (s === 'sweep') {
      movers.push({ x0: c - 2.7, x1: c - 1.3, y0: y, y1: y + 2.2, zc: 0, hz: 2.6, amp: h - 2.6, w: 1.5, ph: 0 });
      movers.push({ x0: c + 1.3, x1: c + 2.7, y0: y, y1: y + 2.2, zc: 0, hz: 2.6, amp: h - 2.6, w: 1.5, ph: Math.PI * .8 });
      doors.push({ x: c, y: y + 3.2, z: null, side: null, top: y + 2.2, base: y, sweep: true });
    }
    x += SEG;
  });
  const gx = x + 4.6, gy = y;
  floorTo(x + END);
  const L = { segs: segs.slice(), boxes, movers, doors, goal: { x: gx, y: gy, z: opt.goalZ || 0, r: 2.9, h: 6 }, len: x + END, back: !!opt.back,
    T: opt.T || Math.min(22, 13 + 4 * Math.max(0, segs.length - 1) + (opt.back ? 1 : 0)) };
  // quick lookup: which boxes are near a spot
  const C = 2, ox = -6, oz = -h - 4, nx = Math.ceil((L.len + 14) / C), nz = Math.ceil((W + 8) / C);
  const cells = Array.from({ length: nx * nz }, () => []), maxTop = new Float64Array(nx * nz).fill(-1e9), roof = new Uint8Array(nx * nz);
  boxes.forEach((b, i) => {
    const m = .2;
    for (let a = Math.max(0, Math.floor((b.x0 - m - ox) / C)); a <= Math.min(nx - 1, Math.floor((b.x1 + m - ox) / C)); a++)
      for (let c = Math.max(0, Math.floor((b.z0 - m - oz) / C)); c <= Math.min(nz - 1, Math.floor((b.z1 + m - oz) / C)); c++) cells[a * nz + c].push(i);
  });
  for (let a = 0; a < nx; a++) for (let c = 0; c < nz; c++) for (let da = -1; da <= 1; da++) for (let dc = -1; dc <= 1; dc++) {
    const A = a + da, D = c + dc; if (A < 0 || D < 0 || A >= nx || D >= nz) continue;
    for (const i of cells[A * nz + D]) maxTop[a * nz + c] = Math.max(maxTop[a * nz + c], boxes[i].y1);
  }
  const plain = new Uint8Array(nx * nz);
  for (let a = 0; a < nx; a++) for (let c = 0; c < nz; c++) {
    let ok = movers.length ? 0 : 1, top = null;
    for (let da = -1; ok && da <= 1; da++) for (let dc = -1; ok && dc <= 1; dc++) {
      const A = a + da, D = c + dc; if (A < 0 || D < 0 || A >= nx || D >= nz) continue;
      for (const i of cells[A * nz + D]) { const b = boxes[i]; if (b.kind === 'wall' || b.kind === 'stair' || b.kind === 'rail' || (top !== null && top !== b.y1)) { ok = 0; break; } top = b.y1; }
    }
    plain[a * nz + c] = ok;
  }
  const off = new Int32Array(nx * nz + 1), list = [];
  cells.forEach((q, i) => { off[i] = list.length; for (const b of q) list.push(b); });
  off[nx * nz] = list.length;
  const bx = new Float64Array(boxes.length * 6);
  boxes.forEach((b, i) => bx.set([b.x0, b.x1, b.y0, b.y1, b.z0, b.z1], i * 6));
  L.grid = { C, ox, oz, nx, nz, off, list: Int32Array.from(list), maxTop, bx, plain };
  L.isWall = Uint8Array.from(boxes.map(b => b.kind === 'wall' ? 1 : 0));
  return L;
}

/* ---------- the rule book: every rule is WHAT, WHEN and HOW MUCH ---------- */
const WHAT = ['closer', 'away', 'inlight', 'high', 'air', 'ground', 'fast', 'still', 'flip', 'twirl', 'upright', 'toppled', 'side',
  'crash', 'fall', 'jump', 'land', 'parts', 'time', 'edge', 'past', 'before', 'face', 'opening', 'round', 'wander', 'peak', 'turns'];
const WHEN = ['any', 'nearwall', 'before', 'after', 'nearlight', 'inair', 'onground', 'highup', 'farlight'];
const WI = {}, CI = {};
WHAT.forEach((w, i) => WI[w] = i); WHEN.forEach((w, i) => CI[w] = i);
// makes one "proper" biscuit worth about the same whatever it is for
const SCALE = { closer: .65, away: .65, inlight: 4, high: 1, air: 1.1, ground: 1.1, fast: 1.2, still: 1.3, flip: 2.2, twirl: 1.4, upright: 1, toppled: 1.4, side: 1.4,
  crash: 2.4, fall: 11, jump: 1.6, land: 4, parts: 1.2, time: 1.2, edge: 1.4, past: 1.6, before: 1.3, face: 1, opening: 1, round: 1, wander: .5, peak: 2.5, turns: 3.5 };
const AMT = [0, .4, 1, 2.6];

function compileRules(rules) {
  // stopping at the light has to be worth more than shuffling about near it, or "stop" would hardly ever work
  return rules.map(r => ({ w: WI[r.what], c: CI[r.when || 'any'], s: (r.side === 'dont' ? -1 : 1) * AMT[r.amt || 2] * SCALE[r.what] * (r.what === 'still' && r.when === 'nearlight' && r.side !== 'dont' ? 2.4 : 1) }));
}

/* ---------- a crowd ---------- */
class Crowd {
  constructor(n, level, build) {
    this.n = n; this.L = level; this.B = build;
    const f = () => new Float64Array(n), b = () => new Uint8Array(n);
    for (const k of ['px','py','pz','qx','qy','qz','qw','vx','vy','vz','wx','wy','wz','fit','cool','airT','lift','flap','prevD','lightT','deadT','homeT',
      'maxH','airAll','flips','prog','absProg','minD','crashN','stillT','backT','landN','gone','maxX','longAir','startD','hitV','prevO','flipRun','spinAll','edgeT','outT','prevR','prevDoor','sx','sz','lapD','inT','minO','minR']) this[k] = f();
    for (const k of ['alive','home','contact','wallHit','wasAir','fell','seen','passed']) this[k] = b();
    this.act = new Float64Array(n * NO); this.th = new Float64Array(n * 4);
    this.ob = new Float64Array(NI); this.hd = new Float64Array(NH);
    this.F = new Float64Array(WHAT.length); this.K = new Float64Array(WHEN.length);
    this.brain = new Float32Array(n * NP);
    this.t = 0; this.tick = 0;
  }
  spawn(i, r, slot) {
    const L = this.L, B = this.B;
    let x, z;
    if (slot) { x = slot[0]; z = slot[1]; } else { x = 2 + r() * 8; z = (r() - .5) * (W - 3.4); }
    this.px[i] = x; this.pz[i] = z; this.py[i] = B.hy + B.gear + .06;
    const yaw = (L.back ? Math.PI : 0) + (r() - .5) * .7;
    this.qx[i] = 0; this.qz[i] = 0; this.qy[i] = Math.sin(yaw / 2); this.qw[i] = Math.cos(yaw / 2);
    for (const k of ['vx','vy','vz','wx','wy','wz','fit','cool','airT','lift','lightT','deadT','homeT','maxH','airAll','flips','prog','absProg','crashN','stillT','backT','landN','gone','longAir','hitV','flipRun','spinAll','edgeT','lapD','inT']) this[k][i] = 0;
    for (const k of ['home','contact','wallHit','wasAir','fell','seen','passed']) this[k][i] = 0;
    this.flap[i] = r() * RAD; this.alive[i] = 1; this.maxX[i] = x;
    const g = L.goal, d = len(g.x - x, g.z - z, (g.y - this.py[i] + B.hy) * .7);
    this.prevD[i] = d; this.minD[i] = d; this.startD[i] = d; this.prevO[i] = -1; this.outT[i] = 1; this.sx[i] = x; this.sz[i] = z;
    for (let k = 0; k < NO; k++) this.act[i * NO + k] = 0;
    for (let k = 0; k < 4; k++) this.th[i * 4 + k] = 0;
  }
  start(seed, slots) { const r = rng(seed); this.t = 0; this.tick = 0; for (let i = 0; i < this.n; i++) this.spawn(i, r, slots && slots[i % slots.length]); }

  // is there floor under this spot?
  floorAt(x, z, y) {
    const g = this.L.grid, a = Math.floor((x - g.ox) / g.C), c = Math.floor((z - g.oz) / g.C);
    if (a < 0 || c < 0 || a >= g.nx || c >= g.nz) return -1e9;
    let top = -1e9; const k = a * g.nz + c, bx = g.bx;
    for (let j = g.off[k]; j < g.off[k + 1]; j++) {
      const q = g.list[j] * 6;
      if (x > bx[q] && x < bx[q + 1] && z > bx[q + 4] && z < bx[q + 5] && bx[q + 3] <= y + .4 && bx[q + 3] > top) top = bx[q + 3];
    }
    return top;
  }
  blocked(x, y, z) {
    const g = this.L.grid, a = Math.floor((x - g.ox) / g.C), c = Math.floor((z - g.oz) / g.C);
    if (a < 0 || c < 0 || a >= g.nx || c >= g.nz) return 0;
    const k = a * g.nz + c, bx = g.bx;
    for (let j = g.off[k]; j < g.off[k + 1]; j++) {
      const q = g.list[j] * 6;
      if (x > bx[q] && x < bx[q + 1] && y > bx[q + 2] && y < bx[q + 3] && z > bx[q + 4] && z < bx[q + 5]) return 1;
    }
    for (const m of this.L.movers) { const zc = m.zc + m.amp * Math.sin(m.w * this.t + m.ph); if (x > m.x0 && x < m.x1 && y > m.y0 && y < m.y1 && Math.abs(z - zc) < m.hz) return 1; }
    return 0;
  }

  think(i) {
    const L = this.L, o = this.ob, g = L.goal, x = this.px[i], y = this.py[i], z = this.pz[i], B = this.B;
    const qx = this.qx[i], qy = this.qy[i], qz = this.qz[i], qw = this.qw[i];
    let fx = 1 - 2 * (qy * qy + qz * qz), fz = 2 * (qx * qz - qw * qy);
    const ux = 2 * (qx * qy - qw * qz), uy = 1 - 2 * (qx * qx + qz * qz), uz = 2 * (qy * qz + qw * qx);
    let m = Math.sqrt(fx * fx + fz * fz);
    if (m < .15) { fx = -ux * Math.sign(2 * (qx * qy + qw * qz)); fz = -uz * Math.sign(2 * (qx * qy + qw * qz)); m = Math.sqrt(fx * fx + fz * fz) + 1e-6; }
    fx /= m; fz /= m;
    const rx = -fz, rz = fx;                                 // to their right
    const dx = g.x - x, dz = g.z - z, dy = g.y + 1 - y, d = Math.sqrt(dx * dx + dz * dz);
    const low = y - B.hy - B.gear;
    o[0] = Math.tanh((dx * fx + dz * fz) / 7); o[1] = Math.tanh((dx * rx + dz * rz) / 3.5); o[2] = Math.tanh(dy / 3); o[3] = Math.exp(-d * d / 14);
    o[4] = (this.vx[i] * fx + this.vz[i] * fz) / 6; o[5] = (this.vx[i] * rx + this.vz[i] * rz) / 6; o[6] = this.vy[i] / 6;
    o[7] = ux * fx + uz * fz; o[8] = ux * rx + uz * rz; o[9] = uy;
    o[10] = (this.wx[i] * rx + this.wz[i] * rz) / 5; o[11] = (this.wx[i] * fx + this.wz[i] * fz) / 5; o[12] = -this.wy[i] / 3;
    o[13] = this.contact[i];
    const fl = this.floorAt(x, z, low); o[14] = fl < -100 ? 1.2 : Math.tanh((low - fl) / 2.5);
    const e = 2.6;
    o[15] = this.floorAt(x + fx * e, z + fz * e, low) < -100 ? 1 : 0; o[16] = this.floorAt(x - rx * e, z - rz * e, low) < -100 ? 1 : 0;
    o[17] = this.floorAt(x + rx * e, z + rz * e, low) < -100 ? 1 : 0;
    let D = null; const ds = L.doors; for (let k = 0; k < ds.length; k++) if (ds[k].x + .7 > x) { D = ds[k]; break; }
    if (D) {
      const ax = D.x - x; o[18] = Math.exp(-Math.abs(ax) / 3.2); o[19] = Math.tanh((D.y - y) / 1.4);
      const zz = D.z === null ? 0 : D.z - z, sz = D.side === null ? 0 : D.side - z;
      o[20] = Math.tanh((ax * rx + zz * rz) / 2) * (D.z === null ? 0 : 1); o[21] = D.side === null ? 0 : Math.tanh((sz * rz + Math.min(ax, 2) * rx) / 2.5);
      o[22] = this.blocked(x + fx * 1.9, y, z + fz * 1.9);
    } else { o[18] = o[19] = o[20] = o[21] = o[22] = 0; }
    o[23] = this.t / L.T;

    const br = this.brain, h = this.hd; let p = i * NP;
    for (let k = 0; k < NH; k++) { let s = br[p + NI]; for (let j = 0; j < NI; j++) s += br[p + j] * o[j]; h[k] = s / (1 + Math.abs(s)); p += NI + 1; }
    for (let k = 0; k < NO; k++) {
      let s = br[p + NH]; for (let j = 0; j < NH; j++) s += br[p + j] * h[j]; p += NH + 1;
      for (let j = 0; j < NI; j++) s += br[p + j] * o[j]; p += NI;
      s = s > 1 ? 1 : s < -1 ? -1 : s; const q = i * NO + k; this.act[q] += (s - this.act[q]) * .55;
    }
  }

  // hand out biscuits and tellings-off for the last twentieth of a second
  judge(i, R) {
    const L = this.L, F = this.F, K = this.K, g = L.goal, x = this.px[i], y = this.py[i], z = this.pz[i], B = this.B;
    const dx = g.x - x, dz = g.z - z, low = y - B.hy - B.gear, hd = Math.sqrt(dx * dx + dz * dz), d = len(hd, Math.max(0, Math.abs(y - g.y - 1) - .8) * .7);
    const dp = this.prevD[i] - d; this.prevD[i] = d; const fresh = Math.max(0, this.minD[i] - d); if (d < this.minD[i]) this.minD[i] = d;
    this.prog[i] += dp; this.absProg[i] += Math.abs(dp);
    const inl = hd < g.r && y > g.y - .3 && low < g.y + g.h, sp = Math.sqrt(this.vx[i] * this.vx[i] + this.vy[i] * this.vy[i] + this.vz[i] * this.vz[i]);
    let visit = 0;
    if (inl) { if (this.outT[i] > .4) visit = 1; this.outT[i] = 0; this.seen[i] = 1; this.inT[i] += DTC; } else { this.outT[i] += DTC; this.inT[i] = 0; }
    if (inl && sp < 2 && this.airT[i] < .12 && y < g.y + 2.6) this.lightT[i] += DTC; else this.lightT[i] = 0;
    const air = this.airT[i] > .12, fy = this.floorAt(x, z, low), H = low - (fy < -100 ? Math.max(0, g.y * (x / g.x)) : fy);
    // a new height record pays once per metre, up to six metres: going up is worth it, hovering up there is not
    const pk = H > this.maxH[i] ? Math.min(H, 6) - Math.min(this.maxH[i], 6) : 0;
    if (H > this.maxH[i]) this.maxH[i] = H;
    if (air) this.airAll[i] += DTC;
    if (this.airT[i] > this.longAir[i]) this.longAir[i] = this.airT[i];
    if (sp < .6) this.stillT[i] += DTC;
    const qx = this.qx[i], qz = this.qz[i], qy = this.qy[i], qw = this.qw[i], uy = 1 - 2 * (qx * qx + qz * qz);
    if (uy < -.2) this.backT[i] += DTC;
    const fX = 1 - 2 * (qy * qy + qz * qz), fZ = 2 * (qx * qz - qw * qy), fY = 2 * (qx * qy + qw * qz);
    // spin in their own axes: over-and-over versus round-and-round
    const uX = 2 * (qx * qy - qw * qz), uZ = 2 * (qy * qz + qw * qx);
    const wu = this.wx[i] * uX + this.wy[i] * uy + this.wz[i] * uZ, ww = Math.sqrt(this.wx[i] * this.wx[i] + this.wy[i] * this.wy[i] + this.wz[i] * this.wz[i]);
    const tum = Math.sqrt(Math.max(0, ww * ww - wu * wu));
    // the first four spins pay once each: getting dizzy is worth it, spinning for ever is not
    const sp0 = this.spinAll[i]; this.spinAll[i] += Math.abs(wu) * DTC / RAD; const tn = Math.min(this.spinAll[i], 4) - Math.min(sp0, 4);
    if (air) { this.flipRun[i] += tum * DTC / RAD; this.flips[i] += tum * DTC / RAD; } else this.flipRun[i] = 0;
    let D = null, np = 0; const ds = L.doors; for (let k = 0; k < ds.length; k++) if (ds[k].x + .9 > x) { D = ds[k]; break; } else np++;
    if (x > this.maxX[i]) this.maxX[i] = x;
    if (!D && ds.length) this.passed[i] = 1;
    let od = 0, rd = 0;
    if (D) {                                               // how much nearer the hole, and how much nearer the way round
      const hx = (D.x - x) * .6, hasHole = D.z !== null || D.side === null, hz = D.z === null ? 0 : D.z - z, hy = (hasHole ? D.y : low < D.base + .8 ? D.base + 1 : D.y) - y;
      const sz = D.side === null ? hz : D.side - z, q1 = hasHole ? Math.sqrt(hx * hx + hz * hz + hy * hy) : Math.sqrt(hx * hx + sz * sz), q2 = Math.sqrt(hx * hx + sz * sz);
      if (this.prevO[i] >= 0 && this.prevDoor[i] === np) {
        od = this.prevO[i] - q1; rd = this.prevR[i] - q2;
        if (od > 0) { const f = Math.max(0, this.minO[i] - q1); od = f + (od - f) * .1; } if (rd > 0) { const f = Math.max(0, this.minR[i] - q2); rd = f + (rd - f) * .1; }
        if (q1 < this.minO[i]) this.minO[i] = q1; if (q2 < this.minR[i]) this.minR[i] = q2;
      } else { this.minO[i] = q1; this.minR[i] = q2; }
      this.prevO[i] = q1; this.prevR[i] = q2; this.prevDoor[i] = np;
    } else this.prevO[i] = -1;
    const nearEdge = this.contact[i] && (this.floorAt(x + 1.7, z, low) < -100 || this.floorAt(x - 1.7, z, low) < -100 || this.floorAt(x, z + 1.7, low) < -100 || this.floorAt(x, z - 1.7, low) < -100);
    if (nearEdge) this.edgeT[i] += DTC;
    const wand = Math.max(0, sp * DTC - (dp > 0 ? dp : 0)); if (hd < 10) this.lapD[i] += wand;
    if (this.wallHit[i]) this.crashN[i] += this.wallHit[i] === 2 ? 1 : 0;
    if (!R.length) { this.wallHit[i] = 0; this.hitV[i] = 0; return; }
    let landed = 0, jumped = 0;
    if (air && !this.wasAir[i]) { this.wasAir[i] = 1; jumped = 1; }
    else if (!air && this.wasAir[i] && this.contact[i]) { this.wasAir[i] = 0; if (this.gone[i] > .35) { landed = Math.max(0, uy) * Math.max(0, 1 - this.hitV[i] / 11); this.landN[i]++; } }
    this.gone[i] = this.airT[i] > 0 ? this.airT[i] : this.gone[i];
    const A = this.act, a = i * NO;
    F[0] = dp > 0 ? fresh + (dp - fresh) * REGAIN : 0; F[1] = dp < 0 ? -dp : 0; F[2] = visit; F[3] = Math.min(H / 3, 2) * DTC; F[4] = air ? DTC : 0; F[5] = air ? 0 : DTC;
    F[6] = Math.min(sp / 7, 1.6) * DTC; F[7] = sp < STILLV ? (1 - sp / STILLV) ** 2 * DTC : 0; F[8] = tum * DTC / RAD * (air ? 1 : .15); F[9] = Math.abs(wu) * DTC / RAD;
    F[10] = uy > .8 ? DTC : 0; F[11] = uy < .3 ? DTC : 0; F[12] = uy > -.4 && uy < .4 ? DTC : 0;
    F[13] = (this.wallHit[i] === 2 ? .7 + Math.min(this.hitV[i], 12) / 9 : 0) + (this.wallHit[i] ? DTC * .8 : 0);
    F[14] = 0; F[15] = jumped; F[16] = landed; F[17] = Math.min(1, (Math.abs(A[a]) + Math.max(0, A[a + 2]) * 1.6 + Math.abs(A[a + 3]) * .5) / 2) * DTC;
    F[18] = DTC; F[19] = nearEdge ? DTC : 0; F[20] = ds.length ? np / ds.length * DTC : 0; F[21] = D ? DTC : 0;
    F[22] = Math.max(0, (fX * dx + fZ * dz) / (hd + .01)) * DTC; F[23] = od > 0 ? od : 0; F[24] = rd > 0 ? rd : 0; F[25] = wand; F[26] = pk; F[27] = tn;
    K[0] = 1; K[1] = D && D.x - x < 5.5 && D.x - x > -1 ? 1 : 0; K[2] = D ? 1 : 0; K[3] = D ? 0 : 1; K[4] = hd < 7.5 && low < g.y + g.h + .5 ? 1 : 0; K[5] = air ? 1 : 0; K[6] = air ? 0 : 1; K[7] = H > 5.5 ? 1 : 0; K[8] = hd < 7.5 ? 0 : 1;
    let f = 0; for (let k = 0; k < R.length; k++) { const q = R[k]; f += q.s * F[q.w] * K[q.c]; }
    this.fit[i] += f; this.wallHit[i] = 0; this.hitV[i] = 0;
  }

  step(R) {
    const { L, B, n } = this, P = B.P, ctrl = this.tick % CTRL === 0, g = L.grid, bx = g.bx, pts = B.pts, np = B.np, Ii = 1 / B.I, pw = B.pw;
    const suck = P.suckers, spring = P.springs, mv = L.movers;
    for (let i = 0; i < n; i++) {
      if (!this.alive[i] || this.home[i]) continue;
      if (ctrl) { if (this.tick) this.judge(i, R); this.think(i); }
      let x = this.px[i], y = this.py[i], z = this.pz[i], vx = this.vx[i], vy = this.vy[i], vz = this.vz[i], wx = this.wx[i], wy = this.wy[i], wz = this.wz[i];
      const qx = this.qx[i], qy = this.qy[i], qz = this.qz[i], qw = this.qw[i], a = i * NO;
      const th = this.act[a], st = this.act[a + 1], up = Math.max(0, this.act[a + 2]), pi = this.act[a + 3], ro = this.act[a + 4], gr = this.act[a + 5];
      const fx = 1 - 2 * (qy * qy + qz * qz), fy = 2 * (qx * qy + qw * qz), fz = 2 * (qx * qz - qw * qy);
      const ux = 2 * (qx * qy - qw * qz), uy = 1 - 2 * (qx * qx + qz * qz), uz = 2 * (qy * qz + qw * qx);
      const sx = fy * uz - fz * uy, sy = fz * ux - fx * uz, sz = fx * uy - fy * ux;
      const touching = this.contact[i], air = !touching;
      let ax = 0, ay = -G, az = 0, lx = 0, ly = 0, lz = 0, lev = air ? 2.2 : 0, drag = .12, adrag = air ? 1.3 : .8;

      if (P.rockets) {
        let s = 0, tp = 0, tr = 0;
        for (let k = 0; k < 4; k++) {           // front-left, front-right, back-left, back-right
          const a1 = k < 2 ? 1 : -1, a2 = k & 1 ? 1 : -1; let q = up + .5 * pi * a1 - .5 * ro * a2; q = q < 0 ? 0 : q > 1 ? 1 : q;
          this.th[i * 4 + k] = q; s += q; tp += q * a1; tr -= q * a2;
        }
        const T = 2.05 * G * pw * s / 4; ax += ux * T; ay += uy * T; az += uz * T;
        const q1 = tp / 4 * 22 * pw, q2 = tr / 4 * 22 * pw; lx += sx * q1 + fx * q2; ly += sy * q1 + fy * q2; lz += sz * q1 + fz * q2;
        const b = th > 0 ? th * 10 * pw : th * 3; ax += fx * b; ay += fy * b; az += fz * b;
        if (air) ly -= st * 9;
        lev += 5;
      }
      if (P.wings) {
        this.flap[i] += DT * RAD * (1.2 + 3.2 * up); const beat = .35 + 1.3 * Math.max(0, Math.sin(this.flap[i]));
        const T = up * 1.75 * G * pw * beat; ax += ux * T; ay += uy * T; az += uz * T;
        if (air) { const b = th * 6.5; ax += fx * b; ay += fy * b * .5; az += fz * b; ly -= st * 8; if (vy < 0) ay -= vy * 1.5; lx += sx * pi * 7 + fx * ro * 7; ly += sy * pi * 7 + fy * ro * 7; lz += sz * pi * 7 + fz * ro * 7; }
        lev += 10; drag += .25;
      }
      if (P.balloon) {
        const b = this.lift[i] += (up - this.lift[i]) * DT / .7; ay += b * 1.5 * G * pw;
        const f = th * 5; ax += fx * f; az += fz * f; if (air) ly -= st * 7; lev += 9; drag += .4;
      }
      if (spring && air) { lx += sx * pi * 12 + fx * ro * 12; ly += sy * pi * 12 + fy * ro * 12; lz += sz * pi * 12 + fz * ro * 12; ly -= st * 6; const f = th * 5; ax += fx * f; az += fz * f; lev += 9; drag += .45; }
      if (B.flop && air) { const f = th * 3; ax += fx * f; az += fz * f; drag += .35; lev += 3; }
      if (P.legs && touching) lev += 26 * (uy > -.2 ? 1 : .5);
      if (P.legs && air && !P.rockets && !P.wings) { lx += sx * pi * 8 + fx * ro * 8; ly += sy * pi * 8 + fy * ro * 8; lz += sz * pi * 8 + fz * ro * 8; lev += 3; }
      if (!touching && P.wheels) ly -= st * 1.5;
      // everything likes to end up the right way up, a bit
      lx += -uz * lev; lz += ux * lev;

      // springs, hops and flops
      if (this.cool[i] > 0) this.cool[i] -= DT;
      else if (touching) {
        if (spring && up > .12) { const J = 1.4 + 7.8 * up; vx += ux * J * .45 + fx * th * 3.6; vy = Math.max(vy, 0) + J * (.55 + .45 * Math.max(0, uy)); vz += uz * J * .45 + fz * th * 3.6; wy -= st * 2.2; this.cool[i] = .3; }
        else if (P.legs && up > .45) { vy = Math.max(vy, 0) + 3 + 2.6 * up; vx += fx * th * 1.2; vz += fz * th * 1.2; this.cool[i] = .35; }
        else if (B.flop || uy < .3) {
          const eff = Math.max(up, Math.abs(th)); if (eff > .1) {
            const m = Math.sqrt(fx * fx + fz * fz) + .001, J = (2.6 + up * 1.3) * eff; vy = Math.max(vy, 0) + J; vx += fx / m * th * 4.2; vz += fz / m * th * 4.2; wy -= st * 2.6;
            if (uy < .3) { wx += -uz * 5 + (uz === 0 ? 1 : 0) * 3; wz += ux * 5 + sz * 3; } else { wx += sx * th * -.9; wz += sz * th * -.9; }
            this.cool[i] = .3;
          }
        }
      }

      vx += ax * DT; vy += ay * DT; vz += az * DT;
      const dq = 1 - drag * DT; vx *= dq; vz *= dq; vy *= 1 - drag * .5 * DT;
      wx += lx * DT; wy += ly * DT; wz += lz * DT; const wq = 1 - adrag * DT; wx *= wq; wy *= wq; wz *= wq;

      // bumping into things
      let hit = 0, wall = 0, ang = 0;
      const ca = Math.floor((x - g.ox) / g.C), cc = Math.floor((z - g.oz) / g.C);
      const inG = ca >= 0 && cc >= 0 && ca < g.nx && cc < g.nz;
      if ((inG && y - B.rad < g.maxTop[ca * g.nz + cc] + .2) || mv.length) for (let p = inG && uy > .75 && np > 10 && g.plain[ca * g.nz + cc] && y > g.maxTop[ca * g.nz + cc] ? 10 : 0; p < np; p++) {
        const p4 = p * 4, bxx = pts[p4], byy = pts[p4 + 1], bzz = pts[p4 + 2], ty = pts[p4 + 3];
        const rx = fx * bxx + ux * byy + sx * bzz, ry = fy * bxx + uy * byy + sy * bzz, rz = fz * bxx + uz * byy + sz * bzz;
        const X = x + rx, Y = y + ry, Z = z + rz;
        const A = Math.floor((X - g.ox) / g.C), C = Math.floor((Z - g.oz) / g.C);
        const m = suck && ty ? .13 : 0;
        let j0 = 0, j1 = 0; if (A >= 0 && C >= 0 && A < g.nx && C < g.nz) { const k = A * g.nz + C; j0 = g.off[k]; j1 = g.off[k + 1]; }
        for (let j = j0; j < j1 + mv.length; j++) {
          let x0, x1, y0, y1, z0, z1, sv = 0, isW = 0;
          if (j < j1) { const q = g.list[j] * 6; x0 = bx[q]; x1 = bx[q + 1]; y0 = bx[q + 2]; y1 = bx[q + 3]; z0 = bx[q + 4]; z1 = bx[q + 5]; isW = L.isWall[g.list[j]]; }
          else { const M = mv[j - j1], zc = M.zc + M.amp * Math.sin(M.w * this.t + M.ph); x0 = M.x0; x1 = M.x1; y0 = M.y0; y1 = M.y1; z0 = zc - M.hz; z1 = zc + M.hz; sv = M.amp * M.w * Math.cos(M.w * this.t + M.ph); isW = 1; }
          if (X < x0 - m || X > x1 + m || Y < y0 - m || Y > y1 + m || Z < z0 - m || Z > z1 + m) continue;
          const px0 = X - x0, px1 = x1 - X, py0 = Y - y0, py1 = y1 - Y, pz0 = Z - z0, pz1 = z1 - Z;
          let pen = py1, nx = 0, ny = 1, nz = 0;
          const step = ty ? (P.legs ? .55 : .36) : .24;
          if (!(py1 < step && uy > .3)) {
            if (px0 < pen) { pen = px0; nx = -1; ny = 0; nz = 0; } if (px1 < pen) { pen = px1; nx = 1; ny = 0; nz = 0; }
            if (pz0 < pen) { pen = pz0; nx = 0; ny = 0; nz = -1; } if (pz1 < pen) { pen = pz1; nx = 0; ny = 0; nz = 1; }
            if (py0 < pen) { pen = py0; nx = 0; ny = -1; nz = 0; }
          }
          hit = 1;
          let vX = vx + wy * rz - wz * ry, vY = vy + wz * rx - wx * rz, vZ = vz + wx * ry - wy * rx - sv;
          const vn = vX * nx + vY * ny + vZ * nz;
          if (isW && ny < .5) { if (!wall) wall = 1; if (-vn > .8) wall = 2; if (-vn > this.hitV[i]) this.hitV[i] = -vn; } else if (-vn > this.hitV[i]) this.hitV[i] = -vn;
          // push out
          const cx = ry * nz - rz * ny, cy = rz * nx - rx * nz, cz = rx * ny - ry * nx, Kn = 1 + (cx * cx + cy * cy + cz * cz) * Ii;
          const e = ty && spring && vn < -1.5 ? (up > .12 ? .45 : .08) : vn < -2.5 ? .18 : 0;
          const over = pen - .012; let bias = over > 0 ? over * 14 : 0; if (bias > 3.2) bias = 3.2;
          let jn = (-(1 + e) * vn + bias) / Kn; if (pen < 0 || jn < 0) jn = jn < 0 || pen < 0 ? 0 : jn;
          let grip = jn;
          if (m && gr > -.35) { const S = G * .62 * DT; if (pen < .05) { jn -= S; } grip = Math.max(jn, 0) + S * 2.2; }
          vx += nx * jn; vy += ny * jn; vz += nz * jn; wx += cx * jn * Ii; wy += cy * jn * Ii; wz += cz * jn * Ii;
          // grip
          vX = vx + wy * rz - wz * ry; vY = vy + wz * rx - wx * rz; vZ = vz + wx * ry - wy * rx - sv;
          if (ty && uy > -2) {
            let ex = sx, ey = sy, ez = sz; if (ty === 1 && P.wheels) { const s1 = st * .5; ex -= fx * s1; ey -= fy * s1; ez -= fz * s1; }
            let tx = ny * ez - nz * ey, tY = nz * ex - nx * ez, tz = nx * ey - ny * ex; const tm = Math.sqrt(tx * tx + tY * tY + tz * tz);
            if (tm > .2) {
              tx /= tm; tY /= tm; tz /= tm;
              const lxx = nY(ny, tz, nz, tY), lyy = nz * tx - nx * tz, lzz = nx * tY - ny * tx;
              const vl = vX * tx + vY * tY + vZ * tz, vs = vX * lxx + vY * lyy + vZ * lzz;
              const lo = B.low, ex2 = rx + ux * lo, ey2 = ry + uy * lo, ez2 = rz + uz * lo;
              const c1 = ey2 * tz - ez2 * tY, c2 = ez2 * tx - ex2 * tz, c3 = ex2 * tY - ey2 * tx, Kt = 1 + (c1 * c1 + c2 * c2 + c3 * c3) * Ii;
              const d1 = ey2 * lzz - ez2 * lyy, d2 = ez2 * lxx - ex2 * lzz, d3 = ex2 * lyy - ey2 * lxx, Ks = 1 + (d1 * d1 + d2 * d2 + d3 * d3) * Ii;
              let tgt = 0, fm = 0;
              if (P.wheels) { tgt = th * 11; fm = (Math.abs(th) > .08 ? 5.2 : 1.6) * pw * DT; } else if (P.legs) { tgt = th * 5.8; fm = 8 * pw * DT; } else if (suck) { tgt = th * 6; fm = 8 * pw * DT; } else if (spring) { tgt = 0; fm = (up > .12 ? 1 : 7) * DT; } else { tgt = th * 1.2; fm = 2 * DT; }
              const mu = P.wheels || P.legs || suck ? 1.25 : .7;
              let jl = (tgt - vl) / Kt * .5, lim = Math.min(fm, mu * grip); jl = jl > lim ? lim : jl < -lim ? -lim : jl;
              let js = -vs / Ks * .6, l2 = mu * grip; js = js > l2 ? l2 : js < -l2 ? -l2 : js;
              const jx = tx * jl + lxx * js, jy = tY * jl + lyy * js, jz = tz * jl + lzz * js;
              vx += jx; vy += jy; vz += jz; wx += (ey2 * jz - ez2 * jy) * Ii; wy += (ez2 * jx - ex2 * jz) * Ii; wz += (ex2 * jy - ey2 * jx) * Ii;
            }
            if ((P.legs || (suck && !P.wheels)) && ny > .5) { ang = 1; }
          } else {
            const v2 = vX * nx + vY * ny + vZ * nz; let tx = vX - v2 * nx, tY = vY - v2 * ny, tz = vZ - v2 * nz; const tm = Math.sqrt(tx * tx + tY * tY + tz * tz);
            if (tm > 1e-4) { tx /= tm; tY /= tm; tz /= tm; const c1 = ry * tz - rz * tY, c2 = rz * tx - rx * tz, c3 = rx * tY - ry * tx, Kt = 1 + (c1 * c1 + c2 * c2 + c3 * c3) * Ii;
              let jt = -tm / Kt * .7; const lim = .8 * jn; if (jt < -lim) jt = -lim; const jx = tx * jt, jy = tY * jt, jz = tz * jt;
              vx += jx; vy += jy; vz += jz; wx += (ry * jz - rz * jy) * Ii; wy += (rz * jx - rx * jz) * Ii; wz += (rx * jy - ry * jx) * Ii; }
          }
        }
      }
      if (ang) wy += (-st * 3.4 - wy) * .12;                        // legs and suckers can turn on the spot
      if (hit) { this.contact[i] = 1; this.airT[i] = 0; } else { this.airT[i] += DT; if (this.airT[i] > .05) this.contact[i] = 0; }
      if (wall > this.wallHit[i]) this.wallHit[i] = wall;

      let s = Math.sqrt(vx * vx + vy * vy + vz * vz); if (s > 22) { s = 22 / s; vx *= s; vy *= s; vz *= s; }
      s = Math.sqrt(wx * wx + wy * wy + wz * wz); if (s > 15) { s = 15 / s; wx *= s; wy *= s; wz *= s; }
      x += vx * DT; y += vy * DT; z += vz * DT;
      const h = DT * .5; let nx = qx + h * (wx * qw + wy * qz - wz * qy), ny = qy + h * (wy * qw + wz * qx - wx * qz), nz = qz + h * (wz * qw + wx * qy - wy * qx), nw = qw - h * (wx * qx + wy * qy + wz * qz);
      s = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz + nw * nw); this.qx[i] = nx * s; this.qy[i] = ny * s; this.qz[i] = nz * s; this.qw[i] = nw * s;
      this.px[i] = x; this.py[i] = y; this.pz[i] = z; this.vx[i] = vx; this.vy[i] = vy; this.vz[i] = vz; this.wx[i] = wx; this.wy[i] = wy; this.wz[i] = wz;

      if (y < -4.5 || y > 60) {
        this.alive[i] = 0; this.fell[i] = 1; this.deadT[i] = this.t;
        for (let k = 0; k < R.length; k++) if (R[k].w === 14) { const c = R[k].c; if (c === 0 || (c === 2 && !this.passed[i]) || (c === 3 && this.passed[i]) || c > 3) this.fit[i] += R[k].s; }
      }
    }
    this.t += DT; this.tick++;
  }
}
function len(a, b, c) { return Math.sqrt(a * a + b * b + (c === undefined ? 0 : c * c)); }
function nY(ny, tz, nz, tY) { return ny * tz - nz * tY; }

/* ---------- goals: how winning is measured. The crowd never sees this. ---------- */
const GOALS = {
  park:  { name: 'Park in the light',        done: (c, i) => c.parked(i) },
  flips: { name: 'Land 3 flips',             done: (c, i) => c.flips[i] >= 3 && c.contact[i] && c.uprightNow(i) && c.landOK(i) },
  air:   { name: 'Stay up for 5 seconds',    done: (c, i) => c.longAir[i] >= 5 },
  sky:   { name: 'Touch the sky, then park', done: (c, i) => c.maxH[i] >= 4 && c.parked(i) },
  dizzy: { name: 'Get dizzy, then park',     done: (c, i) => c.spinAll[i] >= 3 && c.parked(i) },
  upside: { name: 'Park upside down',        done: (c, i) => c.lightT[i] >= .8 && 1 - 2 * (c.qx[i] ** 2 + c.qz[i] ** 2) < .3 },
};
// parked: stopped in the light for a second, or simply stayed inside it for a couple of seconds
Crowd.prototype.parked = function (i) {
  if (this.lightT[i] >= 1 || (root.NUMP_STRICT ? false : this.inT[i] >= 2.2)) return true;
  // the final whistle: in the light when time runs out, and not just tearing through it, counts
  return !root.NUMP_STRICT && this.t >= this.L.T - .06 && this.inT[i] >= .5 && this.vx[i] * this.vx[i] + this.vy[i] * this.vy[i] + this.vz[i] * this.vz[i] < 9;
};
Crowd.prototype.uprightNow = function (i) { return 1 - 2 * (this.qx[i] ** 2 + this.qz[i] ** 2) > .75; };
Crowd.prototype.landOK = function (i) { return Math.sqrt(this.vx[i] * this.vx[i] + this.vy[i] * this.vy[i] + this.vz[i] * this.vz[i]) < 2.5; };

/* ---------- practice: evolution, a hundred copies at a time ---------- */
class Coach {
  constructor(theta, o) {
    o = o || {};
    this.mean = theta ? Float32Array.from(theta) : new Float32Array(NP);
    this.pop = o.pop || 64; this.gen = 0; this.gens = o.gens || 60;
    this.s0 = o.s0 || .16; this.s1 = o.s1 || .06; this.l0 = o.l0 || .07; this.l1 = o.l1 || .02; this.anneal();
    this.m = new Float64Array(NP); this.v = new Float64Array(NP); this.best = -Infinity; this.seed = o.seed || 1;
  }
  // each session starts bold and ends careful
  anneal() { const q = Math.min(1, this.gen / this.gens); this.sig = this.s0 + (this.s1 - this.s0) * q; this.lr = this.l0 + (this.l1 - this.l0) * q; }
  tell(fit) {                                // fit: one score per member, in mirrored pairs
    const n = this.pop, N = noiseTable(), idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => fit[a] - fit[b]);
    const u = new Float64Array(n); idx.forEach((k, r) => u[k] = r / (n - 1) - .5);
    // members with the very same score share a rank, so luck of the sort teaches them nothing
    for (let a = 0; a < n;) { let b = a; while (b + 1 < n && fit[idx[b + 1]] === fit[idx[a]]) b++; if (b > a) { const q = ((a + b) / 2) / (n - 1) - .5; for (let k = a; k <= b; k++) u[idx[k]] = q; } a = b + 1; }
    const g = new Float64Array(NP);
    for (let p = 0; p < n / 2; p++) {
      const w = u[p * 2] - u[p * 2 + 1]; if (!w) continue; const o = noiseOffset(this.seed, this.gen, p);
      for (let k = 0; k < NP; k++) g[k] += w * N[o + k];
    }
    this.gen++; const t = this.gen, b1 = .9, b2 = .99, s = 1 / (n * this.sig) * 2;
    for (let k = 0; k < NP; k++) {
      const q = g[k] * s - .0008 * this.mean[k]; this.m[k] = b1 * this.m[k] + (1 - b1) * q; this.v[k] = b2 * this.v[k] + (1 - b2) * q * q;
      this.mean[k] += this.lr * (this.m[k] / (1 - b1 ** t)) / (Math.sqrt(this.v[k] / (1 - b2 ** t)) + 1e-8);
    }
    this.anneal();
  }
}
function noiseOffset(seed, gen, pair) {
  let h = Math.imul(seed ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(gen + 1, 0xC2B2AE35) ^ Math.imul(pair + 1, 0x27D4EB2F); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 13;
  return (h >>> 0) % ((1 << 18) - NP);
}
// score members [a, b) of this generation. Pairs share a start so only their brains differ.
function prepare(crowd, mean, sig, seed, gen, a, b) {
  const N = noiseTable(), n = b - a;
  for (let i = 0; i < n; i++) {
    const k = a + i, o = noiseOffset(seed, gen, k >> 1), s = k & 1 ? -sig : sig, q = i * NP;
    for (let j = 0; j < NP; j++) crowd.brain[q + j] = mean[j] + s * N[o + j];
  }
  crowd.t = 0; crowd.tick = 0;
  for (let i = 0; i < n; i++) crowd.spawn(i, rng(seed * 7919 + gen * 104729 + ((a + i) >> 1) * 31 + 5));
  for (let i = n; i < crowd.n; i++) crowd.alive[i] = 0;
}
function evaluate(crowd, mean, sig, seed, gen, a, b, R) {
  prepare(crowd, mean, sig, seed, gen, a, b);
  const S = Math.round(crowd.L.T / DT); for (let s = 0; s < S; s++) crowd.step(R);
  return crowd.fit.slice(0, b - a);
}
// a real go: everyone has the crowd's brain plus their own quirks
function giveBrains(crowd, mean, quirk, seed) {
  const N = noiseTable();
  for (let i = 0; i < crowd.n; i++) { const o = noiseOffset(seed, 99991, i); for (let j = 0; j < NP; j++) crowd.brain[i * NP + j] = mean[j] + quirk * N[o + j]; }
}
function trial(crowd, goal, R, onTick) {
  const S = Math.round(crowd.L.T / DT), done = GOALS[goal || 'park'].done;
  for (let s = 0; s < S; s++) { crowd.step(R || []); if (crowd.tick % CTRL === 0) for (let i = 0; i < crowd.n; i++) if (crowd.alive[i] && !crowd.home[i] && done(crowd, i)) { crowd.home[i] = 1; crowd.homeT[i] = crowd.t; } if (onTick) onTick(crowd); }
  let h = 0; for (let i = 0; i < crowd.n; i++) h += crowd.home[i]; return h / crowd.n;
}

const KEEP = root.NUMP_KEEP !== undefined ? root.NUMP_KEEP : .15;                                         // how much of an old habit survives a change of rules
/* one practice session. When the rules have changed it tries two ways for a short while: carrying on from what
   they know, and starting nearly from scratch. Whichever suits the new rules better gets the rest of the session.
   That keeps useful skills and still lets them drop a bad habit. */
class Session {
  constructor(mean, changed, o) {
    o = o || {}; this.total = o.gens || 200; this.pop = o.pop || 64; this.seed = o.seed || 1; this.done = 0; this.snaps = [Float32Array.from(mean)];
    this.pilot = changed ? o.pilot || 30 : 0; const left = this.total - this.pilot - (changed ? 2 : 0);
    this.A = new Coach(mean, { pop: this.pop, gens: left, seed: this.seed * 7 + 1 }); this.B = changed ? new Coach(rethink(mean, o.wipe ? 0 : undefined), { pop: this.pop, gens: left, seed: this.seed * 7 + 2 }) : null;
    this.cur = this.A; this.phase = changed ? 'A' : 'run'; this.score = {}; this.fresh = false;
    // o.wipe: nearly all of them threw themselves off last time. A brain like that points the wrong way however small you make it, so the fresh start is a blank one.
    if (o.force) { this.cur = new Coach(rethink(mean, o.wipe ? 0 : undefined), { pop: this.pop, gens: this.total, seed: this.seed * 7 + 3 }); this.phase = 'run'; this.fresh = true; }   // two flops in a row on the old habit: start over
  }
  get finished() { return this.done >= this.total; }
  get mean() { return this.cur.mean; }
  ask() {
    if (this.phase === 'cmpA' || this.phase === 'cmpB') return { mean: (this.phase === 'cmpA' ? this.A : this.B).mean, sig: .02, seed: this.seed * 13 + 5, gen: 0 };
    const c = this.cur; return { mean: c.mean, sig: c.sig, seed: c.seed, gen: c.gen };
  }
  tell(fit) {
    this.done++; const avg = () => { let q = 0; for (let i = 0; i < fit.length; i++) q += fit[i]; return q / fit.length; };
    if (this.phase === 'cmpA') { this.score.A = avg(); this.phase = 'cmpB'; return; }
    if (this.phase === 'cmpB') { this.score.B = avg(); this.cur = this.score.B > this.score.A ? this.B : this.A; this.fresh = this.cur === this.B; this.phase = 'run'; return; }
    this.cur.tell(fit); if (this.cur.gen % 10 === 0) this.snaps.push(Float32Array.from(this.cur.mean));
    if (this.phase === 'A' && this.cur.gen >= this.pilot) { this.phase = 'B'; this.cur = this.B; }
    else if (this.phase === 'B' && this.cur.gen >= this.pilot) this.phase = 'cmpA';
  }
}
function rethink(mean, keep) { if (keep === undefined) keep = KEEP; const o = new Float32Array(mean.length); for (let i = 0; i < o.length; i++) o[i] = mean[i] * keep; return o; }
const API = { rethink, KEEP, Session, DT, CTRL, G, NI, NH, NO, NP, W, START, SEG, END, BODIES, PARTS, SEGS, WHAT, WHEN, AMT, GOALS, rng, noiseTable, makeBuild, makeLevel, compileRules, Crowd, Coach, prepare, evaluate, giveBrains, trial };
root.NUMP = API;
if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : self);
