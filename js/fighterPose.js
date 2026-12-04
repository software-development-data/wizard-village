import {sampleSkillClip} from './skillChoreography.js';
import { ANIMATION_TIMING, timedFrame } from "./animationTiming.js";
const TAU_IDLE=Math.PI*2/ANIMATION_TIMING.idle.duration;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
// Authored frame channels: stride, front-foot lift, back-foot lift, body rise, twist.
export const WALK_FRAMES = [
 [0,0,0,0,-.2],[.5,0,2,1,0],[.87,0,4,2,.2],[1,0,5,2,.4],
 [.87,1,3,1,.2],[.5,3,1,0,0],[0,5,0,0,.2],[-.5,4,0,1,0],
 [-.87,2,0,2,-.2],[-1,0,0,2,-.4],[-.87,0,1,1,-.2],[-.5,0,2,0,0]
];
// Reach, shoulder twist and fist height: anticipation, strike, follow-through, recovery.
export const ATTACK_FRAMES = [[0,0,0],[-3,-1,2],[-4,-2,1],[8,1,-1],[16,3,-2],[14,2,-1],[5,1,0],[0,0,0]];
// Knees compress on ascent, trail at the apex and extend before landing.
export const AIR_FRAMES = [[-13,-8,-17,-14],[-12,-9,-16,-15],[-9,-12,-13,-16],[-6,-9,-12,-13],[-3,-5,-10,-11],[-1,-2,-9,-9]];
export function sampleFrames(frames,frame,loop=false){
 const n=frames.length,pos=loop?((frame%n)+n)%n:Math.max(0,Math.min(n-1,frame));
 const i=Math.floor(pos),j=loop?(i+1)%n:Math.min(n-1,i+1),mix=smooth(pos-i);
 return frames[i].map((v,k)=>v+(frames[j][k]-v)*mix);
}
export function fighterPose(o={}) {
 const t=o.animTime||0,s=o.animState||'idle',a=Math.max(0,o.actionTime??t%.32);
 const walk=s==='walk',jump=s==='jump',fly=s==='fly',dash=s==='dash';
 const gait=sampleFrames(WALK_FRAMES,t*18,true),stride=walk?gait[0]:0;
 const duration=o.actionDuration||ANIMATION_TIMING.punch.duration;
 const strike=sampleFrames(ATTACK_FRAMES,timedFrame(ANIMATION_TIMING.punch.keys,a*ANIMATION_TIMING.punch.duration/duration)),hit=s==='attack'?strike[0]:0;
 const cast=s==='cast'?smooth(a/.16):0,land=clamp((o.landingTimer||0)/.16),air=jump||fly||dash||(s==='cast'&&!!o.inAir);
 const recoil=clamp((o.hitFlash||0)/ANIMATION_TIMING.hit.duration);
 const legs=sampleFrames(AIR_FRAMES,clamp(((o.vy||0)+225)/450)*5);
 const pose={
  stride:stride*5,bob:walk?gait[3]:fly?Math.sin(t*5)*1.4:Math.sin(t*TAU_IDLE)*.6,
  lean:(dash?5:fly?2:s==='attack'?strike[1]:walk?gait[4]:0)-Math.sin(recoil*Math.PI)*2.5,squash:land*.12,
  farFoot:[-5-stride*6,air?legs[0]:-2-(walk?gait[2]:0)],
  nearFoot:[5+stride*6,air?legs[1]:-2-(walk?gait[1]:0)],
  farKnee:[-6-stride*2.5,air?legs[2]:-9-(walk?gait[2]*.4:0)],
  nearKnee:[6+stride*2.5,air?legs[3]:-9-(walk?gait[1]*.4:0)],
  farHand:[-10+stride*4-hit*.15,air?-25:-18+stride*1.5],
  farElbow:[-11+stride,-24],
  nearHand:[10-stride*4+hit,-18+stride*2-cast*13-(air?5:0)+(s==='attack'?strike[2]:0)],
  nearElbow:[11-stride*2+hit*.35,-24+stride*1.5-cast*4],
  hit,cast,air,blink:t%4.1>3.94,scarf:Math.sin(t*(walk?13:4)-.7)*2+(walk?4:fly?7:0)+hit*.14
 };
 const clip=s==='cast'?sampleSkillClip(o.skillId,a,o.actionDuration):null;
 if(clip){for(const name of ['nearHand','farHand','nearElbow','farElbow','lean'])pose[name]=clip[name];pose.cast=clip.energy;pose.skillEnergy=clip.energy;pose.offhandEnergy=clip.bothHands?clip.energy:0;pose.skillColor=clip.color;pose.skillPhase=clip.phase;}
 else{pose.skillEnergy=0;pose.offhandEnergy=0;pose.skillColor='#9bdef4';pose.skillPhase='none';}
 return pose;
}
// Smooth state changes for each live actor while preserving its action-specific clock.
const actors=new WeakMap();
export function mixedFighterPose(o={}){
 const next=fighterPose(o);if(!o.actor)return next;
 const last=actors.get(o.actor),now=o.animTime||0;
 if(!last||now<last.time||now-last.time>.25){actors.set(o.actor,{pose:next,time:now});return next;}
 const blend=1-Math.exp(-Math.max(0,now-last.time)*30),out={};
 for(const k of Object.keys(next)){
  const v=next[k],old=last.pose[k];out[k]=Array.isArray(v)?v.map((n,i)=>old[i]+(n-old[i])*blend):typeof v==='number'?old+(v-old)*blend:v;
 }
 actors.set(o.actor,{pose:out,time:now});return out;
}
