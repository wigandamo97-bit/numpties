// what ordinary people type, and what the crowd should hear. F = first lesson (nothing in the way)
const W=require('../site/words.js');
const T=`
F|do|go to the light|+closer
F|do|drive to the light|+closer
F|do|head for the light|+closer
F|do|move towards the yellow circle|+closer
F|do|get to the goal|+closer
F|do|go there|+closer
F|do|come here|
F|do|turn around and go to the light|+face,+closer
F|do|stop at the light|+still@nearlight
F|do|stop when you get to the light|+still@nearlight
F|do|when you get to the light stop|+still@nearlight
F|do|once you are in the light stay there|+still@nearlight
F|do|stay in the light|+still@nearlight
F|do|stop in the light and dont move|+still@nearlight
F|do|stop|+still@nearlight
F|do|stop moving|+still@nearlight
F|do|stop driving when you get there|+still@nearlight
F|do|park|+still@nearlight
F|do|park in it|+still@nearlight
F|do|stop on it|+still@nearlight
F|do|brake when you reach the light|+still@nearlight
F|do|freeze when you are in the light|+still@nearlight
F|do|just stop there|+still@nearlight
F|do|stop inside the light|+still@nearlight
F|do|dont move when you are in the light|+still@nearlight
F|do|stand still|+still@nearlight
F|do|wait in the light|+still@nearlight
F|do|chill in the light|+still@nearlight
F|do|stop right in the middle|+still@nearlight
F|dont|stop|-still
F|dont|stand still|-still
F|dont|stop until you get to the light|-still@farlight
F|do|dont stop until you get there|-still@farlight
F|do|stop going around it|-wander
F|do|stop going round the light|-wander
F|do|stop going in circles|-wander
F|do|stop circling it|-wander
F|do|dont circle|-wander
F|dont|go round it|-wander
F|dont|go around the light|-wander
F|dont|drive in circles|-wander
F|dont|keep going round|-wander
F|dont|do laps|-wander
F|dont|orbit the light|-wander
F|dont|mess about|-wander
F|dont|faff about|-wander
F|dont|drive all over the place|-wander
F|dont|wander off|-wander
F|dont|zigzag|-wander
F|do|go straight there|-wander
F|do|go in a straight line|-wander
F|do|go directly to the light|-wander
F|do|take the shortest way|-wander
F|do|stop driving around like idiots|-wander
F|do|stop running about|-wander
F|dont|go backwards|-away
F|dont|reverse|-away
F|dont|go away from the light|-away
F|dont|leave the light|-away
F|dont|leave|-away
F|dont|drive past it|-away
F|dont|go past the light|-away
F|dont|overshoot|-away
F|dont|go too far|-away
F|dont|go back and forth|-away
F|dont|go in and out|-away
F|do|stop going backwards and forwards|-away
F|do|stop leaving the light|-away
F|do|dont come back out|-away
F|dont|drive off|-fall
F|dont|fall off|-fall
F|dont|fall off the edge|-fall
F|dont|go off the side|-fall
F|dont|drive off the map|-fall
F|dont|die|-fall
F|do|stay on the floor|+ground
F|do|stay on the platform|-fall
F|do|stop falling off|-fall
F|do|stop driving off the edge|-fall
F|dont|go near the edge|-edge
F|do|keep away from the edges|-edge
F|do|slow down|-fast
F|do|slow down near the light|-fast@nearlight
F|do|go slower when you get close|-fast@nearlight
F|dont|go so fast|-fast
F|do|go faster|+fast
F|do|hurry up|+fast
F|dont|take all day|-time
F|do|be quick|+fast
F|do|go in the light|+inlight
F|do|get in the circle|+inlight
F|do|touch the light|+inlight
F|do|look at the light|+face
F|do|face the light|+face
F|do|spin|+twirl
F|do|do donuts|+twirl
F|do|do a flip|+flip
F|dont|flip over|-toppled
F|dont|roll over|-toppled
F|dont|end up upside down|-toppled
F|do|stay the right way up|+upright
F|do|keep your wheels on the floor|+ground
F|dont|crash into each other|-crash
F|do|be nice|
F|do|asdfgh|
W|do|go over the wall|+high@nearwall
W|do|fly over the wall|+high@nearwall
W|do|jump the wall|+high@nearwall
W|do|jump over it|+high@nearwall
W|do|hop over the wall|+high@nearwall
W|do|get over the wall|+high@nearwall
W|do|climb over the wall|+high@nearwall
W|do|go up when you get to the wall|+high@nearwall
W|do|use your rockets to get over the wall|+high@nearwall
W|do|boost over the wall|+high@nearwall
W|do|fly|+air
W|do|fly to the light|+air
W|do|take off|+high
W|do|go up|+high
W|do|go higher|+high
W|dont|fly too high|-high@highup
W|dont|go into space|-high@highup
W|do|stay low|-high
W|do|go round the wall|+round
W|do|go around it|+round
W|do|go round the side|+round
W|do|drive around the wall|+round
W|do|use the gap at the side|+round
W|do|sneak round the edge of the wall|+round
W|do|go past the wall|+past
W|do|get to the other side|+past
W|do|get past it|+past
W|dont|hit the wall|-crash
W|dont|touch the wall|-crash
W|dont|crash|-crash
W|dont|bump into the wall|-crash
W|do|avoid the wall|-crash
W|do|stay away from the wall|-crash
W|do|stop hitting the wall|-crash
W|do|stop crashing into it|-crash
W|do|smash through the wall|+crash
W|dont|stay on this side|-before
W|dont|get stuck behind the wall|-before
W|dont|wait at the wall|-before
W|do|land on the other side|+land@after
W|do|land after the wall|+land@after
W|do|land in the light|+land@nearlight
W|do|land softly|+land
W|do|come down after the wall|+land@after
W|do|touch the ground near the light|+ground@nearlight
W|do|get back on the floor after the wall|+ground@after
W|do|stop flying when you are past the wall|-air@after
W|dont|fly after the wall|-air@after
W|do|stop when you get to the light|+still@nearlight
W|do|go to the light|+closer
W|dont|go backwards|-away
W|dont|fall off|-fall
W|do|go through the hole|+opening
W|do|fly through the hole|+opening
W|do|aim for the hole|+opening
W|do|go through the letterbox|+opening
W|do|go through the doorway|+opening
W|do|use the door|+opening
W|do|squeeze through|+opening
W|do|use the bridge|+round
W|do|cross the bridge|+round
W|do|go over the bridge|+round
W|do|take the bridge|+round
W|dont|fall in the gap|-fall
W|dont|fall down the hole|-fall
W|dont|drive into the gap|-fall
W|do|jump over the gap|+high@nearwall
W|do|fly over the gap|+high@nearwall
W|do|jump the gap|+high@nearwall
W|do|go up the stairs|+round
W|do|use the stairs|+round
W|do|climb the stairs|+round
W|do|take the steps|+round
W|do|fly up to the top|+high
W|do|get upstairs|+high
W|dont|touch the sweepers|-crash
W|dont|get hit by the sweepers|-crash
W|do|dodge the sweepers|-crash
W|do|jump over the sweepers|+high@nearwall
W|do|wait for the sweepers|+still@nearwall
W|do|go between the sweepers|+closer
W|do|fly over everything|+high@nearwall
W|do|do a backflip over the wall|+high@nearwall
W|do|do a flip in the air|+flip@inair
W|do|bounce|+jump
W|do|bounce over the wall|+high@nearwall
W|do|flap your wings|+parts
W|do|use your rockets|+parts
W|dont|use your rockets near the light|-parts@nearlight
W|do|turn your rockets off at the light|-parts@nearlight
W|do|go to the light but dont touch the wall|+closer,-crash
W|do|fly over the wall then land in the light|+high@nearwall,+land@nearlight
W|do|go over the wall, stop at the light|+high@nearwall,+still@nearlight
W|do|go round the wall and stop in the light|+round,+still@nearlight
`.trim().split('\n').map(l=>l.split('|'));
let bad=0;for(const [c,col,t,e] of T){const got=W.read(t,col,{flat:c==='F'}).rules.map(q=>(q.side==='do'?'+':'-')+q.what+(q.when!=='any'?'@'+q.when:'')).join(',');if(got!==e){bad++;console.log(`x ${c} ${col.padEnd(4)} "${t}"  got ${got||'(nothing)'}  want ${e||'(nothing)'}`);}}
console.log(T.length-bad+' of '+T.length);
