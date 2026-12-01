import test from 'node:test';
import assert from 'node:assert/strict';
import { fighterPose } from '../js/fighterPose.js';
import { petEffect } from '../js/petEffects.js';
import { PETS_CATALOG } from '../js/data/items.js';
import {createFrame,createFx,clearFrame} from '../pixelfx/core/fx.js';

test('punch winds up, extends and returns instead of holding one pose',()=>{
 const sample=t=>fighterPose({animState:'attack',actionTime:t,level:60}).nearHand[0];
 assert.ok(sample(.05)<sample(0));assert.ok(sample(.18)>sample(0)+12);assert.ok(Math.abs(sample(.32)-sample(0))<.1);
});
test('walk alternates lifted feet; rising and falling jumps bend differently',()=>{
 const a=fighterPose({animState:'walk',animTime:0}),b=fighterPose({animState:'walk',animTime:6/18});
 assert.ok(a.farFoot[1]===a.nearFoot[1]);assert.ok(b.nearFoot[1]<b.farFoot[1]);
 assert.notDeepEqual(fighterPose({animState:'jump',vy:-100}).nearFoot,fighterPose({animState:'jump',vy:100}).nearFoot);
});
test('all eight pets render animated color and light through the PixelFX engine',()=>{
 for(const pet of PETS_CATALOG){const {module,options}=petEffect(pet),fx=createFx(module,{x:96,y:110,...options}),frame=createFrame(192,192);let previous=null,changed=false;
  for(const dt of [.03,.13,.21,.27]){fx.update(dt);clearFrame(frame);fx.draw(frame);assert.ok(frame.color.some(Boolean),pet.id+' body');const pixels=Array.from(frame.color).join();if(previous&&pixels!==previous)changed=true;previous=pixels;}
  assert.ok(changed,pet.id+' animation');
 }
});

test('the 12 running keyframes have distinct poses and blend across state transitions',async()=>{
 const {WALK_FRAMES,ATTACK_FRAMES,AIR_FRAMES,mixedFighterPose}=await import('../js/fighterPose.js');
 assert.equal(WALK_FRAMES.length,12);assert.equal(ATTACK_FRAMES.length,8);assert.equal(AIR_FRAMES.length,6);
 const states=WALK_FRAMES.map((_,i)=>JSON.stringify(fighterPose({animState:'walk',animTime:i/18}).nearFoot));
 assert.ok(new Set(states).size>=10);
 const actor={},start=mixedFighterPose({actor,animState:'idle',animTime:0});
 const transition=mixedFighterPose({actor,animState:'walk',animTime:1/60});
 assert.ok(Math.abs(transition.nearHand[0]-start.nearHand[0])<3);
});
