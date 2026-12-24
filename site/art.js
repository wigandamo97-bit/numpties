/* NUMPTIES art: the gym, the course and the crowd. Everything is built from code, no image files. */
(function (root) {
'use strict';
const T = root.THREE, N = root.NUMP;
const C = (h) => new T.Color(h);

/* ---------- shape helpers ---------- */
function rbox(w, h, d, r, s) {                          // a box with soft corners
  s = s || 3; const g = new T.BoxGeometry(w, h, d, s, s, s), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), q = new T.Vector3();
  r = Math.min(r, w / 2, h / 2, d / 2); const a = [w / 2 - r, h / 2 - r, d / 2 - r];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    // pull the outer rows of the grid to the edge of the flat part so faces stay flat
    const e = [w / 2, h / 2, d / 2], c = [v.x, v.y, v.z].map((k, j) => { const u = k / e[j]; return Math.abs(u) > .99 ? k : Math.abs(u) > .3 ? Math.sign(u) * a[j] : u * a[j] * 3 * .33; });
    q.set(Math.max(-a[0], Math.min(a[0], c[0])), Math.max(-a[1], Math.min(a[1], c[1])), Math.max(-a[2], Math.min(a[2], c[2])));
    v.set(c[0], c[1], c[2]).sub(q); if (v.lengthSq() < 1e-9) v.set(n.getX(i), n.getY(i), n.getZ(i)); v.normalize();
    p.setXYZ(i, q.x + v.x * r, q.y + v.y * r, q.z + v.z * r); n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
const cyl = (r1, r2, h, s) => new T.CylinderGeometry(r1, r2, h, s || 14);
const ball = (r, a, b) => new T.SphereGeometry(r, a || (r < .1 ? 8 : r < .26 ? 12 : 18), b || (r < .1 ? 6 : r < .26 ? 9 : 13));
const M = (x, y, z, rx, ry, rz, sx, sy, sz) => new T.Matrix4().compose(new T.Vector3(x || 0, y || 0, z || 0), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), new T.Vector3(sx || 1, sy || sx || 1, sz || sx || 1));
function join(list) {                                   // many coloured shapes -> one shape
  let vc = 0, ic = 0; list.forEach(([g]) => { vc += g.attributes.position.count; ic += g.index ? g.index.count : g.attributes.position.count; });
  const P = new Float32Array(vc * 3), Q = new Float32Array(vc * 3), K = new Float32Array(vc * 3), I = new Uint32Array(ic); let vo = 0, io = 0; const v = new T.Vector3(), nm = new T.Matrix3();
  for (const [g, col, m] of list) {
    const p = g.attributes.position, n = g.attributes.normal, c = C(col); if (m) nm.getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); if (m) v.applyMatrix4(m); P.set([v.x, v.y, v.z], (vo + i) * 3);
      v.fromBufferAttribute(n, i); if (m) v.applyMatrix3(nm).normalize(); Q.set([v.x, v.y, v.z], (vo + i) * 3); K.set([c.r, c.g, c.b], (vo + i) * 3);
    }
    const flipT = m && m.determinant() < 0;
    if (g.index) for (let i = 0; i < g.index.count; i += 3) { const a = g.index.getX(i) + vo, b = g.index.getX(i + 1) + vo, d = g.index.getX(i + 2) + vo; I[io + i] = a; I[io + i + 1] = flipT ? d : b; I[io + i + 2] = flipT ? b : d; }
    else for (let i = 0; i < p.count; i += 3) { I[io + i] = vo + i; I[io + i + 1] = vo + i + (flipT ? 2 : 1); I[io + i + 2] = vo + i + (flipT ? 1 : 2); }
    io += g.index ? g.index.count : p.count; vo += p.count; g.dispose();
  }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(P, 3)); o.setAttribute('normal', new T.BufferAttribute(Q, 3)); o.setAttribute('color', new T.BufferAttribute(K, 3)); o.setIndex(new T.BufferAttribute(I, 1)); return o;
}
function canvas(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
function tex(c, rep) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; }

/* ---------- the numpties ----------
   paint: takes each one's own colour. trim: same on everyone. eyes: x, y, half gap, size */
const WHITE = '#ffffff';
const LOOK = {
  car() { return { tints: ['#e8402f', '#2f7be0', '#f5b81f', '#2fae5e', '#f4f1e8', '#f07a2a', '#7ecbe8'],
    paint: [[rbox(1.68, .36, .88, .13), WHITE, M(0, -.12, 0)], [rbox(.86, .34, .76, .14), WHITE, M(-.12, .17, 0)]],
    trim: [[rbox(.88, .2, .79, .06), '#22303a', M(-.12, .17, 0)], [rbox(.12, .12, .84, .05), '#c9ced2', M(.82, -.2, 0)], [rbox(.12, .12, .84, .05), '#c9ced2', M(-.82, -.2, 0)], [ball(.075), '#fff0b0', M(.8, -.06, .3)], [ball(.075), '#fff0b0', M(.8, -.06, -.3)], [ball(.06), '#c51f1f', M(-.82, -.05, .32)], [ball(.06), '#c51f1f', M(-.82, -.05, -.32)]],
    eyes: [.36, .24, .2, .19] }; },
  sofa() { return { tints: ['#c4502e', '#3f7f5f', '#d8a03a', '#365f9c', '#a63d5a', '#8a5a34', '#5aa0a0'],
    paint: [[rbox(.98, .34, 1.74, .1), WHITE, M(0, -.2, 0)], [rbox(.3, .8, 1.74, .13), WHITE, M(-.34, .04, 0)], [rbox(.94, .52, .26, .12), WHITE, M(0, -.06, .77)], [rbox(.94, .52, .26, .12), WHITE, M(0, -.06, -.77)]],
    trim: [[rbox(.66, .16, .62, .07), '#f3e6cf', M(.1, .04, .33)], [rbox(.66, .16, .62, .07), '#f3e6cf', M(.1, .04, -.33)], ...[[.4, .75], [.4, -.75], [-.4, .75], [-.4, -.75]].map(q => [cyl(.05, .03, .1, 8), '#4a2f1a', M(q[0], -.39, q[1])])],
    eyes: [-.17, .28, .24, .2] }; },
  cow() { return { tints: ['#fffaf0', '#f6ead6', '#ffffff', '#c98a5a', '#fff3e0', '#e9d3b8'],
    paint: [[rbox(1.16, .62, .68, .22), WHITE, M(-.12, 0, 0)], [rbox(.42, .42, .42, .14), WHITE, M(.56, .16, 0)]],
    trim: [[ball(.24), '#26211f', M(-.3, .16, .24, 0, 0, 0, 1.1, .8, .5)], [ball(.2), '#26211f', M(.08, .2, -.24, 0, 0, 0, 1.2, .8, .5)], [ball(.2), '#26211f', M(-.56, .02, -.2, 0, 0, 0, .7, 1, .8)], [rbox(.18, .24, .4, .09), '#f2a9a0', M(.78, .06, 0)], [ball(.035), '#8a4a48', M(.87, .1, .09)], [ball(.035), '#8a4a48', M(.87, .1, -.09)],
      [ball(.1), '#26211f', M(.46, .3, .27, 0, 0, 0, .6, .5, 1.2)], [ball(.1), '#26211f', M(.46, .3, -.27, 0, 0, 0, .6, .5, 1.2)], [new T.ConeGeometry(.05, .16, 8), '#efe0bd', M(.5, .43, .14)], [new T.ConeGeometry(.05, .16, 8), '#efe0bd', M(.5, .43, -.14)], [ball(.14), '#f2a9a0', M(-.36, -.31, 0, 0, 0, 0, 1.2, .7, 1)], [cyl(.02, .02, .4, 6), '#26211f', M(-.76, .05, 0, 0, 0, -.5)], [ball(.06), '#26211f', M(-.86, -.13, 0)]],
    eyes: [.72, .33, .13, .13] }; },
  bin() { const body = (() => { const g = rbox(.72, 1.16, .72, .08), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .84 + .16 * ((p.getY(i) + .58) / 1.16); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } return g; })();
    return { tints: ['#2f7d4b', '#2d5fae', '#7a4a2a', '#53595e', '#2f7d4b', '#8a2f3f'],
    paint: [[body, WHITE, M(0, -.12, 0)], [rbox(.86, .13, .82, .06), WHITE, M(0, .54, 0, 0, 0, .05)]],
    trim: [[rbox(.1, .08, .7, .03), '#1d2226', M(-.42, .46, 0)], [cyl(.12, .12, .07, 14), '#1d2226', M(-.3, -.6, .36, Math.PI / 2)], [cyl(.12, .12, .07, 14), '#1d2226', M(-.3, -.6, -.36, Math.PI / 2)], [rbox(.02, .2, .3, .01), '#f7f4ea', M(.345, -.3, 0)], [rbox(.02, .13, .05, .01), '#1d2226', M(.352, -.3, .06)], [rbox(.02, .13, .05, .01), '#1d2226', M(.352, -.3, -.06)]],
    eyes: [.35, .16, .17, .17] }; },
  trolley() { const b = [], g = '#b9c2c9'; for (let i = 0; i < 5; i++) { const y = -.2 + i * .15, w = .54 + i * .035, l = 1.04 + i * .05; for (const s of [-1, 1]) { b.push([new T.BoxGeometry(l, .028, .028), g, M(.05, y, s * w * .62)]); b.push([new T.BoxGeometry(.028, .028, w * 1.24), g, M(.05 + s * l / 2, y, 0)]); } }
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) b.push([new T.BoxGeometry(.022, .62, .022), g, M(-.42 + i * .156, .1, s * .375)]); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) b.push([new T.BoxGeometry(.022, .62, .022), g, M(.05 + s * .56, .1, -.28 + i * .14)]);
    b.push([new T.BoxGeometry(1.0, .03, .62), '#97a1a8', M(.05, -.22, 0)], [new T.BoxGeometry(1.1, .05, .05), g, M(0, -.42, .3)], [new T.BoxGeometry(1.1, .05, .05), g, M(0, -.42, -.3)], [new T.BoxGeometry(.05, .3, .05), g, M(-.5, -.3, .3)], [new T.BoxGeometry(.05, .3, .05), g, M(-.5, -.3, -.3)]);
    b.push([ball(.17), '#e9b44c', M(.2, -.06, .12)], [ball(.14), '#d8453a', M(-.14, -.08, -.12)], [rbox(.2, .34, .14, .03), '#f4f1e8', M(-.18, .02, .16)]);
    return { tints: ['#e8402f', '#2f7be0', '#2fae5e', '#f5b81f', '#f07a2a'], paint: [[cyl(.05, .05, .84, 10), WHITE, M(-.62, .48, 0, Math.PI / 2)], [rbox(.05, .22, .5, .02), WHITE, M(.62, .2, 0)]], trim: b, eyes: [.63, .24, .17, .16] }; },
  toilet() { const L = [[.2, -.5], [.24, -.48], [.2, -.3], [.22, -.16], [.34, .02], [.37, .08], [.36, .11], [.28, .1]].map(q => new T.Vector2(q[0], q[1]));
    return { tints: ['#ffffff', '#b8c06a', '#f2b3bb', '#a8d3dc', '#fdf6e6', '#e8c98a'],
    paint: [[new T.LatheGeometry(L, 20), WHITE, M(.12, 0, 0, 0, 0, 0, 1.08, 1, .92)], [rbox(.26, .5, .7, .07), WHITE, M(-.34, .24, 0)], [rbox(.3, .07, .74, .03), WHITE, M(-.34, .51, 0)], [cyl(.35, .35, .05, 22), WHITE, M(-.12, .36, 0, 0, 0, 1.36, 1, 1, .92)]],
    trim: [[cyl(.27, .27, .02, 20), '#4aa3c7', M(.12, .06, 0, 0, 0, 0, 1.08, 1, .92)], [rbox(.05, .05, .15, .02), '#c9ced2', M(-.2, .42, .26)], [cyl(.09, .09, .13, 14), '#fbf7ec', M(-.3, .6, -.18, Math.PI / 2)]],
    eyes: [-.05, .38, .16, .16] }; },
  duck() { return { tints: ['#ffd02e', '#ffda4a', '#ffc21a', '#ffe067', '#f7f1df', '#ffb52a'],
    paint: [[ball(.5, 20, 14), WHITE, M(-.05, -.12, 0, 0, 0, 0, 1.05, .78, .9)], [ball(.33, 18, 14), WHITE, M(.22, .34, 0)], [new T.ConeGeometry(.2, .36, 12), WHITE, M(-.52, .04, 0, 0, 0, .95, 1, 1, 1.1)], [ball(.24, 14, 10), WHITE, M(-.1, -.06, .4, 0, 0, 0, 1.2, .8, .4)], [ball(.24, 14, 10), WHITE, M(-.1, -.06, -.4, 0, 0, 0, 1.2, .8, .4)]],
    trim: [[rbox(.26, .08, .28, .035), '#f0791f', M(.56, .29, 0, 0, 0, -.08)], [rbox(.22, .05, .24, .02), '#d4620f', M(.53, .23, 0, 0, 0, .06)]],
    eyes: [.44, .43, .14, .13] }; },
  fridge() { return { tints: ['#f4f6f5', '#e8402f', '#9fd8c6', '#f7e3a8', '#cfd6da', '#86b7dd'],
    paint: [[rbox(.8, 1.86, .86, .12), WHITE]],
    trim: [[rbox(.03, .02, .82, .01), '#4a555b', M(.4, .32, 0)], [rbox(.06, .34, .05, .02), '#aab3b8', M(.44, .56, .3)], [rbox(.06, .5, .05, .02), '#aab3b8', M(.44, .02, .3)], [rbox(.03, .09, .09, .01), '#e8402f', M(.41, -.12, -.2)], [rbox(.03, .09, .09, .01), '#2f7be0', M(.41, -.26, -.05)], [rbox(.03, .2, .16, .01), '#fff7d8', M(.405, -.2, -.22)], [rbox(.03, .08, .08, .01), '#f5b81f', M(.41, .02, -.28)]],
    eyes: [.41, .66, .17, .17] }; },
};

/* ---------- drawing a crowd ---------- */
const _m = new T.Matrix4(), _b = new T.Matrix4(), _p = new T.Vector3(), _q = new T.Quaternion(), _s = new T.Vector3(1, 1, 1), _e = new T.Euler(), _q2 = new T.Quaternion(), _v = new T.Vector3(), HIDE = new T.Matrix4().makeScale(0, 0, 0);
function flameGeo() { const g = new T.ConeGeometry(.095, .6, 10, 1, true); g.translate(0, -.3, 0); g.rotateX(Math.PI); g.translate(0, 0, 0); g.rotateX(Math.PI); return g; }
class CrowdView {
  constructor(build, n, scene, opt) {
    opt = opt || {}; this.n = n; this.B = build; this.g = new T.Group(); this.parts = []; scene.add(this.g);
    const L = LOOK[build.body](), P = build.P, B = build, mat = (o) => new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .55, metalness: 0 }, o));
    const inst = (geo, m, count, shadow) => { const k = new T.InstancedMesh(geo, m, count); k.instanceMatrix.setUsage(T.DynamicDrawUsage); k.frustumCulled = false; k.castShadow = shadow !== false && !opt.noShadow; k.receiveShadow = false; this.g.add(k); this.parts.push(k); return k; };
    if (B.gear && (['cow', 'toilet', 'duck', 'fridge', 'bin'].includes(B.body) || B.body.includes('.'))) { const w = B.gx * 2 + .16, d = B.gz * 2 + .06; L.trim.push([rbox(w, .09, d, .04), '#c98a45', M(0, -B.hy + .03, 0)], [rbox(.08, .1, d + .03, .03), '#7d4c20', M(B.gx * .7, -B.hy + .035, 0)], [rbox(.08, .1, d + .03, .03), '#7d4c20', M(-B.gx * .7, -B.hy + .035, 0)]); }
    if (B.body === 'cow') for (const x of [-.52, .3]) for (const z of [-.2, .2]) L.trim.push([cyl(.075, .07, .2, 8), '#fffaf0', M(x, -.33, z)], [cyl(.075, .08, .06, 8), '#3a302b', M(x, -.41, z)]);
    this.paint = inst(join(L.paint), mat({ roughness: .5 }), n); this.trim = inst(join(L.trim), mat({ roughness: .45 }), n);
    this.tints = L.tints.map(C); for (let i = 0; i < n; i++) this.paint.setColorAt(i, this.tints[(i * 7 + (i >> 3)) % this.tints.length]);
    const E = this.E = L.eyes, r = E[3];
    this.white = inst(join([[ball(r, 14, 10), '#ffffff', M(0, 0, 0, 0, 0, 0, .62, 1, 1)]]), mat({ roughness: .25 }), n * 2); this.pupil = inst(join([[ball(r * .52, 10, 8), '#10151a', M(0, 0, 0, 0, 0, 0, .5, 1, 1)], [ball(r * .16, 6, 5), '#ffffff', M(r * .2, r * .2, r * .14)]]), mat({ roughness: .2 }), n * 2, false);
    const gx = B.gx || B.hx * .7, gz = B.gz || B.hz * .92; this.gear = [[gx, -gz], [gx, gz], [-gx, -gz], [-gx, gz]];
    if (P.wheels) { const R = this.wr = P.legs ? .13 : .25; this.wheel = inst(join([[cyl(R, R, .17, 18), '#23282c', M(0, 0, 0, Math.PI / 2)], [cyl(R * .55, R * .55, .19, 12), '#d5dadd', M(0, 0, 0, Math.PI / 2)], [new T.BoxGeometry(R * .9, .05, .2), '#8d979d']]), mat({ roughness: .7 }), n * 4); }
    if (P.legs) this.leg = inst(join([[cyl(.055, .05, .42, 8), '#f0b46a', M(0, -.2, 0)], [rbox(.3, .13, .17, .05), '#ffffff', M(.06, -.42, 0)], [rbox(.31, .04, .18, .015), '#e8402f', M(.06, -.475, 0)]]), mat(), n * 4);
    if (P.springs) { class H extends T.Curve { getPoint(t) { const a = t * Math.PI * 2 * 4.5; return new T.Vector3(Math.cos(a) * .11, -t * .34, Math.sin(a) * .11); } } this.coil = inst(join([[new T.TubeGeometry(new H(), 54, .022, 5), '#c9d0d5'], [cyl(.13, .13, .04, 12), '#e8402f', M(0, -.34, 0)]]), mat({ roughness: .3, metalness: .3 }), n * 4); }
    if (P.suckers) this.sucker = inst(join([[cyl(.028, .028, .2, 6), '#c98a4a', M(0, -.02, 0)], [new T.ConeGeometry(.13, .12, 14, 1), '#d8362c', M(0, -.1, 0)]]), mat({ side: T.DoubleSide }), n * 4);
    if (P.rockets) {
      this.rocket = inst(join([[cyl(.09, .1, .34, 12), '#f4f1e8'], [new T.ConeGeometry(.09, .16, 12), '#e8402f', M(0, .25, 0)], [cyl(.06, .1, .07, 12), '#444d53', M(0, -.2, 0)], [new T.BoxGeometry(.3, .1, .02), '#e8402f', M(0, -.1, 0)], [new T.BoxGeometry(.02, .1, .3), '#e8402f', M(0, -.1, 0)]]), mat(), n * 5);
      const fm = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .92, depthWrite: false, blending: T.AdditiveBlending });
      const f = new T.ConeGeometry(.1, .62, 9, 1, true); f.rotateX(Math.PI); f.translate(0, -.31, 0); const f2 = new T.ConeGeometry(.055, .4, 8, 1, true); f2.rotateX(Math.PI); f2.translate(0, -.2, 0);
      this.flame = inst(join([[f, '#ff8a1e'], [f2, '#fff2b0']]), fm, n * 5, false);
      this.rp = [[B.hx * .72, -B.hy * .1, -(B.hz + .08)], [B.hx * .72, -B.hy * .1, B.hz + .08], [-B.hx * .72, -B.hy * .1, -(B.hz + .08)], [-B.hx * .72, -B.hy * .1, B.hz + .08]];
    }
    if (P.wings) { const sh = new T.Shape(); sh.moveTo(.26, 0); sh.quadraticCurveTo(.34, .5, .02, .86); sh.quadraticCurveTo(-.12, .8, -.12, .66); sh.quadraticCurveTo(-.24, .64, -.24, .46); sh.quadraticCurveTo(-.36, .4, -.32, 0); const w = new T.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 2, curveSegments: 8 }); w.rotateX(Math.PI / 2); w.translate(0, .03, 0); const w2 = w.clone(); this.wing = [inst(join([[w2, '#fffdf4', new T.Matrix4().makeScale(1, 1, -1)]]), mat({ side: T.DoubleSide }), n), inst(join([[w, '#fffdf4']]), mat({ side: T.DoubleSide }), n)]; }
    if (P.balloon) this.bal = inst(join([[ball(.52, 20, 16), '#e8402f', M(0, 1.36, 0, 0, 0, 0, 1, 1.14, 1)], [new T.ConeGeometry(.08, .1, 8), '#c22c1e', M(0, .74, 0)], [cyl(.009, .009, .76, 4), '#f4f1e8', M(0, .36, 0)]]), mat({ roughness: .22 }), n);
    const z = () => new Float64Array(n); this.roll = z(); this.walk = z(); this.ex = z(); this.ey = z(); this.evx = z(); this.evy = z(); this.lx = z(); this.ly = z(); this.lz = z(); this.gy = z(); this.gv = z(); this.pop = z(); this.sq = z(); this.phase = Float64Array.from({ length: n }, (_, i) => (i * 2.399) % 6.283);
    this.prev = new Float64Array(n * 7); this.time = 0; this.reset();
  }
  reset() { this.gy.fill(0); this.gv.fill(0); this.pop.fill(1); this.sq.fill(0); this.lx.fill(0); this.ly.fill(0); this.lz.fill(0); this.fresh = true; }
  keep(c) { const P = this.prev; for (let i = 0; i < this.n; i++) { const k = i * 7; P[k] = c.px[i]; P[k + 1] = c.py[i]; P[k + 2] = c.pz[i]; P[k + 3] = c.qx[i]; P[k + 4] = c.qy[i]; P[k + 5] = c.qz[i]; P[k + 6] = c.qw[i]; } }
  draw(c, alpha, dt, idle, eyeAt) {
    const B = this.B, P = B.P, E = this.E; this.time += dt; const tm = this.time, sp = this.prev; this.turn = (this.turn || 0) + ((idle && eyeAt ? 1 : 0) - (this.turn || 0)) * Math.min(1, dt * (idle ? 5 : 9)); const turn = this.turn; if (this.fresh) { this.keep(c); this.fresh = false; }
    for (let i = 0; i < this.n; i++) {
      const k = i * 7, a = alpha; let x = sp[k] + (c.px[i] - sp[k]) * a, y = sp[k + 1] + (c.py[i] - sp[k + 1]) * a, z = sp[k + 2] + (c.pz[i] - sp[k + 2]) * a;
      _q.set(sp[k + 3], sp[k + 4], sp[k + 5], sp[k + 6]); _q2.set(c.qx[i], c.qy[i], c.qz[i], c.qw[i]); _q.slerp(_q2, a);
      if (turn > .01 && eyeAt) { _v.set(1, 0, 0).applyQuaternion(_q); let da = Math.atan2(-(eyeAt.z - z), eyeAt.x - x) + Math.sin(tm * .7 + this.phase[i]) * .16 - Math.atan2(-_v.z, _v.x); da = Math.atan2(Math.sin(da), Math.cos(da)); _q2.setFromAxisAngle(_v.set(0, 1, 0), da * turn); _q.premultiply(_q2); }
      let s = 1;
      if (c.fell[i]) { this.gv[i] -= 16 * dt; this.gy[i] += (c.vy[i] + this.gv[i]) * dt; y += this.gy[i]; if (y < -34) s = 0; }
      if (c.home[i]) { const u = c.t - c.homeT[i]; const h = u < .55 ? Math.sin(u / .55 * Math.PI) * .8 : 0; y += h; s = u < .55 ? 1 : Math.max(0, 1 - (u - .55) / .22); }
      if (idle) { if (!this.hopI || tm > this.hopT + .5) { this.hopI = 1 + Math.floor(Math.random() * this.n); this.hopT = tm + Math.random() * .5; } if (this.hopI - 1 === i && tm > this.hopT) y += Math.sin(Math.min(1, (tm - this.hopT) / .42) * Math.PI) * .5; }
      this.pop[i] = s; if (s <= 0) { this.hide(i); continue; }
      const breathe = idle ? 1 + Math.sin(tm * 3.1 + this.phase[i]) * .025 : 1;
      _p.set(x, y, z); _s.set(s * (2 - breathe), s * breathe, s * (2 - breathe)); _b.compose(_p, _q, _s);
      this.paint.setMatrixAt(i, _b); this.trim.setMatrixAt(i, _b);
      // googly eyes: pupils swing about with every bump
      const ax = (c.vx[i] - this.lx[i]) / Math.max(dt, .004), ay = (c.vy[i] - this.ly[i]) / Math.max(dt, .004), az = (c.vz[i] - this.lz[i]) / Math.max(dt, .004); this.lx[i] = c.vx[i]; this.ly[i] = c.vy[i]; this.lz[i] = c.vz[i];
      _v.set(-ax * .5, -9 - ay * .5, -az * .5); _q2.copy(_q).invert(); _v.applyQuaternion(_q2);
      let tx = _v.z * .06, ty = _v.y * .06; if (idle) { tx += Math.sin(tm * .9 + this.phase[i] * 3) * .5; ty += Math.sin(tm * 1.3 + this.phase[i]) * .55 + .35; } const tl = Math.sqrt(tx * tx + ty * ty); if (tl > .46) { tx *= .46 / tl; ty *= .46 / tl; }
      const kd = Math.min(dt, .03); this.evx[i] += ((tx - this.ex[i]) * 260 - this.evx[i] * 11) * kd; this.evy[i] += ((ty - this.ey[i]) * 260 - this.evy[i] * 11) * kd; this.ex[i] += this.evx[i] * kd; this.ey[i] += this.evy[i] * kd;
      const el = Math.sqrt(this.ex[i] ** 2 + this.ey[i] ** 2); if (el > .5) { this.ex[i] *= .5 / el; this.ey[i] *= .5 / el; this.evx[i] *= -.4; this.evy[i] *= -.4; }
      for (let e = 0; e < 2; e++) { const sd = e ? 1 : -1; _m.makeTranslation(E[0], E[1], sd * E[2]); _m.premultiply(_b); this.white.setMatrixAt(i * 2 + e, _m); _m.makeTranslation(E[0] + E[3] * .43, E[1] + this.ey[i] * E[3], sd * E[2] + this.ex[i] * E[3]); _m.premultiply(_b); this.pupil.setMatrixAt(i * 2 + e, _m); }
      const act = i * N.NO, th = c.act[act], st = c.act[act + 1], up = Math.max(0, c.act[act + 2]), touch = c.contact[i], G = this.gear;
      // how fast it is going the way it faces
      _v.set(1, 0, 0).applyQuaternion(_q); const fv = c.vx[i] * _v.x + c.vy[i] * _v.y + c.vz[i] * _v.z;
      if (this.wheel) { this.roll[i] -= (touch ? fv : th * 9) * dt / this.wr; for (let w = 0; w < 4; w++) { _e.set(0, w < 2 ? -st * .5 : 0, this.roll[i], 'YXZ'); _m.compose(_p.set(G[w][0], -B.hy - B.gear + this.wr, G[w][1]), _q2.setFromEuler(_e), _s.set(1, 1, 1)); _m.premultiply(_b); this.wheel.setMatrixAt(i * 4 + w, _m); } }
      if (this.leg) { this.walk[i] += (touch ? fv * 3.4 : 9) * dt; for (let w = 0; w < 4; w++) { const ph = this.walk[i] + (w === 0 || w === 3 ? 0 : Math.PI), am = touch ? Math.min(.75, Math.abs(fv) * .22) : .8; _e.set(0, 0, Math.sin(ph) * am); _m.compose(_p.set(G[w][0], -B.hy + .06, G[w][1]), _q2.setFromEuler(_e), _s.set(1, 1, 1)); _m.premultiply(_b); this.leg.setMatrixAt(i * 4 + w, _m); } }
      if (this.coil) { const want = touch ? .75 : 1.35; this.sq[i] += (want - (this.sq[i] || 1)) * Math.min(1, dt * 14); for (let w = 0; w < 4; w++) { _m.compose(_p.set(G[w][0], -B.hy + .02, G[w][1]), _q2.identity(), _s.set(1, this.sq[i], 1)); _m.premultiply(_b); this.coil.setMatrixAt(i * 4 + w, _m); } }
      if (this.sucker) for (let w = 0; w < 4; w++) { _m.makeTranslation(G[w][0], -B.hy - .01, G[w][1]); _m.premultiply(_b); this.sucker.setMatrixAt(i * 4 + w, _m); }
      if (this.rocket) for (let w = 0; w < 5; w++) {
        if (w < 4) { const R = this.rp[w]; _m.makeTranslation(R[0], R[1], R[2]); } else _m.compose(_p.set(-B.hx - .1, B.hy * .25, 0), _q2.setFromEuler(_e.set(0, 0, -Math.PI / 2)), _s.set(1.25, 1.25, 1.25));
        _m.premultiply(_b); this.rocket.setMatrixAt(i * 5 + w, _m);
        const pw = w < 4 ? c.th[i * 4 + w] : Math.max(0, th), fl = idle ? 0 : pw * (.75 + Math.random() * .5);
        if (fl < .06) this.flame.setMatrixAt(i * 5 + w, HIDE); else { const q = w < 4 ? this.rp[w] : null; if (q) _v.set(q[0], q[1] - .22, q[2]), _q2.identity(); else _v.set(-B.hx - .38, B.hy * .25, 0), _q2.setFromEuler(_e.set(0, 0, -Math.PI / 2)); _m.compose(_v, _q2, _s.set(.8 + fl * .5, fl * 1.5, .8 + fl * .5)); _m.premultiply(_b); this.flame.setMatrixAt(i * 5 + w, _m); }
      }
      if (this.wing) for (let w = 0; w < 2; w++) { const sd = w ? 1 : -1, f = idle ? .25 + Math.sin(tm * 2 + this.phase[i]) * .08 : up > .05 ? Math.sin(c.flap[i]) * .95 + .2 : .35; _e.set(-f * sd, 0, 0); _m.compose(_p.set(-.04, B.hy * .45, sd * B.hz * .9), _q2.setFromEuler(_e), _s.set(1, 1, 1)); _m.premultiply(_b); this.wing[w].setMatrixAt(i, _m); }
      if (this.bal) { const l = .72 + c.lift[i] * .42; _q2.copy(_q).invert(); _e.set(c.vz[i] * -.03, 0, c.vx[i] * .03); const q3 = new T.Quaternion().setFromEuler(_e); _q2.multiply(q3); _m.compose(_p.set(0, B.hy, 0), _q2, _s.set(l, .9 + c.lift[i] * .14, l)); _m.premultiply(_b); this.bal.setMatrixAt(i, _m); }
    }
    for (const k of this.parts) k.instanceMatrix.needsUpdate = true;
  }
  hide(i) { for (const k of this.parts) { const m = k.count / this.n; for (let j = 0; j < m; j++) k.setMatrixAt(i * m + j, HIDE); } }
  dispose() { this.parts.forEach(k => { k.geometry.dispose(); k.material.dispose(); k.dispose(); }); this.g.removeFromParent(); }
}

/* ---------- the gym ---------- */
function hallTexture() {
  return canvas(2048, 1024, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#e9dfc0'); q.addColorStop(.36, '#d8cda9'); q.addColorStop(.365, '#1d5a49'); q.addColorStop(.62, '#134237'); q.addColorStop(.8, '#0a2a23'); q.addColorStop(1, '#061c18'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(120,96,52,.10)'; for (let y = 0; y < h * .36; y += 15) for (let x = (y / 15 % 2) * 20; x < w; x += 40) g.strokeStyle = 'rgba(120,96,52,.16)', g.strokeRect(x, y, 40, 15);
    for (let i = 0; i < 8; i++) { const x = i * 256 + 48, y = 40, W = 160, H = 230; const l = g.createLinearGradient(0, y, 0, y + H); l.addColorStop(0, '#fffdf0'); l.addColorStop(1, '#ffe9a8'); g.fillStyle = '#6d5a33'; g.fillRect(x - 9, y - 9, W + 18, H + 18); g.fillStyle = l; g.fillRect(x, y, W, H); g.fillStyle = '#6d5a33'; for (let a = 1; a < 4; a++) g.fillRect(x + a * W / 4 - 2, y, 4, H); for (let a = 1; a < 5; a++) g.fillRect(x, y + a * H / 5 - 2, W, 4); }
    g.fillStyle = '#c9803a'; g.fillRect(0, h * .357, w, 12);
    for (let i = 0; i < 8; i++) if (i % 4 !== 3) { const x = i * 256 + 24, y = h * .4, W = 208, H = h * .24; g.globalAlpha = .75; g.fillStyle = '#b07434'; for (let a = 0; a < 4; a++) g.fillRect(x + a * (W - 10) / 3, y, 10, H); g.fillStyle = '#c98a45'; for (let a = 0; a < 13; a++) g.fillRect(x, y + a * H / 13, W, 5); g.globalAlpha = 1; }
      else { const x = i * 256 + 60, y = h * .4; g.fillStyle = '#f2efe4'; g.fillRect(x, y, 136, 84); g.strokeStyle = '#d33a2c'; g.lineWidth = 6; g.strokeRect(x + 44, y + 34, 48, 34); g.beginPath(); g.ellipse(x + 68, y + 76, 24, 7, 0, 0, 7); g.stroke(); }
    const f = g.createLinearGradient(0, h * .55, 0, h); f.addColorStop(0, 'rgba(6,28,24,0)'); f.addColorStop(.6, 'rgba(6,28,24,.94)'); f.addColorStop(1, '#061c18'); g.fillStyle = f; g.fillRect(0, h * .55, w, h * .45);
  });
}
function floorTexture(L) {
  const S = 34, len = Math.ceil(L.len), W = N.W; return canvas(len * S, W * S, (g, w, h) => {
    const r = N.rng(5); for (let z = 0; z < W * 4; z++) { let x = -r() * 3; while (x < len) { const l = 2 + r() * 3, k = r(); g.fillStyle = `hsl(${31 + k * 5},${62 + k * 8}%,${58 + k * 7}%)`; g.fillRect(x * S, z * S / 4, l * S, S / 4 + 1); g.fillStyle = 'rgba(90,50,14,.28)'; g.fillRect(x * S, z * S / 4, 1.5, S / 4); g.fillRect(x * S, z * S / 4, l * S, 1); x += l; } }
    const X = x => x * S, Z = z => (z + W / 2) * S; g.lineCap = 'butt';
    const line = (c, lw, pts) => { g.strokeStyle = c; g.lineWidth = lw * S; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1]))); g.stroke(); };
    line('rgba(255,255,255,.85)', .09, [[.9, -7.9], [.9, 7.9], [len - .9, 7.9], [len - .9, -7.9], [.8, -7.9]]); line('rgba(38,98,190,.75)', .08, [[1.8, -6.6], [len - 1.8, -6.6]]); line('rgba(38,98,190,.75)', .08, [[1.8, 6.6], [len - 1.8, 6.6]]);
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = .09 * S; g.beginPath(); g.arc(X(N.START), Z(0), 2.6 * S, 0, 7); g.stroke(); line('#fff', .16, [[N.START - .4, -7.9], [N.START - .4, 7.9]]);
    g.fillStyle = 'rgba(255,255,255,.92)'; g.font = `800 ${1.5 * S}px "Baloo 2", sans-serif`; g.textAlign = 'center'; g.save(); g.translate(X(1.3), Z(0)); g.rotate(-Math.PI / 2); g.restore();
    const G = L.goal; g.beginPath(); g.arc(X(G.x), Z(G.z), G.r * S, 0, 7); const q = g.createRadialGradient(X(G.x), Z(G.z), 0, X(G.x), Z(G.z), G.r * S); q.addColorStop(0, 'rgba(255,252,226,.98)'); q.addColorStop(.75, 'rgba(255,240,170,.92)'); q.addColorStop(1, 'rgba(255,226,120,.75)'); g.fillStyle = q; g.fill(); g.strokeStyle = '#fffdf0'; g.lineWidth = .16 * S; g.stroke();
  });
}
const matTex = () => canvas(256, 256, (g, w) => { g.fillStyle = '#2463c4'; g.fillRect(0, 0, w, w); const q = g.createLinearGradient(0, 0, 0, w); q.addColorStop(0, 'rgba(255,255,255,.16)'); q.addColorStop(.5, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(0,0,30,.2)'); g.fillStyle = q; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(8,28,80,.6)'; g.lineWidth = 5; g.strokeRect(0, 0, w, w); g.setLineDash([9, 7]); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.strokeRect(12, 12, w - 24, w - 24); });
const stripeTex = () => canvas(128, 128, (g, w) => { g.fillStyle = '#f7f3e8'; g.fillRect(0, 0, w, w); g.fillStyle = '#d9382b'; for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 32, 0); g.lineTo(i * 64 + 96, w); g.lineTo(i * 64 + 64, w); g.fill(); } });

function worldBox(b, s) {                                // box whose pattern lines up with the world, not the box
  const g = new T.BoxGeometry(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, cz = (b.z0 + b.z1) / 2;
  g.translate(cx, cy, cz); for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); if (Math.abs(n.getY(i)) > .5) u.setXY(i, X / s, Z / s); else if (Math.abs(n.getX(i)) > .5) u.setXY(i, Z / s, (Y - b.y0) / s); else u.setXY(i, X / s, (Y - b.y0) / s); } return g;
}
function buildCourse(L) {
  const g = new T.Group(), D = []; const keep = o => { D.push(o); return o; };
  const ft = keep(tex(floorTexture(L))), len = Math.ceil(L.len), top = keep(new T.MeshStandardMaterial({ map: ft, roughness: .42 })), side = keep(new T.MeshStandardMaterial({ color: '#8a5526', roughness: .8 })), tape = keep(new T.MeshStandardMaterial({ color: '#d9382b', roughness: .6 }));
  const mt = keep(tex(matTex(), true)), blue = keep(new T.MeshStandardMaterial({ map: mt, roughness: .5 })), rope = keep(new T.MeshStandardMaterial({ color: '#f5b81f', roughness: .6 }));
  const mesh = (geo, m, c, r) => { const k = new T.Mesh(keep(geo), m); k.castShadow = !!c; k.receiveShadow = r !== false; g.add(k); return k; };
  for (const b of L.boxes) {
    if (b.kind === 'wall') { const k = mesh(worldBox(b, 1.5), blue, true); const w = b.x1 - b.x0, lip = b.y1; if (w < 2) { const q = { x0: b.x0 - .03, x1: b.x1 + .03, y0: lip - .16, y1: lip + .02, z0: b.z0 - .01, z1: b.z1 + .01 }; mesh(worldBox(q, 1), tape, false); } continue; }
    if (b.kind === 'rail') { const k = mesh(rbox(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0, .12, 4), rope, true); k.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2); continue; }
    const y0 = b.y0; mesh(worldBox({ x0: b.x0, x1: b.x1, y0, y1: b.y1 - .02, z0: b.z0, z1: b.z1 }, 2), side, b.kind !== 'floor');
    const w = b.x1 - b.x0, d = b.z1 - b.z0, p = new T.PlaneGeometry(w, d); p.rotateX(-Math.PI / 2); p.translate((b.x0 + b.x1) / 2, b.y1, (b.z0 + b.z1) / 2); const u = p.attributes.uv, q = p.attributes.position; for (let i = 0; i < q.count; i++) u.setXY(i, q.getX(i) / len, 1 - (q.getZ(i) + N.W / 2) / N.W); mesh(p, top, false);
    const e = .13, y = b.y1, bar = (x0, x1, z0, z1, m) => mesh(worldBox({ x0, x1, y0: y - .1, y1: y + .025, z0, z1 }, 1), m || tape, false);
    if (b.kind === 'stair') bar(b.x0, b.x0 + .1, b.z0, b.z1, rope); else { bar(b.x0, b.x1, b.z0 - .02, b.z0 + e); bar(b.x0, b.x1, b.z1 - e, b.z1 + .02); if (b.kind !== 'bridge') { bar(b.x0 - .02, b.x0 + e, b.z0, b.z1); bar(b.x1 - e, b.x1 + .02, b.z0, b.z1); } }
  }
  const mv = []; if (L.movers.length) { const st = keep(tex(stripeTex(), true)); st.repeat.set(3, 1); const sm = keep(new T.MeshStandardMaterial({ map: st, roughness: .5 })); for (const m of L.movers) { const k = mesh(rbox(m.x1 - m.x0, m.y1 - m.y0, m.hz * 2, .28, 4), sm, true); k.position.set((m.x0 + m.x1) / 2, (m.y0 + m.y1) / 2, 0); mv.push([k, m]); } }
  // the light
  const G = L.goal, H = 26, cone = keep(new T.CylinderGeometry(1.1, G.r, H, 40, 1, true)), ct = keep(tex(canvas(4, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,248,214,.05)'); q.addColorStop(.6, 'rgba(255,244,196,.32)'); q.addColorStop(1, 'rgba(255,240,170,.62)'); c.fillStyle = q; c.fillRect(0, 0, w, h); })));
  const beam = new T.Mesh(cone, keep(new T.MeshBasicMaterial({ map: ct, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, opacity: .55, fog: false }))); beam.position.set(G.x, G.y + H / 2 + .03, G.z); beam.renderOrder = 3; g.add(beam);
  const halo = new T.Mesh(keep(new T.RingGeometry(G.r - .1, G.r + .14, 48)), keep(new T.MeshBasicMaterial({ color: '#fff6c8', transparent: true, opacity: .9, depthWrite: false }))); halo.rotation.x = -Math.PI / 2; halo.position.set(G.x, G.y + .045, G.z); g.add(halo);
  // the coach's corner: a tall chair, a mug of tea and the biscuits
  const cc = new T.Group(); cc.position.set(3.2, 0, -N.W / 2 - 2.5); g.add(cc); const wood = '#c98a45', dk = '#7d4c20';
  const bits = [[rbox(4.4, .5, 2.8, .08), dk, M(0, -.27, 0)], ...[[-.45, -.45], [-.45, .45], [.45, -.45], [.45, .45]].map(q => [new T.BoxGeometry(.09, 2.3, .09), wood, M(-1.1 + q[0], 1.13, q[1], q[1] * .16, 0, -q[0] * .16)]), ...[.5, 1, 1.5].map(y => [new T.BoxGeometry(.08, .08, .95), wood, M(-.64, y, 0)]), [rbox(.95, .1, .95, .04), wood, M(-1.1, 2.28, 0)], [rbox(.1, .85, .9, .04), wood, M(-1.54, 2.72, 0)], [rbox(.7, .06, .08, .02), wood, M(-1.15, 2.62, .46)], [rbox(.7, .06, .08, .02), wood, M(-1.15, 2.62, -.46)],
    [rbox(1.3, .08, .9, .03), '#f3efe2', M(1.05, .95, 0)], ...[[-.55, -.35], [-.55, .35], [.55, -.35], [.55, .35]].map(q => [new T.BoxGeometry(.06, .95, .06), '#5a646a', M(1.05 + q[0], .47, q[1])]), [cyl(.13, .11, .26, 14), '#f7f7f2', M(1.45, 1.12, .2)], [cyl(.11, .11, .02, 14), '#8a4f22', M(1.45, 1.25, .2)], [new T.TorusGeometry(.08, .022, 6, 12), '#f7f7f2', M(1.59, 1.12, .2)],
    [cyl(.15, .15, .74, 16), '#d9382b', M(.9, 1.15, .05, Math.PI / 2, 0, .5)], [cyl(.152, .152, .3, 16), '#fbf3d8', M(.9, 1.15, .05, Math.PI / 2, 0, .5)], ...[0, 1, 2, 3].map(i => [cyl(.14, .14, .035, 14), i % 2 ? '#d99a4e' : '#cf8c3e', M(1.28 + (i % 2) * .02, 1.01 + i * .037, -.24)])];
  const corner = mesh(join(bits), keep(new T.MeshStandardMaterial({ vertexColors: true, roughness: .6 })), true); corner.position.copy(cc.position); cc.removeFromParent();
  return { group: g, tick(t) { for (const [k, m] of mv) k.position.z = m.zc + m.amp * Math.sin(m.w * t + m.ph); beam.material.opacity = .5 + Math.sin(t * 2.2) * .06; halo.scale.setScalar(1 + Math.sin(t * 2.2) * .012); }, dispose() { g.removeFromParent(); D.forEach(o => o.dispose()); } };
}
function buildHall(scene) {
  const t = tex(hallTexture()); t.wrapS = T.RepeatWrapping; const g = new T.CylinderGeometry(74, 74, 92, 40, 1, true), m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false })); t.repeat.set(2, 1); m.position.set(20, 1, 0); scene.add(m);
  const lid = new T.Mesh(new T.CircleGeometry(74, 40), new T.MeshBasicMaterial({ color: '#061c18', fog: false })); lid.rotation.x = -Math.PI / 2; lid.position.set(20, -44, 0); scene.add(lid);
  const r = []; for (let i = 0; i < 5; i++) r.push([cyl(.1, .1, 40, 7), '#d8b98a', M(6 + i * 2.6, 18, -24 - (i % 2) * 2)], [ball(.24, 8, 6), '#b8935f', M(6 + i * 2.6, -2, -24 - (i % 2) * 2)]);
  scene.add(new T.Mesh(join(r), new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 })));
}

/* ---------- bits that fly about ---------- */
class Bits {
  constructor(scene, n) { this.n = n; this.k = 0; this.a = Array.from({ length: n }, () => ({ l: 0 })); this.m = new T.InstancedMesh(new T.PlaneGeometry(.2, .12), new T.MeshBasicMaterial({ side: T.DoubleSide }), n); this.m.frustumCulled = false; this.m.count = n; for (let i = 0; i < n; i++) { this.m.setMatrixAt(i, HIDE); this.m.setColorAt(i, C('#fff')); } scene.add(this.m);
    this.pn = 60; this.pk = 0; this.pa = Array.from({ length: this.pn }, () => ({ l: 0 })); this.pm = new T.InstancedMesh(new T.SphereGeometry(.22, 8, 6), new T.MeshBasicMaterial({ color: '#fff8e8', transparent: true, opacity: .55, depthWrite: false }), this.pn); this.pm.frustumCulled = false; for (let i = 0; i < this.pn; i++) this.pm.setMatrixAt(i, HIDE); scene.add(this.pm);
    this.tn = 90; this.tk = [0, 0]; this.ta = [0, 1].map(() => Array.from({ length: this.tn }, () => ({ l: 0 })));
    const dots = [[.09, .07], [-.09, .07], [.09, -.08], [-.09, -.08], [0, 0]].map(q => [cyl(.028, .028, .09, 6), '#8f561a', M(q[0], q[1], 0, Math.PI / 2)]);
    this.tm = [join([[cyl(.2, .2, .075, 16), '#dd9f54', M(0, 0, 0, Math.PI / 2)], ...dots]), join([[rbox(.24, .34, .05, .03), '#e0281e'], [rbox(.17, .03, .06, .01), '#ff9a90', M(0, .1, 0)]])].map(g => { const m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ vertexColors: true, fog: false }), this.tn); m.frustumCulled = false; m.renderOrder = 4; for (let i = 0; i < this.tn; i++) m.setMatrixAt(i, HIDE); scene.add(m); return m; }); }
  burst(x, y, z, n, up) { const K = ['#e8402f', '#f5b81f', '#2f7be0', '#2fae5e', '#fffdf4']; for (let i = 0; i < n; i++) { const o = this.a[this.k]; const a = Math.random() * 6.28, s = 1.4 + Math.random() * 3.2; o.x = x; o.y = y; o.z = z; o.vx = Math.cos(a) * s; o.vz = Math.sin(a) * s; o.vy = (up || 5) * (.6 + Math.random() * .7); o.l = 1.5 + Math.random(); o.r = Math.random() * 6; this.m.setColorAt(this.k, C(K[i % 5])); this.k = (this.k + 1) % this.n; } this.m.instanceColor.needsUpdate = true; }
  // kind 0: a biscuit, kind 1: a red card
  treat(kind, x, y, z) { const k = this.tk[kind]; const o = this.ta[kind][k]; o.x = x; o.y = y; o.z = z; o.l = .8; o.r = Math.random() * 6; this.tk[kind] = (k + 1) % this.tn; }
  puff(x, y, z, s) { const o = this.pa[this.pk]; o.x = x; o.y = y; o.z = z; o.l = .45; o.s = s || 1; this.pk = (this.pk + 1) % this.pn; }
  tick(dt, cam) {
    if (cam) for (let q = 0; q < 2; q++) { const m = this.tm[q], a = this.ta[q]; for (let i = 0; i < this.tn; i++) { const o = a[i]; if (o.l <= 0) continue; o.l -= dt; if (o.l <= 0) { m.setMatrixAt(i, HIDE); continue; } const u = 1 - o.l / .8; _m.compose(_p.set(o.x, o.y + u * 1.25, o.z), _q.copy(cam.quaternion).multiply(_q2.setFromEuler(_e.set(0, 0, Math.sin(o.r + u * 5) * .35))), _s.setScalar(Math.min(1, u * 6) * (u > .7 ? (1 - u) / .3 : 1) * 1.25)); m.setMatrixAt(i, _m); } m.instanceMatrix.needsUpdate = true; }
    for (let i = 0; i < this.n; i++) { const o = this.a[i]; if (o.l <= 0) continue; o.l -= dt; if (o.l <= 0) { this.m.setMatrixAt(i, HIDE); continue; } o.vy -= 9 * dt; const d = 1 - 1.6 * dt; o.vx *= d; o.vz *= d; if (o.vy < -2.4) o.vy = -2.4; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.r += dt * 9; _m.compose(_p.set(o.x, o.y, o.z), _q.setFromEuler(_e.set(o.r, o.r * .7, o.r * 1.3)), _s.setScalar(Math.min(1, o.l * 2))); this.m.setMatrixAt(i, _m); } this.m.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < this.pn; i++) { const o = this.pa[i]; if (o.l <= 0) continue; o.l -= dt; if (o.l <= 0) { this.pm.setMatrixAt(i, HIDE); continue; } const u = 1 - o.l / .45; _m.compose(_p.set(o.x, o.y + u * .4, o.z), _q.identity(), _s.setScalar(o.s * (.5 + u * 1.3) * (1 - u * .5))); this.pm.setMatrixAt(i, _m); } this.pm.instanceMatrix.needsUpdate = true; }
}

/* ---------- mods: a character is a list of shapes in a file. Anything odd in the file is trimmed, never trusted. ---------- */
const num = (v, lo, hi, d) => typeof v === 'number' && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d, hex = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v : d, three = (v, lo, hi, d) => [0, 1, 2].map(i => num(Array.isArray(v) ? v[i] : undefined, lo, hi, d));
function addCharacter(def, pack) {
  if (!def || !/^[a-z0-9]{2,24}$/i.test(def.id || '')) return false; const id = pack.id + '.' + def.id.toLowerCase(), z = three(def.size, .6, 2.4, 1), list = (Array.isArray(def.shapes) ? def.shapes : []).slice(0, 60), e = def.eyes || {};
  N.BODIES[id] = { name: String(def.name || def.id).slice(0, 26), many: def.many ? String(def.many).slice(0, 28) : undefined, hx: z[0] / 2, hy: z[1] / 2, hz: z[2] / 2, pw: num(def.power, .7, 1.3, 1), pack: pack.name };
  LOOK[id] = () => {
    const paint = [], trim = []; for (const q of list) {
      const s = Array.isArray(q.size) ? q.size : [], a = num(s[0], .01, 3, .2), b = num(s[1], .01, 3, .2), c = num(s[2], .01, 3, .2);
      const g = q.shape === 'box' ? rbox(a, b, c, num(q.soft, 0, .5, .04)) : q.shape === 'tube' ? cyl(a, b, c, 18) : q.shape === 'cone' ? new T.ConeGeometry(a, b, 14) : q.shape === 'ring' ? new T.TorusGeometry(a, b, 8, 20) : ball(a);
      const p = three(q.at, -3, 3, 0), t = three(q.turn, -360, 360, 0).map(v => v * Math.PI / 180), k = three(q.stretch, .05, 5, 1), own = q.colour === 'own'; (own ? paint : trim).push([g, own ? WHITE : hex(q.colour, '#cccccc'), M(p[0], p[1], p[2], t[0], t[1], t[2], k[0], k[1], k[2])]);
    }
    if (!paint.length) paint.push([ball(.05), WHITE]); if (!trim.length) trim.push([ball(.02), '#cccccc']);
    const at = Array.isArray(e.at) ? e.at : [], tints = (Array.isArray(def.colours) ? def.colours : []).filter(v => hex(v)).slice(0, 12); return { tints: tints.length ? tints : ['#ffffff'], paint, trim, eyes: [num(at[0], -2, 2, z[0] / 2), num(at[1], -2, 2, 0), num(e.gap, .02, 1, .16), num(e.size, .05, .5, .15)] };
  };
  return true;
}
async function loadMod(folder) { const r = await fetch('mods/' + folder + '/mod.json'); if (!r.ok) throw new Error('no such mod'); const m = await r.json(), pack = { id: folder, name: String(m.name || folder).slice(0, 40) }; return (Array.isArray(m.characters) ? m.characters : []).slice(0, 40).filter(c => addCharacter(c, pack)).length; }

root.ART = { loadMod, addCharacter, CrowdView, buildCourse, buildHall, Bits, LOOK, rbox, join, tex, canvas };
})(typeof globalThis !== 'undefined' ? globalThis : self);
