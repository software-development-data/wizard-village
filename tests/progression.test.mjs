import test from 'node:test';
import assert from 'node:assert/strict';
import { getEvolution } from '../js/evolution.js';
import { createInitialState, grantExp, expForNextLevel, saveState, loadState } from '../js/state.js';
import { PROVINCES } from '../js/data/provinces.js';
import { PROVINCE_VISUALS } from '../js/data/provinceVisuals.js';
import { mapPins } from '../js/mapView.js';
import { CombatManager } from '../js/combat.js';
import { WorldManager, GROUND_Y } from '../js/world.js';

test('evolution changes exactly at the selected milestones', () => {
 for(const [level,id] of [[1,'frog'],[9,'frog'],[10,'warrior'],[29,'warrior'],[30,'hybrid'],[59,'hybrid'],[60,'horned'],[120,'horned']]) assert.equal(getEvolution(level).id,id);
});
test('earning XP evolves an existing character and survives saving', () => {
 const state=createInitialState();
 for(const target of [10,30,60]){
  while(state.level<target)grantExp(state,expForNextLevel(state.level));
  assert.equal(getEvolution(state.level).id,{10:'warrior',30:'hybrid',60:'horned'}[target]);
 }
 const memory=new Map();globalThis.localStorage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
 saveState(state);const loaded=loadState();assert.equal(loaded.tampered,false);assert.equal(getEvolution(loaded.state.level).id,'horned');
 delete globalThis.localStorage;
});
test('a free hand attack damages nearby enemies and preserves MP on the first hit', () => {
 const state=createInitialState(),world=new WorldManager(),combat=new CombatManager();
 world.loadProvince('hanoi');const enemy=world.enemies[0];enemy.x=510;enemy.y=GROUND_Y;enemy.hp=enemy.maxHp=10000;
 const player={x:490,y:GROUND_Y,flip:false,animState:'idle',animTimer:0};const hp=enemy.hp,mp=state.mp;
 assert.equal(combat.castSkill('basic',player,state,world),true);assert.ok(enemy.hp<hp);assert.equal(state.mp,mp);assert.equal(player.animState,'attack');
});
test('34 current destination names, geographic anchors, scene profiles and valid travel links', () => {
 assert.equal(PROVINCES.length,34);assert.equal(new Set(PROVINCES.map(p=>p.name)).size,34);assert.equal(Object.keys(PROVINCE_VISUALS).length,34);
 for(const p of PROVINCES){assert.ok(PROVINCE_VISUALS[p.id]);for(const n of p.neighbors)assert.ok(PROVINCES.some(p=>p.id===n));}
 const pins=mapPins(PROVINCES);assert.equal(pins.length,34);
 for(let i=0;i<pins.length;i++)for(let j=i+1;j<pins.length;j++)assert.ok(Math.hypot(pins[i].x-pins[j].x,(pins[i].y-pins[j].y)*1.25)>4.2,'numbered markers must remain separated');
});
