import test from 'node:test';
import assert from 'node:assert/strict';
import { getEvolution, EVOLUTIONS } from '../js/evolution.js';
import { createInitialState, grantExp, expForNextLevel, saveState, loadState } from '../js/state.js';
import { PROVINCES } from '../js/data/provinces.js';
import { PROVINCE_VISUALS } from '../js/data/provinceVisuals.js';
import { mapPins } from '../js/mapView.js';
import { CombatManager } from '../js/combat.js';
import { WorldManager, GROUND_Y } from '../js/world.js';

test('human ranks change exactly at the selected milestones', () => {
 assert.ok(EVOLUTIONS.every(e=>e.species==='human'));
 assert.ok(EVOLUTIONS.every(e=>!/[Ếế]ch|[Ss]ừng|[Bb]án [Nn]hân/.test(e.name)));

 for(const [level,id] of [[1,'novice'],[9,'novice'],[10,'adept'],[29,'adept'],[30,'mage'],[59,'mage'],[60,'archmage'],[120,'archmage']]) assert.equal(getEvolution(level).id,id);
});
test('earning XP evolves an existing character and survives saving', () => {
 const state=createInitialState();
 for(const target of [10,30,60]){
  while(state.level<target)grantExp(state,expForNextLevel(state.level));
  assert.equal(getEvolution(state.level).id,{10:'adept',30:'mage',60:'archmage'}[target]);
 }
 const memory=new Map();globalThis.localStorage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
 saveState(state);const loaded=loadState();assert.equal(loaded.tampered,false);assert.equal(getEvolution(loaded.state.level).id,'archmage');
 delete globalThis.localStorage;
});
test('a free hand attack damages nearby enemies and preserves MP on the first hit', () => {
 const state=createInitialState(),world=new WorldManager(),combat=new CombatManager();
 world.loadProvince('hanoi');const enemy=world.enemies[0];enemy.x=510;enemy.y=GROUND_Y;enemy.hp=enemy.maxHp=10000;
 const player={x:490,y:GROUND_Y,flip:false,animState:'idle',animTimer:0};const hp=enemy.hp,mp=state.mp;
 assert.equal(combat.castSkill('basic',player,state,world),true);assert.equal(enemy.hp,hp);combat.update(.08,player,state,world);assert.equal(enemy.hp,hp);combat.update(.06,player,state,world);assert.ok(enemy.hp<hp);assert.equal(state.mp,mp);assert.equal(player.animState,'attack');
});
test('34 current destination names, geographic anchors, scene profiles and valid travel links', () => {
 assert.equal(PROVINCES.length,34);assert.equal(new Set(PROVINCES.map(p=>p.name)).size,34);assert.equal(Object.keys(PROVINCE_VISUALS).length,34);
 for(const p of PROVINCES){assert.ok(PROVINCE_VISUALS[p.id]);for(const n of p.neighbors)assert.ok(PROVINCES.some(p=>p.id===n));}
 const pins=mapPins(PROVINCES);assert.equal(pins.length,34);
 for(let i=0;i<pins.length;i++)for(let j=i+1;j<pins.length;j++)assert.ok(Math.hypot(pins[i].x-pins[j].x,(pins[i].y-pins[j].y)*1.25)>4.2,'numbered markers must remain separated');
});

test('punch contact is refresh-rate independent and cannot hit after interruption or travel',()=>{
 for(const fps of [30,60,120]){
  const state=createInitialState(),world=new WorldManager(),combat=new CombatManager();world.loadProvince('hanoi');
  world.enemies=[{x:510,y:GROUND_Y,hp:9999}];const player={x:490,y:GROUND_Y,flip:false};let hits=0;combat.damageEnemy=()=>hits++;
  combat.castSkill('basic',player,state,world);
  for(let i=0;i<Math.ceil(.3*fps);i++)combat.update(1/fps,player,state,world);
  assert.equal(hits,1,`${fps} Hz`);
 }
 for(const interrupt of ['action','travel']){
  const state=createInitialState(),world=new WorldManager(),combat=new CombatManager();world.loadProvince('hanoi');
  world.enemies=[{x:510,y:GROUND_Y,hp:9999}];const player={x:490,y:GROUND_Y,flip:false};let hits=0;combat.damageEnemy=()=>hits++;
  combat.castSkill('basic',player,state,world);
  if(interrupt==='action')player.actionToken++;else world.loadProvince('haiphong');
  combat.update(.2,player,state,world);assert.equal(hits,0);
 }
});
