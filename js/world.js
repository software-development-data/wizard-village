// Thế Giới 2D Side-Scrolling Platformer (Phong Cách Ngọc Rồng Online)
// Bản đồ ngang 1920x270 có Trọng lực, Bệ đá tầng cao, Quái bay & Quái mặt đất, Cổng Trái/Phải & Cột Đá Linh Mạch

import { getProvince, getRegion } from "./data/provinces.js";

export const WORLD_W = 1920;
export const WORLD_H = 270;
export const GROUND_Y = 232;
export const GRAVITY = 560; // px/s^2
export const MONOLITH_X = 960;
export const MONOLITH_Y = 186; // Đặt trên bệ đá linh mạch giữa map
export const LEFT_PORTAL_X = 52;
export const LEFT_PORTAL_Y = GROUND_Y;
export const PORTAL_X = 1860;
export const PORTAL_Y = GROUND_Y;

// Bệ nhảy / Cầu gỗ / Đảo đá nổi nhiều tầng (y là mặt trên của bệ)
export const PLATFORMS = [
  { x: 285, y: 174, w: 115 },
  { x: 430, y: 126, w: 120 },
  { x: 605, y: 78, w: 130 },
  { x: 1080, y: 92, w: 115 },
  { x: 1420, y: 84, w: 110 },
  { x: 430, y: 186, w: 120 },
  { x: 600, y: 146, w: 110 },
  { x: 760, y: 176, w: 95 },
  { x: 890, y: 186, w: 140 }, // Bệ đặt Cột Đá Linh Mạch (x = 960)
  { x: 1080, y: 142, w: 115 },
  { x: 1250, y: 180, w: 125 },
  { x: 1420, y: 136, w: 110 },
  { x: 1580, y: 184, w: 130 }
];

// 6 Ô Vườn Linh Thảo xếp thành luống ngang phía sau/cạnh Nhà Phù Thủy (x = 240..405)
export const FARM_PLOT_POSITIONS = [
  { id: 0, x: 245, y: GROUND_Y },
  { id: 1, x: 277, y: GROUND_Y },
  { id: 2, x: 309, y: GROUND_Y },
  { id: 3, x: 341, y: GROUND_Y },
  { id: 4, x: 373, y: GROUND_Y },
  { id: 5, x: 405, y: GROUND_Y }
];

const FLYING_TYPES = new Set(["flying-skull", "bat", "wisp", "ghost", "butterfly", "jellyfish"]);

export class WorldManager {
  constructor() {
    this.province = getProvince("hanoi");
    this.region = getRegion(1);
    this.enemies = [];
    this.drops = [];
    this.bossSpawnTimer = 6;
    this.nextUid = 1;
  }

  loadProvince(provinceId) {
    this.province = getProvince(provinceId);
    this.region = getRegion(this.province.regionId);
    this.enemies = [];
    this.drops = [];
    this.bossSpawnTimer = 7;

    // 7 quái rải đều khu vực săn quái (x = 500..1620), có cả quái bay trên trời & quái trên bệ đá
    for (let i = 0; i < 7; i++) {
      this.spawnMonster(500 + i * 165 + (Math.random() * 30 - 15));
    }
  }

  spawnMonster(xOverride = null, isBoss = false) {
    const prov = this.province;
    if (isBoss) {
      const b = prov.boss;
      this.enemies.push({
        uid: "e_" + this.nextUid++,
        name: b.name,
        fx: b.fx,
        isBoss: true,
        isFlying: FLYING_TYPES.has(b.fx),
        jewel: b.jewel !== undefined ? b.jewel : null,
        x: 1680,
        y: FLYING_TYPES.has(b.fx) ? 168 : GROUND_Y,
        vy: 0,
        hp: b.hp,
        maxHp: b.hp,
        atk: b.atk,
        exp: b.exp,
        gold: b.gold,
        flip: true,
        hitFlash: 0,
        slowTimer: 0,
        attackCd: 1.5,
        seed: (this.nextUid * 17) % 97 + 1,
        fxInst: null
      });
      return;
    }

    const list = prov.monsters;
    const tmpl = list[Math.floor(Math.random() * list.length)];
    const isFlying = FLYING_TYPES.has(tmpl.fx);
    const x = xOverride ?? (490 + Math.random() * 1160);
    const y = isFlying ? (105 + Math.random() * 75) : GROUND_Y;

    this.enemies.push({
      uid: "e_" + this.nextUid++,
      name: tmpl.name,
      fx: tmpl.fx,
      isBoss: false,
      isFlying,
      x,
      y,
      homeX: x,
      homeY: y,
      vy: 0,
      hp: tmpl.hp,
      maxHp: tmpl.hp,
      atk: tmpl.atk,
      exp: tmpl.exp,
      gold: tmpl.gold,
      flip: Math.random() < 0.5,
      hitFlash: 0,
      slowTimer: 0,
      attackCd: 1.2 + Math.random(),
      seed: (this.nextUid * 31) % 97 + 1,
      fxInst: null
    });
  }

  spawnDrop(x, y, type, value = 1, label = "") {
    this.drops.push({
      uid: "d_" + this.nextUid++,
      x: Math.max(40, Math.min(WORLD_W - 40, x + (Math.random() * 20 - 10))),
      y: Math.min(GROUND_Y, y),
      vy: -95,
      type,
      value,
      label,
      age: 0
    });
  }

  update(dt, player, onEnemyAttackPlayer) {
    const normals = this.enemies.filter(e => !e.isBoss);
    if (normals.length < 7) {
      this.spawnMonster();
    }

    const hasBoss = this.enemies.some(e => e.isBoss);
    if (!hasBoss) {
      this.bossSpawnTimer -= dt;
      if (this.bossSpawnTimer <= 0) {
        this.spawnMonster(1680, true);
        this.bossSpawnTimer = 20;
      }
    }

    for (const e of this.enemies) {
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);
      if (e.attackCd > 0) e.attackCd = Math.max(0, e.attackCd - dt);

      const speedMul = e.slowTimer > 0 ? 0.6 : 1;
      const dx = player.x - e.x;
      const dy = player.y - e.y;
      const dist = Math.hypot(dx, dy);

      if (dist < (e.isBoss ? 250 : 175) && player.x > 420) {
        e.flip = dx < 0;
        if (dist > 24) {
          const spd = (e.isBoss ? 44 : 34) * speedMul;
          e.x += Math.sign(dx) * spd * dt;
          if (e.isFlying) {
            e.y += Math.sign(dy) * spd * 0.75 * dt;
          } else if (player.y < e.y - 24 && e.y >= GROUND_Y - 1) {
            e.vy = -175;
          }
        } else if (e.attackCd <= 0) {
          e.attackCd = e.isBoss ? 1.3 : 1.7;
          onEnemyAttackPlayer(e);
        }
      } else {
        const hdx = (e.homeX || 800) - e.x;
        if (Math.abs(hdx) > 48) {
          e.x += Math.sign(hdx) * 18 * speedMul * dt;
          e.flip = hdx < 0;
        }
        if (e.isFlying && e.homeY) {
          e.y += (e.homeY - e.y) * dt * 1.5;
        }
      }

      if (!e.isFlying) {
        e.vy += GRAVITY * dt;
        e.y += e.vy * dt;
        if (e.y >= GROUND_Y) {
          e.y = GROUND_Y;
          e.vy = 0;
        }
      } else {
        e.y = Math.max(52, Math.min(GROUND_Y - 12, e.y));
      }

      e.x = Math.max(430, Math.min(WORLD_W - 50, e.x));
    }

    for (const d of this.drops) {
      d.age += dt;
      if (d.y < GROUND_Y) {
        d.vy += GRAVITY * 0.65 * dt;
        d.y += d.vy * dt;
        for (const p of PLATFORMS) {
          if (d.vy > 0 && d.x >= p.x && d.x <= p.x + p.w && d.y >= p.y && d.y <= p.y + 8) {
            d.y = p.y;
            d.vy = 0;
          }
        }
        if (d.y >= GROUND_Y) {
          d.y = GROUND_Y;
          d.vy = 0;
        }
      }
    }
    this.drops = this.drops.filter(d => d.age < 35);
  }
}
