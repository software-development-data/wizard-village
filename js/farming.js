// Vườn Linh Thảo Phép Thuật 8 Bước & Chống Trộm Trại (Timestamp Anti-Cheat + Phạt 5.000 Vàng)

import { HERBS } from "./data/items.js";
import { computePlotSig, verifyPlotSig, getActivePet, addLog, grantExp } from "./state.js";

const WILT_OVERDUE_SEC = 86400; // Héo úa nếu quá hạn 24h
const THIEF_FINE_GOLD = 5000;   // Phạt 5.000 Vàng khi bắt quả tang kẻ trộm

export function tickFarm(state, nowSec = Math.floor(Date.now() / 1000)) {
  const farm = state.farm;
  // Chống hack đồng hồ quay ngược thời gian (F12 / chỉnh giờ hệ thống)
  if (nowSec < farm.lastServerTick - 5) {
    state.antiCheatWarnings += 1;
    addLog(state, "⚠️ Cảnh báo Anti-Cheat: Phát hiện lệch đồng hồ hệ thống! Mốc sinh trưởng bị khóa theo timestamp máy chủ.");
    return;
  }
  farm.lastServerTick = nowSec;

  for (const plot of farm.plots) {
    if (!verifyPlotSig(plot)) {
      state.antiCheatWarnings += 1;
      plot.step = 0;
      plot.herbId = null;
      plot.plantedAt = 0;
      plot.bugged = false;
      plot.sig = computePlotSig(plot);
      addLog(state, `⚠️ Anti-Cheat: Ô đất #${plot.id + 1} có dấu hiệu sửa localStorage! Đã reset về Đất Hoang.`);
      continue;
    }

    if (!plot.herbId) continue;
    const herb = HERBS[plot.herbId];
    if (!herb) continue;
    const elapsed = Math.max(0, nowSec - plot.plantedAt);

    // Kiểm tra héo úa quá hạn 24h
    if (plot.step >= 2 && plot.step <= 6 && elapsed >= herb.growSec + WILT_OVERDUE_SEC) {
      plot.step = 7; // Héo úa
      plot.sig = computePlotSig(plot);
      addLog(state, `🥀 Ô đất #${plot.id + 1} (${herb.name}) đã héo úa do quá hạn 24h không thu hoạch!`);
      continue;
    }

    // Bước 3 -> Bước 4: Phát sinh sâu bọ / bọ lửa ở khoảng 35% thời gian sinh trưởng
    if (plot.step === 3 && !plot.bugged && elapsed >= herb.growSec * 0.35) {
      plot.step = 4;
      plot.bugged = true;
      plot.sig = computePlotSig(plot);
      addLog(state, `🐛 Ô đất #${plot.id + 1} xuất hiện Sâu Bọ / Bọ Lửa! Hãy bắt sâu trừ tà.`);
    }

    // Bước 5 -> Bước 6: Hoàn thành sinh trưởng, sẵn sàng thu hoạch
    if (plot.step === 5 && elapsed >= herb.growSec) {
      plot.step = 6;
      plot.sig = computePlotSig(plot);
      addLog(state, `✨ Ô đất #${plot.id + 1} (${herb.name}) đã chín! Có thể thu hoạch ngay.`);
    }
  }
}

export function interactFarmPlot(state, plotId, action, param = null) {
  const nowSec = Math.floor(Date.now() / 1000);
  tickFarm(state, nowSec);
  const plot = state.farm.plots.find(p => p.id === plotId);
  if (!plot) return { ok: false, msg: "Không tìm thấy ô đất." };

  if (action === "setTrap") {
    const trapType = param || "bua_cam";
    if ((state.inventory.traps[trapType] || 0) <= 0) {
      return { ok: false, msg: "Hết bẫy trong túi! Có thể mua thêm tại Chợ Phù Thủy." };
    }
    state.inventory.traps[trapType] -= 1;
    plot.trapType = trapType;
    plot.sig = computePlotSig(plot);
    addLog(state, `🛡️ Đã đặt ${trapType === "linh_cau_bua" ? "Linh Cẩu Canh Trườn" : "Bẫy Bùa Cạm"} tại ô #${plot.id + 1}.`);
    return { ok: true, msg: "Đặt bẫy chống trộm thành công!" };
  }

  // Bước 0 -> 1: Xới đất phép
  if (plot.step === 0) {
    plot.step = 1;
    plot.lastActionAt = nowSec;
    plot.sig = computePlotSig(plot);
    return { ok: true, msg: `Đã xới đất phép ô #${plot.id + 1}. Tiếp theo: Gieo hạt linh thảo.` };
  }

  // Bước 1 -> 2: Gieo hạt linh thảo
  if (plot.step === 1) {
    const herbId = param || "huyet_nguyet";
    if ((state.inventory.seeds[herbId] || 0) <= 0) {
      return { ok: false, msg: `Không đủ hạt ${HERBS[herbId]?.name || herbId}.` };
    }
    state.inventory.seeds[herbId] -= 1;
    plot.step = 2;
    plot.herbId = herbId;
    plot.plantedAt = nowSec;
    plot.lastActionAt = nowSec;
    plot.watered = false;
    plot.fertilized = false;
    plot.bugged = false;
    plot.sig = computePlotSig(plot);
    return { ok: true, msg: `Đã gieo hạt ${HERBS[herbId].name} vào ô #${plot.id + 1}.` };
  }

  // Bước 2 -> 3: Tưới nước suối nguồn & bón phân ma thuật
  if (plot.step === 2) {
    plot.step = 3;
    plot.watered = true;
    plot.fertilized = true;
    plot.lastActionAt = nowSec;
    plot.sig = computePlotSig(plot);
    return { ok: true, msg: `Đã tưới nước suối nguồn & bón phân ma thuật cho ô #${plot.id + 1}!` };
  }

  // Bước 4 -> 5: Bắt sâu / trừ tà
  if (plot.step === 4) {
    plot.step = 5;
    plot.bugged = false;
    plot.lastActionAt = nowSec;
    plot.sig = computePlotSig(plot);
    grantExp(state, 35);
    return { ok: true, msg: `Đã bắt sâu bọ & trừ tà ô #${plot.id + 1}! (+35 EXP)` };
  }

  // Bước 6: Thu hoạch
  if (plot.step === 6) {
    const herb = HERBS[plot.herbId];
    state.inventory.herbs[plot.herbId] = (state.inventory.herbs[plot.herbId] || 0) + 1;
    const bonusGold = Math.floor(herb.sellGold * 0.4);
    state.gold += bonusGold;
    grantExp(state, herb.expBonus || 90);
    addLog(state, `🌿 Thu hoạch ${herb.name} tại ô #${plot.id + 1}! Nhận +1 ${herb.name} & +${bonusGold} Vàng.`);
    plot.step = 0;
    plot.herbId = null;
    plot.plantedAt = 0;
    plot.watered = false;
    plot.fertilized = false;
    plot.bugged = false;
    plot.sig = computePlotSig(plot);
    return { ok: true, msg: `Thu hoạch thành công +1 ${herb.name} (+${bonusGold} Vàng)!`, harvested: true };
  }

  // Bước 7: Dọn cây héo úa
  if (plot.step === 7) {
    plot.step = 0;
    plot.herbId = null;
    plot.plantedAt = 0;
    plot.sig = computePlotSig(plot);
    return { ok: true, msg: `Đã dọn sạch linh thảo héo úa ở ô #${plot.id + 1}.` };
  }

  const herb = HERBS[plot.herbId];
  const remain = herb ? Math.max(0, herb.growSec - (nowSec - plot.plantedAt)) : 0;
  return { ok: false, msg: `Linh thảo đang lớn, còn ${remain} giây...` };
}

/** Mô phỏng kẻ trộm lẻn vào Vườn Linh Thảo & kích hoạt phòng thủ phạt 5.000 Vàng */
export function simulateFarmThiefRaid(state) {
  const farm = state.farm;
  const target = farm.plots.find(p => p.step >= 3 && p.step <= 6) || farm.plots[0];
  const activePet = getActivePet(state);
  const hasSsrOrGuard = farm.guardPetEnabled && activePet && (activePet.tier === "SSR" || activePet.farmGuard);
  const hasTrap = !!target.trapType;

  if (hasSsrOrGuard || hasTrap) {
    state.gold += THIEF_FINE_GOLD;
    farm.thiefCatches += 1;
    farm.finesCollected += THIEF_FINE_GOLD;
    const defender = hasSsrOrGuard
      ? `Pet ${activePet.name} (${activePet.tier})`
      : target.trapType === "linh_cau_bua"
        ? "Linh Cẩu Canh Trườn"
        : "Bẫy Bùa Cạm";
    if (!hasSsrOrGuard && hasTrap) {
      target.trapType = null;
      target.sig = computePlotSig(target);
    }
    const msg = `🚨 BẮT QUẢ TANG KẺ TRỘM! ${defender} đã phản công tóm gọn tên trộm tại ô #${target.id + 1}, thu phạt +${THIEF_FINE_GOLD.toLocaleString("vi-VN")} Vàng!`;
    addLog(state, msg);
    return { caught: true, defender, fine: THIEF_FINE_GOLD, msg };
  }

  // Nếu không có phòng thủ, bị trộm 1 ít vàng hoặc hư hại bước trồng
  const stolen = Math.min(state.gold, 800);
  state.gold -= stolen;
  if (target.step === 6) {
    target.step = 5;
    target.plantedAt = Math.floor(Date.now() / 1000) - 10;
    target.sig = computePlotSig(target);
  }
  const msg = `😱 Kẻ trộm đột nhập Vườn Linh Thảo (không có bẫy/Pet giữ vườn), cuỗm mất ${stolen} Vàng! Hãy đặt Bẫy Bùa Cạm hoặc bật Pet SSR!`;
  addLog(state, msg);
  return { caught: false, stolen, msg };
}
