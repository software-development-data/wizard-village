import { PLATFORMS, GROUND_Y } from "./world.js";
import { renderProvinceMap } from "./mapView.js";
// Giao diện HUD & 8 Hệ Thống Chuyên Sâu - Làng Phù Thủy PixelFX

import { ACADEMIES, HERBS, FARM_STEP_NAMES, PETS_CATALOG, MOUNTS, EQUIP_SLOTS, DRAGON_JEWELS, MARKET_TAX } from "./data/items.js";
import { REGIONS, PROVINCES, getProvince, getRegion } from "./data/provinces.js";
import { STAT_CAP, expForNextLevel, allocateStat, getWaypointStatus, getActivePet, recalcVitality, addLog, verifyPlotSig, saveState } from "./state.js";
import { interactFarmPlot, simulateFarmThiefRaid, tickFarm } from "./farming.js";
import { SKILLS } from "./combat.js";
import { drawPixelFighter } from "./pixelCharacter.js";
import { EVOLUTIONS, getEvolution, nextEvolution } from "./evolution.js";

const DISCIPLE_MODES = [
  { id: "attack", label: " Tự Đánh" },
  { id: "defend", label: " Bảo Vệ" },
  { id: "follow", label: " Đi Theo" },
  { id: "rest", label: " Nghỉ Ngơi" }
];

const portraitCache=new Map();
function characterPortrait(level,academy){
 const key=getEvolution(level).id+academy;if(portraitCache.has(key))return portraitCache.get(key);
 const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d'),g=c.createLinearGradient(0,0,128,128);g.addColorStop(0,'#31536d');g.addColorStop(1,'#17253c');c.fillStyle=g;c.fillRect(0,0,128,128);c.translate(64,232);c.scale(4.4,4.4);drawPixelFighter(c,0,0,{level,academy,hat:'witch',animState:'idle',animTime:0});const data=cv.toDataURL();portraitCache.set(key,data);return data;
}

export class UIManager {
  constructor(callbacks) {
    this.cb = callbacks;
    this.previewLevel = 1;
    this.activeModal = null;
    this.selectedSeed = "huyet_nguyet";
    this.breedSelection = [];
  }

  initTitleScreen(onStartGame, hasSaved, onLoadSaved) {
    const loadBtn = document.getElementById("btn-continue-game");
    if (hasSaved && loadBtn) {
      loadBtn.classList.remove("hidden");
      loadBtn.onclick = onLoadSaved;
    }

    document.querySelectorAll('[data-preview-level]').forEach(btn => {
      btn.onclick = () => {
        this.previewLevel = Number(btn.dataset.previewLevel);
        document.querySelectorAll('[data-preview-level]').forEach(b => b.classList.toggle('active', b === btn));
      };
    });
    const startBtn = document.getElementById("btn-start-game");
    startBtn.onclick = () => {
      const name = (document.getElementById("inp-char-name").value || "").trim() || "Tiểu Phù Thủy";
      const server = document.getElementById("sel-server").value;
      const academy = document.querySelector(".acad-card.active")?.dataset.acad || "hoa";
      const hat = document.querySelector(".hat-btn.active")?.dataset.hat || "witch";
      onStartGame({ name, server, academy, hat });
    };

    document.querySelectorAll(".acad-card").forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll(".acad-card").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
      };
    });

    document.querySelectorAll(".hat-btn").forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll(".hat-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
      };
    });
  }

  renderPreview(timeSec) {
    const cv = document.getElementById("preview-mage-canvas");
    if (!cv || cv.offsetParent === null) return;
    const ctx = cv.getContext("2d");
    if (cv.width !== 480) { cv.width = 480; cv.height = 440; }
    const academy = document.querySelector(".acad-card.active")?.dataset.acad || "hoa";
    const hat = document.querySelector(".hat-btn.active")?.dataset.hat || "witch";
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.save();
    ctx.translate(240, 365);
    ctx.scale(5.5, 5.5);
    ctx.fillStyle = "#8ce7da22";
    ctx.beginPath(); ctx.ellipse(0, 0, 21, 5, 0, 0, Math.PI * 2); ctx.fill();
    drawPixelFighter(ctx, 0, 0, { level: this.previewLevel, academy, hat, animState: "idle", animTime: timeSec });
    ctx.restore();
  }

  updateHud(state, world, player, combat) {
    const d = state.derived;
    const portrait=document.getElementById('hud-portrait'),portraitKey=getEvolution(state.level).id+state.academy;
    if(portrait && portrait.dataset.key!==portraitKey){portrait.src=characterPortrait(state.level,state.academy);portrait.dataset.key=portraitKey;}
    const journey=document.getElementById('hud-journey');
    if(journey)journey.textContent=`Đã hạ ${state.kills} quái - Khám phá ${state.visitedProvinces.length}/34 linh tỉnh`;
    const evolutionText = document.getElementById('hud-evolution');
    if (evolutionText) {
      const form = getEvolution(state.level), next = nextEvolution(state.level);
      evolutionText.textContent = `${form.name}  -  ${next ? `Thăng bậc Lv.${next.level}` : 'Bậc ma pháp tối cao'}`;
    }
    const needExp = expForNextLevel(state.level);

    document.getElementById("hud-name").textContent = state.playerName;
    document.getElementById("hud-level").textContent = `Lv.${state.level}`;
    document.getElementById("hud-hp-text").textContent = `${Math.floor(state.hp).toLocaleString()} / ${d.maxHp.toLocaleString()}`;
    document.getElementById("hud-mp-text").textContent = `${Math.floor(state.mp).toLocaleString()} / ${d.maxMp.toLocaleString()}`;
    document.getElementById("hud-exp-text").textContent = `EXP ${Math.floor((state.exp / needExp) * 100)}%`;

    document.getElementById("hud-hp-fill").style.width = `${Math.min(100, (state.hp / d.maxHp) * 100)}%`;
    document.getElementById("hud-mp-fill").style.width = `${Math.min(100, (state.mp / d.maxMp) * 100)}%`;
    document.getElementById("hud-exp-fill").style.width = `${Math.min(100, (state.exp / needExp) * 100)}%`;

    document.getElementById("hud-gold").textContent = state.gold.toLocaleString("vi-VN");
    document.getElementById("hud-diamonds").textContent = state.diamonds.toLocaleString("vi-VN");

    const prov = world.province;
    const reg = world.region;
    document.getElementById("hud-map-title").textContent = `${prov.name}`;
    document.getElementById("hud-map-sub").textContent = `${reg.name}  -  ${prov.landmark}`;

    const modeObj = DISCIPLE_MODES.find(m => m.id === state.disciple.mode) || DISCIPLE_MODES[0];
    document.getElementById("btn-disciple-mode").textContent = modeObj.label;

    const pet = getActivePet(state);
    document.getElementById("hud-pet-badge").textContent = pet ? ` ${pet.name} [${pet.tier}]` : " Chưa có Pet";

    const fusionBtn = document.getElementById("btn-soul-fusion");
    if (state.disciple.fusionTimer > 0) {
      fusionBtn.textContent = ` Hợp Thể (${Math.ceil(state.disciple.fusionTimer)}s)`;
      fusionBtn.classList.add("active");
    } else if (state.disciple.fusionCooldown > 0) {
      fusionBtn.textContent = `Hợp Thể (${Math.ceil(state.disciple.fusionCooldown)}s)`;
      fusionBtn.classList.remove("active");
    } else {
      fusionBtn.textContent = " Hợp Thể Linh Hồn";
      fusionBtn.classList.remove("active");
    }

    // Stat points notification
    const statBadge = document.getElementById("badge-stat-pts");
    if (statBadge) {
      statBadge.textContent = state.statPoints > 0 ? state.statPoints : "";
      statBadge.style.display = state.statPoints > 0 ? "inline-flex" : "none";
    }

    // Skill cooldowns
    SKILLS.forEach(sk => {
      const btn = document.getElementById(`skill-btn-${sk.id}`);
      if (!btn) return;
      const cd = combat.cooldowns[sk.id] || 0;
      const cdEl = btn.querySelector(".sk-cd");
      if (cd > 0.05) {
        cdEl.textContent = cd.toFixed(1);
        cdEl.style.display = "flex";
      } else {
        cdEl.style.display = "none";
      }
      btn.classList.toggle("no-mp", state.mp < sk.mp);
    });

    this.drawRadar(state, world, player);

    // Log box
    const logEl = document.getElementById("hud-log-line");
    if (logEl && state.logs[0]) logEl.textContent = state.logs[0];
  }

  drawRadar(state, world, player) {
    const cv=document.getElementById('radar-canvas');if(!cv)return;
    if(cv.width!==220){cv.width=220;cv.height=220;}
    const c=cv.getContext('2d'),W=220,H=220;c.clearRect(0,0,W,H);c.save();c.beginPath();c.arc(110,110,107,0,Math.PI*2);c.clip();
    const bg=c.createRadialGradient(100,75,4,110,110,120);bg.addColorStop(0,'#29545a');bg.addColorStop(1,'#0d2833');c.fillStyle=bg;c.fillRect(0,0,W,H);
    c.fillStyle='#416b68';c.beginPath();c.moveTo(0,170);for(let x=0;x<=220;x+=8)c.lineTo(x,140+Math.sin(x*.06)*9);c.lineTo(220,220);c.lineTo(0,220);c.fill();
    const sx=x=>23+x/1920*174,sy=y=>66+y/270*86;
    c.strokeStyle='#a8bf91';c.lineWidth=3;c.beginPath();c.moveTo(20,sy(GROUND_Y));c.lineTo(200,sy(GROUND_Y));c.stroke();
    c.strokeStyle='#7caa97';c.lineWidth=2;for(const p of PLATFORMS){c.beginPath();c.moveTo(sx(p.x),sy(p.y));c.lineTo(sx(p.x+p.w),sy(p.y));c.stroke();}
    for(const [x,color]of [[52,'#91c5bf'],[1860,'#bb99e8']]){c.shadowColor=color;c.shadowBlur=6;c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.ellipse(sx(x),sy(220),4,6,0,0,Math.PI*2);c.stroke();}c.shadowBlur=0;
    for(const e of world.enemies){c.fillStyle=e.isBoss?'#e1a993':'#ce8c89';c.beginPath();c.arc(sx(e.x),sy(e.y),e.isBoss?3:2,0,Math.PI*2);c.fill();}
    const px=sx(player.x),py=sy(player.y);c.fillStyle='#eed79c';c.shadowColor='#e9d68e';c.shadowBlur=8;c.beginPath();c.moveTo(px,py-5);c.lineTo(px+3,py);c.lineTo(px,py+4);c.lineTo(px-3,py);c.closePath();c.fill();c.shadowBlur=0;
    c.fillStyle='#e7dbb0';c.beginPath();c.arc(117,35,8,0,Math.PI*2);c.fill();c.fillStyle='#1d444e';c.beginPath();c.arc(121,31,8,0,Math.PI*2);c.fill();c.restore();
  }

  cycleDiscipleMode(state) {
    const idx = DISCIPLE_MODES.findIndex(m => m.id === state.disciple.mode);
    const next = DISCIPLE_MODES[(idx + 1) % DISCIPLE_MODES.length];
    state.disciple.mode = next.id;
    addLog(state, ` Đệ tử chuyển sang chế độ: ${next.label}`);
  }

  openModal(name, state, world) {
    this.activeModal = name;
    document.querySelector('.hud-right-col')?.classList.remove('menu-open');
    document.getElementById('btn-menu-tray')?.setAttribute('aria-expanded','false');
    const modal = document.getElementById("game-modal");
    modal.dataset.view = name;
    modal.classList.remove("hidden");
    this.renderModal(state, world);
  }

  closeModal() {
    this.activeModal = null;
    document.getElementById("game-modal").classList.add("hidden");
  }

  renderModal(state, world) {
    if (!this.activeModal) return;
    const titleEl = document.getElementById("modal-title");
    const bodyEl = document.getElementById("modal-body");

    if (this.activeModal === "stats") {
      titleEl.textContent = ` Nhân Vật & Tiềm Năng`;
      const needExp = expForNextLevel(state.level);
      const d = state.derived;
      const statDefs = [
        { k: "STR", name: "Sức Mạnh (STR)", desc: "Tăng sát thương đấm tay & cận chiến" },
        { k: "AGI", name: "Nhanh Nhẹn (AGI)", desc: "Tăng Tốc độ di chuyển, thi triển, Né & Chí Mạng" },
        { k: "VIT", name: "Thể Lực (VIT)", desc: "Tăng HP tối đa & Phòng thủ chống chịu" },
        { k: "INT", name: "Trí Tuệ (INT)", desc: "Tăng MP tối đa & Sát thương phép thuật" },
        { k: "SPI", name: "Tinh Thần (SPI)", desc: "Tăng hồi HP/MP & buff Pet / Đệ tử" }
      ];
      bodyEl.innerHTML = `
        <div class="stat-summary-grid">
          <div class="info-pill">Cấp độ: <b>Lv.${state.level}</b></div>
          <div class="info-pill">Điểm Tiềm Năng: <b class="gold-txt">${state.statPoints}</b></div>
          <div class="info-pill">EXP: <b>${state.exp.toLocaleString()} / ${needExp.toLocaleString()}</b></div>
          <div class="info-pill">Công Phép: <b class="cyan-txt">${d.spellAtk}</b> | Công Vật Lý: <b>${d.physAtk}</b></div>
          <div class="info-pill">Thủ: <b>${d.def}</b> | Chí Mạng: <b>${Math.round(d.critRate * 100)}%</b></div>
          <div class="info-pill">Công thức: <code>⌊100 × Level^2.5⌋</code></div>
        </div>
        <div class="evolution-roadmap">${EVOLUTIONS.map(e => `<div class="evolution-step ${state.level >= e.level ? 'unlocked' : ''}"><b>Lv.${e.level}  -  ${e.name}</b><small>${e.description}</small></div>`).join('')}</div>
        <div class="stat-rows">
          ${statDefs.map(sd => {
            const val = state.stats[sd.k];
            const pct = Math.min(100, (val / STAT_CAP) * 100);
            return `
              <div class="stat-row">
                <div class="stat-meta">
                  <b>${sd.name}</b> <span class="cap-badge">${val} / ${STAT_CAP}</span>
                  <small>${sd.desc}</small>
                  <div class="cap-bar"><div class="cap-fill" style="width:${pct}%"></div></div>
                </div>
                <div class="stat-actions">
                  <button class="btn-sm" data-stat="${sd.k}" data-amt="1">+1</button>
                  <button class="btn-sm" data-stat="${sd.k}" data-amt="5">+5</button>
                </div>
              </div>`;
          }).join("")}
        </div>
      `;
      bodyEl.querySelectorAll("[data-stat]").forEach(btn => {
        btn.onclick = () => {
          const res = allocateStat(state, btn.dataset.stat, Number(btn.dataset.amt));
          if (!res.ok) addLog(state, res.msg);
          saveState(state);
          this.renderModal(state, world);
        };
      });
    }

    else if (this.activeModal === "farm") {
      tickFarm(state);
      const nowSec = Math.floor(Date.now() / 1000);
      titleEl.textContent = " Vườn Linh Thảo 8 Bước & Chống Trộm Trại";
      bodyEl.innerHTML = `
        <div class="farm-header-bar">
          <div>
            <span> Hạt giống:</span>
            ${Object.values(HERBS).map(h => `
              <button class="btn-chip ${this.selectedSeed === h.id ? "active" : ""}" data-pick-seed="${h.id}">
                ${h.name} (${state.inventory.seeds[h.id] || 0})
              </button>
            `).join("")}
          </div>
          <div class="farm-anti-cheat">
            <span> Bắt trộm: <b>${state.farm.thiefCatches}</b> (+${state.farm.finesCollected.toLocaleString()} Vàng)</span>
            <button class="btn-sm warn" id="btn-test-thief"> Mô Phỏng Kẻ Trộm</button>
            <button class="btn-sm ${state.farm.guardPetEnabled ? "ok" : ""}" id="btn-toggle-pet-guard">
              ${state.farm.guardPetEnabled ? " Pet Giữ Vườn: BẬT" : " Pet Giữ Vườn: TẮT"}
            </button>
          </div>
        </div>
        <div class="farm-grid">
          ${state.farm.plots.map(p => {
            const herb = p.herbId ? HERBS[p.herbId] : null;
            const remain = herb && p.step >= 2 && p.step < 6 ? Math.max(0, herb.growSec - (nowSec - p.plantedAt)) : 0;
            const sigOk = verifyPlotSig(p);
            let btnLabel = "Xới Đất Phép";
            if (p.step === 1) btnLabel = `Gieo ${HERBS[this.selectedSeed].name}`;
            else if (p.step === 2) btnLabel = "Tưới Nước & Bón Phân";
            else if (p.step === 3) btnLabel = `Đang Lớn (${remain}s)`;
            else if (p.step === 4) btnLabel = " Bắt Sâu / Trừ Tà!";
            else if (p.step === 5) btnLabel = `Chờ Chín (${remain}s)`;
            else if (p.step === 6) btnLabel = " Thu Hoạch Ngay!";
            else if (p.step === 7) btnLabel = " Dọn Cây Héo";

            return `
              <div class="farm-card step-${p.step}">
                <div class="farm-card-top">
                  <b>Ô #${p.id + 1}</b>
                  <span class="sig-pill ${sigOk ? "ok" : "bad"}">${sigOk ? "Unix Sig OK" : "Tamper!"}</span>
                </div>
                <div class="farm-step-name">${FARM_STEP_NAMES[p.step]}</div>
                <div class="farm-herb-info">${herb ? herb.name : "Chưa có linh thảo"}</div>
                <div class="farm-trap-line">
                  Bảo vệ: ${p.trapType === "linh_cau_bua" ? " Linh Cẩu" : p.trapType === "bua_cam" ? " Bẫy Bùa Cạm" : "Trống"}
                </div>
                <div class="farm-card-actions">
                  <button class="btn-sm primary" data-farm-act="${p.id}">${btnLabel}</button>
                  <button class="btn-sm" data-farm-trap="${p.id}" data-trap="bua_cam" title="Đặt Bẫy Bùa Cạm (${state.inventory.traps.bua_cam || 0})"> (${state.inventory.traps.bua_cam || 0})</button>
                  <button class="btn-sm" data-farm-trap="${p.id}" data-trap="linh_cau_bua" title="Đặt Linh Cẩu (${state.inventory.traps.linh_cau_bua || 0})"> (${state.inventory.traps.linh_cau_bua || 0})</button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
        <div class="herb-stash">
          <b>Kho Linh Thảo Đã Thu Hoạch:</b>
          ${Object.values(HERBS).map(h => `
            <span>${h.name}: <b>${state.inventory.herbs[h.id] || 0}</b>
              <button class="btn-xs" data-sell-herb="${h.id}">Bán (+${h.sellGold}V)</button>
            </span>
          `).join(" | ")}
        </div>
      `;

      bodyEl.querySelectorAll("[data-pick-seed]").forEach(b => {
        b.onclick = () => { this.selectedSeed = b.dataset.pickSeed; this.renderModal(state, world); };
      });
      bodyEl.querySelectorAll("[data-farm-act]").forEach(b => {
        b.onclick = () => {
          const res = interactFarmPlot(state, Number(b.dataset.farmAct), "step", this.selectedSeed);
          addLog(state, res.msg);
          saveState(state);
          this.renderModal(state, world);
        };
      });
      bodyEl.querySelectorAll("[data-farm-trap]").forEach(b => {
        b.onclick = () => {
          const res = interactFarmPlot(state, Number(b.dataset.farmTrap), "setTrap", b.dataset.trap);
          addLog(state, res.msg);
          saveState(state);
          this.renderModal(state, world);
        };
      });
      bodyEl.querySelectorAll("[data-sell-herb]").forEach(b => {
        b.onclick = () => {
          const id = b.dataset.sellHerb;
          if ((state.inventory.herbs[id] || 0) > 0) {
            state.inventory.herbs[id] -= 1;
            state.gold += HERBS[id].sellGold;
            addLog(state, ` Bán 1 ${HERBS[id].name} thu +${HERBS[id].sellGold} Vàng.`);
            saveState(state);
            this.renderModal(state, world);
          }
        };
      });
      document.getElementById("btn-test-thief").onclick = () => {
        simulateFarmThiefRaid(state);
        saveState(state);
        this.renderModal(state, world);
      };
      document.getElementById("btn-toggle-pet-guard").onclick = () => {
        state.farm.guardPetEnabled = !state.farm.guardPetEnabled;
        saveState(state);
        this.renderModal(state, world);
      };
    }

    else if (this.activeModal === "map") {
      titleEl.textContent = " Việt Nam  -  Hành Trình 34 Tỉnh Thành";
      const curProv = world.province;
      bodyEl.innerHTML = `
        <div class="map-legend">
          <span class="leg green"> Xanh: Đã lưu tọa độ & đủ cấp (Bấm dịch chuyển ngay)</span>
          <span class="leg yellow"> Vàng: Đủ cấp nhưng chưa chạm Cột Đá (Đi từ tỉnh lân cận tới)</span>
          <span class="leg gray"> Xám: Chưa đủ cấp độ yêu cầu</span>
        </div>
        <div class="map-layout">
          <div class="vn-map-board">
            ${renderProvinceMap(PROVINCES, state, curProv, getWaypointStatus)}
          </div>
          <div class="region-list">
            ${REGIONS.map(r => `
              <div class="reg-block">
                <div class="reg-title" style="color:${r.color}">${r.name} <small>(${r.levelRange})</small></div>
                <div class="reg-provs">
                  ${PROVINCES.filter(p => p.regionId === r.id).map(p => {
                    const st = getWaypointStatus(state, p);
                    const isNeighbor = curProv.neighbors.includes(p.id);
                    const canWalk = st === "yellow" && isNeighbor;
                    const label = st === "green" ? "Dịch chuyển" : canWalk ? "Đi bộ sang" : `Lv.${p.minLevel}`;
                    return `
                      <button class="prov-row ${st} ${p.id === curProv.id ? "current" : ""}" data-prov="${p.id}">
                        <span>${PROVINCES.indexOf(p)+1}. ${p.name}</span>
                        <small>${label}</small>
                      </button>`;
                  }).join("")}
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      `;

      bodyEl.querySelectorAll("[data-prov]").forEach(btn => {
        btn.onclick = () => {
          const target = getProvince(btn.dataset.prov);
          const st = getWaypointStatus(state, target);
          const isNeighbor = curProv.neighbors.includes(target.id);
          if (st === "green") {
            this.cb.travelToProvince(target.id, true);
            this.closeModal();
          } else if (st === "yellow" && isNeighbor) {
            this.cb.travelToProvince(target.id, false);
            this.closeModal();
          } else if (st === "yellow") {
            addLog(state, ` ${target.name} chưa chạm Cột Đá Linh Mạch! Hãy di chuyển qua các tỉnh lân cận (${target.neighbors.map(n => getProvince(n).name).join(", ")}) để tới mở khóa.`);
          } else {
            addLog(state, ` Cần đạt Lv.${target.minLevel} để vào ${target.name}.`);
          }
        };
      });
    }

    else if (this.activeModal === "pets") {
      titleEl.textContent = " Linh Thú & Lò Trùng Ôn Đột Biến (A  thành  S / SSR)";
      const tierAPets = state.pets.filter(p => p.tier === "A");
      bodyEl.innerHTML = `
        <div class="breed-box">
          <div>
            <b> Pháp Trận Trùng Ôn (Phối 2 Pet Tier A):</b>
            <p class="muted">Tỉ lệ đột biến: <b class="green-txt">80% Tier A</b>  -  <b class="cyan-txt">15% Tier S</b>  -  <b class="gold-txt">5% Tuyệt Đỉnh SSR</b> (Phí 1.500 Vàng)</p>
          </div>
          <div class="breed-actions">
            <span>Đã chọn: <b>${this.breedSelection.length}/2</b> Pet Tier A</span>
            <button class="btn-sm primary" id="btn-breed-pet" ${this.breedSelection.length === 2 ? "" : "disabled"}> Tiến Hành Trùng Ôn</button>
            <button class="btn-sm" id="btn-buy-egg"> Mua Trứng Tier A (4.800V)</button>
          </div>
        </div>
        <div class="pet-grid">
          ${state.pets.map(p => {
            const isActive = p.uid === state.activePetUid;
            const isSel = this.breedSelection.includes(p.uid);
            return `
              <div class="pet-card tier-${p.tier} ${isActive ? "active" : ""}">
                <div class="pet-head">
                  <b>${p.name}</b>
                  <span class="tier-badge ${p.tier}">${p.tier}</span>
                </div>
                <small>${p.desc}</small>
                <div class="pet-btns">
                  <button class="btn-xs primary" data-equip-pet="${p.uid}">${isActive ? "Đang Xuất Chiến" : "Xuất Chiến"}</button>
                  ${p.tier === "A" ? `<button class="btn-xs ${isSel ? "warn" : ""}" data-sel-breed="${p.uid}">${isSel ? "Bỏ Chọn" : "Chọn Trùng Ôn"}</button>` : ""}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;

      bodyEl.querySelectorAll("[data-equip-pet]").forEach(b => {
        b.onclick = () => {
          state.activePetUid = b.dataset.equipPet;
          recalcVitality(state, false);
          saveState(state);
          this.renderModal(state, world);
        };
      });
      bodyEl.querySelectorAll("[data-sel-breed]").forEach(b => {
        b.onclick = () => {
          const uid = b.dataset.selBreed;
          if (this.breedSelection.includes(uid)) {
            this.breedSelection = this.breedSelection.filter(x => x !== uid);
          } else if (this.breedSelection.length < 2) {
            this.breedSelection.push(uid);
          }
          this.renderModal(state, world);
        };
      });
      document.getElementById("btn-buy-egg").onclick = () => {
        if (state.gold < 4800) return addLog(state, "Không đủ 4.800 Vàng!");
        state.gold -= 4800;
        const poolA = PETS_CATALOG.filter(p => p.tier === "A");
        const pick = poolA[Math.floor(Math.random() * poolA.length)];
        state.pets.push({ uid: "p_" + Date.now() + "_" + Math.floor(Math.random() * 999), ...pick, level: 1 });
        addLog(state, ` Mở Trứng nhận được ${pick.name} [Tier A]!`);
        saveState(state);
        this.renderModal(state, world);
      };
      document.getElementById("btn-breed-pet").onclick = () => {
        if (this.breedSelection.length !== 2) return;
        if (state.gold < 1500) return addLog(state, "Cần 1.500 Vàng làm chất xúc tác Trùng Ôn!");
        if (tierAPets.length < 2) return;
        state.gold -= 1500;
        state.pets = state.pets.filter(p => !this.breedSelection.includes(p.uid));
        if (!state.pets.some(p => p.uid === state.activePetUid)) {
          state.activePetUid = state.pets[0]?.uid || null;
        }
        this.breedSelection = [];

        const roll = Math.random();
        const targetTier = roll < 0.05 ? "SSR" : roll < 0.20 ? "S" : "A";
        const pool = PETS_CATALOG.filter(p => p.tier === targetTier);
        const result = pool[Math.floor(Math.random() * pool.length)];
        const newPet = { uid: "p_" + Date.now(), ...result, level: 1 };
        state.pets.push(newPet);
        state.activePetUid = newPet.uid;
        recalcVitality(state, false);
        addLog(state, ` TRÙNG ÔN THÀNH CÔNG! Nhận được [${targetTier}] ${result.name}!`);
        saveState(state);
        this.renderModal(state, world);
      };
    }

    else if (this.activeModal === "market") {
      titleEl.textContent = " Chợ Phù Thủy (Chợ Tự Do  -  Thuế 5% Vàng / 2% Kim Cương)";
      const allListings = [...state.market.myListings, ...state.market.listings];
      bodyEl.innerHTML = `
        <div class="market-tax-banner">
          <span> Thuế giao dịch Vàng: <b>5%</b></span>
          <span> Thuế giao dịch Kim Cương: <b>2%</b></span>
          <span> Đã thu thuế chống lạm phát: <b>${state.market.totalTaxPaidGold.toLocaleString()} Vàng</b>  -  <b>${state.market.totalTaxPaidDiamond} KC</b></span>
        </div>
        <div class="market-sell-bar">
          <b>Bày bán sạp hàng của bạn:</b>
          <select id="mkt-sell-item">
            <option value="stone_5">5 Đá Cường Hóa (Gợi ý 3.200 Vàng)</option>
            <option value="herb_hy">1 Linh Thảo Huyết Nguyệt (Gợi ý 1.250 Vàng)</option>
            <option value="herb_nt">1 Nấm Tím Cổ Ngữ (Gợi ý 2.100 Vàng)</option>
            <option value="herb_hb">1 Hoa Băng Tinh Thể (Gợi ý 6 Kim Cương)</option>
          </select>
          <input id="mkt-sell-price" type="number" value="3200" min="1" style="width:90px">
          <select id="mkt-sell-curr">
            <option value="gold">Vàng (Thuế 5%)</option>
            <option value="diamond">Kim Cương (Thuế 2%)</option>
          </select>
          <button class="btn-sm primary" id="btn-list-market"> Đăng Bán</button>
        </div>
        <div class="market-list">
          ${allListings.map(item => {
            const tax = Math.max(1, Math.ceil(item.price * MARKET_TAX[item.currency]));
            const currIcon = item.currency === "gold" ? " Vàng" : " KC";
            return `
              <div class="mkt-row">
                <div>
                  <b>${item.name}</b> <small class="muted">(${item.seller})</small>
                  <div class="muted">${item.desc}</div>
                </div>
                <div class="mkt-price">
                  <span>${item.price.toLocaleString()} ${currIcon}</span>
                  <small class="muted">Thuế ${item.currency === "gold" ? "5%" : "2%"}: ${tax}</small>
                </div>
                <div>
                  ${item.isPlayer
                    ? `<button class="btn-xs warn" data-mkt-simulate-buy="${item.uid}">Khách Mua Ngay</button>`
                    : `<button class="btn-xs primary" data-mkt-buy="${item.uid}">Mua</button>`
                  }
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;

      document.getElementById("btn-list-market").onclick = () => {
        const key = document.getElementById("mkt-sell-item").value;
        const price = Math.max(1, Math.floor(Number(document.getElementById("mkt-sell-price").value) || 100));
        const curr = document.getElementById("mkt-sell-curr").value;

        let name = "", type = "", amount = 1, herbId = null;
        if (key === "stone_5") {
          if (state.inventory.stones < 5) return addLog(state, "Không đủ 5 Đá Cường Hóa!");
          state.inventory.stones -= 5;
          name = "5 Đá Cường Hóa Linh Thạch"; type = "stone"; amount = 5;
        } else {
          const map = { herb_hy: "huyet_nguyet", herb_nt: "nam_tim", herb_hb: "hoa_bang" };
          herbId = map[key];
          if ((state.inventory.herbs[herbId] || 0) < 1) return addLog(state, `Không đủ ${HERBS[herbId].name}!`);
          state.inventory.herbs[herbId] -= 1;
          name = HERBS[herbId].name; type = "herb";
        }
        state.market.myListings.push({
          uid: "my_" + Date.now(),
          seller: state.playerName,
          isPlayer: true,
          name, type, amount, herbId, price, currency: curr,
          desc: "Hàng ký gửi Chợ Tự Do Làng Phù Thủy."
        });
        addLog(state, ` Đã bày bán ${name} với giá ${price} ${curr === "gold" ? "Vàng" : "Kim Cương"}.`);
        saveState(state);
        this.renderModal(state, world);
      };

      bodyEl.querySelectorAll("[data-mkt-simulate-buy]").forEach(b => {
        b.onclick = () => {
          const item = state.market.myListings.find(x => x.uid === b.dataset.mktSimulateBuy);
          if (!item) return;
          const taxRate = MARKET_TAX[item.currency];
          const tax = Math.max(1, Math.floor(item.price * taxRate));
          const net = Math.max(1, item.price - tax);
          if (item.currency === "gold") {
            state.gold += net;
            state.market.totalTaxPaidGold += tax;
          } else {
            state.diamonds += net;
            state.market.totalTaxPaidDiamond += tax;
          }
          state.market.myListings = state.market.myListings.filter(x => x.uid !== item.uid);
          addLog(state, ` Bán thành công ${item.name}! Thu về ${net} (đã trừ thuế ${tax}).`);
          saveState(state);
          this.renderModal(state, world);
        };
      });

      bodyEl.querySelectorAll("[data-mkt-buy]").forEach(b => {
        b.onclick = () => {
          const item = state.market.listings.find(x => x.uid === b.dataset.mktBuy);
          if (!item) return;
          if (item.currency === "gold" && state.gold < item.price) return addLog(state, "Không đủ Vàng!");
          if (item.currency === "diamond" && state.diamonds < item.price) return addLog(state, "Không đủ Kim Cương!");

          const tax = Math.max(1, Math.floor(item.price * MARKET_TAX[item.currency]));
          if (item.currency === "gold") {
            state.gold -= item.price;
            state.market.totalTaxPaidGold += tax;
          } else {
            state.diamonds -= item.price;
            state.market.totalTaxPaidDiamond += tax;
          }

          if (item.type === "stone") state.inventory.stones += item.amount;
          else if (item.type === "seed") state.inventory.seeds[item.seedId] = (state.inventory.seeds[item.seedId] || 0) + item.amount;
          else if (item.type === "petEgg") {
            const poolA = PETS_CATALOG.filter(p => p.tier === "A");
            const pick = poolA[Math.floor(Math.random() * poolA.length)];
            state.pets.push({ uid: "p_" + Date.now(), ...pick, level: 1 });
          } else if (item.type === "jewel") {
            const idx = state.inventory.jewels.findIndex(v => !v);
            if (idx >= 0) state.inventory.jewels[idx] = true;
          }

          addLog(state, ` Mua thành công ${item.name}! (Thuế thị trường: ${tax} ${item.currency === "gold" ? "Vàng" : "KC"})`);
          saveState(state);
          this.renderModal(state, world);
        };
      });
    }

    else if (this.activeModal === "forge") {
      titleEl.textContent = " Lò Rèn Pháp Khí (+0  thành  +15) & Thú Cưỡi";
      bodyEl.innerHTML = `
        <div class="forge-top">
          <span> Đá Cường Hóa hiện có: <b class="cyan-txt">${state.inventory.stones}</b></span>
          <span class="muted">Mốc hào quang: +6 Xanh  -  +9 Tím  -  +12 Vàng Rồng  -  +15 Cánh Ma Pháp!</span>
        </div>
        <div class="forge-grid">
          ${EQUIP_SLOTS.map(slot => {
            const lv = state.equip[slot.id] || 0;
            const stoneNeed = 1 + Math.floor(lv / 2);
            const goldNeed = 400 + lv * 350;
            const rate = Math.max(25, 100 - lv * 5);
            return `
              <div class="forge-card">
                <b>${slot.name} <span class="gold-txt">+${lv}</span></b>
                <small>Tỉ lệ thành công: ${rate}%  -  Cần ${stoneNeed} Đá + ${goldNeed} Vàng</small>
                <button class="btn-sm primary" data-forge="${slot.id}" ${lv >= 15 ? "disabled" : ""}>
                  ${lv >= 15 ? "Đạt Cấp Tối Đa (+15)" : "Đập Cường Hóa"}
                </button>
              </div>
            `;
          }).join("")}
        </div>
        <h4 style="margin:12px 0 6px;"> Thú Cưỡi Huyền Thoại</h4>
        <div class="mount-grid">
          ${MOUNTS.map(m => {
            const owned = state.ownedMounts.includes(m.id);
            const active = state.activeMount === m.id;
            return `
              <div class="forge-card">
                <b>${m.name}</b>
                <small>${m.desc}</small>
                ${owned
                  ? `<button class="btn-xs primary" data-use-mount="${m.id}">${active ? "Đang Cưỡi" : "Triệu Hồi"}</button>`
                  : `<button class="btn-xs" data-buy-mount="${m.id}">Mua (${m.costGold.toLocaleString()}V)</button>`}
              </div>
            `;
          }).join("")}
        </div>
      `;

      bodyEl.querySelectorAll("[data-forge]").forEach(b => {
        b.onclick = () => {
          const id = b.dataset.forge;
          const lv = state.equip[id] || 0;
          if (lv >= 15) return;
          const stoneNeed = 1 + Math.floor(lv / 2);
          const goldNeed = 400 + lv * 350;
          if (state.inventory.stones < stoneNeed || state.gold < goldNeed) {
            return addLog(state, "Không đủ Đá Cường Hóa hoặc Vàng!");
          }
          state.inventory.stones -= stoneNeed;
          state.gold -= goldNeed;
          const rate = Math.max(0.25, 1 - lv * 0.05);
          if (Math.random() <= rate) {
            state.equip[id] += 1;
            recalcVitality(state, false);
            addLog(state, ` Cường hóa thành công ${id.toUpperCase()} lên +${state.equip[id]}!`);
          } else {
            addLog(state, ` Cường hóa thất bại (pháp khí giữ nguyên +${lv}).`);
          }
          saveState(state);
          this.renderModal(state, world);
        };
      });
      bodyEl.querySelectorAll("[data-use-mount]").forEach(b => {
        b.onclick = () => { state.activeMount = b.dataset.useMount; saveState(state); this.renderModal(state, world); };
      });
      bodyEl.querySelectorAll("[data-buy-mount]").forEach(b => {
        b.onclick = () => {
          const m = MOUNTS.find(x => x.id === b.dataset.buyMount);
          if (!m || state.gold < m.costGold) return addLog(state, "Không đủ Vàng mua Thú Cưỡi!");
          state.gold -= m.costGold;
          state.ownedMounts.push(m.id);
          state.activeMount = m.id;
          addLog(state, ` Sở hữu & triệu hồi ${m.name}!`);
          saveState(state);
          this.renderModal(state, world);
        };
      });
    }

    else if (this.activeModal === "jewels") {
      titleEl.textContent = " 7 Viên Ngọc Linh Việt & Triệu Hồi Cổ Long";
      const allReady = state.inventory.jewels.every(Boolean);
      bodyEl.innerHTML = `
        <p class="muted">Săn Boss Yêu Tướng tại các tỉnh trọng điểm (Hà Nội, Quảng Ninh, Cao Bằng, Hà Tĩnh, Gia Lai, Tây Ninh, Cần Thơ) để thu thập đủ 7 Viên Ngọc Linh!</p>
        <div class="jewel-grid">
          ${DRAGON_JEWELS.map((j, i) => `
            <div class="jewel-slot ${state.inventory.jewels[i] ? "owned" : ""}">
              <span class="j-orb">${state.inventory.jewels[i] ? "" : ""}</span>
              <small>${j}</small>
            </div>
          `).join("")}
        </div>
        <div class="wish-box">
          <b>Điều Ước Cổ Long Thần Thoại ${allReady ? "(Sẵn sàng triệu hồi!)" : "(Chưa đủ 7 viên)"}</b>
          <div class="wish-btns">
            <button class="btn-sm primary" data-wish="gold" ${allReady ? "" : "disabled"}> 100.000 Vàng</button>
            <button class="btn-sm primary" data-wish="stones" ${allReady ? "" : "disabled"}> 25 Đá Cường Hóa</button>
            <button class="btn-sm primary" data-wish="pet" ${allReady ? "" : "disabled"}> Pet Cổ Long SSR</button>
            <button class="btn-sm primary" data-wish="diamonds" ${allReady ? "" : "disabled"}> 60 Kim Cương</button>
          </div>
        </div>
      `;
      bodyEl.querySelectorAll("[data-wish]").forEach(b => {
        b.onclick = () => {
          if (!state.inventory.jewels.every(Boolean)) return;
          state.inventory.jewels = [false, false, false, false, false, false, false];
          const w = b.dataset.wish;
          if (w === "gold") state.gold += 100000;
          else if (w === "stones") state.inventory.stones += 25;
          else if (w === "diamonds") state.diamonds += 60;
          else if (w === "pet") {
            const coLong = PETS_CATALOG.find(p => p.id === "co_long");
            state.pets.push({ uid: "p_ssr_" + Date.now(), ...coLong, level: 1 });
          }
          addLog(state, " Cổ Long Thần Thoại đã ban điều ước!");
          saveState(state);
          this.renderModal(state, world);
        };
      });
    }

    else if (this.activeModal === "disciple") {
      titleEl.textContent = " Đệ Tử AI Đa Chế Độ & Nhặt Đồ Thông Minh";
      bodyEl.innerHTML = `
        <div class="disciple-panel">
          <p>Đệ tử <b>${state.disciple.name}</b> (Lv.${state.disciple.level}) tự động nhặt Vàng, Đá Cường Hóa, Ngọc Linh rơi trên đất và tự bơm máu/MP cho sư phụ!</p>
          <div class="mode-row">
            ${DISCIPLE_MODES.map(m => `
              <button class="btn-sm ${state.disciple.mode === m.id ? "primary" : ""}" data-dmode="${m.id}">${m.label}</button>
            `).join("")}
          </div>
          <div class="disciple-toggles">
            <label><input type="checkbox" id="chk-auto-loot" ${state.disciple.autoLoot ? "checked" : ""}> Tự động nhặt đồ rơi trên đất</label>
            <label>Ngưỡng bơm bình HP (%): <input type="number" id="inp-heal-hp" value="${state.disciple.autoHealHpPct}" min="10" max="90" style="width:60px"> (Còn ${state.inventory.potionsHp} bình)</label>
            <label>Ngưỡng bơm bình MP (%): <input type="number" id="inp-heal-mp" value="${state.disciple.autoHealMpPct}" min="10" max="90" style="width:60px"> (Còn ${state.inventory.potionsMp} bình)</label>
          </div>
          <div class="potion-buy">
            <button class="btn-sm" id="btn-buy-pots"> Mua 5 Bình HP + 5 Bình MP (800 Vàng)</button>
          </div>
        </div>
      `;
      bodyEl.querySelectorAll("[data-dmode]").forEach(b => {
        b.onclick = () => { state.disciple.mode = b.dataset.dmode; saveState(state); this.renderModal(state, world); };
      });
      document.getElementById("chk-auto-loot").onchange = (e) => { state.disciple.autoLoot = e.target.checked; saveState(state); };
      document.getElementById("inp-heal-hp").onchange = (e) => { state.disciple.autoHealHpPct = Math.max(10, Math.min(90, Number(e.target.value) || 45)); saveState(state); };
      document.getElementById("inp-heal-mp").onchange = (e) => { state.disciple.autoHealMpPct = Math.max(10, Math.min(90, Number(e.target.value) || 35)); saveState(state); };
      document.getElementById("btn-buy-pots").onclick = () => {
        if (state.gold < 800) return addLog(state, "Không đủ 800 Vàng!");
        state.gold -= 800;
        state.inventory.potionsHp += 5;
        state.inventory.potionsMp += 5;
        saveState(state);
        this.renderModal(state, world);
      };
    }
  }
}
