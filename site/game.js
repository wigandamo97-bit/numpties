/* NUMPTIES game: the whiteboard, practice, the big go and the reports. */
(function () {
'use strict';
const $ = (id) => document.getElementById(id), N = window.NUMP, W = window.WORDS, CROWD = 60, GENS = 200, POP = 64;
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const pick = (a) => a[Math.floor(Math.random() * a.length)], cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- lessons ---------- */
const LEVELS = [
  { id: 'first', name: 'First lesson', segs: ['flat'], back: true, noun: 'light', blurb: 'Drive to the light and stop there.', say: 'You’re the coach. They’ll do anything for a biscuit. Press Practise and see what happens.', body: 'car', parts: ['wheels'], start: [{ side: 'do', what: 'closer', when: 'any', amt: 2, text: 'go to the light', fixed: true }] },
  { id: 'wall', name: 'The wall', segs: ['low'], noun: 'wall', blurb: 'Over it, round it, whatever works.', say: "There's a wall in the way. They don't know what a wall is.", body: 'car', parts: ['wheels', 'rockets'] },
  { id: 'gap', name: 'Mind the gap', segs: ['gap'], noun: 'gap', blurb: 'A hole in the floor, and one narrow bridge.', say: 'Big hole in the floor. Narrow bridge round the side. Good luck.' },
  { id: 'up', name: 'Upstairs', segs: ['up'], noun: 'stairs', blurb: "The light's on the next floor up.", say: "The light's upstairs. There is a staircase, if anyone spots it." },
  { id: 'hole', name: 'The letterbox', segs: ['hole'], noun: 'wall', blurb: 'A tall wall with a hole halfway up.', say: 'One hole, halfway up a very tall wall. Or squeeze round the side.' },
  { id: 'sweep', name: 'Sweepers', segs: ['sweep'], noun: 'sweepers', blurb: 'Two big rollers that never stop.', say: "Two rollers, back and forth, all day. Timing isn't their strong point." },
  { id: 'both', name: 'Sports day', segs: ['low', 'gap'], noun: 'obstacles', blurb: 'A wall and then a gap, one after the other.', say: 'A wall, then a gap. Everything they know, in one go.' },
];
const NOUN = { flat: 'light', low: 'wall', tall: 'wall', gap: 'gap', hole: 'wall', door: 'doorway', up: 'stairs', tunnel: 'tunnel', sweep: 'sweepers' };
const GOALS = N.GOALS;
const GOALTIP = { park: 'Get into the light and stay in it.', flips: 'Three somersaults, then land the right way up.', air: 'Off the ground for five seconds without a break.', sky: 'Four metres up, then come back and park in the light.', dizzy: 'Spin round three times, then park in the light.', upside: 'In the light, on your back or on your side. Anything but the right way up.' };

/* ---------- ideas to tap. Not all of them are good ideas. ---------- */
// the trick goals in Go wild get their own ideas first
const GOALIDEAS = { flips: [['do', 'do a backflip'], ['do', 'land nicely']], air: [['do', 'stay in the air'], ['dont', 'touch the floor']], sky: [['do', 'touch the sky'], ['do', 'stop when you get to the light']], dizzy: [['do', 'get dizzy'], ['do', 'stop when you get to the light']], upside: [['do', 'end up on your back near the light'], ['do', 'stop when you get to the light']] };
const IDEAS = [['do', 'go to the light'], ['do', 'stop when you get to the light'], ['dont', 'go backwards'], ['dont', 'go round and round the light'], ['dont', 'fall off'], ['do', 'go up near the {o}', 1], ['do', 'go round the side', 1], ['dont', 'touch the wall', 1], ['do', 'get past the {o}', 1], ['dont', 'hang about on this side', 1], ['dont', 'go too high'],
  ['do', 'touch the floor near the light'], ['dont', 'stand still'], ['do', 'land nicely'], ['do', 'go as fast as you can'], ['do', 'do a backflip'], ['do', 'spin like a ballerina'], ['dont', 'end up on your back'], ['do', 'go through the hole', 1], ['do', 'smash into the wall', 1], ['do', 'pretend the floor is lava'], ['do', 'bounce like a frog'], ['do', 'look at the light'], ['dont', 'take ages']];

/* ---------- what we remember between visits ---------- */
const KEY = 'numpties.v1';
let mem = { done: {}, boards: {}, sound: true, body: 'car', parts: ['wheels'], lv: 'first', wild: { segs: ['low', 'gap'], goal: 'park', back: false }, seen: false };
try { Object.assign(mem, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* no storage here, play on */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* fine */ } };

/* ---------- state ---------- */
const G = { mode: 'idle', level: null, L: null, build: null, rules: [], goal: 'park', mean: null, gens: 0, practices: 0, clip: 0, speed: 1 };
let crowd = null, view = null, course = null, coach = null;

/* ---------- 3D ---------- */
const T = window.THREE; let ren = null, scene, cam, sun, bits, dead3d = false;
const eye = { az: .5, el: .42, d: 26, uaz: 0, uel: 0, uz: 1, x: 8, y: 1, z: 0 };
function boot3d() {
  try { ren = new T.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { dead3d = true; return; }
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  scene = new T.Scene(); scene.background = new T.Color('#0d342b'); scene.fog = new T.Fog('#0b2c25', 46, 120);
  cam = new T.PerspectiveCamera(42, 1, .5, 260);
  scene.add(new T.HemisphereLight('#fff6df', '#3c5a4c', 1.55)); sun = new T.DirectionalLight('#fff1d2', 2.5); sun.position.set(-14, 30, 16); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; const s = sun.shadow.camera; s.left = -34; s.right = 34; s.top = 24; s.bottom = -24; s.near = 4; s.far = 80; scene.add(sun, sun.target);
  ART.buildHall(scene); bits = new ART.Bits(scene, 420);
  new ResizeObserver(size).observe($('stage')); size(); hands();
}
function size() { const r = $('stage').getBoundingClientRect(); if (!r.width || !ren) return; ren.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); }
function hands() {                                       // drag to look round, pinch or wheel to zoom
  const v = $('view'), P = new Map(); let gap = 0;
  v.addEventListener('pointerdown', e => { v.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; });
  v.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; P.set(e.pointerId, [e.clientX, e.clientY]);
    if (P.size === 1) { eye.uaz -= dx * .006; eye.uel = Math.max(-.36, Math.min(.85, eye.uel + dy * .005)); } else { const q = [...P.values()], d = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); if (gap) eye.uz = Math.max(.35, Math.min(1.7, eye.uz * gap / d)); gap = d; } });
  const up = e => { P.delete(e.pointerId); gap = 0; }; v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
  v.addEventListener('wheel', e => { e.preventDefault(); eye.uz = Math.max(.35, Math.min(1.7, eye.uz * Math.exp(e.deltaY * .001))); }, { passive: false });
  v.addEventListener('dblclick', () => { eye.uaz = eye.uel = 0; eye.uz = 1; });
}
function look(dt) {
  const tall = cam.aspect < 1.05, L = G.L; let sx = 0, sy = 0, k = 0, far = 0;
  for (let i = 0; i < CROWD; i++) if (crowd.alive[i] && !crowd.home[i]) { sx += crowd.px[i]; sy += Math.min(crowd.py[i], 16); k++; if (crowd.px[i] > far) far = crowd.px[i]; }
  let tx = k ? sx / k * .6 + far * .4 : L.goal.x, ty = k ? sy / k : L.goal.y; const homes = crowd.home.reduce((a, b) => a + b, 0); if (homes > CROWD * .3) tx = tx * .6 + L.goal.x * .4;
  if (G.mode === 'idle') { tx = tall ? 8.5 : 9.5; ty = .4; }
  tx = Math.max(7.5, Math.min(L.goal.x - 1, tx + (tall ? 4 : 2.6))); const f = 1 - Math.exp(-dt * 1.9); eye.x += (tx - eye.x) * f; eye.y += (Math.max(.6, ty * .75 + (tall ? 0 : .3)) - eye.y) * f;
  const az = (tall ? 1.02 : .56) + eye.uaz + (still ? 0 : Math.sin(performance.now() / 9000) * .035), el = Math.max(.06, Math.min(1.45, (tall ? .52 : .4) + eye.uel)), d = (tall ? 28 : cam.aspect > 2.2 ? 18.5 : cam.aspect > 1.7 ? 22 : 27) * eye.uz + Math.max(0, ty - 3) * .9;
  cam.position.set(eye.x - Math.sin(az) * Math.cos(el) * d, eye.y + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d); cam.lookAt(eye.x + (tall ? 1.5 : 1), eye.y + (tall ? -.6 : -.2), 0);
  sun.position.set(eye.x - 14, 30, 16); sun.target.position.set(eye.x, 0, 0);
}

/* ---------- sound: tiny, made on the spot ---------- */
let AC = null; const quiet = () => !mem.sound;
function wake() { if (!AC && !quiet()) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { mem.sound = false; } if (AC && AC.state === 'suspended') AC.resume().catch(() => {}); }
function beep(f, t, o) { if (!AC || quiet()) return; o = o || {}; const n = AC.currentTime + (o.at || 0), a = AC.createOscillator(), g = AC.createGain(); a.type = o.type || 'sine'; a.frequency.setValueAtTime(f, n); if (o.to) a.frequency.exponentialRampToValueAtTime(o.to, n + t); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(o.v || .07, n + .008); g.gain.exponentialRampToValueAtTime(.0004, n + t); a.connect(g).connect(AC.destination); a.start(n); a.stop(n + t + .03); }
function hiss(t, f, v, at) { if (!AC || quiet()) return; const n = AC.currentTime + (at || 0), l = Math.floor(AC.sampleRate * t), b = AC.createBuffer(1, l, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < l; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / l); const s = AC.createBufferSource(), q = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 1.1; g.gain.value = v; s.connect(q).connect(g).connect(AC.destination); s.start(n); }
const sfx = { nib() { hiss(.035, 2500 + Math.random() * 600, .06); }, crunch() { hiss(.05, 2600, .22); hiss(.06, 1900, .2, .07); hiss(.05, 2300, .15, .15); }, whistle() { beep(2350, .09, { type: 'square', v: .022 }); beep(2500, .26, { type: 'square', v: .022, at: .1, to: 2380 }); }, pen() { hiss(.09, 3400, .07); }, pop(k) { beep(420 + (k % 12) * 42, .11, { to: 860 + (k % 12) * 60, v: .06, type: 'triangle' }); }, fall() { beep(760, .55, { to: 150, v: .022, type: 'triangle' }); }, thud() { hiss(.11, 190, .32); }, win() { [523, 659, 784, 1047].forEach((f, i) => beep(f, .28, { at: i * .11, v: .06, type: 'triangle' })); hiss(1.1, 1500, .06, .25); }, rub() { hiss(.16, 1200, .09); } };

/* ---------- the board ---------- */
const BISCUIT = '<svg viewBox="0 0 24 24" class="C"><circle cx="12" cy="12" r="10" fill="#d99a4e"/><circle cx="12" cy="12" r="10" fill="none" stroke="#a86a26" stroke-width="1.6" stroke-dasharray="2.6 1.7"/><g fill="#a86a26"><circle cx="8.6" cy="8.8" r="1.15"/><circle cx="15.4" cy="8.8" r="1.15"/><circle cx="12" cy="12.4" r="1.15"/><circle cx="8.6" cy="15.8" r="1.15"/><circle cx="15.4" cy="15.8" r="1.15"/></g></svg>';
const CARD = '<svg viewBox="0 0 24 24" class="C"><g transform="rotate(9 12 12)"><rect x="5.6" y="2.6" width="12.8" height="18.4" rx="2.2" fill="#c22a22"/><path d="M8 5.2h4.4" stroke="#f08a80" stroke-width="1.7" stroke-linecap="round"/></g></svg>';
const AMTS = { do: ['', 'a crumb', 'a biscuit', 'the packet'], dont: ['', 'a tut', 'a telling-off', 'a big row'] };
const WHENS = [['any', 'always'], ['nearwall', 'near the {o}'], ['before', 'on this side'], ['after', 'once past it'], ['nearlight', 'near the light'], ['farlight', 'on the way'], ['inair', 'in the air'], ['onground', 'on the ground'], ['highup', 'very high up']];
const noun = () => (G.level && G.level.noun) || 'wall', say = (s) => { $('line').textContent = s; };
const fill = (s) => s.replace(/\{o\}/g, noun() === 'light' ? 'wall' : noun());
function drawBoard() {
  for (const side of ['do', 'dont']) {
    const ul = $(side === 'do' ? 'dos' : 'donts'), mine = G.rules.filter(r => r.side === side); ul.textContent = '';
    for (const r of mine) {
      const li = make('li', 'rule' + (r.fixed ? ' fixed' : '')); if (r.shown) li.style.animation = 'none'; r.shown = true;
      li.append(make('p', '', side === 'dont' ? r.text.replace(/^\s*(please )?(do ?n['’]?o?t|dont|don['’]t|do not|never|(stop|quit)(?= \w+ing\b))\s+/i, '') : r.text)); li.append(make('small', '', (side === 'do' ? 'A biscuit for ' : 'Told off for ') + W.heard(r, noun() === 'light' ? 'wall' : noun()) + '.'));
      const c = make('div', 'ctl'), a = make('button', 'amt'), w = make('select', 'when'), x = make('button', 'x', '×');
      a.type = 'button'; a.innerHTML = [1, 2, 3].map(k => (side === 'do' ? BISCUIT : CARD).replace('"C"', k <= r.amt ? '"yes"' : '"no"')).join(''); a.setAttribute('aria-label', 'How much: ' + AMTS[side][r.amt] + '. Tap to change.'); a.title = cap(AMTS[side][r.amt]);
      a.onclick = () => { r.amt = r.amt % 3 + 1; side === 'do' ? sfx.crunch() : sfx.whistle(); drawBoard(); changed(); };
      for (const [k, t] of WHENS) { const o = make('option', '', fill(t)); o.value = k; w.append(o); } w.value = r.when; w.setAttribute('aria-label', 'When it counts'); w.onchange = () => { r.when = w.value; drawBoard(); changed(); };
      x.type = 'button'; x.setAttribute('aria-label', 'Rub out: ' + r.text); x.onclick = () => { G.rules.splice(G.rules.indexOf(r), 1); sfx.rub(); drawBoard(); changed(); };
      c.append(a, w); li.append(c, x); ul.append(li);
    }
    if (!mine.length) ul.append(make('li', 'none', side === 'do' ? 'What should they get a biscuit for?' : 'What should they get told off for?'));
  }
  buttons();
}
const MAX = 4;
function addRules(list) {
  let added = 0, full = null;
  for (const r of list) {
    const same = G.rules.find(q => q.what === r.what && q.when === r.when && q.side === r.side); if (same) { if (!same.fixed) same.text = r.text; same.amt = Math.max(same.amt, r.amt); same.shown = false; added++; continue; }
    if (G.rules.filter(q => q.side === r.side).length >= MAX) { full = r.side; continue; } G.rules.push(Object.assign({ shown: false }, r)); added++;
  }
  if (added) { sfx.pen(); drawBoard(); changed(); } return full;
}
function changed() { mem.boards[G.level.id] = G.rules.map(({ side, what, when, amt, text, fixed }) => ({ side, what, when, amt, text, fixed })); save(); }
const hear = (t, ok) => { const h = $('hear'); h.textContent = t; h.className = ok ? 'ok' : ''; };
async function tellThem(side) {
  const i = $('words'), t = i.value.trim(); wake(); if (!t) { i.focus(); hear('Write something first. Anything. They won’t judge you.'); return; }
  const ctx = { flat: noun() === 'light' }; let r = W.read(t, side, ctx), rules = r.rules; const auto = rules.length && side === 'do' && rules.every(q => q.side === 'dont');
  if (!rules.length) { rules = await askClaude(t, side); if (!rules) return; }
  const full = addRules(rules); i.value = ''; const P = G.build.P, flat = noun() === 'light';
  const cant = rules.some(q => q.side === 'do' && ['high', 'air', 'jump', 'flip'].includes(q.what)) && P.wheels && !(P.rockets || P.wings || P.balloon || P.springs || P.legs) ? 'They’d love to, but wheels can’t leave the floor. Tap their name at the top to strap something else on.'
    : flat && rules.some(q => ['crash', 'opening', 'round', 'past', 'before'].includes(q.what)) ? 'There’s nothing in the way on this one, so that rule won’t do much.'
    : r.missed && r.missed.length && rules.length ? 'They got part of that. The rest went over their heads.' : '';
  if (full) hear(full === 'do' ? 'They can only hold four Dos in their heads. Rub one out first.' : 'They can only hold four Don’ts in their heads. Rub one out first.');
  else hear(cant || (auto ? 'That sounded like a Don’t, so it’s gone on that side.' : rules.every(q => q.side === 'do') && side === 'dont' ? 'That’s really a Do, so it’s gone on that side.' : ''), !cant);
}

/* odd sentences go to Claude, if this page is allowed to ask */
let ask = null, mic = null;
if (window.claude && claude.use) { claude.use('sample').then(s => { ask = s; }).catch(() => {}); claude.use('dictation').then(d => { if (!d) return; mic = d; $('mic').hidden = false; let base = ''; d.onPartial(({ text }) => { $('words').value = (base + ' ' + text).trim(); }); d.onFinal(({ text }) => { base = (base + ' ' + text).trim(); $('words').value = base; }); d.onState(({ state }) => { $('mic').classList.toggle('on', state === 'listening'); if (state === 'idle') base = ''; }); }).catch(() => {}); }
$('mic').onclick = () => { if (!mic) return; if ($('mic').classList.contains('on')) mic.stop(); else mic.start().catch(e => { if (e && e.code === 'not_granted') $('mic').hidden = true; }); };
const MENU = { closer: 'moving closer to the light', away: 'moving away from the light', inlight: 'each separate visit into the light', high: 'being high up', air: 'being off the ground', ground: 'touching the floor', fast: 'going fast', still: 'standing still', flip: 'somersaulting', twirl: 'spinning round and round', upright: 'being the right way up', toppled: 'being on its back or side', side: 'being tipped on its side', crash: 'touching a wall', fall: 'falling off the edge', jump: 'each jump', land: 'a soft landing', parts: 'using its rockets, wings, springs and so on', time: 'every second that passes', edge: 'being near an edge', past: 'being past the obstacle', before: 'being on the near side of the obstacle', face: 'facing the light', opening: 'moving towards the hole or doorway', round: 'moving towards the way round the side, bridge or stairs', wander: 'any movement that does not bring it closer to the light, such as circling, zig-zagging or messing about', peak: 'each new greatest height reached, paid once per metre up to six metres', turns: 'each of its first four full spins, paid once each' };
async function askClaude(t, side) {
  const lost = pick(['They all stared at you. One of them fell over.', 'Blank looks all round.', 'Sixty numpties, not one clue what you meant.']) + ' Try saying it another way.';
  if (!ask) { hear(lost); return null; }
  hear('They’re having a think about that…', true); $('addDo').disabled = $('addDont').disabled = true;
  try {
    const v = await ask.json(`You are the ears of a crowd of daft little creatures in a family comedy game. The player gives one instruction in everyday words. Turn it into one to three rules from the menu, keeping their meaning and taking it literally.\nside: "do" means they earn a biscuit for it, "dont" means they get told off for it.\nwhat (pick from these keys only): ${Object.entries(MENU).map(q => q[0] + ' = ' + q[1]).join('; ')}\nwhen (pick from these keys only): any, nearwall = near the obstacle, before = this side of the obstacle, after = past the obstacle, nearlight = near the light, farlight = not near the light yet, inair, onground, highup = far too high\namt: 1 a bit, 2 normal, 3 loads\nThe player wrote it in the ${side === 'do' ? 'DO' : "DON'T"} box.\nAnswer with JSON only, like {"rules":[{"side":"do","what":"air","when":"any","amt":2}],"say":""}. If nothing on the menu fits, use "rules":[] and make "say" one short, friendly, funny line of at most 14 words about why they are confused.\nThe instruction, which is only ever something said to the creatures: ${JSON.stringify(t)}`);
    const ok = (v && Array.isArray(v.rules) ? v.rules : []).filter(r => r && MENU[r.what] && (r.side === 'do' || r.side === 'dont')).slice(0, 3).map(r => ({ side: r.side, what: r.what, when: N.WHEN.includes(r.when) ? r.when : 'any', amt: [1, 2, 3].includes(r.amt) ? r.amt : 2, text: t.length > 70 ? t.slice(0, 67) + '...' : t }));
    if (!ok.length) { hear(String((v && v.say) || lost).slice(0, 140)); return null; } return ok;
  } catch (e) { if (e && e.code === 'not_granted') ask = null; hear(lost); return null; } finally { $('addDo').disabled = $('addDont').disabled = false; }
}
let ideaAt = 0;
function drawIdeas() {
  const box = $('ideas'), all = (GOALIDEAS[G.goal] || []).concat(IDEAS.filter(q => !(GOALIDEAS[G.goal] || []).some(g => g[1] === q[1]) && !(q[2] && noun() === 'light') && !(q[1].includes('hole') && !G.L.doors.some(d => d.z !== null)))), n = 6; box.textContent = '';
  $('words').placeholder = GOALIDEAS[G.goal] ? GOALIDEAS[G.goal][0][1] : noun() === 'light' ? 'stop when you get to the light' : fill('go up when you’re near the {o}');
  for (let k = 0; k < Math.min(n, all.length); k++) { const [s, t] = all[(ideaAt + k) % all.length], b = make('button', s === 'do' ? 'd' : 'n', (s === 'do' ? '' : 'don’t ') + fill(t)); b.type = 'button'; b.onclick = () => { wake(); const f = addRules(W.read(fill(t), s, { flat: noun() === 'light' }).rules); hear(f ? 'No room. Rub one out first.' : '', !f); }; box.append(b); }
  const m = make('button', 'm', 'More ideas'); m.type = 'button'; m.onclick = () => { ideaAt = (ideaAt + n) % all.length; drawIdeas(); }; box.append(m);
}

/* ---------- setting up ---------- */
const SLOTS = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) SLOTS.push([9.9 - r * 1.62, -7.3 + c * 1.62]);
function setCourse(level) {
  G.level = level; G.L = N.makeLevel(level.segs, { back: level.back }); G.goal = level.goal || 'park'; if (course) course.dispose(); if (!dead3d) { course = ART.buildCourse(G.L); scene.add(course.group); }
  mem.lv = level.id; save(); G.rules = (mem.boards[level.id] || level.start || []).map(r => Object.assign({}, r, { shown: false }));
  $('tLevel').textContent = level.name; $('goal').textContent = GOALS[G.goal].name; $('need').textContent = CROWD / 2 + ' of ' + CROWD + ' to pass'; $('report').hidden = true; ideaAt = 0; eye.uaz = eye.uel = 0; eye.uz = 1;
  forget(); drawBoard(); drawIdeas(); hear(''); say(level.say || GOALTIP[G.goal]);
}
function setBuild(body, parts) {
  mem.body = body; mem.parts = parts; save(); G.build = N.makeBuild(body, parts); const p = parts.map(k => N.PARTS[k].name.toLowerCase().replace(/([^s])$/, '$1s')), b = N.BODIES[body].many || N.BODIES[body].name + 's'; $('tBuild').textContent = b + (p.length ? ' with ' + (p.length > 1 ? p.slice(0, -1).join(', ') + ' and ' + p[p.length - 1] : p[0]) : ', no help');
  if (view) view.dispose(); if (!dead3d) view = new ART.CrowdView(G.build, CROWD, scene); if (G.L) forget();
}
function forget() { stopPractice(); G.mean = new Float32Array(N.NP); G.gens = 0; G.practices = 0; G.ruleKey = ''; G.sameFails = 0; G.stale = 0; G.tried = []; G.lastFell = 0; lineUp(); buttons(); }
function lineUp() { crowd = new N.Crowd(CROWD, G.L, G.build); crowd.start(Math.random() * 1e9 | 0, SLOTS); if (view) view.reset(); G.mode = 'idle'; G.acc = 0; tally(); $('clock').hidden = true; }
const quirk = () => .045 + .17 * Math.exp(-G.gens / 45);
function tally() { let h = 0; for (let i = 0; i < CROWD; i++) h += crowd.home[i]; $('sHome').textContent = h; $('sOf').textContent = 'of ' + CROWD + ' home'; return h; }
function buttons() {
  const p = $('practise'), busy = G.mode === 'practice'; p.textContent = busy ? 'Stop' : G.practices ? 'Practise again' : 'Practise'; $('watch').textContent = G.mode === 'go' ? 'Stop' : 'Watch them try'; $('watch').disabled = busy; $('wipe').hidden = !G.practices;
}

/* ---------- the big go: everyone for real ---------- */
let seen = null;
function bigGo() {
  crowd = new N.Crowd(CROWD, G.L, G.build); N.giveBrains(crowd, G.mean, quirk(), Math.random() * 1e6 | 0); crowd.start(Math.random() * 1e9 | 0, SLOTS); if (view) view.reset(); G.mode = 'go'; G.acc = 0; G.speed = 1; G.hold = .7; $('clock').hidden = true; $('report').hidden = true; newPay(); seen = { home: new Uint8Array(CROWD), fell: new Uint8Array(CROWD), pops: 0, falls: 0 }; tally(); buttons();
  say(G.practices ? 'Right then. Let’s see it.' : pick(['No practice at all. This should be good.', 'They have never done this before. You can tell.']));
  $('stage').scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
}
let R = [], paid = null;                                 // the crowd's actual earnings, shown as they happen
function newPay() { R = N.compileRules(G.rules); paid = { f: new Float64Array(CROWD), up: new Float64Array(CROWD), dn: new Float64Array(CROWD) }; }
function pay() {
  if (!bits || !paid) return; const c = crowd; let n = 0;
  for (let i = 0; i < CROWD; i++) {
    const d = c.fit[i] - paid.f[i]; if (!d) continue; paid.f[i] = c.fit[i]; if (d > 0) paid.up[i] += d; else paid.dn[i] -= d;
    if (paid.up[i] >= 1.1) { paid.up[i] = 0; if (n++ < 14) bits.treat(0, c.px[i], c.py[i] + G.build.hy + .35, c.pz[i]); if (Math.random() < .035) sfx.nib(); }
    if (paid.dn[i] >= 1.1) { paid.dn[i] = 0; if (n++ < 14) bits.treat(1, c.px[i], Math.max(c.py[i], -1.5) + G.build.hy + .35, c.pz[i]); }
  }
}
function goTick() {
  const c = crowd, done = GOALS[G.goal].done; c.step(R); if (c.tick % N.CTRL === 0) pay();
  if (c.tick % N.CTRL === 0) for (let i = 0; i < CROWD; i++) if (c.alive[i] && !c.home[i] && done(c, i)) { c.home[i] = 1; c.homeT[i] = c.t; }
  for (let i = 0; i < CROWD; i++) {
    if (c.home[i] && !seen.home[i]) { seen.home[i] = 1; sfx.pop(seen.pops++); if (bits) bits.burst(c.px[i], c.py[i] + .8, c.pz[i], still ? 0 : 9, 4.5); tally(); }
    if (c.fell[i] && !seen.fell[i]) { seen.fell[i] = 1; if (seen.falls++ % 4 === 0) sfx.fall(); }
    if (c.wallHit[i] === 2 && c.hitV[i] > 4.5 && bits && Math.random() < .5) { bits.puff(c.px[i], c.py[i], c.pz[i], 1.2); if (Math.random() < .12) sfx.thud(); }
  }
}
function goEnd() {
  const h = tally(); G.mode = 'after'; buttons(); { let f = 0; for (let i = 0; i < CROWD; i++) f += crowd.fell[i] ? 1 : 0; G.lastFell = f / CROWD; } if (G.practices) G.sameFails = h >= CROWD / 2 ? 0 : (G.sameFails || 0) + 1; if (G.practices) G.stale = h >= CROWD / 2 ? 0 : G.lastFresh ? 1 : (G.stale || 0) + 1; const rec = mem.done[G.level.id] || { best: 0 }; const first = !rec.passed; if (h > rec.best) rec.best = h; const pass = h >= CROWD / 2 && G.practices > 0;
  if (pass) { if (first || G.practices < rec.practices) rec.practices = G.practices; rec.passed = true; } mem.done[G.level.id] = rec; save();
  const r = report(crowd, h); $('rTop').textContent = h + ' of ' + CROWD + ' made it'; $('rLine').textContent = r.line; $('clue').hidden = !r.clue || pass; $('doit').hidden = true;
  $('clue').onclick = () => { $('clue').hidden = true; $('rLine').textContent = r.clue; $('doit').hidden = !(r.act && (!r.act.again || r.act.strap)); $('doit').textContent = r.act && r.act.strap ? 'Change what they’re wearing' : r.act && r.act.reset ? 'Wipe the board for me' : 'Add it for me'; };
  $('doit').onclick = () => { wake(); if (r.act && r.act.strap) { $('doit').hidden = true; openBuild(); return; } if (REPORT.apply(G.rules, r.act, MAX)) { if (r.act.id) G.tried.push(r.act.id); G.rules.forEach(q => { q.shown = q.shown && true; }); sfx.pen(); drawBoard(); changed(); } $('doit').hidden = true; $('rLine').textContent = r.act.dropped ? 'Done. The board was full, so I rubbed out “' + r.act.dropped + '”. Press Practise and see if it helps.' : 'Done. Press Practise and see if it helps.'; $('practise').classList.add('nudge'); }; $('report').hidden = false; say(r.line);
  if (pass) setTimeout(() => won(h), 500);
  const was = crowd; setTimeout(() => { if (G.mode === 'after' && crowd === was) { lineUp(); $('sHome').textContent = h; buttons(); } }, pass ? 2600 : 3400);
}
const STAR = '<svg viewBox="0 0 24 24" class="K"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/></svg>';
const starsFor = h => h >= 56 ? 3 : h >= 45 ? 2 : h >= CROWD / 2 ? 1 : 0, stars = k => [1, 2, 3].map(i => STAR.replace('"K"', i <= k ? '"on"' : '"off"')).join('');
function won(h) {
  sfx.win(); if (bits && !still) for (let k = 0; k < 9; k++) bits.burst(G.L.goal.x - 3 + Math.random() * 6, G.L.goal.y + 2 + Math.random() * 3, -4 + Math.random() * 8, 34, 8);
  const k = LEVELS.findIndex(l => l.id === G.level.id), p = G.practices, n = G.rules.length; $('wNum').textContent = h + ' of ' + CROWD; $('wStars').innerHTML = stars(starsFor(h)); $('wStars').setAttribute('aria-label', starsFor(h) + ' of 3 stars');
  $('wText').textContent = (h >= 55 ? 'Nearly all of them. You should do this for a living.' : h >= 44 ? 'Proper job. Only a few daft ones left.' : 'Half of them made it, and half is a pass.') + ` It took ${p === 1 ? 'one practice' : p + ' practices'} and ${n === 1 ? 'one rule' : n + ' rules'}.` + (starsFor(h) < 3 ? ` Three stars needs 56 home.` : ' Can you do it with fewer rules?');
  const more = k >= 0 && k < LEVELS.length - 1; $('wNext').textContent = more ? 'Next lesson' : 'Go wild'; $('wNext').onclick = () => { $('won').close(); if (more) startLevel(LEVELS[k + 1]); else openWild(); }; $('won').showModal();
}

/* ---------- the report: what they really did, in plain words ---------- */
function report(c, home) { return REPORT.make(c, { rules: G.rules, L: G.L, build: G.build, goal: G.goal, practices: G.practices, home, noun: noun(), tried: G.tried || (G.tried = []), same: G.sameFails }); }

/* ---------- practice: thousands of goes, very fast ---------- */
let job = null;
function stopPractice() { if (job) { job.stop = true; job.workers.forEach(w => w.terminate()); job = null; } }
function practise() {
  wake(); if (G.mode === 'practice') { stopPractice(); lineUp(); say('Stopped. They’ve forgotten that bit.'); buttons(); return; }
  const dos = G.rules.some(r => r.side === 'do');
  if (!dos) { const t = !G.rules.length ? 'The board’s empty. Tell them what earns a biscuit.' : 'All telling-off and no biscuits? Add at least one Do.'; hear(t); say(t); $('words').focus({ preventScroll: true }); return; }
  hear(''); $('report').hidden = true; stopPractice(); G.mode = 'practice'; buttons(); $('practise').classList.remove('nudge'); mem.seen = true; save();
  const spec = { segs: G.level.segs, opt: { back: G.level.back }, body: G.build.body, def: N.BODIES[G.build.body], parts: G.build.parts, rules: G.rules.map(r => ({ side: r.side, what: r.what, when: r.when, amt: r.amt })) };
  const key = JSON.stringify(spec.rules), changed = G.ruleKey && key !== G.ruleKey; if (changed || !G.ruleKey) G.sameFails = 0; const fresh = changed || G.sameFails >= 2; if (fresh) G.sameFails = 0; G.ruleKey = key;      // new rules: they keep a little of what they knew and rethink the rest
  const force = (G.stale || 0) >= 2 && G.practices > 0; const c = new N.Session(G.mean, !!fresh && !force, { pop: POP, gens: GENS, seed: 1 + (Math.random() * 1e5 | 0), force, wipe: (G.lastFell || 0) >= .7 }); job = { c, stop: false, workers: [], done: false, t0: performance.now(), shown: 0, spec }; const me = job;
  runJob(me).then(() => { if (!me.stop) me.done = true; }).catch((e) => { console.error(e); if (!me.stop) { stopPractice(); lineUp(); buttons(); say('Something went wrong in practice. Press Practise to try again.'); } });
  G.clip = 0; nextClip(); $('clock').hidden = false; say(pick(['They’re practising. Don’t put them off.', 'Thousands of goes. You’re seeing the highlights.', 'Every one of them shares the same brain. Pass it on.']));
  $('stage').scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
}
async function runJob(j) {
  const s = j.spec, cores = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)), share = [];
  for (let k = 0; k < cores; k++) share.push([2 * Math.round(POP / 2 * k / cores), 2 * Math.round(POP / 2 * (k + 1) / cores)]);
  let ready = false; try { j.workers = share.map(() => new Worker('worker.js')); ready = await Promise.race([Promise.all(j.workers.map((w, k) => new Promise((ok, no) => { w.onerror = no; w.onmessage = () => ok(true); w.postMessage(Object.assign({ type: 'setup', a: share[k][0], b: share[k][1] }, s)); }))).then(() => true), new Promise(r => setTimeout(() => r(false), 5000))]); } catch (e) { ready = false; }
  if (j.stop) return; if (!ready) { j.workers.forEach(w => w.terminate()); j.workers = []; }
  let own = null, rules = null; const solo = () => { ready = false; j.workers.forEach(w => w.terminate()); j.workers = []; own = new N.Crowd(POP, N.makeLevel(s.segs, s.opt), N.makeBuild(s.body, s.parts)); rules = N.compileRules(s.rules); };
  if (!ready) solo();
  while (!j.c.finished && !j.stop) {
    const q = j.c.ask();
    let fit = null;
    if (ready) try { const f = new Float64Array(POP); await Promise.all(j.workers.map(w => new Promise((ok, no) => { w.onerror = no; w.onmessage = e => { f.set(e.data.fit, e.data.a); ok(); }; w.postMessage({ type: 'gen', mean: q.mean, sig: q.sig, seed: q.seed, gen: q.gen }); }))); fit = f; } catch (e) { if (!j.stop) solo(); }     // a helper fell over: carry on without them
    if (j.stop) return;
    if (!fit) { N.prepare(own, q.mean, q.sig, q.seed, q.gen, 0, POP); const S = Math.round(own.L.T / N.DT); for (let k = 0; k < S && !j.stop;) { const t = performance.now(); while (k < S && performance.now() - t < 11) { own.step(rules); k++; } await new Promise(r => setTimeout(r)); } fit = own.fit.slice(); }
    if (j.stop) return; j.c.tell(fit);
  }
  j.workers.forEach(w => w.terminate()); j.workers = [];
}
const CLIPS = 4, CLIP_S = 2.7;
function nextClip() {                                     // the montage: rubbish, less rubbish, nearly
  const j = job; if (!j) return; const sn = j.c.snaps, want = Math.round(sn.length - 1 && GENS / 10 * [.03, .25, .55, .9][Math.min(G.clip, 3)]), k = Math.min(sn.length - 1, want); j.shown = k;
  crowd = new N.Crowd(CROWD, G.L, G.build); N.giveBrains(crowd, sn[k], Math.max(.06, .2 * Math.exp(-(G.gens + k * 10) / 60)), Math.random() * 1e6 | 0); crowd.start(Math.random() * 1e9 | 0, SLOTS); newPay(); if (view) view.reset(); G.acc = 0; G.speed = 2.4; G.clipT = 0; tally();
}
function practiceFrame(dt) {
  const j = job; if (!j) return; G.clipT += dt; const el = (performance.now() - j.t0) / 1000, real = j.done ? 1 : j.c.done / GENS, show = Math.min(1, el / (CLIPS * CLIP_S)), q = Math.min(real, show), hrs = POP * G.L.T * GENS / 3600;
  $('cBar').style.width = (q * 100).toFixed(1) + '%'; $('cText').textContent = `Hour ${Math.max(1, Math.round((G.practices + q) * hrs))} of practice`;
  if (j.done && G.clip >= CLIPS - 1 && G.clipT >= CLIP_S) { G.mean = Float32Array.from(j.c.mean); G.lastFresh = j.c.fresh; G.gens += GENS; G.practices++; job = null; bigGo(); return; }
  if (G.clipT >= CLIP_S) { if (G.clip < CLIPS - 1 && (j.done || j.c.done / GENS > [.2, .5, .85][G.clip])) G.clip++; nextClip(); }
}

/* ---------- the loop ---------- */
let last = 0, slow = 0, frames = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000 || .016); last = now; if (!crowd) return;
  if (G.mode === 'practice') practiceFrame(dt);
  if (G.mode === 'go' && G.hold > 0) G.hold -= dt; else if (G.mode !== 'after' || crowd.t < G.L.T + 1.5) {
    G.acc = Math.min(.25, (G.acc || 0) + dt * (G.mode === 'practice' ? G.speed : 1));
    while (G.acc >= N.DT) { if (view) view.keep(crowd); if (G.mode === 'go') goTick(); else if (G.mode === 'practice') { crowd.step(R); if (crowd.tick % N.CTRL === 0) pay(); } else crowd.step([]); G.acc -= N.DT; }
  } else G.acc = 0;
  $('tm').style.width = (G.mode === 'go' ? Math.max(0, 1 - crowd.t / G.L.T) * 100 : 100) + '%';
  if (G.mode === 'go') { let left = 0; for (let i = 0; i < CROWD; i++) if (crowd.alive[i] && !crowd.home[i]) left++; if (crowd.t >= G.L.T || (!left && crowd.t > 1.2)) { G.endT = (G.endT || 0) + dt; if (G.endT > .8 || left) { G.endT = 0; goEnd(); } } }
  if (dead3d) return; if (course) course.tick(crowd.t); if (view) view.draw(crowd, Math.min(1, G.acc / N.DT), dt * (G.mode === 'practice' ? G.speed : 1), G.mode === 'idle', cam.position); bits.tick(dt, cam); look(dt); ren.render(scene, cam);
  // struggling? draw a bit less
  frames++; slow += dt; if (frames === 90) { const a = slow / 90; if (a > .03) { if (ren.getPixelRatio() > 1) ren.setPixelRatio(Math.max(1, ren.getPixelRatio() * .75)), size(); else if (ren.shadowMap.enabled && a > .04) { ren.shadowMap.enabled = false; scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); } } frames = 0; slow = 0; }
}

/* ---------- menus ---------- */
document.querySelectorAll('dialog').forEach(d => { const x = d.querySelector('.shut'); if (x) x.onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d && d.id !== 'won' && d.id !== 'dRobots') d.close(); }); });
function startLevel(l) { if (l.body && l.id !== 'first' && mem.body === 'car' && mem.parts.join() === 'wheels' && !(mem.done[l.id] || mem.boards[l.id])) setBuild(l.body, l.parts); setCourse(l); $('board').scrollTop = 0; }
function openLevels() {
  const box = $('lvs'); box.textContent = ''; LEVELS.forEach((l, k) => { const b = make('button'), d = mem.done[l.id]; b.append(make('i', '', k + 1)); const m = make('div'); m.append(make('b', '', l.name), make('span', '', l.blurb)); b.append(m, (() => { const e = make('em'); if (d && d.passed) { e.innerHTML = stars(starsFor(d.best)); e.setAttribute('aria-label', `Passed with ${d.best} of ${CROWD}`); } return e; })()); if (G.level.id === l.id) b.setAttribute('aria-current', 'true'); b.onclick = () => { $('dLevel').close(); startLevel(l); }; box.append(b); }); $('dLevel').showModal();
}
function openWild() {
  const s = $('slots'), O = [['', 'Nothing'], ...Object.entries(N.SEGS).filter(q => q[0] !== 'flat').map(q => [q[0], q[1].name])]; s.textContent = '';
  for (let k = 0; k < 3; k++) { const l = make('label', '', ['First', 'Then', 'And then'][k]), e = make('select'); e.id = 'slot' + k; O.forEach(([v, t]) => { const q = make('option', '', t); q.value = v; e.append(q); }); e.value = mem.wild.segs[k] || ''; l.append(e); s.append(l); }
  const g = $('wGoal'); g.textContent = ''; for (const k in GOALS) { const q = make('option', '', GOALS[k].name); q.value = k; g.append(q); } g.value = mem.wild.goal; $('wBack').checked = mem.wild.back; wildTip(); $('dWild').showModal();
}
function wildFrom(segs, goal, back) { mem.wild = { segs, goal, back }; mem.boards.wild = mem.boards.wild || []; save(); const s = segs.length ? segs : ['flat'], n = new Set(s.map(k => NOUN[k])); setCourse({ id: 'wild', name: 'Go wild', segs: s, back, goal, noun: s[0] === 'flat' ? 'light' : n.size > 1 ? 'obstacles' : [...n][0], say: 'Your course, your rules. ' + GOALTIP[goal] }); }
const wildTip = () => { $('wTip').textContent = GOALTIP[$('wGoal').value]; }; $('wGoal').onchange = wildTip; $('bWild').onclick = openWild;
$('wGo').onclick = () => { $('dWild').close(); wildFrom([0, 1, 2].map(k => $('slot' + k).value).filter(Boolean), $('wGoal').value, $('wBack').checked); };
$('wDice').onclick = () => { const K = Object.keys(N.SEGS).filter(k => k !== 'flat'), n = 1 + Math.floor(Math.random() * 3); for (let k = 0; k < 3; k++) $('slot' + k).value = k < n ? pick(K) : ''; $('wGoal').value = Math.random() < .6 ? 'park' : pick(Object.keys(GOALS)); $('wBack').checked = Math.random() < .3; wildTip(); };
let pb = 'car', pp = [];
const PICS = {};
function pics() {                                        // little portraits, drawn with the same models
  if (dead3d || PICS.done) return; PICS.done = true;
  try { const c = document.createElement('canvas'), r = new T.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(236, 177, false); const s = new T.Scene(), m = new T.PerspectiveCamera(30, 4 / 3, .1, 50); s.add(new T.HemisphereLight('#ffffff', '#8a9a90', 2.1)); const d = new T.DirectionalLight('#fff4de', 2.6); d.position.set(5, 7, 5); s.add(d);
    const shot = (key, body, parts, dist, y) => { const B = N.makeBuild(body, parts), v = new ART.CrowdView(B, 1, s, { noShadow: true }), w = new N.Crowd(1, N.makeLevel(['flat'], {}), B); w.start(1, [[0, 0]]); w.px[0] = 0; w.pz[0] = 0; w.py[0] = 0; w.qx[0] = w.qy[0] = w.qz[0] = 0; w.qw[0] = 1; w.contact[0] = 1; w.lift[0] = .7; if (parts[0] === 'rockets') { w.th.fill(.8); w.act[0] = .7; w.act[2] = .8; } if (parts[0] === 'wings') w.act[2] = .02; for (let k = 0; k < 40; k++) v.draw(w, 1, .016, false); m.position.set(dist * .8, dist * .34 + (y || 0), dist * .64); m.lookAt(0, y || 0, 0); r.render(s, m); PICS[key] = c.toDataURL('image/png'); v.dispose(); };
    for (const b in N.BODIES) shot(b, b, [], 2.6 + 3 * Math.max(N.BODIES[b].hy, N.BODIES[b].hx * .8, N.BODIES[b].hz * .9)); for (const p in N.PARTS) shot(p, 'bin' === p ? 'bin' : 'car', [p], p === 'balloon' ? 7.4 : 5, p === 'balloon' ? .75 : -.05); r.dispose(); r.forceContextLoss && r.forceContextLoss();
  } catch (e) { /* names are enough */ }
}
function openBuild() {
  pics(); pb = G.build.body; pp = G.build.parts.slice(); const draw = () => {
    for (const [id, set, on, hit] of [['bodies', N.BODIES, k => k === pb, k => { pb = k; }], ['parts', N.PARTS, k => pp.includes(k), k => { if (pp.includes(k)) pp = pp.filter(q => q !== k); else { if (pp.length >= 3) pp.shift(); pp.push(k); } }]]) { const box = $(id); box.textContent = ''; let pack = ''; for (const k in set) { if (set[k].pack && set[k].pack !== pack) { pack = set[k].pack; box.append(make('h3', 'pack', pack + ' pack')); } const b = make('button', 'tile'); if (PICS[k]) { const m = make('img'); m.src = PICS[k]; m.alt = ''; b.append(m); } b.append(make('span', '', set[k].name)); b.setAttribute('aria-pressed', on(k)); b.onclick = () => { hit(k); draw(); }; box.append(b); } }
    $('pCount').textContent = pp.length ? pp.length + ' of 3' : ''; };
  draw(); $('bDice').onclick = () => { pb = pick(Object.keys(N.BODIES)); const K = Object.keys(N.PARTS).sort(() => Math.random() - .5); pp = K.slice(0, 1 + Math.floor(Math.random() * 2)); draw(); }; $('bGo').onclick = () => { $('dBuild').close(); if (pb !== G.build.body || pp.join() !== G.build.parts.join()) { setBuild(pb, pp); $('report').hidden = true; say('New bodies, empty heads. They’ll need to practise.'); } }; $('dBuild').showModal();
}
const HOW = [['<circle cx="19" cy="19" r="17" fill="#1f5cbc"/><circle cx="19" cy="19" r="9" fill="#fff3c4"/>', 'You’re the coach. Get at least half the crowd to the goal.'], ['<circle cx="19" cy="19" r="17" fill="#d99a4e"/><g fill="#8f561a"><circle cx="13" cy="13" r="2.2"/><circle cx="25" cy="13" r="2.2"/><circle cx="19" cy="20" r="2.2"/><circle cx="13" cy="26" r="2.2"/><circle cx="25" cy="26" r="2.2"/></g>', 'They don’t care about your goal. They care about biscuits. Write what earns one, and what gets them told off, in your own words.'], ['<rect x="2" y="2" width="34" height="34" rx="9" fill="#0f7a45"/><path d="M10 20l6 6 12-14" stroke="#fff" stroke-width="4" fill="none"/>', 'Press Practise. They really do learn, by trying it thousands of times.'], ['<rect x="2" y="2" width="34" height="34" rx="9" fill="#c22a22"/><path d="M12 12l14 14M26 12L12 26" stroke="#fff" stroke-width="4"/>', 'They’ll do exactly what you said, which is hardly ever what you meant. Find the loophole and fix your rules.'], ['<rect x="2" y="2" width="34" height="34" rx="9" fill="#dfa055"/><path d="M9 26c4-14 16-14 20 0" stroke="#fff" stroke-width="4" fill="none"/><circle cx="29" cy="26" r="3.4" fill="#fff"/>', 'There’s no right answer. Over it, round it, bouncing off it: if they get there, it counts.']];
$('how').innerHTML = HOW.map(q => `<li><svg viewBox="0 0 38 38" aria-hidden="true">${q[0]}</svg><span>${q[1]}</span></li>`).join('');
function soundIcon() { $('bSound').querySelector('.on').style.display = mem.sound ? '' : 'none'; $('bSound').querySelector('.off').style.display = mem.sound ? 'none' : ''; $('bSound').setAttribute('aria-label', mem.sound ? 'Sound is on' : 'Sound is off'); }
$('bSound').onclick = () => { mem.sound = !mem.sound; save(); soundIcon(); wake(); if (mem.sound) sfx.crunch(); };
$('bHelp').onclick = () => $('dHelp').showModal(); $('hOk').onclick = () => { $('dHelp').close(); wake(); }; $('bLevel').onclick = openLevels; $('bBuild').onclick = openBuild;
$('tell').onsubmit = (e) => { e.preventDefault(); tellThem('do'); }; $('addDont').onclick = () => tellThem('dont');
$('practise').onclick = practise; $('watch').onclick = () => { wake(); if (G.mode === 'go') { lineUp(); buttons(); say('Back in line.'); } else bigGo(); };
$('wipe').onclick = () => { forget(); $('report').hidden = true; say('Empty heads. As if it never happened.'); }; $('wStay').onclick = () => { $('won').close(); };
document.addEventListener('visibilitychange', () => { last = performance.now(); });

/* ---------- off we go ---------- */
function start(d) {
  if (d && d.mem) mem = Object.assign(mem, d.mem); boot3d(); soundIcon(); setBuild(N.BODIES[mem.body] ? mem.body : 'car', (mem.parts || []).filter(p => N.PARTS[p]));
  const l = LEVELS.find(q => q.id === mem.lv); if (mem.lv === 'wild') wildFrom(mem.wild.segs, mem.wild.goal, mem.wild.back); else setCourse(l || LEVELS[0]);
  if (dead3d) say('This device can’t draw the 3D gym, but the crowd is still in there. The scoreboard works.');
  requestAnimationFrame(frame); $('practise').classList.toggle('nudge', !mem.seen);
}
window.NUMPTIES = { G, get crowd() { return crowd; }, get job() { return job; }, addRules, practise, bigGo, startLevel, setBuild, LEVELS, report, eye };
const MODS = ['christmas'];                                // on Steam this list would be whatever the player has subscribed to
const ready = Promise.race([Promise.all(MODS.map(m => ART.loadMod(m).catch(() => 0))), new Promise(r => setTimeout(r, 2500))]);
const hot = window.claude && claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ mem }));
if (hot && hot.ready) hot.ready(d => ready.then(() => start(d))); else ready.then(() => start((hot && hot.data) || {}));
})();
