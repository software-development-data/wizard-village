import test from 'node:test';
import assert from 'node:assert/strict';
import {CREATURE_MODULES,gelSample} from '../js/pixelfxCreatures.js';
import {materialPose,materialHalfWidth} from '../pixelfx/fx/critters/slime.js';
test('dense slime material follows original PixelFX geometry throughout its jump',()=>{
 let colors=new Set();for(const t of [0,.3,.7,.89,1.1,1.5,1.77]){
 const p=materialPose(t,24);assert.equal(gelSample(100,0,t),null);
 for(let y=p.by-p.H;y<p.by-1;y+=.35){const v=(p.by-1-y)/p.H,half=materialHalfWidth(v,p),cx=p.lean*v*p.H;
 if(half<=0)continue;const c=gelSample(cx,y,t);assert.ok(c);assert.ok(c.every(Number.isFinite));assert.ok(c.every(v=>v>=0&&v<=255));colors.add(c.slice(0,3).map(Math.round).join(','));assert.equal(gelSample(cx+half+1,y,t),null);}
 }assert.ok(colors.size>100);
});
test('original PixelFX creature types remain mapped to their own modules',()=>{
 for(const type of ['slime','frog','bat','bird','ghost','wisp','eyeball','jellyfish','snake','flying-skull']){assert.ok(CREATURE_MODULES[type].meta);assert.equal(typeof CREATURE_MODULES[type].draw,'function');}
 assert.equal(CREATURE_MODULES.slime.meta.name,'Slime');assert.notEqual(CREATURE_MODULES.slime,CREATURE_MODULES.frog);
});
