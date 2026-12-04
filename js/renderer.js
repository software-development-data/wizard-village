import {getEvolution} from './evolution.js';
import { drawHDCreature, petSpecies } from "./hdCreatures.js";
import { drawLushBackdrop, drawLushGround, drawFloatingIsland, drawForegroundGrove, drawPlatformWater } from "./lushLandscape.js";
import { provinceVisual } from "./data/provinceVisuals.js";
import { drawProvinceScenery } from "./provinceScenery.js";
import { MonsterRenderer, monsterLabelHeight } from "./monsterRenderer.js";
import { drawForest, drawTerrain, drawRuinPlatform, drawVillage, drawSmoothMagic, drawPortal2D, drawSpiritPet } from "./scenery2d.js";
// Full-HD 2D art; world-space physics stay at 640×360 logical units.

import { createFrame, clearFrame, createFx, composite } from "../pixelfx/core/fx.js";
import * as portalFx from "../pixelfx/fx/arcane/portal.js";

import { drawPixelFighter, drawPixelMount } from "./pixelCharacter.js";
import { FARM_PLOT_POSITIONS, PLATFORMS, MONOLITH_X, MONOLITH_Y, LEFT_PORTAL_X, LEFT_PORTAL_Y, PORTAL_X, PORTAL_Y, WORLD_W, GROUND_Y } from "./world.js";
import { HERBS } from "./data/items.js";
import { getActivePet, getWaypointStatus } from "./state.js";

export const VIEW_W = 640;
export const VIEW_H = 360;
const VIEW_OY = -76;


export class PixelRenderer {
  constructor(canvas, textCanvas) {
    this.canvas = canvas;
    this.canvas.width = 1920;
    this.canvas.height = 1080;
    this.ctx = canvas.getContext("2d", {alpha:false, desynchronized:true});
    this.ctx.imageSmoothingEnabled = true;
    // Keep native full-HD samples: do not destroy fine detail with a low-res pass.
    this.ctx.imageSmoothingQuality = 'high';
    canvas.dataset.renderer = 'pixel-art-2d';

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
    this.monsterRenderer = new MonsterRenderer();

    this.portalRight = createFx(portalFx, { x: PORTAL_X, y: PORTAL_Y, width: 15, height: 26, seed: 4 });
    this.portalLeft = createFx(portalFx, { x: LEFT_PORTAL_X, y: LEFT_PORTAL_Y, width: 13, height: 22, seed: 9 });
    this.petVisual = null;
    this.petKey = "";
    this.sceneCache = null;
    this.backdropCache = null;
    this.backdropAt = -1;
  }

  render(dt, timeSec, state, world, player, disciple, combat) {
    const desiredHeight=Math.min(1080,Math.max(720,Math.round(this.canvas.clientHeight*(globalThis.devicePixelRatio||1)/18)*18));
    const desiredWidth=Math.round(desiredHeight*16/9);
    if(this.canvas.height!==desiredHeight){this.canvas.width=desiredWidth;this.canvas.height=desiredHeight;this.ctx.imageSmoothingEnabled=true;this.ctx.imageSmoothingQuality='high';}
    this.rasterScale=this.canvas.width/VIEW_W;
    const portrait = this.canvas.clientWidth / this.canvas.clientHeight < 1;
    const targetCam = portrait ? player.x - VIEW_W / 2 : Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - VIEW_W / 2));
    this.camX += (targetCam - this.camX) * Math.min(1, dt * 8);
    const ox = this.camX;

    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.scale(this.rasterScale,this.rasterScale); // Match physical display density, capped at Full HD.

    const reg = { ...world.region, ...provinceVisual(world.province.id) };
    const skyCols = reg.sky;
    const gndCols = reg.ground;
    const skyEndY = GROUND_Y - VIEW_OY;

    if(!this.backdropCache || this.backdropProvince!==world.province.id){
      if(!this.backdropCache){this.backdropCache=document.createElement('canvas');this.backdropCache.width=3840;this.backdropCache.height=1080;}
      const b=this.backdropCache.getContext('2d');b.setTransform(3,0,0,3,0,0);b.clearRect(0,0,1280,360);
      drawLushBackdrop(b,0,0,reg);b.save();b.globalAlpha=.82;drawProvinceScenery(b,world.province,0,0,skyEndY);b.restore();
      b.save();b.setTransform(-1,0,0,1,3840,0);b.drawImage(this.backdropCache,0,0,1920,1080,0,0,1920,1080);b.restore();
      this.backdropProvince=world.province.id;this.backdropAt=timeSec;
    }
    ctx.drawImage(this.backdropCache,Math.max(0,ox*.2)*3,0,1920,1080,0,0,640,360);
    ctx.save();ctx.translate(-ox,-VIEW_OY);
    // Terrain, foliage and architecture are static per province. Rasterize once at
    // native resolution; moving actors and water retain their normal frame rate.
    if(!this.sceneCache || this.sceneProvince!==world.province.id){
      this.sceneCache=document.createElement('canvas');this.sceneCache.width=(WORLD_W+160)*3;this.sceneCache.height=1080;
      const s=this.sceneCache.getContext('2d');s.scale(3,3);s.translate(80,-VIEW_OY);
      drawForegroundGrove(s,-130,GROUND_Y,reg,0);
      for(const camera of [0,640,1280]){drawForegroundGrove(s,camera,GROUND_Y,reg,0);drawLushGround(s,camera,GROUND_Y,reg,0);}
      for(const plat of PLATFORMS)drawFloatingIsland(s,plat,reg,null,GROUND_Y);
      drawVillage(s,GROUND_Y,0);this.sceneProvince=world.province.id;
    }
    ctx.drawImage(this.sceneCache,(ox+80)*3,0,VIEW_W*3,1080,ox,VIEW_OY,VIEW_W,360);
    drawPlatformWater(ctx,PLATFORMS,timeSec,GROUND_Y,ox);
    this.drawFarmPlots2D(ctx,state,timeSec);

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
      if (e.x < ox - 110 || e.x > ox + VIEW_W + 110) continue;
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
      drawPixelFighter(ctx, disciple.x, disciple.y, {
        level: state.level, academy: state.academy, disciple: true,
        hat: "nonla",
        actor: disciple,
        animState: disciple.animState,
        animTime: disciple.animTime,
        actionTime: disciple.actionTime,
        flip: disciple.flip,
        isDisciple: true,
        alpha: state.disciple.fusionTimer > 0 ? 0.45 : 1
      });
    }

    // 9. Phân Thân Bùa Giấy (Anime 2D)
    for (const c of combat.clones) {
      drawPixelFighter(ctx, c.x, c.y, {
        level: state.level, academy: state.academy,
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
      drawPixelFighter(ctx, g.x, g.y, {
        level: state.level, academy: state.academy, hat: state.hat, animState: "dash", animTime: 0, flip: g.flip, alpha: g.alpha * 0.55
      });
    }

    const mountOffsetY = state.activeMount !== "none" ? -24 : 0;
    if (state.activeMount !== "none") {
      drawPixelMount(ctx, player.x, player.y, player.flip, state.activeMount, timeSec);
    } else if (player.isFlying) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.45)";
      ctx.beginPath();
      ctx.ellipse(player.x, player.y + 1, 11, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawPixelFighter(ctx, player.x, player.y + mountOffsetY, {
      level: state.level, academy: state.academy,
      hat: state.hat,
      actor: player,
      animState: player.animState,
      animTime: player.animTime,
      actionTime: player.actionTime,
      skillId: player.skillId,
      inAir: player.isFlying||!player.isGrounded,
      actionDuration: player.actionDuration,
      hitFlash: player.hitFlash,
      vy: player.vy,
      landingTimer: player.landingTimer,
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
      if (this.petKey !== key) {
        this.petKey = key;
        this.petVisual = { x: player.x - 30, y: player.y - 23 };
      }
      const targetX = player.x + (player.flip ? 32 : -32), targetY = player.y - 25;
      const blend = 1 - Math.exp(-dt * 7);
      const snap = Math.hypot(this.petVisual.x - targetX, this.petVisual.y - targetY) > 180;
      this.petVisual.x += (targetX - this.petVisual.x) * (snap ? 1 : blend);
      this.petVisual.y += (targetY - this.petVisual.y) * (snap ? 1 : blend);
      this.petVisual.flip = player.flip;



    }

    for (const p of combat.projectiles) p.fxInst.draw(f);
    for (const bh of combat.blackHoles) bh.fxInst.draw(f);
    for (const fx of combat.fxList) fx.inst.draw(f);

    if(combat.projectiles.length || combat.blackHoles.length || combat.fxList.length){
      composite(f,this.img.data,null);this.fxCtx.putImageData(this.img,0,0);
      ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(this.fxCanvas,0,0,this.canvas.width,this.canvas.height);ctx.restore();
    }

    ctx.save();
    ctx.scale(this.rasterScale,this.rasterScale);
    ctx.translate(-ox, -VIEW_OY);
    if(LEFT_PORTAL_X>ox-40&&LEFT_PORTAL_X<ox+680)drawPortal2D(ctx, LEFT_PORTAL_X, LEFT_PORTAL_Y, timeSec);
    if(PORTAL_X>ox-40&&PORTAL_X<ox+680)drawPortal2D(ctx, PORTAL_X, PORTAL_Y, timeSec);
    drawSmoothMagic(ctx, combat, timeSec);
    if(activePet && this.petVisual) drawHDCreature(ctx,this.petVisual.x,this.petVisual.y,petSpecies(activePet),timeSec,{flip:player.flip,scale:.85});
    ctx.restore();

    this.canvas.dataset.playerX=player.x.toFixed(1);
    this.canvas.dataset.effects=String(combat.fxList.length+combat.projectiles.length+combat.blackHoles.length);
    this.canvas.dataset.province=world.province.id;
    this.canvas.dataset.form=getEvolution(state.level).id;
    this.canvas.dataset.species="human";
    this.canvas.dataset.skill=player.animState==='cast'?(player.skillId||'none'):'none';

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

  drawMonster2D(ctx, enemy, timeSec) {
    this.monsterRenderer.draw(ctx, enemy, timeSec);
  }

  drawCrispLabels(ox, state, world, player, disciple) {
    if (!this.tctx) return;
    const ctx = this.tctx;
    const scaleX = 2; // 1280 / 640
    const scaleY = 2; // 720 / 360

    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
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
      const labelHeight = monsterLabelHeight(e);
      const barY = sy - labelHeight * scaleY;
      const pct = Math.max(0, e.hp / e.maxHp);
      ctx.fillStyle = "rgba(0,0,0,0.8)";
      ctx.fillRect(sx - bw / 2 - 1, barY - 1, bw + 2, 6);
      ctx.fillStyle = e.isBoss ? "#facc15" : "#ef4444";
      ctx.fillRect(sx - bw / 2, barY, Math.round(bw * pct), 4);
      drawLbl(e.x, e.y - labelHeight - 5, e.name, e.isBoss ? "#fde047" : "#f8fafc", e.isBoss ? 14 : 12);
    }

    if (disciple) {
      drawLbl(disciple.x, disciple.y - 52, state.disciple.name, "#6ee7b7", 12);
    }
    const mountOffsetY = state.activeMount !== "none" ? -24 : 0;
    drawLbl(player.x, player.y + mountOffsetY - 65, `${state.playerName} (Lv.${state.level})`, state.awakenedTimer > 0 ? "#fde047" : "#ffffff", 13);

    ctx.restore();
  }
}
