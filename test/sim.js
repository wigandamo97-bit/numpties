const N=require('../site/engine.js'),W=require('../site/words.js'),REP=require('../site/report.js'),BOT=require('../site/bot.js');
// the Christmas pack's characters, so the robots can pick them too
const mod=JSON.parse(require('fs').readFileSync(__dirname+'/../site/mods/christmas/mod.json','utf8'));for(const c of mod.characters)N.BODIES['christmas.'+c.id]={name:c.name,hx:c.size[0]/2,hy:c.size[1]/2,hz:c.size[2]/2,pw:c.power||1};
module.exports={Game:BOT.Game,N,W,LV:BOT.LV,BOT};
