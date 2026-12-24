/* NUMPTIES words: turns what a person says into rules, and says back what the crowd heard.
   A rule is { side: 'do' | 'dont', what, when, amt: 1-3, text }. No network, works offline.
   Every way of saying a thing gets a score; the most specific one wins. */
(function (root) {
'use strict';

const LT = '(?:light|goal|target|circle|ring|spot ?light|glow|beam|finish|yellow bit|yellow thing|yellow|middle|centre|center)';
const OB = '(?:walls?|gap|obstacles?|sweepers?|rollers?|blocks?|hole|door|doorway|stairs?|steps|tunnel|bridge|barrier|fence|hurdle|letter ?box)';
const GO = '(?:go|goes|going|get|gets|getting|come|coming|head|heading|drive|drives|driving|steer|steering|fly|flies|flying|walk|walking)';
const PLAY = '(?:run|runs|running|move|moves|moving|play|playing|dance|dancing|mess|messing|wobble|wobbling|float|floating|bounce|bouncing|hop|hopping|roll|rolling|skate|skating|slide|sliding|drift|drifting|drive|driving|race|racing|zoom|zooming|fly|flying|walk|walking|charge|charging|jump|jumping)';
const MOVING = '(?:moving|driving|going|rolling|running|walking|travelling|traveling)';
const WL = '(?:walls?|obstacles?|sweepers?|rollers?|blocks?|barrier|fence|hurdle|door|doorway|tunnel|letter ?box|each other|one another)';
const R = (t) => new RegExp(t.replace(/LT/g, LT).replace(/WL/g, WL).replace(/OB/g, OB).replace(/GO/g, GO).replace(/PLAY/g, PLAY).replace(/MOVING/g, MOVING));

/* [what, when, score, pattern, options]
   options: flip = the words mean the opposite of the idea. own = any "don't" inside the phrase is part of it.
            dont = always a Don't. any = don't assume "near the light". */
const SAY = [
  // ---- stopping. Said almost any way, it means: stop when you get there ----
  ['still', 'nearlight', 4, R('\\b(?:dont|do not|never|no) (?:move|moving|budge|go anywhere)\\b(?! (?:away|back|backwards|about|around|round|so|too|past|off|from|sideways|up|down|slow|slowly|fast|closer|towards?|forwards?|until|till)\\b)'), { own: 1 }],
  ['still', 'nearlight', 3, R('\\b(?:stop|stops|park|brake|halt|wait|stay|sit|rest|settle|freeze|pull up|pull over|stand|chill|remain|finish|end up)\\b(?! (?:\\w+ing|away|off|back|out|until|till|til|before)\\b).{0,40}\\b(?:LT|there|here)\\b')],
  ['still', 'nearlight', 3, R('\\b(?:stop|stay|sit|park|wait|rest|stand)\\b(?: \\w+)? (?:in|on|inside|at) it\\b')],
  ['still', 'nearlight', 3, /\b(?:hand ?brake|engine off|switch off|turn off|put the brakes? on|brakes on|slam on|hit the brakes?)\b/],
  ['still', '', 2, /\b(?:stop|stops|stopped|stopping|stand still|sit still|keep still|stay still|hold still|be still|stay put|freeze|frozen|wait|waiting|halt|brake|brakes|braking|park|parking|parked|stationary|motionless|pause)\b/],
  ['still', '', 1, /\b(?:still|stand|standing|sit|sitting|stay|rest)\b/],
  ['still', 'any', 1, /\b(?:lazy|lazing|nothing|loiter\w*|idle|give up|sleep|asleep|nap|hang about|hang around|hanging about|hanging around|stuck|bone idle)\b/, { any: 1 }],
  ['still', '', 2, R('\\b(?:keep|carry on|always be|never stop|dont stop) (?:MOVING|on the move)\\b(?! (?:forwards?|straight|ahead|to|towards?|on|closer|until|till|round|around|over|up|past|through|fast|faster|slow|slowly|back|backwards|away)\\b)'), { flip: 1, own: 1 }],

  // ---- wandering: any moving about that gets them no closer ----
  ['wander', '', 3, R('\\b(?:round|around|circle|circles|circling|orbit\\w*|laps? (?:of|round|around)|rings? (?:round|around)) .{0,8}\\bLT\\b')],
  ['wander', '', 3, /\b(?:circling|circles|circled|in a circle|(?<!the |yellow |that |this |big |bright )circle|orbit\w*|laps?|round and round|around and around|in a circle|zig ?zag\w*|weav\w+|swerv\w+|wander\w*|roam\w*|faff\w*|dither\w*|dawdl\w+|(?:mess|muck|fool|play|lark|clown|dick|fanny|arse|piss)\w* (?:about|around)|scenic route|long way|all over the place|everywhere)\b/],
  ['wander', '', 2, R('\\bPLAY (?:about|around|round)\\b(?! (?:it|the|that|this|them|each|and round)\\b)')],
  ['wander', '', 2, /\b(?:straight|direct|directly|bee ?line|shortest way|quickest way)\b(?! (?:up|over|past|through|off|down|on|away|back)\b)/, { flip: 1 }],

  // ---- away from the light: backwards, past it, leaving ----
  ['parts', '', 4, /\b(?:turn|switch|shut|cut|kill|power)\b(?: \w+){0,2} (?:rockets?|boosters?|thrusters?|jets?|engines?|wings?|power) (?:off|down)\b|\b(?:turn|switch|shut|cut|kill) (?:off|down) (?:your |the |their )?(?:rockets?|boosters?|thrusters?|jets?|engines?|wings?)\b/, { flip: 1 }],
  ['away', '', 3, R('\\b(?:past|beyond|out of|through|away from|leave|leaves|leaving|miss|missing|overshoot\\w*|overrun)\\b.{0,8}\\bLT\\b')],
  ['away', '', 3, /\b(?:overshoot\w*|too far|backandforth|to and fro|in and out|there and back|out again|back out)\b/],
  ['away', '', 2, /\b(?:backwards?|back|reverse|reversing|retreat\w*|wrong way|other way|turn back|run away|go away|move away|further away|farther away|away|leave|leaves|leaving)\b(?! (?:to|in|into|up|on|onto|towards?|here|from the (?:wall|edge|gap|sweepers?|sides?))\b)/],

  // ---- the light ----
  ['face', '', 2, R('\\b(?:look|face|facing|looking|point|pointing|aim|aiming|stare|staring|watch)\\b.{0,14}\\b(?:LT|where youre going|forwards?)\\b')],
  ['face', '', 2, /\bturn(?:ing)? (?:around|round|about)\b/, { turn: 1 }],
  ['inlight', '', 2, R('\\b(?:in|into|inside|touch|touching|enter|visit|hit|tag|onto|on)\\b.{0,10}\\bLT\\b')],
  ['inlight', '', 2, R('\\bGO(?: \\w+)? (?:in|into|inside|on|onto) (?:it|there)\\b')],
  ['closer', '', 1, R('\\bLT\\b|\\b(?:exit|home|there)\\b')],
  ['closer', '', 1, /\b(?:forwards?|forrards|closer|nearer|get there|go there|make progress|keep going|straight ahead|onwards?|ahead|between|in between|through the middle)\b/],

  // ---- the obstacle ----
  ['crash', '', 3, R('\\b(?:hit|hits|hitting|touch|touches|touching|crash|crashes|crashing|bump|bumps|bumping|bash|bashing|smash|smashing|slam|slamming|ram|ramming|headbutt\\w*|nut|bang|banging|knock|knocking|scrape|scraping|brush|clip|clipping|run into|running into|drive into|driving into|fly into|flying into|go into|going into|smack|smacking|whack|face ?plant\\w*|bounce off|bouncing off|get hit by|getting hit by|hit by)\\b.{0,20}\\b(?:WL|sides?|things?|stuff|anything|everything|roof|ceiling|it|them)\\b')],
  ['crash', '', 2, /\b(?:crash|crashes|crashing|collide|colliding|bump|bumping|bash|bashing|smash|smashing)\b/],
  ['crash', '', 3, R('\\b(?:away from|avoid|avoiding|clear of|miss|dodge|dodging|mind|careful of|watch out for)\\b.{0,8}\\b(?:WL|everything)\\b'), { dont: 1 }],
  ['round', '', 2, R('\\b(?:round|around|past the side of)\\b.{0,8}\\b(?:it|that|them|OB|sides?|the edge|corner)\\b|\\bGO (?:round|around)\\b(?! (?:and|in)\\b)|\\b(?:bridge|stairs?|staircase|steps|way round|way around|side gap|plank)\\b|\\b(?:use|find|take|via|by|along)\\b.{0,8}\\bsides?\\b|\\b(?:through|thru|find|use|using|take|via|for)\\b.{0,10}\\bgap\\b|\\bsneak\\w*\\b')],
  ['opening', '', 2, R('\\b(?:through|thru|into|for|find|use|using|to|take|via|at|in)\\b.{0,10}\\b(?:hole|opening|door|doorway|slot|letter ?box|tunnel|way through|passage|window)\\b|\\bsqueeze\\w*\\b|\\bthread\\w*\\b')],
  ['before', '', 2, R('\\b(?:this|same|wrong|start|near) side\\b|\\b(?:hang|hanging|stay|staying|stop|stopping|wait|waiting|stuck|faff\\w*|sit|sitting|camp\\w*|loiter\\w*|queue|queuing)\\b.{0,16}\\b(?:before|behind|in front of|this side|at the (?:OB)|by the (?:OB)|at the start|near the start)\\b|\\bstay at the start\\b')],
  ['high', 'nearwall', 3, R('\\b(?:over|above|clear|on top of)\\b.{0,8}\\b(?:OB|it|top|that|them|everything)\\b|\\b(?:up|climb|rise|higher|high|jump|fly|lift|take ?off|boost|hop|bounce)\\b.{0,24}\\b(?:near|at|before|by|close to|get to|reach|next to|in front of)\\b.{0,10}\\b(?:OB|it|edge)\\b|\\b(?:jump|jumping|hop|hopping|leap|leaping|clear|clearing|vault|vaulting|hurdle|hurdling) (?:the |that |this )?(?:OB|it)\\b')],
  ['round', '', 4, /\b(?:bridge|stairs?|staircase|steps|plank)\b/],
  ['high', '', 2, R('\\b(?:up to(?! (?:the |a |that )?LT\\b)|to the top|upstairs|up there|next floor|top floor|up top|upper floor)\\b')],
  ['land', '', 3, /\b(?:land|landing|lands|touch ?down|come down|get down|back down)\b/],
  ['past', '', 2, /\b(?:get over|make it over|get by|cross|crossing|beat|pass|passed|get through|get past|make it past|get across|make it across|go past|going past)\b/],
  ['past', '', 1, /\b(?:past|beyond|across|other side|far side)\b/],

  // ---- edges and falling ----
  ['toppled', '', 4, /\b(?:end up|ends up|ending up|finish|land|park|stop|be|get|lie|lying|go|stay|sit|wait)\b.{0,14}\b(?:upside ?down|on (?:your|their|its|his|her) (?:back|backs|head|heads|roof|roofs))\b/],
  ['toppled', '', 3, /\b(?:fall|falling|fell|tip|tipping|topple|toppling|roll|rolling|flip|flipping|turn|turning|keel|keeling|going|go)\b.{0,4}\bover\b|\b(?:upside ?down|on (?:your|their|its|his|her) (?:back|backs|head|heads|roof|roofs|side|sides)|wheels in the air|legs in the air|wrong way up|turn turtle)\b/],
  ['fall', '', 3, /\b(?:fall|falls|falling|fell|drop|dropping|drive|driving|go|going|jump|jumping|leap|leaping|roll|rolling|throw (?:yourself|themselves)|run|running|walk|walking|slide|sliding|tumble|tumbling|plunge|plummet|come|coming|fly|flying|bounce|bouncing|hop|hopping)\b.{0,8}\boff\b|\boff (?:the )?(?:edge|side|sides|end|platform|map|world|course|stage|floor|track|court)\b|\bover the (?:edge|side)\b|\b(?:in|into|down) (?:the )?(?:gap|pit|void|abyss|drop|chasm)\b/],
  ['fall', '', 2, /\b(?:fall|falls|falling|fell|die|dies|dying|death|dead|void|suicidal|lemmings?|kill (?:yourself|yourselves|themselves))\b/],
  ['fall', '', 4, /\b(?:stay|keep|remain|stick)\b.{0,6}\bon (?:the )?(?:platform|map|court|track|stage|course|pitch|board|top)\b/, { dont: 1 }],
  ['edge', '', 3, /\b(?:away from|avoid|clear of|back from|careful of|careful near|mind)\b.{0,8}\b(?:edge|edges|cliff|sides?)\b/, { dont: 1 }],
  ['edge', '', 1, /\b(?:edge|edges|cliff|brink|drop)\b/],

  // ---- up, down and about ----
  ['high', 'highup', 3, /\btoo (?:high|far up)\b|\b(?:into|to|in) (?:outer )?space\b|\bspace\b|\bso high\b|\bto the moon\b|\binto orbit\b|\bthrough the roof\b/],
  ['high', '', 2, /\b(?:stay|keep|go|be|fly|get|going|staying|flying)\b.{0,6}\b(?:low|lower|down)\b|\b(?:descend|lower|duck|crouch|low)\b/, { flip: 1 }],
  ['ground', '', 3, /\b(?:floor|ground|deck|grass|earth)\b.{0,10}\b(?:is|its|was)\b.{0,6}\blava\b|\blava\b/, { flip: 1 }],
  ['ground', '', 2, /\b(?:ground|floor|deck|earth|grounded|wheels down|feet down)\b/],
  ['air', '', 1, /\b(?:in the air|mid ?air)\b/],
  ['air', '', 2, /\b(?:fly|flies|flying|flight|float|floating|hover|hovering|airborne|glide|gliding|soar|soaring|off the ground|stay up|like a (?:bird|plane|bee|helicopter|butterfly|superhero))\b/],
  ['high', '', 2, /\b(?:go|goes|going|get|getting|fly|flies|flying|climb|climbing|float|floating|head|heading|rise|rising|shoot|zoom)\b (?:right |really |way |straight |very |so |nice and )?(?:up|high|higher|upwards?)\b(?! (?:to|the|a|those|them|and over|over)\b)/],
  ['turns', '', 4, /\b(?:get|gets|getting|go|be|make yourself|make yourselves) (?:really |properly |very |a bit |nice and )?dizzy\b|\b(?:spin|spins|spinning|twirl|turn|rotate|pirouette|donuts?|doughnuts?)\b.{0,14}\b(?:four|4|a few|three|3|five|5|some) times\b|\b(?:four|4|a few|three|3|five|5) (?:spins|twirls|turns|pirouettes|donuts|doughnuts)\b/],
  ['peak', '', 4, /\b(?:touch|touches|touching|reach|reaching|hit|kiss|tap|get to|go to|up to|up into|into|as high as)\b.{0,12}\b(?:sky|skies|ceiling|clouds?|heavens|stars|moon|roof of the gym)\b/],
  ['peak', '', 3, /\b(?:go|get|fly|float|climb|shoot|pop|nip) (?:right |really |way )?(?:up|high|higher)\b.{0,10}\b(?:then|and then|and|before you) (?:come|comes|get|go|float|drop|fly) (?:back )?down\b/],
  ['high', '', 1, /\b(?:up|high|higher|climb|climbing|rise|rising|height|altitude|take ?off|lift ?off|blast off|sky|tall|ceiling|like a rocket)\b/],
  ['jump', '', 2, /\b(?:jump|jumps|jumping|hop|hops|hopping|bounce|bounces|bouncing|leap|leaping|boing|bunny ?hop|like a (?:frog|kangaroo|rabbit|bunny|flea))\b/],
  ['flip', '', 2, /\b(?:flip|flips|flipping|back ?flips?|front ?flips?|kick ?flips?|somersaults?|barrel ?rolls?|cartwheels?|tumbles?|loop the loop|loops?|tricks?|stunts?|show ?off|acrobat\w*)\b/],
  ['twirl', '', 2, /\b(?:spin|spins|spinning|twirl|twirls|twirling|pirouettes?|ballerina|ballet|dough?nuts?|donuts?|dizzy|rotate|rotating|waltz)\b/],
  ['side', '', 2, /\b(?:sideways|on (?:your|their|its) sides?|tilt|tilted|lean|leaning)\b/],
  ['upright', '', 2, /\b(?:upright|right way up|the right way|stand up|balance|balanced|level|steady|stable|on (?:your|their|all four) (?:wheels|feet))\b/],
  ['fast', '', 2, /\b(?:slow|slower|slowly|slow down|careful|carefully|gentle|gently|easy|calm|calmly|ease off|like a (?:snail|sloth|tortoise|slug|grandma|nan))\b/, { flip: 1 }],
  ['fast', '', 2, /\b(?:fast|faster|quick|quicker|quickly|hurry|speed|speedy|speeding|rush|rushing|zoom|zooming|full throttle|floor it|leg it|race|racing|sprint|gun it|foot down|pedal|get a move on|shift|flat out|full speed|top speed)\b/],
  ['time', '', 2, /\b(?:ages|too long|forever|waste time|wasting time|late|dilly ?dally|all day|slow ?poke|take (?:your|their) time|time)\b/],
  ['parts', '', 1, /\b(?:rockets?|boosters?|thrusters?|jets?|engines?|fuel|wings?|flap|flaps|flapping|springs?|balloons?|suckers?|wheels?|legs?|power|battery|energy|effort)\b/],
];

/* when it counts */
const WHENS = [
  ['farlight', R('\\b(?:until|till|til|before)\\b.{0,18}\\b(?:LT|there)\\b|\\bon the way\\b|\\b(?:far|far away|a long way|miles) from\\b.{0,8}\\bLT\\b|\\bat the start\\b|\\bto start with\\b')],
  ['nearlight', R('\\b(?:near|at|by|in|close to|next to|around|reach|reaches|get to|got to|arrive|arrives|approach|approaching|on|inside)\\b.{0,8}\\bLT\\b|\\b(?:when|once|after|as|if) (?:you|they|youre|theyre|it|its)?\\s?(?:get |got |are |arrive|reach |re |is )?(?:there|arrive|arrived|close|closer|near|nearly there|almost there|in it|in)\\b|\\bat the end\\b|\\bnear the end\\b')],
  ['nearwall', R('\\b(?:near|at|by|close to|next to|reach|get to|got to|approach|approaching|against|in front of|for|until|till)\\b.{0,8}\\bOB\\b')],
  ['after', R('\\b(?:after|past|over|beyond|once youre over|other side|far side|behind)\\b.{0,10}\\b(?:OB|side|it)\\b|\\bother side\\b|\\bfar side\\b')],
  ['before', R('\\b(?:before|in front of|this side of)\\b.{0,10}\\b(?:OB|side)\\b|\\bthis side\\b')],
  ['inair', /\b(?:in the air|mid ?air|while (?:youre )?(?:flying|jumping|floating|hovering)|when (?:youre )?(?:flying|jumping|in the air|floating)|during the jump|on the way over)\b/],
  ['onground', /\b(?:on the (?:ground|floor|deck)|while (?:youre )?(?:driving|walking|rolling)|when (?:youre )?(?:driving|landed|down|on the))\b/],
  ['highup', /\b(?:when|while|once) (?:youre |theyre )?(?:too )?(?:high|high up)\b/],
];
const SKIPWHEN = { nearlight: ['closer', 'inlight', 'away', 'face', 'wander'], nearwall: ['crash', 'opening', 'round', 'past', 'before'], after: ['past', 'before', 'crash', 'opening', 'round', 'away', 'closer'], before: ['past', 'before', 'crash', 'opening', 'round', 'away', 'closer'], inair: ['air', 'ground'], onground: ['ground', 'air', 'land'] };

const NEG = /\b(?:dont|do not|doesnt|never|no|not|avoid|avoiding|without|quit|cant|cannot|mustnt|shouldnt|wont|nobody|nor|less|enough of|refuse|no more|instead of|rather than|isnt|arent)\b/;
const LOADS = /\b(?:really|very|super|loads|lots|always|never ever|massively|seriously|definitely|mega|absolutely|as \w+ as (?:you|they) can|at all costs|whatever happens|totally|extremely|no matter what)\b|!!/;
const BIT = /\b(?:a bit|a little|slightly|kind of|sort of|sometimes|a touch|gently|maybe|try to|a tad|preferably|if (?:you|they) can|ideally)\b/;

/* tidy up: capitals, apostrophes, text-speak and typos */
const FIX = { dnt: 'dont', u: 'you', ur: 'your', r: 'are', wen: 'when', wheb: 'when', lite: 'light', lihgt: 'light', ligth: 'light', thru: 'through', n: 'and', pls: '', plz: '', please: '', abit: 'a bit', alot: 'loads', tho: '', cud: 'could', gd: 'good', ov: 'of', wiv: 'with', nd: 'and', da: 'the', teh: 'the', hte: 'the', ot: 'to', wal: 'wall', wals: 'walls', orf: 'off', whit: 'with', jus: 'just', ge: 'get', stp: 'stop', gro: 'go', fal: 'fall', fel: 'fell', ded: 'dead', bakflip: 'backflip', im: '', arnt: 'arent', thier: 'their', ther: 'their', theyre: 'theyre', propa: 'really', proper: 'really', rly: 'really', bk: 'back', rnd: 'round', arnd: 'around', b4: 'before', str8: 'straight', strait: 'straight', gunna: 'going to', gonna: 'going to', wanna: 'want to', dat: 'that', dis: 'this', dem: 'them', oi: '', lads: '', mate: '', guys: '', numpties: 'you', numpty: 'you' };
const EXTRA = 'go get the and you your they them their when where then with from make makes keep more some this that want need should could would will just only else have has been was are not for all any can cant did how who why what were into onto over under after before again also well good nice best first last next long short big small little left right front made many much each every both other same another while because about than too very back down out off come came take took give gave let lets put set try tried use used work turn move moves moving run walk drive drives head heads bit lot now here day end person people thing things way ways someone everyone nobody something anything nothing everything always never must might may shall able quite pretty really like likes liked love hate think know say said tell told ask call feel see saw look show play player game level start finish crowd rule rules biscuit biscuits treat treats dog cat bird car cars cow cows sofa bin duck fridge toilet trolley backflip backflips kickflip kickflips somersault doughnut doorway letterbox forwards backwards upside sideways around round circles circling straight line middle centre center inside leave leaving messing wander stop there doing going around driving moving getting being until once reach close closer near nearly almost'.split(' ');
let VOCAB = null;
function vocab() {
  if (VOCAB) return VOCAB; const set = new Set(EXTRA);
  const eat = s => (s.replace(/\\[bws1]|\(\?[:!=]/g, ' ').match(/[a-z]{3,}/g) || []).forEach(w => set.add(w));
  SAY.forEach(l => eat(l[3].source)); WHENS.forEach(l => eat(l[1].source)); eat(NEG.source); eat(LOADS.source); eat(BIT.source); eat(LT); eat(OB); eat(GO); eat(PLAY); eat(MOVING);
  return VOCAB = [...set];
}
function dist(a, b, max) {                   // edit distance where a swapped pair counts once
  const n = a.length, m = b.length; if (Math.abs(n - m) > max) return 9;
  let p2 = null, p = Array.from({ length: m + 1 }, (_, i) => i);
  for (let i = 1; i <= n; i++) {
    const c = [i]; let lo = i;
    for (let j = 1; j <= m; j++) {
      let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
      c[j] = v; if (v < lo) lo = v;
    }
    if (lo > max) return 9; p2 = p; p = c;
  }
  return p[m];
}
const RANK = new Set('light wall fall falling edge higher high crash crashing touch jump land landing stop slow forward backwards rocket rockets upright spin flip ground through hole gap away close closer straight towards around round circles'.split(' '));
function tidy(t) {
  t = String(t || '').toLowerCase().replace(/[\u2018\u2019'`]/g, '').replace(/[^a-z0-9!\s]/g, ' ').replace(/\s+/g, ' ').trim();
  t = t.replace(/\b(fa?l+|fell|fal+ing|drop|dropping|jump|jumping|drive|driving|go|going) of\b(?! the (wall|light))/g, '$1 off');
  const V = vocab(), has = new Set(V);
  t = t.split(' ').map(w => {
    if (FIX[w] !== undefined) return FIX[w];
    if (w.length < 4 || has.has(w) || /\d|!/.test(w)) return w;
    const sq = w.replace(/(.)\1{2,}/g, '$1$1'); if (has.has(sq)) return sq; const s1 = w.replace(/(.)\1{2,}/g, '$1'); if (has.has(s1)) return s1;
    const max = w.length > 7 ? 2 : 1; let best = null, bd = 9;
    for (const v of V) { if (v.length < 3 || (v[0] !== w[0] && v[1] !== w[0])) continue; const d = dist(w, v, max); if (d < bd || (d === bd && RANK.has(v) && !RANK.has(best))) { bd = d; best = v; } }
    return bd <= max ? best : w;
  }).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  // things that are one idea, not two
  t = t.replace(/\b(?:backwards?|back) and (?:forth|forwards?)\b|\bforwards? and back(?:wards)?\b/g, 'backandforth');
  // who it's said to doesn't matter
  for (let k = 0; k < 3; k++) t = t.replace(/^(?:ok |okay |right |now |and |so |then |just |can you |could you |will you |i want (?:you|them|it) to |i need (?:you|them|it) to |make (?:them|it|him|sure they|sure you) |tell them to |get them to |they (?:should|need to|must|have to|shouldnt|mustnt) |you (?:should|need to|must|have to) |try to |try and |lets |let them |the (?:cars?|cows?|sofas?|bins?|ducks?|fridges?|toilets?|trolleys?|crowd) (?:should|need to|must|have to) )/, m => /shouldnt|mustnt/.test(m) ? 'dont ' : '');
  return t.trim();
}

/* one clause -> one rule, or null when they'd just stare at you */
function readOne(raw, column, ctx) {
  ctx = ctx || {}; let t = tidy(raw); if (!t) return null;
  // "stop moving" is stopping; "stop falling off" is a don't
  let stopNeg = false; const sg = /\b(?:stop|quit|no more|enough|pack in|cut out)(?: (?:it|them|yourself|yourselves|all that|that|all the|the))? (\w+ing)\b(.*)$/.exec(t);
  if (sg) {
    if (new RegExp('^' + MOVING + '$').test(sg[1]) && /^(?:$| (?:when|once|as soon as|after|if|there|now|here)\b| (?:at|in|on|inside|near|by|right in) (?:the |a )?(?:light|goal|target|circle|ring|middle|centre|center|it|there|yellow)\b)/.test(sg[2])) t = t.replace(sg[0], 'stop' + sg[2]);
    else { stopNeg = true; t = (t.slice(0, sg.index) + ' ' + sg[1] + sg[2]).trim(); }
  }
  let hit = null; const find = () => { hit = null;
  for (const [what, when, score, re, opt] of SAY) { const m = re.exec(t); if (m) { const s = score * 1000 + m[0].length; if (!hit || s > hit.s) hit = { what, when, score, opt: opt || {}, s, at: m.index, len: m[0].length }; } }
  }; find();
  // "stop moving, lads": nothing else in it means anything, so it is just "stop"
  if (!hit && sg && stopNeg && new RegExp('^' + MOVING + '$').test(sg[1])) { stopNeg = false; t = 'stop'; find(); }
  if (!hit) return null;
  let { what, when } = hit; const o = hit.opt;
  const outside = t.slice(0, hit.at) + ' ' + t.slice(hit.at + hit.len), inner = NEG.test(t.slice(hit.at, hit.at + hit.len));
  let neg = stopNeg || NEG.test(o.own ? outside : t) || /\btoo (?:high|low|fast|slow|slowly|far|long|much|close|hard|quick|quickly)\b/.test(t);
  let side = neg || (column === 'dont' && !(o.own && inner)) ? 'dont' : 'do';
  if (o.flip) side = side === 'dont' ? 'do' : 'dont';
  if (o.dont) side = 'dont';
  if (o.turn && side === 'dont') what = 'away';             // "turn round" is facing it; "don't turn round" is not going back
  // on a course with nothing in the way, "round it" and "past it" can only mean the light
  if (ctx.flat) { if (what === 'round') what = 'wander'; if (what === 'past') what = 'away'; }
  if (!when) for (const [w, re] of WHENS) if (re.test(t)) { if ((SKIPWHEN[w] || []).includes(what) || (w === 'highup' && what !== 'high') || (ctx.flat && ['nearwall', 'before', 'after'].includes(w))) continue; when = w; break; }
  if (!when) when = what === 'still' && side === 'do' && !o.any ? 'nearlight' : 'any';
  if (ctx.flat && ['nearwall', 'before', 'after'].includes(when)) when = 'any';
  if (what === 'still' && side === 'dont' && when === 'nearlight' && !R('\\bLT\\b').test(t)) when = 'any';
  if (what === 'high' && when === 'nearwall' && side === 'dont' && /\btoo\b/.test(t)) when = 'highup';
  const amt = BIT.test(t) ? 1 : LOADS.test(t) || /[A-Z]{5,}/.test(raw) || /([a-z])\1{3,}/i.test(raw) ? 3 : 2;
  return { side, what, when, amt, text: clean(raw) };
}
function clean(s) { s = String(s).replace(/\s+/g, ' ').trim().replace(/[.,;]+$/, ''); return s.length > 70 ? s.slice(0, 67) + '...' : s; }

/* a sentence can hold a few ideas: split it, keep whichever parts mean something */
function read(raw, column, ctx) {
  const bits = String(raw || '').split(/\s*(?:[.;\n]|,|\band then\b|\bthen\b|\bbut\b|\band also\b|&|\+)\s*/i).flatMap(b => {
    if (/\b(?:back(?:wards)?|forwards?) and (?:forth|forwards?|back(?:wards)?)\b|\bround and round\b|\baround and around\b|\bin and out\b|\bto and fro\b|\bthere and back\b/i.test(b)) return [b];
    const p = b.split(/\s+\band\b\s+/i); if (p.length === 1) return p;
    const r = p.map(q => readOne(q, column, ctx)); const seen = new Set(r.filter(Boolean).map(q => q.what + q.when));
    return r.every(Boolean) && seen.size === p.length ? p : [b];
  }).map(s => s.trim()).filter(Boolean);
  const out = [], miss = [];
  for (const b of bits) { const r = readOne(b, column, ctx); if (r) { if (!out.some(q => q.what === r.what && q.when === r.when)) out.push(r); } else if (b.split(' ').length > 1) miss.push(b); }
  if (!out.length) { const r = readOne(raw, column, ctx); if (r) out.push(r); }
  return { rules: out, missed: miss };
}

/* what they heard, said back in plain words */
const DOING = { closer: 'every step closer to the light', away: 'every step away from the light', inlight: 'each visit to the light', high: 'being high up', air: 'being off the ground', ground: 'touching the floor',
  fast: 'going fast', still: 'standing still', flip: 'going head over heels', twirl: 'spinning round and round', upright: 'being the right way up', toppled: 'being on your back or side', side: 'being tipped on your side',
  crash: 'touching a wall', fall: 'falling off', jump: 'every jump', land: 'a nice soft landing', parts: 'using the strapped-on bits', time: 'every second that goes by', edge: 'being near an edge',
  past: 'being past the {o}', before: 'still being on this side', face: 'looking at the light', opening: 'every step towards the way through', round: 'every step towards the way round', wander: 'any moving about that gets them no closer', peak: 'every new height record, up to six metres', turns: 'each of their first four spins' };
const WHENSAY = { any: '', nearwall: 'near the {o}', before: 'on this side', after: 'once past the {o}', nearlight: 'near the light', inair: 'while in the air', onground: 'while on the ground', highup: 'above the clouds', farlight: 'until the light' };
function heard(r, noun) { const s = DOING[r.what] + (WHENSAY[r.when] ? ', ' + WHENSAY[r.when] : ''); return s.replace(/\{o\}/g, noun || 'wall'); }

/* goals in their own words */
const GOALSAY = [['upside', /upside ?down|on (your|their) (back|head|roof)/], ['flips', /flip|somersault|trick|stunt|barrel/], ['dizzy', /spin|dizzy|twirl|donut|doughnut|circles/], ['sky', /sky|high|space|up\b|cloud|moon|climb/], ['air', /air|fly|float|hover|stay up|airborne/], ['park', /light|park|home|goal|there|finish|stop/]];
function readGoal(t) { t = tidy(t); for (const [g, re] of GOALSAY) if (re.test(t)) return g; return null; }

root.WORDS = { read, readOne, tidy, heard, readGoal, DOING, WHENSAY };
if (typeof module !== 'undefined' && module.exports) module.exports = root.WORDS;
})(typeof globalThis !== 'undefined' ? globalThis : self);
