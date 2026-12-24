require('./shot.js')(async p=>{await p.screenshot({path:'/tmp/o1.png'});await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/o2.png'});});
