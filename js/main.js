import { installIcons } from "./icons.js";
// Vòng Lặp Chính - Làng Phù Thủy PixelFX (Lối Chơi 2D Platformer Bay Lượn Chuẩn Ngọc Rồng Online)

import { createInitialState, loadState, saveState, clearSavedState, recalcVitality, addLog, getActivePet } from "./state.js";
import { WorldManager, WORLD_W, GROUND_Y, GRAVITY, PLATFORMS, MONOLITH_X, MONOLITH_Y, LEFT_PORTAL_X, LEFT_PORTAL_Y, PORTAL_X, PORTAL_Y, FARM_PLOT_POSITIONS } from "./world.js";
import { CombatManager, SKILLS } from "./combat.js";
import { PixelRenderer } from "./renderer.js";
import { UIManager } from "./ui.js";
import { tickFarm } from "./farming.js";
import { MOUNTS } from "./data/items.js";
import { getProvince } from "./data/provinces.js";
import * as blinkInFx from "../pixelfx/fx/arcane/blink-in.js";
import * as hitSparkFx from "../pixelfx/fx/impacts/hit-spark.js";

let state = null;
const world = new WorldManager();
const combat = new CombatManager();
let renderer = null;
let ui = null;

const player = {
  x: 165,
  y: GROUND_Y,
  vx: 0,
  vy: 0,
  isGrounded: true,
  isFlying: false,
  dropThroughTimer: 0,
  flip: false,
  animState: "idle",
  animTime: 0,
  animTimer: 0,
  invulnTimer: 0,
  hitFlash: 0,
  ghosts: []
};

const disciple = {
  x: 132,
  y: GROUND_Y,
  flip: false,
  animState: "idle",
  animTime: 0,
  attackCd: 0
};

const keys = {};
const joy = { active: false, dx: 0, dy: 0 };
let autoFight = false;
let timeSec = 0;
let lastFrameMs = performance.now();
let farmTickAcc = 0;
let saveAcc = 0;
let petAtkAcc = 0;
let runningGame = false;

function startGameWithState(loadedState) {
  state = loadedState;
  combat.pendingMelee = [];
  combat.pendingCasts = [];
  player.actionToken=(player.actionToken||0)+1;player.actionTime=0;player.animTimer=0;player.skillId=null;
  recalcVitality(state, false);
  world.loadProvince(state.provinceId || "hanoi");
  player.x = 165;
  player.y = GROUND_Y;
  player.vy = 0;
  player.isGrounded = true;
  player.isFlying = false;
  disciple.x = 132;
  disciple.y = GROUND_Y;

  document.getElementById("screen-title").classList.add("hidden");
  document.getElementById("screen-game").classList.remove("hidden");
  runningGame = true;
  combat.spawnFx(blinkInFx, player.x, player.y, {});
}

function travelToProvince(provinceId, viaPortal) {
  const prov = getProvince(provinceId);
  state.provinceId = prov.id;
  state.revivedUsedInMap = false;
  world.loadProvince(prov.id);
  player.x = viaPortal ? 960 : 110;
  player.y = viaPortal ? MONOLITH_Y : GROUND_Y;
  player.vy = 0;
  player.isFlying = false;
  disciple.x = player.x - 28;
  disciple.y = player.y;
  combat.pendingMelee = [];
  combat.pendingCasts = [];
  player.actionToken=(player.actionToken||0)+1;player.actionTime=0;player.animTimer=0;player.skillId=null;
  combat.projectiles = [];
  combat.blackHoles = [];
  combat.clones = [];
  combat.spawnFx(blinkInFx, player.x, player.y, {});
  addLog(state, `${viaPortal ? " Dịch chuyển tới" : " Đã đặt chân tới"} ${prov.name}! ${!state.visitedProvinces.includes(prov.id) ? "Hãy nhảy lên Cột Đá Linh Mạch giữa map để mở Waypoint Xanh!" : ""}`);
  saveState(state);
}

function tryInteract() {
  // 1. Gần Cột Đá Linh Mạch -> Chạm mở khóa Waypoint Xanh
  if (Math.hypot(player.x - MONOLITH_X, player.y - MONOLITH_Y) < 48) {
    const prov = world.province;
    if (!state.visitedProvinces.includes(prov.id)) {
      if (state.level >= prov.minLevel) {
        state.visitedProvinces.push(prov.id);
        combat.spawnFx(blinkInFx, MONOLITH_X, MONOLITH_Y, {});
        addLog(state, ` Đã chạm Cột Đá Linh Mạch! Lưu tọa độ dịch chuyển ${prov.name}.`);
        saveState(state);
      } else {
        addLog(state, ` Cần Lv.${prov.minLevel} để kích hoạt Cột Đá Linh Mạch tại ${prov.name}.`);
      }
    } else {
      addLog(state, ` Waypoint ${prov.name} đã được kích hoạt sẵn.`);
    }
    return;
  }

  // 2. Gần Cổng Trái hoặc Cổng Phải -> Mở Bản Đồ 34 Tỉnh
  if (Math.hypot(player.x - PORTAL_X, player.y - PORTAL_Y) < 52 || Math.hypot(player.x - LEFT_PORTAL_X, player.y - LEFT_PORTAL_Y) < 52) {
    ui.openModal("map", state, world);
    return;
  }

  // 3. Gần Vườn Linh Thảo -> Mở giao diện Vườn 8 Bước
  const nearFarm = FARM_PLOT_POSITIONS.some(p => Math.hypot(player.x - p.x, player.y - p.y) < 38);
  if (nearFarm) {
    ui.openModal("farm", state, world);
    return;
  }

  // 4. Nhặt vật phẩm dưới chân
  for (const d of [...world.drops]) {
    if (Math.hypot(player.x - d.x, player.y - d.y) < 32) {
      combat.collectDrop(d, state, world);
    }
  }
}

function toggleMount() {
  const owned = state.ownedMounts;
  if (owned.length <= 1) {
    addLog(state, "Bạn chưa có Thú Cưỡi ngoài Chổi Bay! Hãy mở Lò Rèn để xem Thú Cưỡi.");
    return;
  }
  const idx = owned.indexOf(state.activeMount);
  state.activeMount = owned[(idx + 1) % owned.length];
  const m = MOUNTS.find(x => x.id === state.activeMount);
  addLog(state, ` Đổi trạng thái: ${m?.name || "Đi Bộ"}`);
}

function toggleAutoFight() {
  autoFight = !autoFight;
  const btn = document.getElementById("btn-auto-fight");
  if (btn) {
    btn.classList.toggle("active", autoFight);
    btn.textContent = autoFight ? " AUTO: BẬT" : " AUTO: TẮT";
  }
  addLog(state, autoFight ? " Đã BẬT chế độ Tự Động Bay & Săn Quái!" : " Đã TẮT chế độ Auto Đánh.");
}

function setupControls() {
  window.addEventListener("keydown", (e) => {
    if (!runningGame) return;
    const k = e.key.toLowerCase();

    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
      e.preventDefault();
    }

    if (ui.activeModal) {
      if (k === "escape") ui.closeModal();
      return;
    }

    // Nhấn W / ArrowUp khi đang trên không -> bật Khinh Công (bay)!
    if ((k === "w" || k === "arrowup") && !keys[k]) {
      if (player.isGrounded) {
        player.vy = -225;
        player.isGrounded = false;
      } else {
        player.isFlying = true;
      }
    }

    // Nhấn S / ArrowDown để tụt xuống khỏi bệ đá hoặc hạ độ cao khi bay
    if ((k === "s" || k === "arrowdown") && !keys[k]) {
      player.dropThroughTimer = 0.22;
      player.isFlying = false;
    }

    keys[k] = true;

    const skillByKey = SKILLS.find(s => s.key.toLowerCase() === k || (s.alt && s.alt.toLowerCase() === k));
    if (skillByKey) {
      combat.castSkill(skillByKey.id, player, state, world);
    } else if (k === " " || k === "j") {
      combat.castSkill("basic", player, state, world);
    } else if (k === "h" || k === "4") {
      combat.useHerbPotion(player, state);
    } else if (k === "e") {
      tryInteract();
    } else if (k === "r") {
      toggleMount();
    } else if (k === "m" || k === "tab") {
      e.preventDefault();
      ui.openModal("map", state, world);
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
  });

  // Virtual Joystick (Trái/Phải + Lên để nhảy/bay, Xuống để hạ)
  const jBase = document.getElementById("joystick-base");
  const jThumb = document.getElementById("joystick-thumb");
  if (jBase && jThumb) {
    const updateJoy = (clientX, clientY) => {
      const rect = jBase.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width / 2 - 10;
      let dx = clientX - cx, dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
      jThumb.style.transform = `translate(${dx}px, ${dy}px)`;
      joy.dx = dx / maxR;
      joy.dy = dy / maxR;
    };
    jBase.addEventListener("pointerdown", (e) => {
      joy.active = true;
      jBase.setPointerCapture(e.pointerId);
      updateJoy(e.clientX, e.clientY);
    });
    jBase.addEventListener("pointermove", (e) => { if (joy.active) updateJoy(e.clientX, e.clientY); });
    const endJoy = () => {
      joy.active = false;
      joy.dx = 0; joy.dy = 0;
      jThumb.style.transform = "translate(0px, 0px)";
    };
    jBase.addEventListener("pointerup", endJoy);
    jBase.addEventListener("pointercancel", endJoy);
  }

  document.getElementById("btn-modal-close").onclick = () => ui.closeModal();
  document.getElementById("btn-open-stats").onclick = () => ui.openModal("stats", state, world);
  document.getElementById("btn-open-farm").onclick = () => ui.openModal("farm", state, world);
  document.getElementById("btn-open-map").onclick = () => ui.openModal("map", state, world);
  document.getElementById("btn-open-pets").onclick = () => ui.openModal("pets", state, world);
  document.getElementById("btn-open-market").onclick = () => ui.openModal("market", state, world);
  document.getElementById("btn-open-forge").onclick = () => ui.openModal("forge", state, world);
  document.getElementById("btn-open-jewels").onclick = () => ui.openModal("jewels", state, world);
  document.getElementById("btn-open-disciple").onclick = () => ui.openModal("disciple", state, world);

  document.getElementById("btn-disciple-mode").onclick = () => ui.cycleDiscipleMode(state);
  document.getElementById("btn-soul-fusion").onclick = () => {
    if (state.disciple.fusionTimer > 0 || state.disciple.fusionCooldown > 0) return;
    state.disciple.fusionTimer = 60;
    state.disciple.fusionCooldown = 120;
    recalcVitality(state, false);
    combat.spawnFx(blinkInFx, player.x, player.y, {});
    addLog(state, " KÍCH HOẠT HỢP THỂ LINH HỒN! Toàn bộ chỉ số tăng +35% trong 60 giây!");
  };

  document.getElementById("btn-reset-save").onclick = () => {
    if (confirm("Tạo lại nhân vật mới từ đầu?")) {
      clearSavedState();
      location.reload();
    }
  };

  SKILLS.forEach(sk => {
    const btn = document.getElementById(`skill-btn-${sk.id}`);
    if (btn) btn.onclick = () => combat.castSkill(sk.id, player, state, world);
  });

  document.getElementById("btn-herb-hud").onclick = () => combat.useHerbPotion(player, state);
  document.getElementById("btn-interact-hud").onclick = tryInteract;
  document.getElementById("btn-mount-hud").onclick = toggleMount;
  document.getElementById("btn-auto-fight").onclick = toggleAutoFight;

  const jumpBtn = document.getElementById("btn-jump-fly");
  if (jumpBtn) {
    jumpBtn.onpointerdown = () => {
      keys["w"] = true;
      if (player.isGrounded) {
        player.vy = -225;
        player.isGrounded = false;
      } else {
        player.isFlying = true;
      }
    };
    jumpBtn.onpointerup = () => { keys["w"] = false; };
    jumpBtn.onpointercancel = () => { keys["w"] = false; };
  }
}

function updatePlayer(dt) {
  const wasGrounded = player.isGrounded;
  player.landingTimer = Math.max(0, (player.landingTimer || 0) - dt);
  const d = state.derived;
  const mount = MOUNTS.find(m => m.id === state.activeMount) || MOUNTS[0];
  const spd = (d.moveSpeed + 28) * (1 + mount.speedBonus);

  let mx = joy.active ? joy.dx : 0;
  const upHeld = keys["w"] || keys["arrowup"] || (joy.active && joy.dy < -0.35);
  const downHeld = keys["s"] || keys["arrowdown"] || (joy.active && joy.dy > 0.45);

  if (keys["a"] || keys["arrowleft"]) mx -= 1;
  if (keys["d"] || keys["arrowright"]) mx += 1;

  // Auto-Fight kiểu Ngọc Rồng Online
  if (autoFight && Math.abs(mx) < 0.1 && !upHeld && !downHeld && world.enemies.length > 0) {
    let target = world.enemies[0], bestD = Infinity;
    for (const e of world.enemies) {
      const dist = Math.hypot(e.x - player.x, e.y - player.y);
      if (dist < bestD) { bestD = dist; target = e; }
    }
    if (target) {
      const dx = target.x - player.x, dy = target.y - player.y;
      player.flip = dx < 0;
      if (Math.abs(dx) > 26) mx = Math.sign(dx);
      if (dy < -24) {
        player.isFlying = true;
        player.vy = -125;
      } else if (dy > 24 && !player.isGrounded) {
        player.vy = 135;
      }
      if (bestD < 130 && player.animTimer<=0) {
        if ((combat.cooldowns["fireball"] || 0) <= 0 && state.mp >= 14) {
          combat.castSkill("fireball", player, state, world);
        } else if ((combat.cooldowns["lightning"] || 0) <= 0 && state.mp >= 28) {
          combat.castSkill("lightning", player, state, world);
        }
      }
      if (bestD < 44 && player.animTimer<=0 && (combat.cooldowns["basic"] || 0) <= 0) {
        combat.castSkill("basic", player, state, world);
      }
    }
  }

  if (Math.abs(mx) > 0.08) {
    player.vx = Math.max(-1, Math.min(1, mx)) * spd;
    player.flip = mx < 0;
  } else {
    player.vx = 0;
  }

  // Khi cưỡi thú hoặc giữ W trên không -> Khinh Công bay lượn tự do!
  if (state.activeMount !== "none") {
    player.isFlying = true;
  } else if (upHeld && !player.isGrounded) {
    player.isFlying = true;
  }

  if (player.isFlying) {
    const mpCost = state.activeMount !== "none" ? 0 : 2.2 * dt;
    if (state.mp >= mpCost) {
      state.mp -= mpCost;
      if (upHeld) {
        player.vy = -135;
      } else if (downHeld) {
        player.vy = 145;
      } else {
        player.vy = Math.sin(timeSec * 4) * 10; // Lơ lửng nhẹ trên không
      }
    } else {
      player.isFlying = false;
    }
  } else {
    if (upHeld && player.isGrounded) {
      player.vy = -225;
      player.isGrounded = false;
    }
    player.vy += GRAVITY * dt;
  }

  const prevY = player.y;
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  if (player.dropThroughTimer > 0) player.dropThroughTimer -= dt;

  player.isGrounded = false;
  // Va chạm bệ đá nhiều tầng (chỉ đỡ khi đang rơi xuống và không bấm S tụt)
  if (player.vy >= 0 && player.dropThroughTimer <= 0 && !upHeld) {
    for (const plat of PLATFORMS) {
      if (player.x >= plat.x - 4 && player.x <= plat.x + plat.w + 4 && prevY <= plat.y + 4 && player.y >= plat.y) {
        player.y = plat.y;
        player.vy = 0;
        player.isGrounded = true;
        if (state.activeMount === "none") player.isFlying = false;
        break;
      }
    }
  }

  // Va chạm mặt đất chính
  if (player.y >= GROUND_Y) {
    player.y = GROUND_Y;
    player.vy = 0;
    player.isGrounded = true;
    if (state.activeMount === "none") player.isFlying = false;
  }
  if (player.y < 44) {
    player.y = 44;
    if (player.vy < 0) player.vy = 0;
  }

  player.x = Math.max(20, Math.min(WORLD_W - 20, player.x));

  if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
  if (player.hitFlash > 0) player.hitFlash = Math.max(0, player.hitFlash - dt);

  player.ghosts.forEach(g => { g.alpha -= dt * 2.4; });
  player.ghosts = player.ghosts.filter(g => g.alpha > 0.05);

  if (!wasGrounded && player.isGrounded) player.landingTimer = .16;
  if (player.animTimer > 0) {
    player.actionTime = (player.actionTime || 0) + dt;
    player.animTimer -= dt;
  } else if (player.isFlying || !player.isGrounded) {
    player.animState = player.isFlying ? "fly" : "jump";
  } else {
    player.animState = Math.abs(player.vx) > 6 ? "walk" : "idle";
  }
  player.animTime += dt;

  // Chạm Cột Đá Linh Mạch tự động mở khóa Waypoint Xanh
  const prov = world.province;
  if (!state.visitedProvinces.includes(prov.id) && state.level >= prov.minLevel) {
    if (Math.hypot(player.x - MONOLITH_X, player.y - MONOLITH_Y) < 32) {
      state.visitedProvinces.push(prov.id);
      combat.spawnFx(blinkInFx, MONOLITH_X, MONOLITH_Y, {});
      addLog(state, ` Chạm Cột Đá Linh Mạch! Đã mở khóa Waypoint Xanh cho ${prov.name}.`);
      saveState(state);
    }
  }

  // Nhặt đồ khi bước/bay qua
  for (const drop of [...world.drops]) {
    if (Math.hypot(player.x - drop.x, player.y - drop.y) < 22) {
      combat.collectDrop(drop, state, world);
    }
  }
}

function updateDiscipleAndPet(dt) {
  const disc = state.disciple;
  if (disc.fusionTimer > 0) {
    disc.fusionTimer = Math.max(0, disc.fusionTimer - dt);
    if (disc.fusionTimer === 0) recalcVitality(state, false);
  }
  if (disc.fusionCooldown > 0) disc.fusionCooldown = Math.max(0, disc.fusionCooldown - dt);
  if (disciple.attackCd > 0) disciple.attackCd = Math.max(0, disciple.attackCd - dt);

  const d = state.derived;
  if ((state.hp / d.maxHp) * 100 < disc.autoHealHpPct && state.inventory.potionsHp > 0) {
    state.inventory.potionsHp -= 1;
    state.hp = Math.min(d.maxHp, state.hp + Math.floor(d.maxHp * 0.45));
    combat.triggerHealFx(player.x, player.y);
    addLog(state, " Đệ tử tự động bơm bình HP cho sư phụ!");
  }
  if ((state.mp / d.maxMp) * 100 < disc.autoHealMpPct && state.inventory.potionsMp > 0) {
    state.inventory.potionsMp -= 1;
    state.mp = Math.min(d.maxMp, state.mp + Math.floor(d.maxMp * 0.5));
    addLog(state, " Đệ tử tự động bơm bình MP cho sư phụ!");
  }

  let targetDrop = null;
  if (disc.autoLoot && disc.mode !== "rest" && world.drops.length > 0) {
    targetDrop = world.drops[0];
  }

  let moving = false;
  if (targetDrop) {
    const dx = targetDrop.x - disciple.x, dy = targetDrop.y - disciple.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 16) {
      combat.collectDrop(targetDrop, state, world);
    } else {
      disciple.x += (dx / dist) * 105 * dt;
      disciple.y += (dy / dist) * 85 * dt;
      disciple.flip = dx < 0;
      moving = true;
    }
  } else if (disc.mode === "attack" || disc.mode === "defend") {
    const maxRange = disc.mode === "attack" ? 240 : 105;
    let nearest = null, bestD = maxRange;
    for (const e of world.enemies) {
      const dist = Math.hypot(e.x - player.x, e.y - player.y);
      if (dist < bestD) { bestD = dist; nearest = e; }
    }
    if (nearest) {
      const dx = nearest.x - disciple.x, dy = nearest.y - disciple.y;
      const dist = Math.hypot(dx, dy);
      disciple.flip = dx < 0;
      if (dist > 28) {
        disciple.x += (dx / dist) * 88 * dt;
        disciple.y += (dy / dist) * 75 * dt;
        moving = true;
      } else if (disciple.attackCd <= 0) {
        disciple.attackCd = 0.85;
        disciple.animState = "attack";
        disciple.actionTime = 0;
        combat.spawnFx(hitSparkFx, nearest.x, nearest.y - 12, { flip: disciple.flip, height: 12 });
        combat.damageEnemy(nearest, d.spellAtk * 0.55, state, world, player);
      }
    } else {
      moving = followPlayer(dt);
    }
  } else if (disc.mode === "follow") {
    moving = followPlayer(dt);
  }

  if (disciple.attackCd <= 0.5) {
    disciple.animState = disciple.y < GROUND_Y - 4 ? "fly" : moving ? "walk" : "idle";
  }
  disciple.animTime += dt;
  disciple.actionTime = (disciple.actionTime || 0) + dt;

  const pet = getActivePet(state);
  if (pet) {
    petAtkAcc += dt;
    if (petAtkAcc >= 1.6) {
      petAtkAcc = 0;
      if (pet.mpRegen) state.mp = Math.min(d.maxMp, state.mp + pet.mpRegen);
      if (pet.atkPct && world.enemies.length > 0) {
        const nearest = world.enemies.find(e => Math.hypot(e.x - player.x, e.y - player.y) < 180);
        if (nearest) {
          combat.spawnFx(hitSparkFx, nearest.x, nearest.y - 12, { height: 10 });
          combat.damageEnemy(nearest, d.spellAtk * pet.atkPct, state, world, player);
        }
      }
    }
  }
}

function followPlayer(dt) {
  const tx = player.x + (player.flip ? 26 : -26);
  const ty = player.y;
  const dx = tx - disciple.x, dy = ty - disciple.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 12) {
    disciple.x += (dx / dist) * 95 * dt;
    disciple.y += (dy / dist) * 80 * dt;
    disciple.flip = dx < 0;
    return true;
  }
  return false;
}

function onEnemyAttackPlayer(e) {
  if (player.invulnTimer > 0) return;
  const d = state.derived;
  if (Math.random() < d.dodgeRate) return;
  const dmg = Math.max(1, Math.floor(e.atk - d.def * 0.45));
  state.hp -= dmg;
  player.hitFlash = 0.2;

  if (state.hp <= 0) {
    const pet = getActivePet(state);
    if (pet?.reviveOnce && !state.revivedUsedInMap) {
      state.revivedUsedInMap = true;
      state.hp = Math.floor(d.maxHp * 0.7);
      combat.triggerHealFx(player.x, player.y);
      addLog(state, " Phượng Hoàng Lửa kích hoạt HỒI SINH tại chỗ!");
    } else {
      state.hp = d.maxHp;
      state.mp = d.maxMp;
      player.x = 165;
      player.y = GROUND_Y;
      player.vy = 0;
      player.isFlying = false;
      addLog(state, " Trọng thương! Đã quay về Làng an toàn và hồi phục toàn bộ sinh lực.");
    }
  }
}

function loop(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
  lastFrameMs = nowMs;
  timeSec += dt;

  if (!runningGame) {
    ui.renderPreview(timeSec);
    requestAnimationFrame(loop);
    return;
  }

  if (state.awakenedTimer > 0) {
    state.awakenedTimer = Math.max(0, state.awakenedTimer - dt);
    if (state.awakenedTimer === 0) recalcVitality(state, false);
  }
  const d = state.derived;
  state.hp = Math.min(d.maxHp, state.hp + (2 + d.spi * 0.25) * dt);
  state.mp = Math.min(d.maxMp, state.mp + (3 + d.spi * 0.35) * dt);

  updatePlayer(dt);
  updateDiscipleAndPet(dt);
  world.update(dt, player, onEnemyAttackPlayer);
  combat.update(dt, player, state, world);

  farmTickAcc += dt;
  if (farmTickAcc >= 1) {
    farmTickAcc = 0;
    tickFarm(state);
    if (ui.activeModal === "farm") ui.renderModal(state, world);
  }

  saveAcc += dt;
  if (saveAcc >= 10) {
    saveAcc = 0;
    saveState(state);
  }

  renderer.render(dt, timeSec, state, world, player, disciple, combat);
  // Text, cooldown decimals and radar need 12 Hz; actor motion keeps every frame.
  if(!ui.lastHudAt || nowMs-ui.lastHudAt>=80){ui.updateHud(state,world,player,combat);ui.lastHudAt=nowMs;}
  requestAnimationFrame(loop);
}

function initApp() {
  installIcons();
  const menu=document.getElementById('btn-menu-tray');menu.addEventListener('click',()=>{const open=document.querySelector('.hud-right-col').classList.toggle('menu-open');menu.setAttribute('aria-expanded',String(open));});
  const tray=document.getElementById('btn-skill-tray');
  tray.addEventListener('click',()=>{const open=document.querySelector('.skills-dock').classList.toggle('tray-open');tray.setAttribute('aria-expanded',String(open));});
  const canvas = document.getElementById("game-canvas");
  const textCanvas = document.getElementById("ui-text-canvas");
  renderer = new PixelRenderer(canvas, textCanvas);
  ui = new UIManager({ travelToProvince });

  const loaded = loadState();
  if (loaded?.tampered) {
    alert(" Phát hiện dữ liệu lưu trữ bị chỉnh sửa trái phép! Hệ thống Anti-Cheat đã khởi tạo lại nhân vật an toàn.");
    clearSavedState();
  }

  ui.initTitleScreen(
    (cfg) => {
      const fresh = createInitialState(cfg);
      saveState(fresh);
      startGameWithState(fresh);
    },
    !!(loaded && loaded.state),
    () => {
      if (loaded?.state) startGameWithState(loaded.state);
    }
  );

  setupControls();
  requestAnimationFrame(loop);
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
