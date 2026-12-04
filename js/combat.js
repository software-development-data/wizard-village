import {SKILL_CLIPS,skillReleaseOrigin} from './skillChoreography.js';
import { ANIMATION_TIMING } from "./animationTiming.js";
// Hệ Thống Chiến Đấu 2D Platformer & 9 Kỹ Năng PixelFX (Phong Cách Ngọc Rồng Online)

import { createFx } from "../pixelfx/core/fx.js";
import * as fireballFx from "../pixelfx/fx/fire/fireball.js";
import * as smallExplFx from "../pixelfx/fx/explosions/small-explosion.js";
import * as iceLanceFx from "../pixelfx/fx/ice/ice-lance.js";
import * as freezeFx from "../pixelfx/fx/ice/freeze.js";
import * as chainLightFx from "../pixelfx/fx/lightning/chain-lightning.js";
import * as blackHoleFx from "../pixelfx/fx/shadow/black-hole.js";
import * as meteorFx from "../pixelfx/fx/fire/meteor.js";
import * as magicCircleFx from "../pixelfx/fx/arcane/magic-circle-cast.js";
import * as blinkOutFx from "../pixelfx/fx/arcane/blink-out.js";
import * as blinkInFx from "../pixelfx/fx/arcane/blink-in.js";
import * as healAoeFx from "../pixelfx/fx/holy/heal-aoe.js";
import * as blessingFx from "../pixelfx/fx/holy/blessing.js";
import * as poofFx from "../pixelfx/fx/spawn/poof.js";
import * as hitSparkFx from "../pixelfx/fx/impacts/hit-spark.js";
import * as damageNumFx from "../pixelfx/fx/ui/damage-number.js";
import * as critNumFx from "../pixelfx/fx/ui/crit-number.js";
import * as levelUpFx from "../pixelfx/fx/ui/level-up.js";

import { grantExp, addLog, getActivePet, recalcVitality } from "./state.js";
import { DRAGON_JEWELS } from "./data/items.js";
import { WORLD_W, GROUND_Y } from "./world.js";

export const SKILLS = [
  { id: "basic", key: "J", alt: "Space", name: "Liên Hoàn Quyền", mp: 0, cd: 0.32, desc: "3 nhịp đánh áp sát, hồi +5 MP đòn thứ 3." },
  { id: "fireball", key: "Z", alt: "1", name: "Cầu Lửa Phượng Hoàng", mp: 14, cd: 1.3, desc: "Phóng cầu lửa PixelFX nổ lan khi chạm mục tiêu." },
  { id: "icelance", key: "X", alt: "2", name: "Băng Tiễn Hàn Băng", mp: 18, cd: 2.0, desc: "Bắn 3 mũi băng xuyên mục tiêu & làm chậm 40% trong 3s." },
  { id: "lightning", key: "K", alt: "3", name: "Thiên Lôi Giáng Thế", mp: 28, cd: 3.5, desc: "Sét giật lan tối đa 4 quái vật xung quanh." },
  { id: "clones", key: "V", name: "Phân Thân Bùa Giấy", mp: 40, cd: 12.0, desc: "Triệu hồi 2 Phân Thân bay đánh quái trong 15s." },
  { id: "dash", key: "F", name: "Lướt Ảnh Độn Thổ", mp: 10, cd: 1.8, desc: "Lướt tức thời trên không/mặt đất & miễn nhiễm 0.5s." },
  { id: "meteor", key: "B", name: "Mưa Thiên Thạch Ngũ Hành", mp: 55, cd: 9.0, desc: "Gọi 6 thiên thạch rơi càn quét toàn màn hình." },
  { id: "blackhole", key: "N", name: "Hố Đen Hư Không", mp: 60, cd: 11.0, desc: "Hút toàn bộ quái (cả quái bay) về tâm trong 4s rồi phát nổ!" },
  { id: "awaken", key: "C", name: "Thức Tỉnh Đại Pháp Sư", mp: 0, cd: 28.0, desc: "Hồi đầy MP, +65% Sát Thương Phép & +30% Tốc Độ 20s." }
];

export class CombatManager {
  constructor() {
    this.fxList = [];
    this.projectiles = [];
    this.blackHoles = [];
    this.meteorStrikes = [];
    this.clones = [];
    this.cooldowns = {};
    this.combo = 0;
    this.pendingMelee = [];
    this.pendingCasts = [];
    this.seedCounter = 1;
  }

  nextSeed() {
    this.seedCounter = (this.seedCounter % 997) + 1;
    return this.seedCounter;
  }

  spawnFx(mod, x, y, opts = {}) {
    const inst = createFx(mod, { x, y, seed: this.nextSeed(), ...opts });
    this.fxList.push({ inst, x, y, firstStep:this.releaseAge });
    return inst;
  }

  triggerLevelUp(x, y) {
    this.spawnFx(levelUpFx, x, y, { text: "LEVEL UP!" });
  }

  triggerHealFx(x, y) {
    this.spawnFx(healAoeFx, x, y, {});
  }

  useHerbPotion(player, state) {
    if (state.inventory.potionsHp <= 0 && state.inventory.potionsMp <= 0) {
      addLog(state, "Hết bình hồi phục / Đậu Thần! Có thể mua ở bảng Đệ Tử.");
      return false;
    }
    if (state.inventory.potionsHp > 0) state.inventory.potionsHp -= 1;
    if (state.inventory.potionsMp > 0) state.inventory.potionsMp -= 1;
    state.hp = state.derived.maxHp;
    state.mp = state.derived.maxMp;
    this.triggerHealFx(player.x, player.y);
    addLog(state, " Dùng Linh Thảo Hồi Sinh! Phục hồi 100% HP & MP.");
    return true;
  }

  castSkill(skillId, player, state, world) {
    const sk = SKILLS.find(s => s.id === skillId);
    if (!sk) return false;
    if ((this.cooldowns[skillId] || 0) > 0) return false;
    if (state.mp < sk.mp) return false;

    const d = state.derived;
    player.skillId = skillId;
    player.actionTime = 0;
    player.actionToken = (player.actionToken || 0) + 1;
    player.actionDuration = ANIMATION_TIMING.punch.duration / d.castSpeedMul;
    state.mp -= sk.mp;
    this.cooldowns[skillId] = sk.cd / d.castSpeedMul;

    const dir = player.flip ? -1 : 1;

    if (skillId === "basic") {
      this.combo = (this.combo + 1) % 3;
      player.animState = "attack";
      player.animTimer = player.actionDuration;
      if (this.combo === 2) {
        state.mp = Math.min(d.maxMp, state.mp + 5 + Math.floor(d.spi * 0.1));
      }

      // Lướt nhẹ áp sát mục tiêu gần giống Ngọc Rồng Online
      const near = world.enemies.find(e => Math.hypot(e.x - player.x, e.y - player.y) < 75);
      if (near) {
        player.flip = near.x < player.x;
        const stepX = Math.sign(near.x - player.x) * Math.min(18, Math.abs(near.x - player.x) * 0.45);
        player.x = Math.max(20, Math.min(WORLD_W - 20, player.x + stepX));
        player.y += (near.y - player.y) * 0.35;
      }

      const atkDir = player.flip ? -1 : 1;
      this.pendingMelee.push({ remaining: ANIMATION_TIMING.punch.impact / d.castSpeedMul,
        damage: d.physAtk * (this.combo === 2 ? 1.38 : 1), dir: atkDir,
        actionToken: player.actionToken, provinceId: world.province.id });
      return true;
    }

    const clip=SKILL_CLIPS[skillId];
    if(clip){
      player.animState='cast';player.actionDuration=clip.duration/d.castSpeedMul;player.animTimer=player.actionDuration;
      this.pendingCasts.push({remaining:clip.release/d.castSpeedMul,skillId,actionToken:player.actionToken,provinceId:world.province.id,derived:{...d}});
      return true;
    }
    return this.releaseSkill(skillId,player,state,world,d);
  }

  releaseSkill(skillId,player,state,world,d=state.derived){
    const dir=player.flip?-1:1;
    const origin=skillReleaseOrigin(skillId,player,state.activeMount&&state.activeMount!=='none'?-24:0);
    if (skillId === "fireball") {
      const fxInst = createFx(fireballFx, { x: origin.x, y: origin.y, flip: player.flip, seed: this.nextSeed() });
      this.projectiles.push({
        type: "fireball",
        spawnAge: this.releaseAge,
        x: origin.x,
        y: origin.y,
        vx: dir * 215,
        vy: 0,
        dmg: d.spellAtk * 1.65,
        aoe: 38,
        hitSet: new Set(),
        life: 1.5,
        fxInst
      });
      return true;
    }

    if (skillId === "icelance") {
      for (const vyOff of [-28, 0, 28]) {
        const fxInst = createFx(iceLanceFx, { x: origin.x, y: origin.y, flip: player.flip, seed: this.nextSeed() });
        this.projectiles.push({
          type: "icelance",
          spawnAge: this.releaseAge,
          x: origin.x,
          y: origin.y,
          vx: dir * 245,
          vy: vyOff,
          dmg: d.spellAtk * 1.15,
          pierce: true,
          slow: 3.0,
          hitSet: new Set(),
          life: 1.3,
          fxInst
        });
      }
      return true;
    }

    if (skillId === "lightning") {
      this.spawnFx(chainLightFx, player.x + dir * 14, player.y, { flip: player.flip });
      const targets = world.enemies
        .filter(e => Math.hypot(e.x - player.x, e.y - player.y) < 220)
        .sort((a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y))
        .slice(0, 4);
      targets.forEach((e, idx) => {
        this.damageEnemy(e, d.spellAtk * (1.85 - idx * 0.15), state, world, player);
      });
      return true;
    }

    if (skillId === "clones") {
      for (const offX of [-26, 26]) {
        const cx = Math.max(24, Math.min(WORLD_W - 24, player.x + offX));
        this.spawnFx(poofFx, cx, player.y, {});
        this.clones.push({ x: cx, y: player.y, flip: player.flip, timer: 15, attackCd: 0.4, spawnAge:this.releaseAge, animT: 0 });
      }
      addLog(state, " Triệu hồi 2 Phân Thân Bùa Giấy bay đánh quái trong 15s!");
      return true;
    }

    if (skillId === "dash") {
      this.spawnFx(blinkOutFx, player.x, player.y, { flip: player.flip });
      player.animState = "dash";
      player.animTimer = 0.25;
      player.invulnTimer = 0.5;
      player.ghosts.push({ x: player.x, y: player.y, flip: player.flip, alpha: 0.7 });
      player.x = Math.max(20, Math.min(WORLD_W - 20, player.x + dir * 92));
      player.ghosts.push({ x: player.x - dir * 38, y: player.y, flip: player.flip, alpha: 0.5 });
      this.spawnFx(blinkInFx, player.x, player.y, { flip: player.flip });
      return true;
    }

    if (skillId === "meteor") {
      this.spawnFx(magicCircleFx, player.x, Math.min(GROUND_Y, player.y), {});
      for (let i = 0; i < 6; i++) {
        const tx = Math.max(80, Math.min(WORLD_W - 80, player.x + dir * (35 + i * 52) + (Math.random() * 34 - 17)));
        this.spawnFx(meteorFx, tx, GROUND_Y, {});
        this.meteorStrikes.push({ x: tx, y: GROUND_Y, delay: 0.62, dmg: d.spellAtk * 2.15, triggered: false, spawnAge:this.releaseAge });
      }
      return true;
    }

    if (skillId === "blackhole") {
      const bx = Math.max(60, Math.min(WORLD_W - 60, player.x + dir * 105));
      const by = player.y;
      const bhFx = createFx(blackHoleFx, { x: bx, y: by, seed: this.nextSeed() });
      this.blackHoles.push({ x: bx, y: by, timer: 4.0, spawnAge:this.releaseAge, tickCd: 0.4, dmg: d.spellAtk * 0.75, fxInst: bhFx });
      return true;
    }

    if (skillId === "awaken") {
      state.awakenedTimer = 20.0;
      recalcVitality(state, false);
      state.mp = state.derived.maxMp;
      this.spawnFx(magicCircleFx, player.x, player.y, {});
      this.spawnFx(blessingFx, player.x, player.y, {});
      addLog(state, " Thức Tỉnh Đại Pháp Sư! Hồi đầy MP, +65% Phép & +30% Tốc độ (20s)!");
      return true;
    }

    return false;
  }

  damageEnemy(e, rawDmg, state, world, player) {
    if (!e || e.hp <= 0) return;
    const d = state.derived;
    const isCrit = Math.random() < d.critRate;
    const dmg = Math.max(1, Math.floor(rawDmg * (isCrit ? 1.85 : 1) * (0.93 + Math.random() * 0.14)));
    e.hp -= dmg;
    e.hitFlash = 0.16;

    if (isCrit) {
      this.spawnFx(critNumFx, e.x, e.y - 24, { text: `${dmg}!`, label: "CRIT" });
    } else {
      this.spawnFx(damageNumFx, e.x, e.y - 20, { text: `-${dmg}` });
    }

    if (e.hp <= 0) {
      this.handleEnemyKilled(e, state, world, player);
    }
  }

  handleEnemyKilled(e, state, world, player) {
    world.enemies = world.enemies.filter(x => x !== e);
    state.kills += 1;
    if (e.isBoss) state.bossKills += 1;

    const pet = getActivePet(state);
    const goldMul = 1 + (pet?.goldBonus || 0);
    const goldGain = Math.floor(e.gold * goldMul);

    world.spawnDrop(e.x, e.y, "gold", goldGain, `${goldGain}V`);
    if (Math.random() < (e.isBoss ? 1.0 : 0.4)) {
      world.spawnDrop(e.x + 8, e.y, "stone", e.isBoss ? 3 : 1, e.isBoss ? "3 Đá CH" : "Đá CH");
    }
    if (e.isBoss && e.jewel !== null && !state.inventory.jewels[e.jewel]) {
      world.spawnDrop(e.x - 8, e.y, "jewel", e.jewel, `Ngọc ${e.jewel + 1}`);
    }
    if (e.isBoss && Math.random() < 0.75) {
      world.spawnDrop(e.x + 12, e.y - 8, "diamond", 3, "3 KC");
    }

    const leveled = grantExp(state, e.exp);
    if (leveled > 0) {
      this.triggerLevelUp(player.x, player.y);
    }

    this.spawnFx(smallExplFx, e.x, e.y - 10, {});
  }

  update(dt, player, state, world) {
    this.pendingCasts=this.pendingCasts.filter(cast=>{
      if(cast.provinceId!==world.province.id || cast.actionToken!==player.actionToken || state.hp<=0)return false;
      cast.remaining-=dt;if(cast.remaining>1e-8)return true;
      this.releaseAge=Math.max(0,-cast.remaining);
      this.releaseSkill(cast.skillId,player,state,world,cast.derived);
      this.releaseAge=undefined;return false;
    });
    // Resolve the hit at the contact pose, after anticipation. Cancel interrupted/travelled punches.
    this.pendingMelee = this.pendingMelee.filter(hit => {
      if(hit.provinceId !== world.province.id || hit.actionToken !== player.actionToken || state.hp <= 0) return false;
      hit.remaining -= dt;
      if(hit.remaining > 1e-8) return true;
      this.spawnFx(hitSparkFx, player.x + hit.dir * 20, player.y - 16, { flip: hit.dir < 0, height: 14 });
      for(const enemy of [...world.enemies]) {
        if(Math.abs(enemy.x - (player.x + hit.dir * 18)) < 42 && Math.abs(enemy.y - player.y) < 36)
          this.damageEnemy(enemy, hit.damage, state, world, player);
      }
      return false;
    });
    for (const k of Object.keys(this.cooldowns)) {
      if (this.cooldowns[k] > 0) this.cooldowns[k] = Math.max(0, this.cooldowns[k] - dt);
    }

    for(const item of this.fxList){item.inst.update(item.firstStep??dt);delete item.firstStep;}
    this.fxList = this.fxList.filter(item => !item.inst.done());

    for (const p of this.projectiles) {
      const step=p.spawnAge??dt;delete p.spawnAge;
      p.life -= step;
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.fxInst.options.x = p.x;
      p.fxInst.options.y = p.y;
      p.fxInst.update(step);

      for (const e of [...world.enemies]) {
        if (p.hitSet.has(e.uid)) continue;
        if (Math.abs(e.x - p.x) < 26 && Math.abs((e.y - 16) - p.y) < 26) {
          p.hitSet.add(e.uid);
          if (p.slow) e.slowTimer = p.slow;
          this.damageEnemy(e, p.dmg, state, world, player);
          if (p.type === "fireball") {
            this.spawnFx(smallExplFx, p.x, p.y + 12, {});
            for (const other of [...world.enemies]) {
              if (other !== e && Math.hypot(other.x - p.x, (other.y - 14) - p.y) < p.aoe) {
                this.damageEnemy(other, p.dmg * 0.65, state, world, player);
              }
            }
            p.life = 0;
            break;
          }
          if (p.type === "icelance") {
            this.spawnFx(freezeFx, e.x, e.y, {});
          }
        }
      }
    }
    this.projectiles = this.projectiles.filter(p => p.life > 0 && p.x > -40 && p.x < WORLD_W + 40);

    for (const m of this.meteorStrikes) {
      m.delay -= m.spawnAge??dt;delete m.spawnAge;
      if (!m.triggered && m.delay <= 0) {
        m.triggered = true;
        for (const e of [...world.enemies]) {
          if (Math.abs(e.x - m.x) < 56) {
            this.damageEnemy(e, m.dmg, state, world, player);
          }
        }
      }
    }
    this.meteorStrikes = this.meteorStrikes.filter(m => !m.triggered);

    for (const bh of this.blackHoles) {
      const step=bh.spawnAge??dt;delete bh.spawnAge;
      bh.timer -= step;
      bh.tickCd -= step;
      bh.fxInst.update(step);
      for (const e of world.enemies) {
        const dx = bh.x - e.x, dy = bh.y - e.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 165 && dist > 6) {
          e.x += (dx / dist) * 85 * step;
          e.y += (dy / dist) * 70 * step;
        }
      }
      if (bh.tickCd <= 0) {
        bh.tickCd = 0.65;
        for (const e of [...world.enemies]) {
          if (Math.hypot(e.x - bh.x, e.y - bh.y) < 62) {
            this.damageEnemy(e, bh.dmg, state, world, player);
          }
        }
      }
      if (bh.timer <= 0) {
        this.spawnFx(smallExplFx, bh.x, bh.y, {});
        for (const e of [...world.enemies]) {
          if (Math.hypot(e.x - bh.x, e.y - bh.y) < 76) {
            this.damageEnemy(e, bh.dmg * 2.4, state, world, player);
          }
        }
      }
    }
    this.blackHoles = this.blackHoles.filter(bh => bh.timer > 0);

    for (const c of this.clones) {
      const step=c.spawnAge??dt;delete c.spawnAge;
      c.timer -= step;
      c.animT += step;
      c.attackCd -= step;
      let nearest = null, bestD = 220;
      for (const e of world.enemies) {
        const dist = Math.hypot(e.x - c.x, e.y - c.y);
        if (dist < bestD) { bestD = dist; nearest = e; }
      }
      if (nearest) {
        c.flip = nearest.x < c.x;
        if (bestD > 28) {
          const dx = nearest.x - c.x, dy = nearest.y - c.y;
          c.x += (dx / bestD) * 76 * step;
          c.y += (dy / bestD) * 65 * step;
        } else if (c.attackCd <= 0) {
          c.attackCd = 0.62;
          this.spawnFx(hitSparkFx, nearest.x, nearest.y - 12, { flip: c.flip, height: 12 });
          this.damageEnemy(nearest, state.derived.spellAtk * 0.72, state, world, player);
        }
      }
      if (c.timer <= 0) this.spawnFx(poofFx, c.x, c.y, {});
    }
    this.clones = this.clones.filter(c => c.timer > 0);
  }

  collectDrop(drop, state, world) {
    world.drops = world.drops.filter(d => d !== drop);
    if (drop.type === "gold") {
      state.gold += drop.value;
    } else if (drop.type === "stone") {
      state.inventory.stones += drop.value;
    } else if (drop.type === "diamond") {
      state.diamonds += drop.value;
    } else if (drop.type === "jewel") {
      state.inventory.jewels[drop.value] = true;
      addLog(state, ` Nhặt được ${DRAGON_JEWELS[drop.value]}!`);
    }
  }
}
