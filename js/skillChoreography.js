// Independent Canvas choreography. Inspired by the separation of Frame,
// SkillPaint and SkillEffect tables in bearbbi08/rongthantieuly (see docs/reference-study.md).
// All poses below are authored for Wizard Village; no source sprites or icon IDs are used.
const idle={nearHand:[10,-18],farHand:[-10,-18],nearElbow:[11,-24],farElbow:[-11,-24],lean:0,energy:0};
const key=(t,nearHand,farHand,nearElbow,farElbow,lean=0,energy=0)=>({t,nearHand,farHand,nearElbow,farElbow,lean,energy});
const rest=t=>({t,...idle});
export const SKILL_CLIPS=Object.freeze({
 fireball:{duration:.46,release:.17,color:'#ffb66f',bothHands:true,frames:[rest(0),key(.09,[3,-23],[-2,-23],[7,-26],[-5,-26],-1,.7),key(.17,[24,-23],[14,-24],[18,-26],[5,-26],3,1),key(.25,[26,-23],[12,-23],[19,-25],[3,-25],2,.3),key(.35,[16,-21],[-3,-20],[13,-24],[-6,-24],1,.05),rest(.46)]},
 icelance:{duration:.50,release:.20,color:'#a3edff',frames:[rest(0),key(.10,[-3,-29],[-10,-21],[5,-29],[-10,-25],-2,.65),key(.20,[24,-27],[-6,-23],[17,-29],[-9,-27],2,1),key(.29,[27,-22],[-4,-21],[18,-25],[-8,-25],3,.25),key(.39,[17,-20],[-8,-19],[13,-24],[-10,-24],1,.03),rest(.50)]},
 lightning:{duration:.58,release:.24,color:'#ffe5a2',frames:[rest(0),key(.12,[9,-35],[-12,-23],[12,-29],[-12,-27],-1,.7),key(.24,[5,-44],[-13,-29],[10,-34],[-13,-30],-1,1),key(.34,[17,-32],[-10,-26],[15,-29],[-12,-28],1,.5),key(.46,[14,-24],[-10,-21],[13,-26],[-11,-25],0,.08),rest(.58)]},
 clones:{duration:.64,release:.30,color:'#c6b6ff',bothHands:true,frames:[rest(0),key(.13,[3,-26],[-3,-26],[9,-25],[-9,-25],0,.5),key(.30,[1,-31],[-1,-31],[9,-27],[-9,-27],0,1),key(.42,[4,-30],[-4,-30],[10,-27],[-10,-27],0,.65),key(.53,[8,-23],[-8,-23],[11,-25],[-11,-25],0,.08),rest(.64)]},
 meteor:{duration:.72,release:.32,color:'#ffad78',bothHands:true,frames:[rest(0),key(.16,[13,-32],[-13,-32],[14,-27],[-14,-27],-1,.65),key(.32,[12,-44],[-12,-44],[15,-34],[-15,-34],-2,1),key(.46,[17,-39],[-17,-39],[16,-32],[-16,-32],-1,.6),key(.59,[14,-27],[-14,-27],[13,-26],[-13,-26],0,.1),rest(.72)]},
 blackhole:{duration:.64,release:.26,color:'#bb9dff',frames:[rest(0),key(.13,[5,-25],[-5,-23],[9,-27],[-8,-26],-1,.7),key(.26,[25,-29],[3,-25],[18,-29],[-2,-27],2,1),key(.38,[26,-27],[1,-25],[18,-28],[-3,-27],2,.65),key(.52,[16,-22],[-6,-21],[13,-25],[-9,-25],1,.1),rest(.64)]},
 awaken:{duration:.84,release:.36,color:'#e6eeb4',bothHands:true,frames:[rest(0),key(.16,[3,-28],[-3,-28],[8,-28],[-8,-28],0,.5),key(.36,[23,-31],[-23,-31],[14,-29],[-14,-29],0,1),key(.54,[25,-28],[-25,-28],[16,-27],[-16,-27],0,.9),key(.70,[17,-23],[-17,-23],[13,-25],[-13,-25],0,.2),rest(.84)]}
});
export function sampleSkillClip(id,seconds,duration){
 const clip=SKILL_CLIPS[id];if(!clip)return null;
 const t=Math.max(0,Math.min(clip.duration,seconds*clip.duration/(duration||clip.duration)));
 let i=clip.frames.findIndex(f=>f.t>=t);if(i<0)i=clip.frames.length-1;
 const a=clip.frames[Math.max(0,i-1)],b=clip.frames[i],u=a===b?1:(t-a.t)/(b.t-a.t),mix=u*u*(3-2*u),out={};
 for(const name of ['nearHand','farHand','nearElbow','farElbow','lean','energy'])out[name]=Array.isArray(a[name])?a[name].map((v,j)=>v+(b[name][j]-v)*mix):a[name]+(b[name]-a[name])*mix;
 return {...out,phase:t<clip.release?'windup':t<clip.release+.09?'release':'recovery',color:clip.color,bothHands:!!clip.bothHands};
}

export function skillReleaseOrigin(id,player,mountOffset=0){
 const clip=SKILL_CLIPS[id];if(!clip)return{x:player.x,y:player.y-18+mountOffset};
 const pose=sampleSkillClip(id,clip.release,clip.duration),dir=player.flip?-1:1;
 return {x:player.x+dir*(pose.nearHand[0]*.87+pose.lean*.65),y:player.y+mountOffset+pose.nearHand[1]*.84-4};
}
