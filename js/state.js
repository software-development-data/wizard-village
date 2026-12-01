import { getEvolution } from "./evolution.js";
// Trạng thái Game Toàn Cục - Làng Phù Thủy (Stat Cap 201, EXP n^2.5, Anti-Cheat Farm Signature, Waypoints 34 Tỉnh)

import { ACADEMIES, HERBS, PETS_CATALOG, MARKET_ITEMS_BASE, MARKET_TAX } from "./data/items.js";
import { getProvince } from "./data/provinces.js";

export const STAT_CAP = 201;
const SAVE_KEY = "lang_phu_thuy_pixelfx_v1";
const SECRET_SALT = "LPT_34_LINH_TINH_ANTI_F12_SALT_2026";

export function expForNextLevel(level) {
  return Math.floor(100 * Math.pow(Math.max(1, level), 2.5));
}

// Hash kiểm tra toàn vẹn dữ liệu chống sửa localStorage / đồng hồ F12
export function signValue(payloadStr) {
  let h = 2166136261;
  const full = payloadStr + "|" + SECRET_SALT;
  for (let i = 0; i < full.length; i++) {
    h ^= full.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export function createInitialState(config = {}) {
  const academyId = config.academy || "hoa";
  const acad = ACADEMIES[academyId] || ACADEMIES.hoa;
  const nowSec = Math.floor(Date.now() / 1000);

  const stats = {
    STR: 10 + (acad.bonus.STR || 0),
    AGI: 10 + (acad.bonus.AGI || 0),
    VIT: 10 + (acad.bonus.VIT || 0),
    INT: 10 + (acad.bonus.INT || 0),
    SPI: 10 + (acad.bonus.SPI || 0)
  };

  const plots = Array.from({ length: 6 }, (_, idx) => ({
    id: idx,
    step: 0, // 0..7 (8 bước)
    herbId: null,
    plantedAt: 0,
    lastActionAt: nowSec,
    watered: false,
    fertilized: false,
    bugged: false,
    trapType: idx === 0 ? "bua_cam" : null, // Mặc định ô 0 có Bẫy Bùa Cạm mẫu
    sig: ""
  }));
  plots.forEach(p => { p.sig = computePlotSig(p); });

  const state = {
    server: config.server || "Vũ Trụ 1: Thăng Long",
    playerName: config.name || "Tiểu Phù Thủy",
    academy: academyId,
    hat: config.hat || "witch",
    level: 1,
    exp: 0,
    statPoints: 10,
    stats,
    gold: 8500,
    diamonds: 35,
    provinceId: "hanoi",
    visitedProvinces: ["hanoi"], // Chạm Cột Đá Linh Mạch để mở khóa Xanh
    hp: 320,
    mp: 180,
    awakenedTimer: 0,

    // Hành trang & nguyên liệu
    inventory: {
      stones: 12,
      herbs: { huyet_nguyet: 1, nam_tim: 0, hoa_bang: 0 },
      seeds: { huyet_nguyet: 3, nam_tim: 2, hoa_bang: 1 },
      traps: { bua_cam: 2, linh_cau_bua: 1 },
      jewels: [false, false, false, false, false, false, false],
      potionsHp: 8,
      potionsMp: 8
    },

    // Trang bị & Cường hóa (+0 .. +15)
    equip: {
      staff: 0,
      robe: 0,
      hat: 0,
      ring: 0
    },

    // Thú cưỡi (Mặt Đất / Trên Không / Đại Dương / Thần Thoại)
    ownedMounts: ["none", "su_tu"],
    activeMount: "none",

    // Pet & Trùng Ôn
    pets: [
      { uid: "p_init_1", ...PETS_CATALOG[0], level: 1 },
      { uid: "p_init_2", ...PETS_CATALOG[3], level: 1 }
    ],
    activePetUid: "p_init_1",

    // Đệ tử AI 4 chế độ + Hợp thể
    disciple: {
      name: "Tiểu Đồng Linh Ấn",
      unlocked: true,
      level: 1,
      mode: "attack", // attack | defend | follow | rest
      autoLoot: true,
      autoHealHpPct: 45,
      autoHealMpPct: 35,
      intimacy: 40,
      fusionTimer: 0,
      fusionCooldown: 0
    },

    // Vườn Linh Thảo 8 Bước & Anti-Cheat Clock
    farm: {
      plots,
      lastServerTick: nowSec,
      thiefCatches: 0,
      finesCollected: 0,
      guardPetEnabled: true
    },

    // Chợ Phù Thủy (Sạp Hàng Tự Do)
    market: {
      listings: generateNpcMarketListings(),
      myListings: [],
      totalTaxPaidGold: 0,
      totalTaxPaidDiamond: 0
    },

    // Thống kê chiến đấu & nhật ký
    kills: 0,
    bossKills: 0,
    revivedUsedInMap: false,
    antiCheatWarnings: 0,
    logs: [
      "Chào mừng đến với Làng Phù Thủy — Huyền Tích 34 Linh Tỉnh!",
      "Mẹo: Chạy tới Cột Đá Linh Mạch ở mỗi tỉnh để chuyển Waypoint từ Vàng sang Xanh."
    ]
  };

  recalcVitality(state, true);
  return state;
}

export function computePlotSig(plot) {
  return signValue(`${plot.id}:${plot.step}:${plot.herbId || ""}:${plot.plantedAt}:${plot.lastActionAt}:${plot.watered ? 1 : 0}:${plot.bugged ? 1 : 0}`);
}

export function verifyPlotSig(plot) {
  return plot.sig === computePlotSig(plot);
}

export function generateNpcMarketListings() {
  return MARKET_ITEMS_BASE.map((item, idx) => ({
    uid: "mkt_npc_" + idx,
    seller: idx % 2 === 0 ? "Lão Pháp Sư Chợ Bưởi" : "Thương Nhân Cố Đô",
    isPlayer: false,
    ...item,
    price: item.basePrice,
    taxRate: MARKET_TAX[item.currency]
  }));
}

export function getActivePet(state) {
  return state.pets.find(p => p.uid === state.activePetUid) || null;
}

export function computeDerivedStats(state) {
  const s = state.stats;
  const pet = getActivePet(state);
  const allMul = 1 + (pet?.allStatsPct || 0) + (state.disciple.fusionTimer > 0 ? 0.35 : 0);
  const maxEquipLv = Math.max(state.equip.staff, state.equip.robe, state.equip.hat, state.equip.ring);

  const str = Math.floor(s.STR * allMul);
  const agi = Math.floor(s.AGI * allMul);
  const vit = Math.floor(s.VIT * allMul);
  const intel = Math.floor(s.INT * allMul);
  const spi = Math.floor(s.SPI * allMul);

  const maxHp = Math.floor(180 + vit * 26 + state.level * 22 + state.equip.hat * 95);
  const maxMp = Math.floor(110 + intel * 16 + spi * 8 + state.level * 12 + state.equip.ring * 55);

  const physAtk = Math.floor(18 + str * 2.8 + state.equip.staff * 16);
  const spellAtk = Math.floor(24 + intel * 3.6 + spi * 0.9 + state.equip.staff * 22);
  const def = Math.floor(8 + vit * 1.4 + state.equip.robe * 10);

  const critRate = Math.min(0.65, 0.06 + agi * 0.0022 + (pet?.critBonus || 0));
  const dodgeRate = Math.min(0.45, 0.03 + agi * 0.0018);
  const moveSpeed = 76 + agi * 0.28 + (state.awakenedTimer > 0 ? 22 : 0);
  const castSpeedMul = 1 + agi * 0.0025 + (state.awakenedTimer > 0 ? 0.3 : 0);

  const awakenMul = state.awakenedTimer > 0 ? 1.65 : 1;
  const petAtkMul = 1 + (pet?.atkBonus || 0) + (pet?.spellBonus || 0);
  const finalSpellAtk = Math.floor(spellAtk * awakenMul * petAtkMul);
  const finalPhysAtk = Math.floor(physAtk * awakenMul * (1 + (pet?.atkBonus || 0)));

  return {
    str, agi, vit, intel, spi,
    maxHp, maxMp, physAtk: finalPhysAtk, spellAtk: finalSpellAtk, def,
    critRate, dodgeRate, moveSpeed, castSpeedMul, maxEquipLv
  };
}

export function recalcVitality(state, fillFull = false) {
  const d = computeDerivedStats(state);
  state.derived = d;
  if (fillFull) {
    state.hp = d.maxHp;
    state.mp = d.maxMp;
  } else {
    state.hp = Math.min(state.hp, d.maxHp);
    state.mp = Math.min(state.mp, d.maxMp);
  }
  return d;
}

export function allocateStat(state, key, amount = 1) {
  if (!(key in state.stats)) return { ok: false, msg: "Chỉ số không hợp lệ." };
  if (state.statPoints < amount) return { ok: false, msg: "Không đủ điểm tiềm năng." };
  if (state.stats[key] >= STAT_CAP) return { ok: false, msg: `${key} đã đạt trần ${STAT_CAP} điểm!` };
  const addAmt = Math.min(amount, state.statPoints, STAT_CAP - state.stats[key]);
  state.stats[key] += addAmt;
  state.statPoints -= addAmt;
  recalcVitality(state, false);
  return { ok: true, msg: `Đã tăng +${addAmt} ${key} (${state.stats[key]}/${STAT_CAP}).` };
}

export function grantExp(state, amount) {
  const oldForm = getEvolution(state.level);
  state.exp += Math.max(0, Math.floor(amount));
  let leveled = 0;
  while (state.level < 120) {
    const need = expForNextLevel(state.level);
    if (state.exp >= need) {
      state.exp -= need;
      state.level += 1;
      state.statPoints += 5;
      state.disciple.level = Math.max(state.disciple.level, state.level);
      leveled++;
    } else {
      break;
    }
  }
  if (leveled > 0) {
    recalcVitality(state, true);
    addLog(state, `Thăng cấp Lv.${state.level}! Nhận +${leveled * 5} điểm Tiềm Năng (Cap ${STAT_CAP}).`);
  }
  const newForm = getEvolution(state.level);
  if (newForm.id !== oldForm.id) addLog(state, ` TIẾN HÓA: ${oldForm.name}  thành  ${newForm.name}!`);
  return leveled;
}

export function getWaypointStatus(state, province) {
  const prov = typeof province === "string" ? getProvince(province) : province;
  const levelOk = state.level >= prov.minLevel;
  const visited = state.visitedProvinces.includes(prov.id);
  if (levelOk && visited) return "green";   // Xanh: Đã lưu tọa độ & đủ cấp -> dịch chuyển ngay
  if (levelOk && !visited) return "yellow"; // Vàng: Đủ cấp nhưng chưa chạm Cột Đá Linh Mạch
  return "gray";                            // Xám: Chưa đủ cấp
}

export function addLog(state, text) {
  state.logs.unshift(`[${new Date().toLocaleTimeString("vi-VN", { hour12: false })}] ${text}`);
  if (state.logs.length > 40) state.logs.length = 40;
}

export function saveState(state) {
  try {
    const payload = JSON.stringify(state);
    const envelope = { payload, sig: signValue(payload), savedAt: Math.floor(Date.now() / 1000) };
    localStorage.setItem(SAVE_KEY, JSON.stringify(envelope));
  } catch {
    // ignore storage quota errors
  }
}

export function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const env = JSON.parse(raw);
    if (!env || !env.payload || signValue(env.payload) !== env.sig) {
      return { tampered: true };
    }
    const parsed = JSON.parse(env.payload);
    recalcVitality(parsed, false);
    return { state: parsed, tampered: false };
  } catch {
    return null;
  }
}

export function clearSavedState() {
  localStorage.removeItem(SAVE_KEY);
}
