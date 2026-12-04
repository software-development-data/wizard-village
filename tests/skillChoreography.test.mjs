import test from 'node:test';
import assert from 'node:assert/strict';
import {SKILL_CLIPS,sampleSkillClip,skillReleaseOrigin} from '../js/skillChoreography.js';
import {fighterPose} from '../js/fighterPose.js';
import {CombatManager} from '../js/combat.js';
import {createInitialState} from '../js/state.js';
import {WorldManager,GROUND_Y} from '../js/world.js';
const fixture=()=>{const state=createInitialState(),world=new WorldManager(),combat=new CombatManager(),player={x:490,y:GROUND_Y,flip:false,ghosts:[]};world.loadProvince('hanoi');world.enemies=[];return{state,world,combat,player};};
test('seven spells have distinct release poses, windup and recovery',()=>{
 const signatures=new Set();assert.equal(Object.keys(SKILL_CLIPS).length,7);
 for(const[id,clip]of Object.entries(SKILL_CLIPS)){
  assert.ok(clip.release>0&&clip.release<clip.duration);const begin=sampleSkillClip(id,0),release=sampleSkillClip(id,clip.release),end=sampleSkillClip(id,clip.duration);
  assert.equal(begin.phase,'windup');assert.equal(release.phase,'release');assert.equal(end.phase,'recovery');assert.equal(release.energy,1);assert.equal(end.energy,0);
  for(let j=0;j<2;j++)assert.ok(Math.abs(begin.nearHand[j]-end.nearHand[j])<1e-8);
  signatures.add(JSON.stringify([release.nearHand,release.farHand]));
  const accelerated=sampleSkillClip(id,clip.release/2,clip.duration/2);assert.deepEqual(accelerated.nearHand,release.nearHand);
 }assert.equal(signatures.size,7);
});
test('spell release and projectile travel agree at 30, 60 and 120 Hz',()=>{
 const positions=[];
 for(const fps of [30,60,120]){
  const{state,world,combat,player}=fixture(),mp=state.mp,speed=state.derived.castSpeedMul;
  assert.equal(combat.castSkill('fireball',player,state,world),true);assert.equal(state.mp,mp-14);assert.equal(combat.projectiles.length,0);
  const origin=skillReleaseOrigin('fireball',player),release=SKILL_CLIPS.fireball.release/speed;
  for(let i=0;i<fps/2;i++)combat.update(1/fps,player,state,world);
  assert.equal(combat.pendingCasts.length,0);assert.equal(combat.projectiles.length,1);
  const shot=combat.projectiles[0];assert.ok(Math.abs(shot.x-(origin.x+215*(.5-release)))<1e-6);positions.push(shot.x);
 }assert.ok(Math.max(...positions)-Math.min(...positions)<1e-6);
});
test('interrupted, travelled and dead casts do not release later',()=>{
 for(const kind of ['action','province','death']){
  const{state,world,combat,player}=fixture();combat.castSkill('fireball',player,state,world);
  if(kind==='action')player.actionToken++;if(kind==='province')world.loadProvince('haiphong');if(kind==='death')state.hp=0;
  combat.update(.4,player,state,world);assert.equal(combat.projectiles.length,0);assert.equal(combat.pendingCasts.length,0);
 }
});
test('summoning and awakening start at the release frame, not button-down',()=>{
 for(const id of ['clones','meteor','blackhole','awaken']){
  const{state,world,combat,player}=fixture();combat.castSkill(id,player,state,world);
  assert.equal(combat.clones.length+combat.meteorStrikes.length+combat.blackHoles.length,0);assert.equal(state.awakenedTimer,0);
  combat.update(SKILL_CLIPS[id].release/state.derived.castSpeedMul+.001,player,state,world);
  if(id==='clones')assert.equal(combat.clones.length,2);if(id==='meteor')assert.equal(combat.meteorStrikes.length,6);if(id==='blackhole')assert.equal(combat.blackHoles.length,1);if(id==='awaken')assert.equal(state.awakenedTimer,20);
 }
});
test('cast muzzle mirrors with the hand and follows the mounted fighter; aerial casting bends knees',()=>{
 const p={x:400,y:200,flip:false},right=skillReleaseOrigin('fireball',p),left=skillReleaseOrigin('fireball',{...p,flip:true});
 assert.ok(Math.abs(right.x-p.x-(p.x-left.x))<1e-8);assert.equal(skillReleaseOrigin('fireball',p,-24).y,right.y-24);
 const args={animState:'cast',skillId:'meteor',actionTime:.2,actionDuration:.72,vy:-100};assert.notDeepEqual(fighterPose({...args,inAir:true}).nearFoot,fighterPose({...args,inAir:false}).nearFoot);
});
