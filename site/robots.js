/* NUMPTIES robot testers panel: robots play the game on this computer and keep score */
(function () {
'use strict';
const $ = id => document.getElementById(id), N = window.NUMP, KEY = 'numpties.robots.v1';
const LESSON = { first: 'First lesson', wall: 'The wall', gap: 'Mind the gap', up: 'Upstairs', hole: 'The letterbox', sweep: 'Sweepers', both: 'Sports day' };
const GOAL = { park: 'Go wild: get to the light', flips: 'Go wild: three somersaults', air: 'Go wild: stay in the air', sky: 'Go wild: up high, then park', dizzy: 'Go wild: get dizzy, then park', upside: 'Go wild: park upside down' };
const PLAYER = { clue: 'Takes every clue', chatty: 'Types all sorts', stubborn: 'Types all sorts, ignores the first clue' };
const blank = () => ({ n: 0, pass: 0, first: 0, stuck: 0, crash: 0, bad: 0, sec: 0, pr: 0, by: {}, body: {}, part: {}, player: {}, fails: [], errs: [] });
let S = blank(), workers = [], running = false, t0 = 0, n0 = 0, tick = 0;
try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.n >= 0 && d.by) S = Object.assign(blank(), d); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '–';
const who = r => { const b = N.BODIES[r.body], name = b ? b.name : r.body; return name + (r.parts && r.parts !== 'nothing' ? ' with ' + r.parts.split('+').map(p => N.PARTS[p] ? N.PARTS[p].name.toLowerCase() : p).join(' + ') : ' with nothing strapped on'); };
const where = r => r.lv === 'wild' ? (GOAL[r.goal] || 'Go wild') + ' (' + r.segs.replace(/\+/g, ', ') + ')' : LESSON[r.lv] || r.lv;
function add(g, k, r) { const q = g[k] = g[k] || { n: 0, pass: 0, first: 0, pr: 0 }; q.n++; if (r.pass) { q.pass++; q.pr += r.practices; if (r.practices === 1) q.first++; } }
function take(r) {
  if (r.crash) { S.crash++; S.errs.unshift(where(r) + ', ' + who(r) + ', game ' + r.seed + ': ' + r.crash); S.errs.length = Math.min(S.errs.length, 10); return; }
  S.n++; S.sec += r.sec; S.bad += r.bad || 0;
  if (r.pass) { S.pass++; S.pr += r.practices; if (r.practices === 1) S.first++; } else { S.stuck++; S.fails.unshift({ w: where(r), b: who(r), t: r.typed, e: r.board, h: Math.round(r.home * 60), p: PLAYER[r.style] || r.style, s: r.seed }); S.fails.length = Math.min(S.fails.length, 40); }
  add(S.by, r.lv === 'wild' ? 'wild.' + r.goal : r.lv, r); add(S.body, r.body, r); add(S.player, r.style, r); for (const p of r.parts.split('+')) add(S.part, p, r);
}
function verdict() {
  if (!S.n && !S.crash) return 'No games played yet. Press Start and leave them to it.';
  if (S.crash) return 'Something broke ' + S.crash + (S.crash === 1 ? ' time' : ' times') + '. Copy the results and send them to Claude.';
  if (S.bad) return 'The sums went wrong for ' + S.bad + ' of the crowd. Copy the results and send them to Claude.';
  if (S.n < 30) return 'Nothing has broken so far. Keep going: it needs a few hundred games to mean much.';
  const f = S.first / S.n, st = S.stuck / S.n, v = [];
  v.push('Nothing has broken in ' + S.n + ' games.');
  v.push(f > .6 ? 'Too easy: most games are won on the first practice.' : f < .12 ? 'Hardly anyone wins first time. That might be too hard to start with.' : 'About ' + Math.round(f * 10) + ' in 10 are won on the first practice, which is about right.');
  v.push(st > .2 ? 'Too many get stuck: ' + pct(S.stuck, S.n) + ' never passed in six practices. See the list below.' : st > .05 ? pct(S.stuck, S.n) + ' never passed in six practices. Worth a look at the list below.' : 'Almost nobody gets stuck.');
  return v.join(' ');
}
const row = (name, q) => `<tr><th scope="row">${name}</th><td>${q.n}</td><td>${pct(q.pass, q.n)}</td><td>${pct(q.first, q.n)}</td><td>${q.pass ? (q.pr / q.pass).toFixed(1) : '–'}</td></tr>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function table(title, g, name, order) {
  const keys = Object.keys(g).sort((a, b) => order ? order.indexOf(a) - order.indexOf(b) : g[a].pass / g[a].n - g[b].pass / g[b].n); if (!keys.length) return '';
  return `<h3>${title}</h3><div class="rt"><table><thead><tr><th scope="col"></th><th scope="col">Games</th><th scope="col">Passed</th><th scope="col">First go</th><th scope="col">Practices</th></tr></thead><tbody>${keys.map(k => row(esc(name(k)), g[k])).join('')}</tbody></table></div>`;
}
function draw() {
  $('rN').textContent = S.n; $('rPass').textContent = pct(S.pass, S.n); $('rFirst').textContent = pct(S.first, S.n); $('rStuck').textContent = pct(S.stuck, S.n); $('rBroke').textContent = S.crash + (S.bad ? ' + ' + S.bad : '');
  $('rBroke').parentNode.classList.toggle('bad', S.crash + S.bad > 0); $('rSay').textContent = verdict();
  const rate = running && S.n + S.crash > n0 ? (S.n + S.crash - n0) / ((Date.now() - t0) / 3600000) : 0;
  $('rRate').textContent = running ? workers.length + (workers.length === 1 ? ' robot' : ' robots') + ' playing' + (rate ? ', about ' + Math.round(rate) + ' games an hour on this computer.' : '. The first results take about a minute.') : S.n ? 'Stopped. The scores are saved on this computer.' : '';
  const order = Object.keys(LESSON).concat(Object.keys(GOAL).map(k => 'wild.' + k));
  $('rTables').innerHTML = table('Lesson by lesson', S.by, k => k.startsWith('wild.') ? GOAL[k.slice(5)] || k : LESSON[k] || k, order) + table('Who was playing', S.player, k => PLAYER[k] || k, Object.keys(PLAYER)) + table('Strap-ons, hardest first', S.part, k => k === 'nothing' ? 'Nothing strapped on' : N.PARTS[k] ? N.PARTS[k].name : k) + table('Characters, hardest first', S.body, k => N.BODIES[k] ? N.BODIES[k].name : k)
    + (S.fails.length ? `<h3>Games nobody passed (latest ${S.fails.length})</h3><ul class="rf">${S.fails.map(f => `<li><b>${esc(f.w)}</b> ${esc(f.b)}. ${esc(f.p)}. Best was ${f.h} of 60 home.</li>`).join('')}</ul>` : '')
    + (S.errs.length ? `<h3>Things that broke</h3><ul class="rf">${S.errs.map(e => `<li>${esc(e)}</li>`).join('')}</ul>` : '');
  $('rGo').textContent = running ? 'Stop the robots' : S.n ? 'Start them again' : 'Start the robots';
}
function text() {
  const L = ['NUMPTIES robot testers', `Games ${S.n} | passed ${pct(S.pass, S.n)} | first go ${pct(S.first, S.n)} | never passed ${pct(S.stuck, S.n)} | broke ${S.crash} | bad sums ${S.bad} | practices to pass ${S.pass ? (S.pr / S.pass).toFixed(2) : '-'} | ${Math.round(S.sec / Math.max(1, S.n))}s a game`];
  const grp = (t, g) => { L.push('', t); for (const k of Object.keys(g).sort((a, b) => g[a].pass / g[a].n - g[b].pass / g[b].n)) L.push(`${k}: ${g[k].n} games, ${pct(g[k].pass, g[k].n)} passed, ${pct(g[k].first, g[k].n)} first go, ${g[k].pass ? (g[k].pr / g[k].pass).toFixed(1) : '-'} practices`); };
  grp('LESSONS', S.by); grp('PLAYERS', S.player); grp('STRAP-ONS', S.part); grp('CHARACTERS', S.body);
  if (S.fails.length) { L.push('', 'NEVER PASSED'); for (const f of S.fails) L.push(`${f.w} | ${f.b} | ${f.p} | typed: ${f.t} | ended: ${f.e} | best ${f.h}/60 | game ${f.s}`); }
  if (S.errs.length) { L.push('', 'BROKE'); for (const e of S.errs) L.push(e); }
  return L.join('\n');
}
function next(w) { if (running) w.postMessage({ seed: 1 + Math.floor(Math.random() * 2e9) }); }
function start() {
  if (running) return; const n = Math.max(1, Math.min(12, (navigator.hardwareConcurrency || 2) - 1)), bodies = {}; for (const k in N.BODIES) bodies[k] = N.BODIES[k];
  running = true; t0 = Date.now(); n0 = S.n + S.crash;
  try { for (let i = 0; i < n; i++) { const w = new Worker('tester.js'); w.onmessage = e => { take(e.data); if (++tick % 5 === 0 || S.n < 20) save(); draw(); next(w); }; w.onerror = e => { S.crash++; S.errs.unshift('A robot stopped: ' + (e.message || 'no reason given')); S.errs.length = Math.min(S.errs.length, 10); draw(); }; w.postMessage({ bodies }); workers.push(w); next(w); } }
  catch (e) { running = false; $('rRate').textContent = 'The robots could not start here.'; return; }
  draw();
}
function stop() { running = false; for (const w of workers) w.terminate(); workers = []; save(); draw(); }
function boot() {
  const d = $('dRobots'); if (!d) return;
  $('bRobots').onclick = () => { const h = $('dHelp'); if (h.open) h.close(); d.showModal(); draw(); };
  $('rGo').onclick = () => running ? stop() : start();
  $('rCopy').onclick = () => { const a = $('rText'); a.hidden = false; a.value = text(); a.focus(); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} if (navigator.clipboard && !ok) navigator.clipboard.writeText(a.value).then(() => { $('rCopy').textContent = 'Copied'; }, () => {}); $('rCopy').textContent = ok ? 'Copied' : 'Select all and copy'; setTimeout(() => { $('rCopy').textContent = 'Copy results'; }, 2500); };
  $('rClear').onclick = () => { if (!S.n && !S.crash) return; if ($('rClear').dataset.sure) { const was = running; stop(); S = blank(); save(); delete $('rClear').dataset.sure; $('rClear').textContent = 'Clear the scores'; $('rText').hidden = true; draw(); if (was) start(); } else { $('rClear').dataset.sure = 1; $('rClear').textContent = 'Sure? Press again'; setTimeout(() => { delete $('rClear').dataset.sure; $('rClear').textContent = 'Clear the scores'; }, 4000); } };
  d.addEventListener('close', stop); d.querySelector('.shut').onclick = () => d.close();
}
window.ROBOTS = { boot, get scores() { return S; }, get running() { return running; }, text };
boot();
})();
