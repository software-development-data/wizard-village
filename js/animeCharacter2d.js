// Bộ Vẽ Nhân Vật 2D Anime Cel-Shaded & Thú Cưỡi HD (Phong cách Avatar 2D / MapleStory + Hạt PixelFX mịn)

import { ACADEMIES } from "./data/items.js";

const INK = "#161224";
const SKIN = "#ffe3cb";
const SKIN_SHADE = "#f0b995";
const BLUSH = "rgba(255, 130, 155, 0.55)";

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Vẽ Nhân Vật Chính / Đệ Tử / Phân Thân 2D Anime tỷ lệ chuẩn dễ thương */
export function drawAnimeMage2D(ctx, x, y, opts = {}) {
  const {
    academy = "hoa",
    hat = "witch",
    animState = "idle",
    animTime = 0,
    flip = false,
    isDisciple = false,
    alpha = 1,
    upgradeLv = 0,
    awakened = false,
    combo = 0
  } = opts;

  const acad = ACADEMIES[academy] || ACADEMIES.hoa;
  const robeMain = isDisciple ? "#2eb872" : acad.palette.robe[1];
  const robeLight = isDisciple ? "#6be8a5" : acad.palette.robe[0];
  const robeDark = isDisciple ? "#156e42" : acad.palette.robe[2];
  const trimCol = isDisciple ? "#fde047" : acad.palette.trim[1];
  const hairMain = isDisciple ? "#4a2c22" : (academy === "loi" ? "#4b4573" : academy === "thuy" ? "#263b6b" : "#222536");
  const hairHi = isDisciple ? "#784938" : (academy === "loi" ? "#7e76b8" : academy === "thuy" ? "#476ab5" : "#444b69");
  const eyeCol = isDisciple ? "#10b981" : acad.palette.crystal[2];
  const gemCol = isDisciple ? "#6ee7b7" : acad.palette.crystal[1];

  const dir = flip ? -1 : 1;
  const isWalk = animState === "walk";
  const isJump = animState === "jump";
  const isFly = animState === "fly";
  const isAtk = animState === "attack";
  const isCast = animState === "cast";
  const isDash = animState === "dash";

  const walkPh = animTime * 11;
  const stride = isWalk ? Math.sin(walkPh) : 0;
  const bob = isWalk ? Math.abs(Math.cos(walkPh)) * 1.8 : isFly ? Math.sin(animTime * 5) * 2.2 : Math.sin(animTime * 3) * 0.8;
  const lean = isWalk ? 0.08 : isFly ? 0.18 : isDash ? 0.32 : isAtk ? 0.14 : 0;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(dir, 1);

  // Hào quang Cường Hóa +6 / +9 / +12 / +15 Cánh Thiên Thần Ma Pháp
  if (upgradeLv >= 6 || awakened) {
    const auraCol = awakened ? "#fde047" : upgradeLv >= 12 ? "#facc15" : upgradeLv >= 9 ? "#c084fc" : "#38bdf8";
    if (upgradeLv >= 15 || awakened) {
      const flap = Math.sin(animTime * 6) * 3;
      ctx.save();
      ctx.globalAlpha *= 0.85;
      ctx.fillStyle = auraCol;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 0.8;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-2, -26 - bob);
        ctx.quadraticCurveTo(side * 16, -42 - bob + flap, side * 22, -28 - bob + flap);
        ctx.quadraticCurveTo(side * 12, -22 - bob, -2, -20 - bob);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    // Vòng hào quang sáng dưới chân
    ctx.save();
    ctx.globalAlpha *= 0.32;
    ctx.fillStyle = auraCol;
    ctx.beginPath();
    ctx.ellipse(0, -1, 12, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.translate(0, -bob);
  ctx.rotate(lean);

  // 1. Áo choàng bay phía sau (Cape - giống Ảnh 1 & Ảnh 2)
  const capeWave = isWalk || isFly || isDash ? 6 + Math.sin(animTime * 12) * 2.2 : 2 + Math.sin(animTime * 3) * 0.8;
  ctx.fillStyle = robeDark;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-3, -27);
  ctx.quadraticCurveTo(-10 - capeWave * 0.6, -18, -11 - capeWave, -7);
  ctx.quadraticCurveTo(-5, -6, -1, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 2. Chân sau & Ủng chiến binh
  const drawLeg = (hipX, swing, isFar) => {
    ctx.save();
    ctx.translate(hipX, -13);
    ctx.rotate(isJump ? (isFar ? 0.45 : -0.35) : isFly ? 0.35 : swing * 0.55);
    // Quần ôm tối màu
    ctx.fillStyle = isFar ? "#1e2235" : "#2b3048";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    roundRectPath(ctx, -2.5, 0, 5, 8, 2);
    ctx.fill();
    ctx.stroke();
    // Ủng da
    ctx.fillStyle = isFar ? "#4a2c1d" : "#6b3e26";
    roundRectPath(ctx, -2.6, 6, 5.8, 6.5, 2);
    ctx.fill();
    ctx.stroke();
    // Mũi giày
    ctx.beginPath();
    ctx.ellipse(1.4, 12, 3.3, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  drawLeg(-2, -stride, true);

  // 3. Tay sau (Far arm)
  ctx.save();
  ctx.translate(3, -25);
  ctx.rotate(isCast ? -1.9 : isJump ? -2.2 : stride * 0.5);
  ctx.fillStyle = robeDark;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.15;
  roundRectPath(ctx, -2, 0, 4.2, 9.5, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = SKIN_SHADE;
  ctx.beginPath();
  ctx.arc(0.2, 10, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 4. Chân trước (Near leg)
  drawLeg(2, stride, false);

  // 5. Thân áo phù thủy (Tunic + Vạt áo xòe + Đai vàng)
  ctx.fillStyle = robeMain;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-4.8, -28);
  ctx.lineTo(4.8, -28);
  ctx.lineTo(6.5, -13);
  ctx.quadraticCurveTo(0, -10.5, -6.5, -13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Highlight ngực áo cel-shaded
  ctx.fillStyle = robeLight;
  ctx.beginPath();
  ctx.moveTo(-2.5, -26.5);
  ctx.lineTo(3.5, -26.5);
  ctx.lineTo(4.2, -19);
  ctx.lineTo(-1.5, -19);
  ctx.closePath();
  ctx.fill();

  // Thắt lưng & Khóa vàng
  ctx.fillStyle = "#3f2419";
  ctx.fillRect(-5.2, -17.5, 10.4, 2.6);
  ctx.fillStyle = trimCol;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.9;
  ctx.fillRect(-1.8, -18, 3.6, 3.4);
  ctx.strokeRect(-1.8, -18, 3.6, 3.4);

  // Cổ áo / Khăn choàng cổ dễ thương
  ctx.fillStyle = robeLight;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(0, -28, 6, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 6. ĐẦU ANIME DỄ THƯƠNG (Khuôn mặt bầu bĩnh, mắt to 2 lớp long lanh, tóc mái bồng bềnh)
  ctx.save();
  ctx.translate(0.5, -36.5);

  // Tóc sau bồng bềnh (giống Ảnh 1 & Ảnh 2)
  ctx.fillStyle = hairMain;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  if (isDisciple) {
    ctx.moveTo(-5, -4);
    ctx.quadraticCurveTo(-11, 2, -9 - capeWave * 0.3, 12);
    ctx.quadraticCurveTo(-5, 10, -3, 5);
  } else {
    ctx.moveTo(-6, -3);
    ctx.lineTo(-10.5, 2);
    ctx.lineTo(-7.5, 4);
    ctx.lineTo(-9.5, 7.5);
    ctx.lineTo(-4, 6);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Khuôn mặt anime sáng mịn
  ctx.fillStyle = SKIN;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.ellipse(0.5, 0.5, 7.6, 7.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bóng cằm nhẹ dưới cổ
  ctx.fillStyle = SKIN_SHADE;
  ctx.beginPath();
  ctx.ellipse(0, 6.2, 5, 1.8, 0, 0, Math.PI);
  ctx.fill();

  // Đôi mắt Anime to long lanh (Mắt gần & mắt xa)
  const drawAnimeEye = (ex, ey, w, h) => {
    // Tròng trắng
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(ex, ey, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tròng màu + con ngươi
    ctx.fillStyle = eyeCol;
    ctx.beginPath();
    ctx.ellipse(ex + 0.3, ey + 0.2, w * 0.72, h * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(ex + 0.4, ey + 0.3, w * 0.42, 0, Math.PI * 2);
    ctx.fill();
    // Mi trên đậm
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(ex, ey, w + 0.2, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    // 2 điểm sáng anime long lanh
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex - 0.5, ey - 0.8, 0.9, 0, Math.PI * 2);
    ctx.arc(ex + 0.7, ey + 0.9, 0.45, 0, Math.PI * 2);
    ctx.fill();
  };
  drawAnimeEye(1.5, 1.3, 1.85, 2.35);
  drawAnimeEye(5.7, 1.3, 1.55, 2.25);

  // Má hồng & miệng nhỏ dễ thương
  ctx.fillStyle = BLUSH;
  ctx.beginPath();
  ctx.ellipse(0.2, 3.8, 1.5, 0.8, 0, 0, Math.PI * 2);
  ctx.ellipse(6.4, 3.7, 1.1, 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#b5695b";
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.arc(3.8, 4.4, 1.1, 0.15, Math.PI - 0.25);
  ctx.stroke();

  // Tóc đỉnh & Tóc mái anime nhiều lọn nhọn (giống Ảnh 1 & Ảnh 3)
  ctx.fillStyle = hairMain;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, -1.5, 8.2, Math.PI * 0.88, Math.PI * 2.08);
  ctx.lineTo(7.8, -0.5);
  ctx.lineTo(5.6, -2.5);
  ctx.lineTo(4.2, 0.2);
  ctx.lineTo(2.4, -2.8);
  ctx.lineTo(0.2, 0.2);
  ctx.lineTo(-1.8, -2.2);
  ctx.lineTo(-3.6, 3.2);
  ctx.lineTo(-5.8, 1.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ánh sáng highlight trên mái tóc
  ctx.strokeStyle = hairHi;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(-0.5, -3.5, 5.2, Math.PI * 1.15, Math.PI * 1.75);
  ctx.stroke();

  // 7. TRANG PHỤC ĐẦU (Mũ Phù Thủy / Nón Lá Bùa Chú)
  if (hat === "witch") {
    ctx.save();
    ctx.translate(-0.5, -7.2);
    ctx.rotate(-0.08);
    ctx.fillStyle = robeDark;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.25;
    // Vành mũ rộng cong mềm
    ctx.beginPath();
    ctx.ellipse(0, 0.8, 12.5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Chóp mũ nhọn uốn cong kiểu phù thủy anime
    ctx.beginPath();
    ctx.moveTo(-6.2, 0.5);
    ctx.quadraticCurveTo(-4, -9, -8.5, -13.5);
    ctx.quadraticCurveTo(-1, -10.5, 6.2, 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Dải ruy-băng & khóa vàng
    ctx.fillStyle = trimCol;
    ctx.fillRect(-5.6, -1.5, 11.2, 2.2);
    ctx.strokeRect(-5.6, -1.5, 11.2, 2.2);
    ctx.restore();
  } else if (hat === "nonla") {
    ctx.save();
    ctx.translate(0.2, -6.5);
    ctx.fillStyle = "#e8c468";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-12.5, 1.5);
    ctx.lineTo(0, -8.8);
    ctx.lineTo(12.5, 1.5);
    ctx.quadraticCurveTo(0, 3.6, -12.5, 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Nan nón
    ctx.strokeStyle = "#b58b35";
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-8, -1.8); ctx.quadraticCurveTo(0, -0.3, 8, -1.8);
    ctx.moveTo(-4, -5.2); ctx.quadraticCurveTo(0, -4.3, 4, -5.2);
    ctx.stroke();
    // Lá bùa đỏ rủ bên vành nón
    ctx.fillStyle = "#ef4444";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.9;
    ctx.fillRect(8.5, 1.5, 2.4, 7.5);
    ctx.strokeRect(8.5, 1.5, 2.4, 7.5);
    ctx.restore();
  }
  ctx.restore(); // End head

  // 8. Tay trước & Trượng Phép Cổ Ngữ (xoay mượt theo đòn đánh / tung phép)
  ctx.save();
  ctx.translate(-2.5, -24.5);
  const armAngle = isAtk ? (combo % 2 === 0 ? -0.8 : 0.65) : isCast ? -2.25 : isJump ? -1.4 : -stride * 0.5;
  ctx.rotate(armAngle);

  // Tay áo
  ctx.fillStyle = robeMain;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  roundRectPath(ctx, -2.2, 0, 4.4, 9.5, 2);
  ctx.fill();
  ctx.stroke();
  // Bàn tay
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.arc(0, 10, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Trượng Phép / Đũa Phép
  if (!isDisciple) {
    ctx.save();
    ctx.translate(0, 9.5);
    ctx.rotate(isCast ? 0.35 : -0.65);
    // Thân trượng gỗ/tre
    ctx.fillStyle = upgradeLv >= 5 ? "#6b3e26" : "#6ea83b";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    roundRectPath(ctx, -1.3, -24, 2.6, 34, 1.2);
    ctx.fill();
    ctx.stroke();
    // Chấu vàng + Viên ngọc phát sáng
    ctx.fillStyle = trimCol;
    ctx.beginPath();
    ctx.arc(0, -24, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = gemCol;
    ctx.shadowColor = gemCol;
    ctx.shadowBlur = 7;
    ctx.beginPath();
    ctx.arc(0, -27.5, 3.2 + Math.sin(animTime * 6) * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();
    // Bùa đỏ tung bay
    ctx.fillStyle = "#ff4757";
    ctx.beginPath();
    ctx.moveTo(1.5, -22);
    ctx.lineTo(6.5, -18 + Math.sin(animTime * 8) * 1.5);
    ctx.lineTo(2, -16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    // Đũa phép đệ tử
    ctx.save();
    ctx.translate(0, 9.5);
    ctx.rotate(-0.5);
    ctx.fillStyle = "#7c4a2b";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    roundRectPath(ctx, -1, -13, 2, 16, 1);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#6ee7b7";
    ctx.beginPath();
    ctx.arc(0, -14.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore(); // End near arm
  ctx.restore(); // End whole character
}

/** Vẽ 5 Thú Cưỡi Đại Diện 3 Miền (Mặt Đất / Trên Không / Đại Dương / Rồng) chuẩn HD 2D Cel-Shaded */
export function drawBeastMount2D(ctx, x, y, flip, mountId, timeSec) {
  if (!mountId || mountId === "none") return;
  const dir = flip ? -1 : 1;
  const bob = Math.sin(timeSec * 6) * 1.8;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;

  if (mountId === "su_tu") {
    // Sư Tử Lửa Hoàng Kim (Mặt Đất)
    const run = Math.sin(timeSec * 12) * 0.45;
    // Đuôi lửa
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-14, -12);
    ctx.quadraticCurveTo(-22, -20 + bob, -18, -24 + bob);
    ctx.stroke();
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.arc(-18, -24 + bob, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    // Chân
    for (const [lx, ph] of [[-9, run], [8, -run]]) {
      ctx.save();
      ctx.translate(lx, -7);
      ctx.rotate(ph);
      ctx.fillStyle = "#d97706";
      roundRectPath(ctx, -2.5, 0, 5, 8, 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // Thân sư tử
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.ellipse(0, -11, 15, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Bờm lửa uy mãnh
    ctx.fillStyle = "#ea580c";
    ctx.beginPath();
    ctx.arc(11, -15, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Đầu sư tử
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(13, -15, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(15, -16.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (mountId === "dai_bang") {
    // Đại Bàng Bão Tố (Trên Không)
    const wing = Math.sin(timeSec * 12) * 8;
    // Cánh sau
    ctx.fillStyle = "#92400e";
    ctx.beginPath();
    ctx.moveTo(-2, -13);
    ctx.quadraticCurveTo(-16, -27 + wing, -24, -18 + wing);
    ctx.quadraticCurveTo(-12, -11, -2, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Thân đại bàng
    ctx.fillStyle = "#78350f";
    ctx.beginPath();
    ctx.ellipse(0, -11 + bob * 0.5, 14, 6.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Đuôi quạt trắng vàng
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath();
    ctx.moveTo(-12, -10 + bob * 0.5);
    ctx.lineTo(-23, -14 + bob * 0.5);
    ctx.lineTo(-21, -6 + bob * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Đầu trắng & mỏ vàng
    ctx.fillStyle = "#fffbeb";
    ctx.beginPath();
    ctx.arc(13, -15 + bob * 0.5, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.moveTo(17, -16 + bob * 0.5);
    ctx.lineTo(23, -13 + bob * 0.5);
    ctx.lineTo(17, -12 + bob * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cánh trước lớn
    ctx.fillStyle = "#b45309";
    ctx.beginPath();
    ctx.moveTo(2, -11 + bob * 0.5);
    ctx.quadraticCurveTo(-6, -28 - wing, -18, -19 - wing);
    ctx.quadraticCurveTo(-6, -8, 2, -9 + bob * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (mountId === "ca_map") {
    // Cá Mập Sóng Thần (Đại Dương)
    // Sóng biển bên dưới
    ctx.fillStyle = "rgba(56, 189, 248, 0.7)";
    ctx.beginPath();
    ctx.ellipse(0, -2, 22, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Vây lưng
    ctx.fillStyle = "#0284c7";
    ctx.beginPath();
    ctx.moveTo(-2, -16 + bob * 0.4);
    ctx.lineTo(-6, -26 + bob * 0.4);
    ctx.lineTo(5, -16 + bob * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Đuôi cá mập
    ctx.beginPath();
    ctx.moveTo(-14, -11 + bob * 0.4);
    ctx.lineTo(-24, -19 + bob * 0.4);
    ctx.lineTo(-19, -11 + bob * 0.4);
    ctx.lineTo(-23, -3 + bob * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Thân cá mập thuôn nhọn
    ctx.fillStyle = "#0ea5e9";
    ctx.beginPath();
    ctx.ellipse(1, -11 + bob * 0.4, 17, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Bụng trắng
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath();
    ctx.ellipse(2, -8 + bob * 0.4, 13, 3.6, 0, 0, Math.PI);
    ctx.fill();
    // Mắt sắc
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(12, -13 + bob * 0.4, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (mountId === "ca_voi") {
    // Cá Voi Lam Huyền Thoại (Đại Dương)
    // Vòi phun nước
    ctx.strokeStyle = "#7dd3fc";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, -19 + bob);
    ctx.quadraticCurveTo(4, -29 + bob, -1, -26 + bob);
    ctx.moveTo(8, -19 + bob);
    ctx.quadraticCurveTo(12, -29 + bob, 16, -26 + bob);
    ctx.stroke();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    // Đuôi cá voi
    ctx.fillStyle = "#2563eb";
    ctx.beginPath();
    ctx.moveTo(-15, -11 + bob);
    ctx.lineTo(-25, -17 + bob);
    ctx.lineTo(-21, -11 + bob);
    ctx.lineTo(-24, -5 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Thân cá voi to tròn hiền hòa
    ctx.fillStyle = "#1d4ed8";
    ctx.beginPath();
    ctx.ellipse(0, -12 + bob, 18, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#dbeafe";
    ctx.beginPath();
    ctx.ellipse(2, -7.5 + bob, 14, 4.2, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(11, -12 + bob, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (mountId === "rong_xanh") {
    // Rồng Thiêng Đại Việt (Thần Thoại)
    const w = Math.sin(timeSec * 8) * 3;
    ctx.fillStyle = "#10b981";
    for (let i = -2; i <= 1; i++) {
      const sy = -11 + (i % 2 === 0 ? w : -w) * 0.6;
      ctx.beginPath();
      ctx.ellipse(i * 8, sy, 7.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Gai lưng vàng
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(i * 8 - 2, sy - 5);
      ctx.lineTo(i * 8, sy - 9);
      ctx.lineTo(i * 8 + 2, sy - 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#10b981";
    }
    // Đầu rồng + Sừng vàng + Râu rồng
    const hy = -14 + w * 0.4;
    ctx.fillStyle = "#059669";
    ctx.beginPath();
    ctx.ellipse(15, hy, 7.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Sừng
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(12, hy - 4);
    ctx.lineTo(7, hy - 12);
    ctx.stroke();
    // Mắt rồng rực sáng
    ctx.fillStyle = "#ff4757";
    ctx.beginPath();
    ctx.arc(18, hy - 1.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
