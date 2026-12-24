/* NUMPTIES report: watches what the crowd really did, says it in plain words, and offers one fix that should help.
   No page needed: the game and the test robots both use this. */
(function (root) {
'use strict';
const NOUN = { flat: 'light', low: 'wall', tall: 'wall', gap: 'gap', hole: 'wall', door: 'doorway', up: 'stairs', tunnel: 'tunnel', sweep: 'sweepers' };
const mk = (side, what, when, text, amt) => ({ side, what, when: when || 'any', amt: amt || 2, text });

function make(c, o) {                                    // o: { rules, L, build, goal, practices, home, noun }
  const n = c.n, L = o.L, R = o.rules, P = o.build.P, g = L.goal, home = o.home, nn = o.noun === 'light' ? 'wall' : o.noun || 'wall';
  const cnt = f => { let k = 0; for (let i = 0; i < n; i++) if (f(i)) k++; return k; }, has = (s, w, t) => R.find(r => r.side === s && r.what === w && (!t || r.when === t));
  const canFly = P.rockets || P.wings || P.balloon, canHop = P.springs || P.legs, kinds = L.segs.filter(s => s !== 'flat');
  const doorOf = i => { for (let k = 0; k < L.doors.length; k++) if (L.doors[k].x + .9 > c.px[i]) return k; return -1; };
  const out = i => !c.home[i] && !c.fell[i], far = i => Math.hypot(c.px[i] - g.x, c.pz[i] - g.z), all = k => k >= n - 2 ? 'All of them' : k > n * .7 ? 'Most of them' : k + ' of them';
  const fell = cnt(i => c.fell[i]), early = cnt(i => c.fell[i] && c.deadT[i] < 3.4), inGap = cnt(i => c.fell[i] && L.doors.some(d => d.gap && Math.abs(c.px[i] - d.x) < 3.6));
  const shuffle = cnt(i => out(i) && c.absProg[i] > 15 && c.absProg[i] > Math.abs(c.prog[i]) * 1.7 + 6), visits = cnt(i => c.seen[i] && !c.home[i]), space = cnt(i => c.maxH[i] > 14);
  const stuck = cnt(i => out(i) && doorOf(i) >= 0 && c.px[i] > L.doors[doorOf(i)].x - 4.5), thisSide = cnt(i => out(i) && doorOf(i) >= 0), laps = cnt(i => out(i) && c.lapD[i] > 22 && c.seen[i]);
  const lazy = cnt(i => out(i) && Math.hypot(c.px[i] - c.sx[i], c.pz[i] - c.sz[i]) < 2.5 && c.absProg[i] < 8), back = cnt(i => out(i) && c.backT[i] > L.T * .4);
  const above = cnt(i => out(i) && far(i) < g.r + 1.5 && c.py[i] - g.y > g.h), short = cnt(i => out(i) && far(i) > g.r && far(i) < 8 && c.vx[i] ** 2 + c.vz[i] ** 2 < 5);
  const nags = R.filter(r => r.side === 'dont' && ['time', 'before', 'still', 'ground', 'upright', 'face', 'edge', 'wander', 'fast', 'parts', 'air', 'high'].includes(r.what)), fallR = has('dont', 'fall'), still = has('do', 'still', 'nearlight'), closer = has('do', 'closer');
  // which obstacle is stopping most of them, and the ways past it that this lot could manage
  const blocks = new Array(L.doors.length).fill(0); for (let i = 0; i < n; i++) if (out(i) || c.fell[i]) { const k = doorOf(i); if (k >= 0) blocks[k]++; } const bk = blocks.indexOf(Math.max(...blocks, 0));
  const ways = k => { const t = kinds[k] || 'low', nm = NOUN[t], w = [];
    const up = mk('do', 'high', 'nearwall', `go up near the ${nm}`), round = t === 'gap' ? mk('do', 'round', '', 'use the bridge') : t === 'up' ? mk('do', 'round', '', 'use the stairs') : t === 'low' || t === 'tall' || t === 'hole' ? mk('do', 'round', '', 'go round the side') : null;
    if (t === 'door') w.push(mk('do', 'opening', '', 'go through the doorway')); if (t === 'tunnel') w.push(mk('do', 'opening', '', 'go through the tunnel'));
    if (canFly && ['low', 'gap', 'sweep', 'up'].includes(t)) w.push(up); if (round) w.push(round); if (canFly && ['tall', 'hole'].includes(t)) w.push(t === 'hole' ? mk('do', 'opening', '', 'fly through the hole') : up);
    if (!canFly && canHop && ['low', 'gap', 'sweep'].includes(t)) w.push(up); if (t === 'sweep') w.push(mk('do', 'past', '', 'get past the sweepers')); return w; };
  const add = r => ({ add: r, clue: (r.side === 'do' ? 'Do: ' : 'Don’t: ') + r.text + '.' }), turn = (r, a, clue) => ({ amt: [r.side, r.what, r.when, a], clue }), again = { again: 1, clue: 'Same rules, one more practice.' };
  const louder = (r, word) => r.amt < 3 ? turn(r, 3, `Make “${r.text}” ${word}.`) : again, softer = r => turn(r, 1, `Turn “${r.text}” right down.`);
  const onb = r => has('do', r.what, r.when === 'any' ? '' : r.when);
  const past = k => { const w = ways(k), mine = w.map(onb).filter(Boolean); if (!mine.length && w.length) return add(w[0]);
    const scare = R.find(r => r.side === 'dont' && ['crash', 'fall', 'edge', 'high', 'air', 'wander', 'away'].includes(r.what) && r.amt > 1); if (scare) return softer(scare);
    if (!has('dont', 'before')) return add(mk('dont', 'before', '', 'hang about on this side')); const miss = w.find(r => !onb(r)); if (miss) return add(miss);
    const low = mine.find(r => r.amt < 3); return low ? louder(low, 'worth the whole packet') : again; };
  const stop = () => !still ? add(mk('do', 'still', 'nearlight', 'stop when you get to the light')) : louder(still, 'worth the whole packet');

  const G = o.goal || 'park', needLight = G !== 'flips' && G !== 'air', mean = a => a.reduce((x, y) => x + y, 0) / n, top = a => Math.max(...a), strap = (t, parts) => ({ again: 1, strap: parts, clue: t });
  const S = [], say = (w, line, fix) => S.push({ w, line, fix }), lit = (w, line, fix) => { if (needLight) say(w, line, fix); };
  if (!R.length || !o.practices) return { line: o.practices ? 'Nobody told them anything, so they made something up.' : 'That was no training at all. Write some rules and let them practise.', clue: 'Start with a Do. What should they get a biscuit for?', act: null };
  if (home >= n * .5) return { line: home > n * .9 ? 'They’ve got it. They’ve actually got it.' : 'More than half of them have got the hang of it.', clue: '', act: null };
  if (nags.length && early > n * .3) { const big = R.filter(r => r.side === 'dont' && r.what !== 'fall' && r.amt > 1); say(8 + early / n, 'They’ve worked out that the quickest way to stop being told off is to jump off the edge.', big.length > 1 ? { amts: big.map(r => [r.side, r.what, r.when, 1]), clue: 'Turn all the telling-off right down.' } : big.length ? softer(big[0]) : !fallR ? add(mk('dont', 'fall', '', 'fall off', 3)) : louder(fallR, 'a big row')); }
  // the most basic thing of all: nothing on the board pays them for getting anywhere
  if (needLight && !closer && !has('do', 'inlight') && !has('do', 'past') && !has('do', 'still', 'nearlight')) say(7.5, 'Nothing on the board tells them where to go. So they went where they liked.', add(mk('do', 'closer', '', 'go to the light')));
  if (inGap > n * .25) { const k = L.doors.findIndex(d => d.gap), w = ways(k).find(r => !has('do', r.what, r.when === 'any' ? '' : r.when)); say(5 + inGap / n, `${all(inGap)} went straight into the gap. It was the quickest way to the light.`, w ? add(w) : !fallR ? add(mk('dont', 'fall', '', 'fall off')) : louder(fallR, 'a big row')); }
  { const speedy = has('do', 'fast', 'any'); if (speedy && speedy.amt > 1 && fell > n * .28) say(5 + fell / n, 'You pay them to go fast. Fast is how they keep ending up over the edge.', softer(speedy)); else if (speedy && speedy.amt > 1 && home < n * .25 && o.practices >= 2) say(2, 'They get paid for going fast, so going fast is all they do.', softer(speedy)); }
  if (fell > n * .28) say(3.6 + fell / n, fallR ? `${all(fell)} still went off the edge, but they felt bad about it.` : `${all(fell)} went off the edge. Nobody told them not to.`, !fallR ? add(mk('dont', 'fall', '', 'fall off')) : louder(fallR, 'a big row'));
  if (space > n * .2) { const h = has('dont', 'high', 'highup'), upR = has('do', 'high', 'any'), saidUp = R.some(r => r.side === 'do' && ['high', 'peak', 'air'].includes(r.what)); say(6 + space / n, saidUp ? 'You said up. They’re still going.' : 'They’ve flown off into the rafters. Nobody said they couldn’t.', upR && upR.amt > 1 ? softer(upR) : h ? louder(h, 'a big row') : add(mk('dont', 'high', 'highup', 'go too high'))); }
  if (has('do', 'inlight') && visits > n * .3 && !still) lit(5.5, 'You pay them for every visit to the light. So they keep popping out and coming back in.', add(mk('do', 'still', 'nearlight', 'stay in the light')));
  if (laps > n * .25) lit(5.7 + laps / n, 'They’re going round and round the light. Every lap, part of it counts as getting closer.', !still ? stop() : !has('dont', 'wander') ? add(mk('dont', 'wander', '', 'go round and round the light')) : louder(still, 'worth the whole packet'));
  if (closer && !has('dont', 'away') && shuffle > n * .25) lit(5 + shuffle / n, 'They get a biscuit for every step closer. So they go back, then closer, then back, then closer.', add(mk('dont', 'away', '', 'go backwards')));
  if (stuck > n * .28) { const s = has('dont', 'crash'), fx = past(bk), hasWay = ways(bk).some(r => has('do', r.what, r.when === 'any' ? '' : r.when));
    lit(4.6 + stuck / n, s && s.amt > 1 ? `They’re so scared of a telling-off that they won’t go near the ${nn}.` : hasWay && has('do', 'high', 'nearwall') ? `They’re staying by the ${nn}, because that’s where the biscuits are.` : `${all(stuck)} got as far as the ${nn} and that’s where the plan ran out.`, s && s.amt > 1 ? softer(s) : fx); }
  if (above > n * .2) lit(4.5 + above / n, 'They found the light. Now they’re floating about above it, because nobody said come down.', has('do', 'ground', 'nearlight') ? louder(has('do', 'ground', 'nearlight'), 'worth the whole packet') : add(mk('do', 'ground', 'nearlight', 'touch the floor near the light')));
  const late = cnt(i => out(i) && far(i) < g.r && c.py[i] - g.y < g.h + 2), quick = has('do', 'fast');
  { const farm = R.find(r => r.side === 'do' && r.when === 'nearlight' && r.amt > 1 && ['ground', 'upright', 'air', 'high', 'face', 'fast', 'twirl', 'side', 'parts'].includes(r.what));
    if (farm && (late > n * .2 || visits > n * .25)) lit(5.2 + (late + visits) / n / 2, `“${farm.text}” pays near the light, so they hang about near it instead of going in.`, softer(farm)); }
  if (late > n * .2) lit(4.7 + late / n, `${all(late)} got there right at the end. Too slow to count.`, quick ? louder(quick, 'worth the whole packet') : add(mk('do', 'fast', 'farlight', 'go as fast as you can until the light')));
  if (back > n * .3) say(4 + back / n, `${all(back)} ended up on their backs, waving.`, has('do', 'upright') ? louder(has('do', 'upright'), 'worth the whole packet') : add(mk('do', 'upright', '', 'stay the right way up')));
  if (still && short > n * .25) lit(4.1 + short / n, 'You said stop near the light. They stopped near the light. Not in it. Near it.', closer ? louder(closer, 'worth the whole packet') : add(mk('do', 'closer', '', 'go to the light')));
  else if (visits > n * .25) lit(3.9 + visits / n, still ? 'They found the light, but they won’t settle. Stopping isn’t worth enough to them.' : 'They found the light and went straight past it. Nobody said stop.', stop());
  if (lazy > n * .3) { const big = R.filter(r => r.side === 'dont' && r.amt > 1).sort((a, b) => b.amt - a.amt)[0]; say(4.8 + lazy / n, 'They’ve decided the safest plan is to do nothing at all.', big ? softer(big) : !needLight ? again : !closer ? add(mk('do', 'closer', '', 'go to the light')) : louder(closer, 'worth the whole packet')); }
  if (thisSide > n * .5) lit(2.5, `Most of them never got past the ${nn}.`, past(bk));
  if (has('do', 'twirl') && G !== 'dizzy' && c.spinAll.reduce((a, b) => a + b, 0) / n > 3) say(3.4, 'They’re very dizzy and very pleased with themselves.', softer(has('do', 'twirl')));
  // the goals that aren't just "park": say which half of the trick is missing, and whether this lot could ever do it
  const step = (r, mkr, more) => !r ? add(mkr) : r.amt < 3 ? louder(r, 'worth the whole packet') : more || again, half = n * .5;
  if (G === 'flips') { const nf = cnt(i => c.flips[i] >= 3), fl = has('do', 'flip');
    if (!canFly && !canHop && nf < half && o.practices >= 2) say(7, 'They can’t get off the floor, so the only somersaults they manage are falling over.', strap('Tap their name at the top and strap on springs, rockets or wings.', ['springs', 'rockets', 'wings']));
    else if (nf < half) say(6.5, `They managed ${mean(c.flips).toFixed(1)} somersaults each. They need three, and most of that was falling over.`, step(fl, mk('do', 'flip', '', 'do a backflip'), (canFly || canHop) && !has('do', 'air') ? add(mk('do', 'air', '', 'stay in the air')) : again));
    else say(6.5, 'Plenty of somersaults. It’s the landing that needs work.', step(has('do', 'land'), mk('do', 'land', '', 'land nicely'), step(has('do', 'upright', 'onground'), mk('do', 'upright', 'onground', 'stay the right way up on the ground')))); }
  if (G === 'air') { if (!canFly) say(7, `The best one stayed up for ${top(c.longAir).toFixed(1)} seconds. Nothing they’ve got will keep them up for five.`, strap('Tap their name at the top and strap on rockets, wings or a balloon.', ['rockets', 'wings', 'balloon']));
    else say(6.5, `The best one stayed up for ${top(c.longAir).toFixed(1)} seconds. They need five.`, step(has('do', 'air'), mk('do', 'air', '', 'stay in the air'), step(has('dont', 'ground'), mk('dont', 'ground', '', 'touch the floor')))); }
  if (G === 'sky' && cnt(i => c.maxH[i] >= 4) < half) { if (!canFly) say(7, `The highest one got ${top(c.maxH).toFixed(1)} metres up. The sky starts at four, and they’ve nothing to fly with.`, strap('Tap their name at the top and strap on rockets, wings or a balloon.', ['rockets', 'wings', 'balloon']));
    else say(6.5, `The highest one got ${top(c.maxH).toFixed(1)} metres up. The sky starts at four.`, step(has('do', 'peak'), mk('do', 'peak', '', 'touch the sky'))); }
  if (G === 'dizzy' && cnt(i => c.spinAll[i] >= 3) < half) { const tw = has('do', 'turns');
    if (tw && tw.amt >= 3 && o.practices >= 3 && mean(c.spinAll) < 2.4 && !P.legs && !P.suckers && !P.rockets) say(7, `They managed ${mean(c.spinAll).toFixed(1)} spins each, flat out. They can’t turn any quicker on what they’ve got.`, strap('Tap their name at the top and strap on legs or suckers. Those turn on the spot.', ['legs', 'suckers']));
    else say(6.5, `They managed ${mean(c.spinAll).toFixed(1)} spins each. They need three, and then to park.`, step(tw, mk('do', 'turns', '', 'get dizzy'))); }
  if (G === 'upside' && cnt(i => 1 - 2 * (c.qx[i] ** 2 + c.qz[i] ** 2) < .3) < half) say(6.5, 'Hardly any of them were on their backs when it mattered.', step(has('do', 'toppled', 'nearlight'), mk('do', 'toppled', 'nearlight', 'end up on your back near the light', 3)));
  if (needLight) say(1, home > 0 ? `${home} got there. The rest are nearly thinking about it.` : 'They tried. You could tell they were trying.', !closer ? add(mk('do', 'closer', '', 'go to the light')) : !still ? stop() : again);
  else say(1, home > 0 ? `${home} managed it. The rest are nearly thinking about it.` : 'They tried. You could tell they were trying.', again);
  // never undo a fix they've already been given, and never offer the same turn of the dial twice
  const tried = o.tried || [], id = f => f.reset ? 'reset' : f.amts ? 'amts:down' : f.amt ? f.amt.slice(0, 3).join(':') + (f.amt[3] > 1 ? ':up' : ':down') : f.add ? 'add:' + f.add.side + ':' + f.add.what + ':' + f.add.when : 'again';
  const clash = f => f.amt && tried.some(t => t.startsWith(f.amt.slice(0, 3).join(':') + ':'));
  S.sort((a, b) => b.w - a.w); let b = S.find(q => !clash(q.fix)) || { line: S[0].line, fix: again };
  if (b.fix.again && !b.fix.strap && (o.same || 0) >= 2 && home < n * .5) {
    const next = S.find(q => !clash(q.fix) && !q.fix.again && !tried.includes(id(q.fix)));
    const basics = (needLight ? [mk('do', 'closer', '', 'go to the light')] : []).concat({ flips: [mk('do', 'flip', '', 'do a backflip')], air: [mk('do', 'air', '', 'stay in the air')], sky: [mk('do', 'peak', '', 'touch the sky')], dizzy: [mk('do', 'turns', '', 'get dizzy')], upside: [mk('do', 'toppled', 'nearlight', 'end up on your back near the light', 3)] }[G] || [], [mk('dont', 'fall', '', 'fall off')]);
    if (next) b = next;
    else if (R.length > basics.length && !tried.includes('reset')) b = { line: 'This board has tied them in knots.', fix: { reset: basics, clue: 'Wipe the board and start again with the basics.' } };
  }
  return { line: b.line, clue: b.fix.clue, act: Object.assign({ id: id(b.fix) }, b.fix) };
}
// when the board is full something has to go: the rule doing least for getting there goes first, never the ones the plan hangs on
const CORE = { closer: 3, peak: 2, toppled: 2, turns: 2, still: 2, round: 2, opening: 2, past: 2, fall: 2, high: 1, inlight: 1, land: 1, away: 1, wander: 1, before: 1 };
const worth = r => (CORE[r.what] || 0) * 10 + r.amt;
// carries out a fix on a list of rules. Returns false when there was nothing to change.
function apply(rules, act, max) {
  if (!act || act.again) return false;
  if (act.reset) { rules.splice(0, rules.length, ...act.reset.map(r => Object.assign({}, r))); return true; }
  if (act.add) { const r = act.add, same = rules.find(q => q.side === r.side && q.what === r.what && q.when === r.when); if (same) { same.amt = Math.max(same.amt, r.amt); return true; }
    const mine = rules.filter(q => q.side === r.side); delete act.dropped;
    if (mine.length >= (max || 4)) { const drop = mine.filter(q => !q.fixed).sort((a, b) => worth(a) - worth(b))[0]; if (!drop) return false; rules.splice(rules.indexOf(drop), 1); act.dropped = drop.text || drop.what; } rules.push(Object.assign({}, r)); return true; }
  if (act.amts) { let ok = false; for (const [s, w, wh, a] of act.amts) { const r = rules.find(q => q.side === s && q.what === w && q.when === wh); if (r && r.amt !== a) { r.amt = a; ok = true; } } return ok; }
  if (act.amt) { const [s, w, wh, a] = act.amt, r = rules.find(q => q.side === s && q.what === w && q.when === wh); if (r) { r.amt = a; return true; } }
  return false;
}
root.REPORT = { make, apply, NOUN };
if (typeof module !== 'undefined' && module.exports) module.exports = root.REPORT;
})(typeof globalThis !== 'undefined' ? globalThis : self);
