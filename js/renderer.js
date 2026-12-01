import { drawForest, drawTerrain, drawRuinPlatform, drawVillage, drawSmoothMagic, drawPortal2D, drawSpiritPet } from "./scenery2d.js";
// Bộ Dựng Hình 2D HD Anime + Hạt PixelFX Mịn (1280x720 mượt nét như Avatar 2D / MapleStory)

import { createFrame, clearFrame, createFx, composite } from "../pixelfx/core/fx.js";
import * as portalFx from "../pixelfx/fx/arcane/portal.js";
import * as slimeFx from "../pixelfx/fx/critters/slime.js";
import * as skullFx from "../pixelfx/fx/critters/flying-skull.js";
import * as ghostFx from "../pixelfx/fx/critters/ghost.js";
import * as wispFx from "../pixelfx/fx/critters/wisp.js";
import * as batFx from "../pixelfx/fx/critters/bat.js";
import * as eyeballFx from "../pixelfx/fx/critters/eyeball.js";
import * as jellyfishFx from "../pixelfx/fx/critters/jellyfish.js";
import * as snakeFx from "../pixelfx/fx/critters/snake.js";
import * as butterflyFx from "../pixelfx/fx/critters/butterfly.js";
import * as spiritFlameFx from "../pixelfx/fx/fire/spirit-flame.js";
import * as arcaneOrbFx from "../pixelfx/fx/arcane/arcane-orb.js";

import { drawAnimeMage2D, drawBeastMount2D } from "./animeCharacter2d.js";
import { FARM_PLOT_POSITIONS, PLATFORMS, MONOLITH_X, MONOLITH_Y, LEFT_PORTAL_X, LEFT_PORTAL_Y, PORTAL_X, PORTAL_Y, WORLD_W, GROUND_Y } from "./world.js";
import { HERBS } from "./data/items.js";
import { getActivePet, getWaypointStatus } from "./state.js";

export const VIEW_W = 640;
export const VIEW_H = 360;
const VIEW_OY = -76;

const CRITTER_MAP = {
  slime: slimeFx,
  "flying-skull": skullFx,
  ghost: ghostFx,
  wisp: wispFx,
  bat: batFx,
  eyeball: eyeballFx,
  jellyfish: jellyfishFx,
  snake: snakeFx,
  butterfly: butterflyFx,
  "spirit-flame": spiritFlameFx,
  "arcane-orb": arcaneOrbFx
};

export class PixelRenderer {
  constructor(canvas, textCanvas) {
    this.canvas = canvas;
    this.canvas.width = 1280;
    this.canvas.height = 720;
    this.ctx = canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = true;

    this.textCanvas = textCanvas;
    if (this.textCanvas) {
      this.textCanvas.width = 1280;
      this.textCanvas.height = 720;
      this.tctx = this.textCanvas.getContext("2d");
    }

    // Offscreen PixelFX particle buffer (640x360) composited mịn lên canvas HD 1280x720
    this.fxCanvas = document.createElement("canvas");
    this.fxCanvas.width = VIEW_W;
    this.fxCanvas.height = VIEW_H;
    this.fxCtx = this.fxCanvas.getContext("2d");
    this.frame = createFrame(VIEW_W, VIEW_H, 0, VIEW_OY);
    this.img = this.fxCtx.createImageData(VIEW_W, VIEW_H);
    this.camX = 0;

    this.portalRight = createFx(portalFx, { x: PORTAL_X, y: PORTAL_Y, width: 15, height: 26, seed: 4 });
    this.portalLeft = createFx(portalFx, { x: LEFT_PORTAL_X, y: LEFT_PORTAL_Y, width: 13, height: 22, seed: 9 });
    this.petFxInst = null;
    this.petFxKey = "";
  }

  render(dt, timeSec, state, world, player, disciple, combat) {
    const targetCam = Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - VIEW_W / 2));
    this.camX += (targetCam - this.camX) * Math.min(1, dt * 8);
    const ox = this.camX;

    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, 1280, 720);
    ctx.scale(2, 2); // Hệ tọa độ logic 640x360 vẽ ở độ phân giải HD 1280x720 siêu mịn!

    const reg = world.region;
    const skyCols = reg.sky;
    const gndCols = reg.ground;
    const skyEndY = GROUND_Y - VIEW_OY;

    // 1. Bầu trời 2D mượt & Ánh trăng / Sao trời
    const skyGrad = ctx.createLinearGradient(0, 0, 0, skyEndY);
    skyGrad.addColorStop(0, skyCols[0]);
    skyGrad.addColorStop(0.55, skyCols[1]);
    skyGrad.addColorStop(1, skyCols[2]);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, VIEW_W, skyEndY);

    // Mặt trăng huyền ảo
    const moonX = 510 - ox * 0.06;
    ctx.save();
    ctx.fillStyle = "rgba(254, 240, 138, 0.14)";
    ctx.beginPath(); ctx.arc(moonX, 58, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fef9c3";
    ctx.beginPath(); ctx.arc(moonX, 58, 19, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Mây mềm 2D
    ctx.fillStyle = "rgba(148, 163, 184, 0.16)";
    for (let c = 0; c < 7; c++) {
      const cx = ((c * 240 + timeSec * 5 - ox * 0.2) % (VIEW_W + 120) + (VIEW_W + 120)) % (VIEW_W + 120) - 60;
      const cy = 42 + (c % 3) * 28;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 34, 11, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 18, cy - 5, 22, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dãy núi đá & tháp cổ Parallax (2 lớp)
    ctx.fillStyle = "rgba(17, 24, 48, 0.65)";
    ctx.beginPath();
    ctx.moveTo(0, skyEndY);
    for (let x = 0; x <= VIEW_W; x += 24) {
      const wx = x + ox * 0.25;
      const mh = skyEndY - 82 - Math.sin(wx * 0.012) * 34 - Math.cos(wx * 0.03) * 16;
      ctx.lineTo(x, mh);
    }
    ctx.lineTo(VIEW_W, skyEndY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.beginPath();
    ctx.moveTo(0, skyEndY);
    for (let x = 0; x <= VIEW_W; x += 18) {
      const wx = x + ox * 0.45;
      const mh = skyEndY - 48 - Math.sin(wx * 0.018 + 1.2) * 22 - Math.cos(wx * 0.045) * 10;
      ctx.lineTo(x, mh);
    }
    ctx.lineTo(VIEW_W, skyEndY);
    ctx.closePath();
    ctx.fill();

    drawForest(ctx, ox, timeSec, reg, skyEndY);

    // Chuyển sang không gian World theo Camera
    ctx.save();
    ctx.translate(-ox, -VIEW_OY);

    drawTerrain(ctx, ox, GROUND_Y, reg, timeSec);

    // 3. Các Bệ Đá Cổ & Tinh Thể Phát Sáng (phong cách Ảnh 5 & Ảnh 6)
    for (const plat of PLATFORMS) {
      drawRuinPlatform(ctx, plat, reg);
    }

    // 4. Nhà Cổ Làng Phù Thủy & 6 Ô Vườn Linh Thảo 8 Bước
    drawVillage(ctx, GROUND_Y, timeSec);
    this.drawFarmPlots2D(ctx, state, timeSec);

    // 5. Cột Đá Linh Mạch
    this.drawMonolith2D(ctx, state, world.province, timeSec);

    // 6. Vật phẩm rơi
    for (const d of world.drops) {
      const bob = Math.sin(timeSec * 5 + d.x) * 2;
      const col = d.type === "gold" ? "#fde047" : d.type === "stone" ? "#38bdf8" : d.type === "jewel" ? "#f43f5e" : "#e879f9";
      ctx.fillStyle = col;
      ctx.strokeStyle = "#141122";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(d.x, d.y - 5 + bob, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 7. Quái vật 2D Anime / Fantasy sắc nét
    for (const e of world.enemies) {
      if (e.y < GROUND_Y - 2) {
        ctx.fillStyle = "rgba(0,0,0,0.3)";
        ctx.beginPath(); ctx.ellipse(e.x, GROUND_Y + 1, 9, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      }
      this.drawMonster2D(ctx, e, timeSec);
    }

    // 8. Đệ Tử AI (Anime 2D)
    if (disciple) {
      if (disciple.y < GROUND_Y - 2) {
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.beginPath(); ctx.ellipse(disciple.x, GROUND_Y + 1, 8, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      }
      drawAnimeMage2D(ctx, disciple.x, disciple.y, {
        academy: state.academy,
        hat: "nonla",
        animState: disciple.animState,
        animTime: disciple.animTime,
        flip: disciple.flip,
        isDisciple: true,
        alpha: state.disciple.fusionTimer > 0 ? 0.45 : 1
      });
    }

    // 9. Phân Thân Bùa Giấy (Anime 2D)
    for (const c of combat.clones) {
      drawAnimeMage2D(ctx, c.x, c.y, {
        academy: state.academy,
        hat: state.hat,
        animState: "fly",
        animTime: c.animT,
        flip: c.flip,
        alpha: 0.65
      });
    }

    // 10. Nhân Vật Chính + Thú Cưỡi Đại Diện (Rồng / Sư Tử / Đại Bàng / Cá Mập / Cá Voi)
    if (player.y < GROUND_Y - 2) {
      ctx.fillStyle = "rgba(0,0,0,0.32)";
      ctx.beginPath(); ctx.ellipse(player.x, GROUND_Y + 1, 10, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
    for (const g of player.ghosts) {
      drawAnimeMage2D(ctx, g.x, g.y, {
        academy: state.academy, hat: state.hat, animState: "dash", animTime: 0, flip: g.flip, alpha: g.alpha * 0.55
      });
    }

    const mountOffsetY = state.activeMount !== "none" ? -12 : 0;
    if (state.activeMount !== "none") {
      drawBeastMount2D(ctx, player.x, player.y, player.flip, state.activeMount, timeSec);
    } else if (player.isFlying) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.45)";
      ctx.beginPath();
      ctx.ellipse(player.x, player.y + 1, 11, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawAnimeMage2D(ctx, player.x, player.y + mountOffsetY, {
      academy: state.academy,
      hat: state.hat,
      animState: player.animState,
      animTime: player.animTime,
      flip: player.flip,
      upgradeLv: state.derived.maxEquipLv,
      awakened: state.awakenedTimer > 0,
      combo: combat.combo
    });

    ctx.restore(); // End world transform on main ctx
    ctx.restore(); // End scale(2,2)

    // 11. Lớp Hạt PixelFX Mịn (Cổng Portal, Pet, Đạn Lửa, Băng Tiễn, Sét, Hố Đen, Thiên Thạch, Sát Thương)
    const f = clearFrame(this.frame);
    f.ox = Math.round(ox);
    f.oy = VIEW_OY;

    this.portalLeft.update(dt);

    this.portalRight.update(dt);


    const activePet = getActivePet(state);
    if (activePet) {
      const key = activePet.uid + "_" + activePet.fx;
      if (this.petFxKey !== key) {
        this.petFxKey = key;
        const mod = CRITTER_MAP[activePet.fx] || wispFx;
        this.petFxInst = createFx(mod, { x: player.x - 24, y: player.y - 20, seed: 7 });
      }
      this.petFxInst.options.x = player.x + (player.flip ? 24 : -24);
      this.petFxInst.options.y = player.y - 20 + Math.sin(timeSec * 3.8) * 3;
      this.petFxInst.options.flip = player.flip;
      this.petFxInst.update(dt);

    }

    for (const p of combat.projectiles) p.fxInst.draw(f);
    for (const bh of combat.blackHoles) bh.fxInst.draw(f);
    for (const fx of combat.fxList) fx.inst.draw(f);

    composite(f, this.img.data, null);
    this.fxCtx.putImageData(this.img, 0, 0);
    // Vẽ lớp PixelFX lên trên canvas HD 1280x720 với lọc mượt để hạt hòa vào nét 2D
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.fxCanvas, 0, 0, 1280, 720);
    ctx.restore();

    ctx.save();
    ctx.scale(2, 2);
    ctx.translate(-ox, -VIEW_OY);
    drawPortal2D(ctx, LEFT_PORTAL_X, LEFT_PORTAL_Y, timeSec);
    drawPortal2D(ctx, PORTAL_X, PORTAL_Y, timeSec);
    if (activePet) drawSpiritPet(ctx, player.x + (player.flip ? 24 : -24), player.y - 28, timeSec);
    drawSmoothMagic(ctx, combat, timeSec);
    ctx.restore();

    // 12. Lớp chữ HD sắc nét tuyệt đối
    this.drawCrispLabels(ox, state, world, player, disciple);
  }

  drawPlatform2D(ctx, plat, gndCols, accentCol) {
    const { x, y, w } = plat;
    ctx.save();
    // Khối đá tảng có khe nứt & đổ bóng 2D (giống Ảnh 5 & Ảnh 6)
    ctx.fillStyle = "#3b364a";
    ctx.strokeStyle = "#141122";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 14, 4);
    ctx.fill();
    ctx.stroke();

    // Mặt đá sáng & rêu cỏ phủ trên
    ctx.fillStyle = "#524c66";
    ctx.fillRect(x + 3, y + 4, w - 6, 4);
    ctx.fillStyle = gndCols[2];
    ctx.beginPath();
    ctx.roundRect(x - 1, y - 1, w + 2, 5, 2.5);
    ctx.fill();
    ctx.stroke();

    // Tinh thể nhỏ phát sáng trên bệ đá
    ctx.fillStyle = accentCol;
    ctx.beginPath();
    ctx.moveTo(x + 12, y);
    ctx.lineTo(x + 15, y - 6);
    ctx.lineTo(x + 18, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawWitchHouse2D(ctx, timeSec) {
    const hy = GROUND_Y;
    ctx.save();
    ctx.strokeStyle = "#161224";
    ctx.lineWidth = 1.4;

    // Tường nhà gỗ cổ ấm áp
    ctx.fillStyle = "#5c3d2e";
    ctx.fillRect(126, hy - 48, 72, 48);
    ctx.strokeRect(126, hy - 48, 72, 48);

    // Mái ngói đỏ cong 2 tầng
    ctx.fillStyle = "#992b30";
    ctx.beginPath();
    ctx.moveTo(114, hy - 46);
    ctx.quadraticCurveTo(162, hy - 74, 210, hy - 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cửa sổ phát sáng vàng ấm & cửa gỗ
    ctx.fillStyle = "#fde047";
    ctx.fillRect(138, hy - 34, 15, 15);
    ctx.strokeRect(138, hy - 34, 15, 15);
    ctx.fillStyle = "#331e15";
    ctx.fillRect(166, hy - 32, 18, 32);
    ctx.strokeRect(166, hy - 32, 18, 32);

    // Đèn lồng đung đưa
    const sw = Math.sin(timeSec * 3) * 1.5;
    ctx.fillStyle = "#ff5e5e";
    ctx.beginPath();
    ctx.arc(120 + sw, hy - 40, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawFarmPlots2D(ctx, state, timeSec) {
    for (const pos of FARM_PLOT_POSITIONS) {
      const plot = state.farm.plots[pos.id];
      const x = pos.x, y = pos.y;
      ctx.save();
      ctx.fillStyle = plot.step === 0 ? "#4a3222" : "#6e472b";
      ctx.strokeStyle = "#161224";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(x - 13, y - 3, 26, 6, 2);
      ctx.fill();
      ctx.stroke();

      if (plot.step >= 2 && plot.step <= 6 && plot.herbId) {
        const herb = HERBS[plot.herbId];
        const h = plot.step === 2 ? 5 : plot.step < 6 ? 10 : 15;
        ctx.fillStyle = herb.color[1];
        ctx.beginPath();
        ctx.ellipse(x, y - 2 - h * 0.5, 2.5, h * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = herb.color[0];
        ctx.beginPath();
        ctx.arc(x, y - 3 - h, plot.step === 6 ? 5 : 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (plot.step === 4) {
          ctx.fillStyle = "#ff3b30";
          ctx.beginPath();
          ctx.arc(x + Math.sin(timeSec * 8) * 5, y - 9, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (plot.trapType) {
        ctx.fillStyle = plot.trapType === "linh_cau_bua" ? "#fb923c" : "#facc15";
        ctx.beginPath();
        ctx.arc(x + 9, y - 4, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawMonolith2D(ctx, state, province, timeSec) {
    const status = getWaypointStatus(state, province);
    const col = status === "green" ? "#4ade80" : status === "yellow" ? "#facc15" : "#64748b";
    ctx.save();
    ctx.strokeStyle = "#161224";
    ctx.lineWidth = 1.4;
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(MONOLITH_X - 8, MONOLITH_Y);
    ctx.lineTo(MONOLITH_X - 5, MONOLITH_Y - 34);
    ctx.lineTo(MONOLITH_X, MONOLITH_Y - 40);
    ctx.lineTo(MONOLITH_X + 5, MONOLITH_Y - 34);
    ctx.lineTo(MONOLITH_X + 8, MONOLITH_Y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = col;
    ctx.shadowColor = col;
    ctx.shadowBlur = status !== "gray" ? 8 + Math.sin(timeSec * 4) * 3 : 0;
    ctx.fillRect(MONOLITH_X - 2.2, MONOLITH_Y - 26, 4.4, 14);
    ctx.restore();
  }

  drawMonster2D(ctx, e, timeSec) {
    const bob = e.isFlying ? Math.sin(timeSec * 4.5 + e.seed) * 3 : Math.abs(Math.sin(timeSec * 5 + e.seed)) * 1.5;
    const scale = e.isBoss ? 1.55 : 1;
    const dir = e.flip ? -1 : 1;

    ctx.save();
    ctx.translate(e.x, e.y - bob);
    ctx.scale(dir * scale, scale);
    ctx.strokeStyle = "#161224";
    ctx.lineWidth = 1.25;

    if (e.hitFlash > 0) {
      ctx.filter = "brightness(1.8)";
    }

    if (e.fx === "slime") {
      ctx.fillStyle = e.isBoss ? "#f59e0b" : "#4ade80";
      ctx.beginPath();
      ctx.arc(0, -9, 10, Math.PI, 0);
      ctx.quadraticCurveTo(11, 0, 8, 0);
      ctx.lineTo(-8, 0);
      ctx.quadraticCurveTo(-11, 0, -10, -9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#161224";
      ctx.beginPath(); ctx.arc(3, -9, 1.5, 0, Math.PI * 2); ctx.arc(7, -9, 1.5, 0, Math.PI * 2); ctx.fill();
    } else if (e.fx === "bat" || e.fx === "butterfly") {
      const wing = Math.sin(timeSec * 14 + e.seed) * 5;
      ctx.fillStyle = e.fx === "bat" ? "#6d28d9" : "#f472b6";
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.quadraticCurveTo(-12, -20 + wing, -14, -8 + wing);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.quadraticCurveTo(12, -20 + wing, 14, -8 + wing);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -11, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.arc(2, -12, 1.2, 0, Math.PI * 2); ctx.fill();
    } else if (e.fx === "flying-skull" || e.fx === "eyeball") {
      ctx.fillStyle = e.isBoss ? "#dc2626" : "#a855f7";
      ctx.beginPath(); ctx.arc(0, -14, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath(); ctx.arc(3.5, -15, 2.2, 0, Math.PI * 2); ctx.fill();
    } else {
      // Ghost / Wisp / Snake / Jellyfish
      ctx.fillStyle = e.isBoss ? "#f43f5e" : "#38bdf8";
      ctx.beginPath();
      ctx.arc(0, -14, 8.5, Math.PI, 0);
      ctx.lineTo(8.5, -2);
      ctx.lineTo(3, -5);
      ctx.lineTo(0, -1);
      ctx.lineTo(-4, -5);
      ctx.lineTo(-8.5, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(2, -14, 2, 0, Math.PI * 2); ctx.arc(6, -14, 1.7, 0, Math.PI * 2); ctx.fill();
    }

    if (e.slowTimer > 0) {
      ctx.fillStyle = "rgba(125, 211, 252, 0.55)";
      ctx.beginPath(); ctx.ellipse(0, -10, 12, 12, 0, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  drawCrispLabels(ox, state, world, player, disciple) {
    if (!this.tctx) return;
    const ctx = this.tctx;
    const scaleX = 2; // 1280 / 640
    const scaleY = 2; // 720 / 360

    ctx.clearRect(0, 0, 1280, 720);
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";

    const drawLbl = (wx, wy, text, color, size = 13) => {
      const sx = (wx - ox) * scaleX;
      const sy = (wy - VIEW_OY) * scaleY;
      if (sx < -120 || sx > 1400) return;
      ctx.font = `700 ${size}px "Segoe UI", system-ui, sans-serif`;
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = "rgba(8, 10, 22, 0.92)";
      ctx.strokeText(text, sx, sy);
      ctx.fillStyle = color;
      ctx.fillText(text, sx, sy);
    };

    const st = getWaypointStatus(state, world.province);
    drawLbl(MONOLITH_X, MONOLITH_Y - 42, st === "green" ? "Cột Linh Mạch [Xanh]" : "Chạm Mở Khóa [E]", st === "green" ? "#4ade80" : st === "yellow" ? "#facc15" : "#cbd5e1", 12);
    drawLbl(LEFT_PORTAL_X, LEFT_PORTAL_Y - 34, "Cổng Trái [E]", "#93c5fd", 11);
    drawLbl(PORTAL_X, PORTAL_Y - 40, "Cổng 34 Tỉnh [E/M]", "#d8b4fe", 12);
    drawLbl(325, GROUND_Y + 20, "Vườn Linh Thảo [E]", "#86efac", 12);

    for (const e of world.enemies) {
      const sx = (e.x - ox) * scaleX;
      const sy = (e.y - VIEW_OY) * scaleY;
      if (sx < -90 || sx > 1370) continue;
      const bw = e.isBoss ? 76 : 44;
      const barY = sy - (e.isBoss ? 86 : 56);
      const pct = Math.max(0, e.hp / e.maxHp);
      ctx.fillStyle = "rgba(0,0,0,0.8)";
      ctx.fillRect(sx - bw / 2 - 1, barY - 1, bw + 2, 6);
      ctx.fillStyle = e.isBoss ? "#facc15" : "#ef4444";
      ctx.fillRect(sx - bw / 2, barY, Math.round(bw * pct), 4);
      drawLbl(e.x, e.y - (e.isBoss ? 47 : 31), e.name, e.isBoss ? "#fde047" : "#f8fafc", e.isBoss ? 14 : 12);
    }

    if (disciple) {
      drawLbl(disciple.x, disciple.y - 49, state.disciple.name, "#6ee7b7", 12);
    }
    const mountOffsetY = state.activeMount !== "none" ? -12 : 0;
    drawLbl(player.x, player.y + mountOffsetY - 54, `${state.playerName} (Lv.${state.level})`, state.awakenedTimer > 0 ? "#fde047" : "#ffffff", 13);

    ctx.restore();
  }
}
