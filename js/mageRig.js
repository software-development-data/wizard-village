// PixelFX 3D-Rigged Humanoid Mage Renderer
// Mở rộng kiến trúc skeleton IK & depth-buffer 1px-ink của pixelfx/core/rig.js
// Tạo nhân vật dạng người thật (38-46px), tỷ lệ người chuẩn, mũ phù thủy / nón lá bùa chú, áo choàng, trượng phép & hoạt ảnh mượt.

import { hex, rgb } from "../pixelfx/core/color.js";
import { ACADEMIES } from "./data/items.js";

const INK = hex("#0f0b17") >>> 0;
const SEAM = hex("#261d33") >>> 0;
const DEG = Math.PI / 180;

const SKIN = ["#fff2e6", "#ffd8bc", "#f2b895", "#cf8c6b"].map(c => hex(c) >>> 0);
const BLUSH = hex("#ff96a8") >>> 0;
const WHITE_PX = hex("#ffffff") >>> 0;
const PANTS = ["#494361", "#35304a", "#252136", "#161324"].map(c => hex(c) >>> 0);
const BOOTS = ["#875536", "#663c24", "#472716", "#2b160c"].map(c => hex(c) >>> 0);
const STRAW = ["#f5de93", "#d4b35d", "#a68337", "#70531b"].map(c => hex(c) >>> 0);
const TALISMAN = ["#ff5c5c", "#d92638", "#941225", "#540814"].map(c => hex(c) >>> 0);

const STAFF_COL = {
  bambooL: hex("#a2cf5b") >>> 0,
  bamboo: hex("#6ca33b") >>> 0,
  bambooD: hex("#3e6920") >>> 0,
  woodL: hex("#a36b41") >>> 0,
  wood: hex("#734525") >>> 0,
  woodD: hex("#452713") >>> 0,
  gold: hex("#ffd84a") >>> 0,
  goldD: hex("#b57f1b") >>> 0,
  ribbon: hex("#ff3b4e") >>> 0
};

// Vector & matrix helpers (đồng bộ pixelfx/core/rig.js)
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const unit = (a) => mul(a, 1 / (len(a) || 1e-6));
const rotY = (t) => { const c = Math.cos(t), s = Math.sin(t); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const rotZ = (t) => { const c = Math.cos(t), s = Math.sin(t); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const mm = (A, B) => {
  const o = new Array(9);
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
  return o;
};
const mv = (M, v) => [
  M[0] * v[0] + M[1] * v[1] + M[2] * v[2],
  M[3] * v[0] + M[4] * v[1] + M[5] * v[2],
  M[6] * v[0] + M[7] * v[1] + M[8] * v[2]
];
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// Tỷ lệ cơ thể người thật (~38px đứng)
const M = {
  pelvis: 19.7, spine1: 2.8, spine2: 4.8, shoulderUp: 2.5, shoulderOut: 5.7,
  neckUp: 3.9, headUp: 3.1, hipDown: 1.1, hipOut: 2.7,
  thigh: 8.7, shin: 8.4, upper: 7.6, fore: 7.4, turn: 34 * DEG
};

export const MAGE_STAND = {
  lean: 0, crouch: 0, yaw: 0,
  fx: -2, fy: -15, bx: 5, by: -16,
  ffx: -2, ffy: -3.5, fbx: 3.5, fby: -3.5,
  sa: -1.15, weapon: "bambooStaff"
};

function ik(a, target, L1, L2, pole) {
  let to = sub(target, a), d = len(to);
  const reach = L1 + L2 - 0.02;
  if (d > reach) { to = mul(to, reach / d); d = reach; }
  if (d < 0.05) d = 0.05;
  const u = unit(to), along = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L1 * L1 - along * along));
  let v = sub(pole, mul(u, dot(pole, u)));
  v = len(v) < 1e-4 ? unit(cross(u, [0, 0, 1])) : unit(v);
  return { joint: add(a, add(mul(u, along), mul(v, h))), end: add(a, to), u, v };
}

function frame(t, R) { return { t, R }; }

function boneFrame(a, b, pole) {
  const x = unit(sub(b, a));
  let y = sub(pole, mul(x, dot(pole, x)));
  y = len(y) < 1e-4 ? unit(cross(x, [0, 0, 1])) : unit(y);
  const z = cross(x, y);
  return frame(a, [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]);
}

function solve(pose) {
  const q = { ...MAGE_STAND, ...pose }, lean = q.lean ?? 0;
  const sa = q.sa ?? -1.15;
  const axis = [Math.cos(sa), -Math.sin(sa), 0.15];
  const side = [-Math.sin(sa), -Math.cos(sa), 0];
  const nearZ = q.fz ?? 4.5;

  const fwd = (q.fx - MAGE_STAND.fx) / 24, farFwd = (q.bx - MAGE_STAND.bx) / 22;
  let turn = M.turn + (fwd >= 0 ? -42 * DEG * Math.min(1, fwd) : 26 * DEG * Math.min(1, -fwd * 1.8));
  turn += (farFwd > 0 ? 32 * DEG * Math.min(1, farFwd) : 0) + (q.twist ?? 0) * 4 * DEG;
  if (q.turn !== undefined) turn = q.turn;
  const hipTurn = M.turn + (turn - M.turn) * 0.45;
  const Rp = rotY(-hipTurn), Rc = mm(rotZ(-lean * 0.8 * DEG), rotY(-turn));

  const ankleN = [q.ffx, -q.ffy, 2.2], ankleF = [q.fbx, -q.fby, -2.2];
  const kneeAvgY = (ankleN[1] + ankleF[1]) * 0.5;
  const crouchDrop = Math.max(0, (q.crouch ?? 0) + (kneeAvgY - 3.5) * 0.25);
  const pelvis = [(ankleN[0] + ankleF[0]) * 0.25, M.pelvis - crouchDrop, 0];
  const hipAt = (s) => add(pelvis, mv(Rp, [0, -M.hipDown, s * M.hipOut]));

  const tilt = lean * 1.15 * DEG;
  const waist = add(pelvis, [Math.sin(tilt * 0.45) * M.spine1, Math.cos(tilt * 0.45) * M.spine1, 0]);
  const chest = add(waist, [Math.sin(tilt) * M.spine2, Math.cos(tilt) * M.spine2, 0]);
  const neck = add(chest, mv(Rc, [0, M.neckUp, 0]));
  const headTurn = M.turn * 0.88 + (turn - M.turn) * 0.35;
  const nod = tilt * 0.35 + (q.hy ?? 0) * 7 * DEG, roll = (q.hx ?? 0) * 7 * DEG;
  const Rh = mm(rotZ(-nod - roll), rotY(-headTurn));
  const head = add(neck, mv(Rh, [0.15, M.headUp, 0]));

  const pick = (s, target) => {
    const base = add(chest, mv(Rc, [0, M.shoulderUp, s * M.shoulderOut]));
    const to = sub(target, base), d = len(to);
    return add(base, mul(unit(to), Math.min(1.8, Math.max(0, d - 11) * 0.35)));
  };
  const nearT = [q.fx, -q.fy, nearZ];
  const farT = [q.bx, -q.by, q.bz ?? (q.armsFront ? 5.5 : -4.5)];
  const sN = pick(1, nearT), sF = pick(-1, farT);

  const pole = (s, T, shoulder) => {
    const up = clamp01((T[1] - shoulder[1] + 2) / 10);
    return [-0.55 + up * 1.1, -1 + up * 0.9, s * (0.45 + up * 0.5)];
  };

  const armN = ik(sN, nearT, M.upper, M.fore, pole(1, nearT, sN));
  const armF = ik(sF, farT, M.upper, M.fore, pole(-1, farT, sF));
  const kneePole = (s) => mv(Rp, [1, 0, s * 0.35]);
  const hipN = hipAt(1), hipF = hipAt(-1);
  const legN = ik(hipN, ankleN, M.thigh, M.shin, kneePole(1));
  const legF = ik(hipF, ankleF, M.thigh, M.shin, kneePole(-1));
  const footDir = (s) => { const t = hipTurn * 0.6 + s * 8 * DEG; return [Math.cos(t), 0, Math.sin(t)]; };

  const B = {
    pelvis: frame(pelvis, Rp),
    waist: frame(waist, mm(rotZ(-tilt * 0.6), rotY(-(turn + hipTurn) / 2))),
    chest: frame(chest, Rc),
    head: frame(head, Rh),
    neck: frame(neck, Rh),
    upperN: boneFrame(sN, armN.joint, armN.v),
    foreN: boneFrame(armN.joint, armN.end, armN.v),
    upperF: boneFrame(sF, armF.joint, armF.v),
    foreF: boneFrame(armF.joint, armF.end, armF.v),
    thighN: boneFrame(hipN, legN.joint, legN.v),
    shinN: boneFrame(legN.joint, legN.end, legN.v),
    thighF: boneFrame(hipF, legF.joint, legF.v),
    shinF: boneFrame(legF.joint, legF.end, legF.v),
    footN: frame(legN.end, mm(rotY(-Math.atan2(footDir(1)[2], footDir(1)[0])), rotZ(q.toeF ? -50 * DEG : 0))),
    footF: frame(legF.end, mm(rotY(-Math.atan2(footDir(-1)[2], footDir(-1)[0])), rotZ(q.toeB ? -50 * DEG : 0)))
  };

  return { B, q, axis, side, armN, armF, legN, legF, sN, sF, hipN, hipF };
}

// Depth-buffer scratch arrays
const BW = 180, BH = 160, OX = 90, OY = 125;
const Zb = new Float32Array(BW * BH);
const Tone = new Float32Array(BW * BH);
const Part = new Int8Array(BW * BH);
const Mat = new Int8Array(BW * BH);
const Col = new Uint32Array(BW * BH);
const LightCol = new Uint32Array(BW * BH);
const touched = [];
const LIGHT = unit([-0.55, 0.72, 0.52]);

const PART = {
  pelvis: 1, waist: 2, chest: 3, neck: 4, head: 5, face: 6,
  upperN: 7, elbowN: 8, foreN: 9, handN: 10,
  upperF: 11, elbowF: 12, foreF: 13, handF: 14,
  thighN: 15, kneeN: 16, shinN: 17, footN: 18,
  thighF: 19, kneeF: 20, shinF: 21, footF: 22,
  hair: 23, hat: 24, coat: 25, weapon: 26, eye: 27
};

const MAT = {
  ROBE: 0, TRIM: 1, SKIN: 2, PANTS: 3, BOOTS: 4, HAIR: 5, HAT: 6, STRAW: 7, TALISMAN: 8, DIRECT: 9
};

let clipBody = false;

function plot(i, z, tone, part, mat, color = 0, glow = 0) {
  if (i < 0 || i >= BW * BH) return;
  if (Part[i] === 0) touched.push(i);
  else if (z <= Zb[i]) return;
  Zb[i] = z;
  Tone[i] = tone;
  Part[i] = part;
  Mat[i] = mat;
  Col[i] = color;
  LightCol[i] = glow;
}

function sphere(c, r, part, mat, glow = 0) {
  const x0 = Math.floor(c[0] - r), x1 = Math.ceil(c[0] + r);
  const y0 = Math.floor(c[1] - r), y1 = Math.ceil(c[1] + r);
  for (let wy = y0; wy <= y1; wy++) {
    if (clipBody && wy < 1.2) continue;
    for (let wx = x0; wx <= x1; wx++) {
      const dx = wx - c[0], dy = wy - c[1], d2 = dx * dx + dy * dy;
      if (d2 > r * r) continue;
      const dz = Math.sqrt(r * r - d2), n = [dx / r, dy / r, dz / r];
      const idx = (OY - wy) * BW + (OX + wx);
      plot(idx, c[2] + dz, dot(n, LIGHT), part, mat, 0, glow);
    }
  }
}

function sweep(a, b, ra, rb, part, mat, bulge = 0) {
  const n = Math.max(2, Math.ceil(len(sub(b, a)) / 0.42));
  for (let k = 0; k <= n; k++) {
    const u = k / n;
    sphere(add(a, mul(sub(b, a), u)), ra + (rb - ra) * u + bulge * Math.sin(u * Math.PI), part, mat);
  }
}

function ellipsoid(c, R, r, part, mat) {
  const big = Math.max(r[0], r[1], r[2]);
  const x0 = Math.floor(c[0] - big), x1 = Math.ceil(c[0] + big);
  const y0 = Math.floor(c[1] - big), y1 = Math.ceil(c[1] + big);
  const D = [1 / (r[0] * r[0]), 1 / (r[1] * r[1]), 1 / (r[2] * r[2])];
  const A = new Array(9);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      A[i * 3 + j] = R[i * 3] * D[0] * R[j * 3] + R[i * 3 + 1] * D[1] * R[j * 3 + 1] + R[i * 3 + 2] * D[2] * R[j * 3 + 2];

  for (let wy = y0; wy <= y1; wy++) {
    if (clipBody && wy < 1.2) continue;
    for (let wx = x0; wx <= x1; wx++) {
      const dx = wx - c[0], dy = wy - c[1];
      const qa = A[8], qb = 2 * (A[2] * dx + A[5] * dy), qc = A[0] * dx * dx + 2 * A[1] * dx * dy + A[4] * dy * dy - 1;
      const disc = qb * qb - 4 * qa * qc;
      if (disc < 0) continue;
      const dz = (-qb + Math.sqrt(disc)) / (2 * qa);
      const n = unit([A[0] * dx + A[1] * dy + A[2] * dz, A[3] * dx + A[4] * dy + A[5] * dz, A[6] * dx + A[7] * dy + A[8] * dz]);
      plot((OY - wy) * BW + (OX + wx), c[2] + dz, dot(n, LIGHT), part, mat);
    }
  }
}

function drawMageBody(S, style) {
  const { B, armN, armF, legN, legF, sN, sF, hipN, hipF } = S;
  const F = (name) => B[name];

  // Pelvis & Gold Waist Sash
  ellipsoid(add(F("pelvis").t, mv(F("pelvis").R, [0, -0.2, 0])), F("pelvis").R, [3.0, 2.6, 4.1], PART.pelvis, MAT.ROBE);
  sweep(F("pelvis").t, F("chest").t, 3.05, 3.35, PART.waist, MAT.TRIM);

  // Flowing Mage Robe Coat-Tails (phía sau & hai bên hông, giữ chân cử động rõ)
  const coatBackA = add(F("pelvis").t, mv(F("pelvis").R, [-2.1, -0.6, 0]));
  const coatBackB = add(F("pelvis").t, mv(F("pelvis").R, [-4.3, -8.5, 0.3]));
  sweep(coatBackA, coatBackB, 2.3, 3.1, PART.coat, MAT.ROBE);

  // Chest (áo choàng phù thủy)
  ellipsoid(add(F("chest").t, mv(F("chest").R, [0.2, 0.9, 0])), F("chest").R, [3.45, 4.2, 5.4], PART.chest, MAT.ROBE);

  // Neck & Anime Head + Bright Cel Face
  sweep(F("neck").t, add(F("neck").t, mv(F("head").R, [0, 1.5, 0])), 1.15, 1.05, PART.neck, MAT.SKIN);
  // Tóc nền tròn gọn kiểu anime
  ellipsoid(F("head").t, F("head").R, [3.45, 3.65, 3.25], PART.head, MAT.HAIR);
  // Khuôn mặt anime sáng mịn (hơi bầu bĩnh dễ thương)
  ellipsoid(add(F("head").t, mv(F("head").R, [1.1, -0.55, 0.25])), F("head").R, [2.75, 2.95, 2.75], PART.face, MAT.SKIN);

  // Tóc mái trước (Bangs) & Tóc mai hai bên má
  const bangA = add(F("head").t, mv(F("head").R, [1.9, 2.3, -1.6]));
  const bangB = add(F("head").t, mv(F("head").R, [2.5, 1.35, 1.8]));
  sweep(bangA, bangB, 1.2, 1.0, PART.hair, MAT.HAIR);
  const sideLockL = add(F("head").t, mv(F("head").R, [0.8, 1.4, 2.4]));
  const sideLockLEnd = add(F("head").t, mv(F("head").R, [0.4, -2.5, 2.5]));
  sweep(sideLockL, sideLockLEnd, 1.05, 0.65, PART.hair, MAT.HAIR);

  // Tóc sau bồng bềnh
  const hairTop = add(F("head").t, mv(F("head").R, [-1.7, 1.2, 0]));
  const hairEnd = add(F("head").t, mv(F("head").R, [-4.3, -4.4, 0]));
  sweep(hairTop, hairEnd, 2.2, 1.15, PART.hair, MAT.HAIR);

  // Mắt Anime to sáng (2px gọn: trên sáng long lanh, dưới tròng mắt đậm + má hồng)
  const lookDir = mv(F("head").R, [1, 0, 0]);
  if (lookDir[2] > -0.1) {
    const irisCol = style.palette.crystal[2] || INK;
    const e1 = add(F("head").t, mv(F("head").R, [3.4, -0.4, 1.1]));
    const e2 = add(F("head").t, mv(F("head").R, [3.4, -0.4, -0.55]));
    for (const ep of [e1, e2]) {
      const wx = Math.round(ep[0]), wy = Math.round(ep[1]);
      plot((OY - wy) * BW + (OX + wx), ep[2] + 0.95, 1, PART.eye, MAT.DIRECT, WHITE_PX);
      plot((OY - (wy - 1)) * BW + (OX + wx), ep[2] + 0.95, 1, PART.eye, MAT.DIRECT, INK);
      plot((OY - (wy - 1)) * BW + (OX + wx - 1), ep[2] + 0.9, 1, PART.eye, MAT.DIRECT, irisCol);
    }
    // Má hồng anime
    const bl = add(F("head").t, mv(F("head").R, [3.1, -1.7, 1.35]));
    plot((OY - Math.round(bl[1])) * BW + (OX + Math.round(bl[0])), bl[2] + 0.85, 1, PART.face, MAT.DIRECT, BLUSH);
  }

  // Headgear (Mũ Phù Thủy / Nón Lá Bùa Chú)
  const hatType = style.hat || "witch";
  if (hatType === "witch") {
    const brimC = add(F("head").t, mv(F("head").R, [-0.1, 3.1, 0]));
    const hatR = mm(F("head").R, rotZ(9 * DEG));
    ellipsoid(brimC, hatR, [7.2, 0.85, 7.2], PART.hat, MAT.HAT);
    ellipsoid(add(brimC, mv(hatR, [0, 0.9, 0])), hatR, [3.6, 0.7, 3.6], PART.hat, MAT.TRIM);
    const c1 = add(brimC, mv(hatR, [0, 1.2, 0]));
    const c2 = add(brimC, mv(hatR, [-1.2, 5.4, 0]));
    const c3 = add(brimC, mv(hatR, [-3.8, 7.8, 0]));
    sweep(c1, c2, 3.1, 1.4, PART.hat, MAT.HAT);
    sweep(c2, c3, 1.4, 0.35, PART.hat, MAT.HAT);
  } else if (hatType === "nonla") {
    const brimC = add(F("head").t, mv(F("head").R, [0.1, 2.8, 0]));
    const hatR = mm(F("head").R, rotZ(4 * DEG));
    const tip = add(brimC, mv(hatR, [0, 4.8, 0]));
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      const ringC = add(brimC, mv(hatR, [0, u * 4.7, 0]));
      ellipsoid(ringC, hatR, [7.2 * (1 - u * 0.92), 0.55, 7.2 * (1 - u * 0.92)], PART.hat, MAT.STRAW);
    }
    sphere(tip, 0.5, PART.hat, MAT.TRIM);
    const tA = add(brimC, mv(hatR, [5.8, -0.3, 1.0]));
    const tB = add(brimC, mv(hatR, [6.2, -3.6, 1.2]));
    sweep(tA, tB, 0.55, 0.45, PART.hat, MAT.TALISMAN);
  }

  // Arms (áo choàng ống tay + bàn tay màu da)
  const arm = (A, sh, up, el, fo, ha) => {
    sphere(sh, 2.4, up, MAT.ROBE);
    sweep(sh, A.joint, 2.1, 1.65, up, MAT.ROBE);
    sphere(A.joint, 1.4, el, MAT.TRIM);
    sweep(A.joint, A.end, 1.65, 1.35, fo, MAT.ROBE, 0.15);
    sphere(A.end, 1.7, ha, MAT.SKIN);
  };
  arm(armN, sN, PART.upperN, PART.elbowN, PART.foreN, PART.handN);
  arm(armF, sF, PART.upperF, PART.elbowF, PART.foreF, PART.handF);

  // Legs (quần tối màu + ủng da)
  const leg = (L, hip, th, kn, sh, fo, nameFt) => {
    sweep(hip, L.joint, 3.0, 2.1, th, MAT.PANTS);
    sphere(L.joint, 1.8, kn, MAT.PANTS);
    sweep(L.joint, L.end, 2.1, 1.45, sh, MAT.BOOTS, 0.35);
    const R = F(nameFt).R, a = F(nameFt).t;
    sweep(add(a, mv(R, [-1.4, -0.6, 0])), add(a, mv(R, [4.5, -1.0, 0])), 1.65, 1.2, fo, MAT.BOOTS);
  };
  leg(legN, hipN, PART.thighN, PART.kneeN, PART.shinN, PART.footN, "footN");
  leg(legF, hipF, PART.thighF, PART.kneeF, PART.shinF, PART.footF, "footF");
}

function drawWeapon(S, style, timeSec) {
  const { armN, axis, side, q } = S;
  const H = armN.end;
  const n = cross(axis, side);
  const cryst = style.palette.crystal;
  const weaponType = q.weapon || "bambooStaff";

  const putStaff = (i, k, c, glow = 0) => {
    const x = H[0] + axis[0] * i + side[0] * k;
    const y = H[1] + axis[1] * i + side[1] * k;
    const z = H[2] + axis[2] * i + side[2] * k + n[2] * 0.2;
    if (y < 0 && !(q.air)) return;
    const wx = Math.round(x), wy = Math.round(y);
    plot((OY - wy) * BW + (OX + wx), z + 0.1, 2, PART.weapon, MAT.DIRECT, c, glow);
  };

  if (weaponType === "wand") {
    for (let i = -3; i <= 14; i += 0.45) {
      for (let k = -0.5; k <= 0.51; k += 0.45) putStaff(i, k, k > 0 ? STAFF_COL.woodD : STAFF_COL.wood);
    }
    for (let dx = -1.2; dx <= 1.2; dx += 0.5)
      for (let dy = -1.2; dy <= 1.2; dy += 0.5)
        if (dx * dx + dy * dy <= 1.4) putStaff(15 + dx, dy, cryst[1], cryst[2]);
    return;
  }

  const isRune = weaponType === "runeStaff";
  const cLight = isRune ? STAFF_COL.woodL : STAFF_COL.bambooL;
  const cMid = isRune ? STAFF_COL.wood : STAFF_COL.bamboo;
  const cDark = isRune ? STAFF_COL.woodD : STAFF_COL.bambooD;

  // Cán trượng dài (từ -14 đến +26 px quanh bàn tay)
  for (let i = -14; i <= 25; i += 0.42) {
    const isNode = !isRune && Math.abs((i + 100) % 7) < 0.7;
    for (let k = -0.75; k <= 0.76; k += 0.42) {
      putStaff(i, k, isNode ? STAFF_COL.goldD : k > 0.1 ? cDark : k < -0.2 ? cLight : cMid);
    }
  }
  // Vòng vàng / chấu ngọc & bùa đỏ
  if (isRune) {
    for (let k = -2.2; k <= 2.2; k += 0.42) putStaff(25.2, k, STAFF_COL.gold);
    for (let a = -1.1; a <= 1.1; a += 0.35) {
      putStaff(27.5 + Math.cos(a) * 2.4, Math.sin(a) * 2.6, STAFF_COL.gold);
    }
  } else {
    for (let k = -1.8; k <= 1.8; k += 0.42) putStaff(25.2, k, STAFF_COL.gold);
  }
  const sway = Math.sin(timeSec * 6) * 1.4;
  for (let j = 0; j < 5; j += 0.5) putStaff(23 - j * 0.4, 1.4 + j * 0.7 + sway * (j / 5), STAFF_COL.ribbon);

  // Viên ngọc ma pháp phát sáng ở đầu trượng
  const pulse = 0.75 + 0.25 * Math.sin(timeSec * 5);
  for (let dx = -2.3; dx <= 2.3; dx += 0.45) {
    for (let dy = -2.3; dy <= 2.3; dy += 0.45) {
      const d = isRune ? Math.abs(dx) + Math.abs(dy) * 0.9 : Math.hypot(dx, dy);
      if (d <= 2.3) {
        const col = d < 0.85 ? cryst[0] : d < 1.55 ? cryst[1] : cryst[2];
        putStaff(28 + dx, dy, col, pulse > 0.85 ? cryst[1] : cryst[2]);
      }
    }
  }
}

function finishMage(style) {
  const pal = style.palette;
  const MAT_RAMPS = {
    [MAT.ROBE]: pal.robe,
    [MAT.TRIM]: pal.trim,
    [MAT.SKIN]: SKIN,
    [MAT.PANTS]: PANTS,
    [MAT.BOOTS]: BOOTS,
    [MAT.HAIR]: pal.hair,
    [MAT.HAT]: pal.hat,
    [MAT.STRAW]: STRAW,
    [MAT.TALISMAN]: TALISMAN
  };

  const dim = (part) =>
    (part >= PART.upperF && part <= PART.handF) || (part >= PART.thighF && part <= PART.footF) ? 1 : 0;

  const toneOf = (v, part) => {
    let t = v > 0.72 ? 0 : v > 0.28 ? 1 : v > -0.02 ? 2 : 3;
    if (part === PART.face) return v > 0.25 ? 0 : 1; // Mặt anime sáng sạch, không bị bóng bùn tối
    return Math.min(3, t + dim(part));
  };

  for (const i of touched) {
    if (Mat[i] !== MAT.DIRECT) {
      const ramp = MAT_RAMPS[Mat[i]] || pal.robe;
      Col[i] = ramp[toneOf(Tone[i], Part[i])];
    }
  }

  // Seams & inner ink lines
  const marks = new Map();
  for (const i of touched) {
    for (const d of [1, BW]) {
      const j = i + d;
      if (Part[j] === 0 || Part[j] === Part[i]) continue;
      if (Part[i] === PART.face || Part[j] === PART.face) continue; // Giữ khuôn mặt anime mịn màng, không gạch viền cắt má
      const far = Zb[i] < Zb[j] ? i : j;
      const dz = Math.abs(Zb[i] - Zb[j]);
      const isDirect = Mat[i] === MAT.DIRECT || Mat[j] === MAT.DIRECT;
      if (isDirect && dz < 0.8) continue;
      if (isDirect || dz > 2.3) marks.set(far, INK);
      else if (!marks.has(far)) marks.set(far, SEAM);
    }
  }
  for (const [i, c] of marks) if (Part[i] !== PART.eye) Col[i] = c;

  // 1px clean outer ink outline
  const list = touched.slice();
  const ring = new Map();
  for (const i of list) {
    for (const d of [-1, 1, -BW, BW]) {
      const j = i + d;
      if (j >= 0 && j < BW * BH && Part[j] === 0 && !ring.has(j)) ring.set(j, i);
    }
  }

  const n = list.length + ring.size;
  const xs = new Int16Array(n);
  const ys = new Int16Array(n);
  const color = new Uint32Array(n);
  const light = new Uint32Array(n);
  let k = 0;

  for (const i of list) {
    xs[k] = (i % BW) - OX;
    ys[k] = ((i / BW) | 0) - OY;
    color[k] = Col[i];
    light[k] = LightCol[i];
    k++;
  }
  for (const [j] of ring) {
    xs[k] = (j % BW) - OX;
    ys[k] = ((j / BW) | 0) - OY;
    color[k] = INK;
    light[k] = 0;
    k++;
  }

  for (const i of list) { Part[i] = 0; LightCol[i] = 0; }
  touched.length = 0;
  return { n, xs, ys, color, light };
}

const RIG_CACHE = new Map();

function poseKey(pose, style, timeBucket) {
  let s = `${style.academyId}|${style.hat}|${pose.weapon || "bambooStaff"}|${timeBucket}|`;
  for (const k of Object.keys(pose).sort()) {
    const v = pose[k];
    if (v === undefined) continue;
    s += k + (typeof v === "number" ? Math.round(v * 16) : v) + ",";
  }
  return s;
}

export function renderMage(pose, style, timeSec = 0) {
  const tb = Math.floor(timeSec * 6) % 12;
  const key = poseKey(pose, style, tb);
  let cached = RIG_CACHE.get(key);
  if (cached) return cached;

  const S = solve(pose);
  clipBody = !pose.air;
  drawMageBody(S, style);
  clipBody = false;
  drawWeapon(S, style, timeSec);
  cached = finishMage(style);
  if (RIG_CACHE.size > 4000) RIG_CACHE.clear();
  RIG_CACHE.set(key, cached);
  return cached;
}

/** Tạo style cho nhân vật hoặc đệ tử / phân thân */
export function makeMageStyle(academyId = "hoa", hat = "witch", isDisciple = false) {
  const acad = ACADEMIES[academyId] || ACADEMIES.hoa;
  const raw = acad.palette;
  const toU32 = (arr) => arr.map(c => hex(c) >>> 0);
  if (isDisciple) {
    return {
      academyId: academyId + "_disc",
      hat: "nonla",
      palette: {
        robe: toU32(["#7be8a3", "#2db86c", "#167342", "#093820"]),
        trim: toU32(raw.trim),
        hair: toU32(raw.hair),
        hat: toU32(raw.hat),
        crystal: toU32(raw.crystal)
      }
    };
  }
  return {
    academyId,
    hat,
    palette: {
      robe: toU32(raw.robe),
      trim: toU32(raw.trim),
      hair: toU32(raw.hair),
      hat: toU32(raw.hat),
      crystal: toU32(raw.crystal)
    }
  };
}

/** Tạo hoạt ảnh 3D người thật theo trạng thái: idle / walk / attack / cast / dash / farm */
export function getMagePose(state, t, dir = 1, combo = 0, weapon = "bambooStaff") {
  const s = state || "idle";
  if (s === "walk") {
    const ph = t * 10;
    const sw = Math.sin(ph), cw = Math.cos(ph);
    return {
      weapon,
      crouch: 1.5 + Math.abs(cw) * 1.4,
      lean: 10,
      fx: -2 + sw * 7,
      fy: -14 - cw * 2,
      bx: 4 - sw * 7,
      by: -15 + cw * 2,
      ffx: sw * 7.5,
      ffy: 2.5 + Math.max(0, cw) * 4.5,
      fbx: -sw * 7.5,
      fby: 2.5 + Math.max(0, -cw) * 4.5,
      toeF: cw > 0.3,
      toeB: -cw > 0.3,
      sa: -1.1 + sw * 0.25
    };
  }
  if (s === "attack") {
    const u = Math.min(1, t / 0.35);
    if (u < 0.3) {
      // Wind-up
      return { weapon, crouch: 3, lean: -8, fx: -9, fy: -28, bx: 7, by: -20, ffx: 5, ffy: 3, fbx: -6, fby: 3, sa: -2.4 };
    }
    if (u < 0.7) {
      // Swing forward
      const k = combo % 2 === 0 ? 0.25 : -0.35;
      return { weapon, crouch: 4.5, lean: 14, fx: 14, fy: -20, bx: -4, by: -17, ffx: 9, ffy: 3.5, fbx: -8, fby: 3, sa: k };
    }
    // Recover
    return { weapon, crouch: 2, lean: 4, fx: 8, fy: -18, bx: 4, by: -16, ffx: 5, ffy: 3, fbx: -5, fby: 3, sa: -0.4 };
  }
  if (s === "cast") {
    const bob = Math.sin(t * 14) * 1.2;
    return {
      weapon,
      crouch: 2,
      lean: -4,
      fx: -7,
      fy: -31 + bob,
      bx: 11,
      by: -27 - bob,
      ffx: 5,
      ffy: 3.5,
      fbx: -6,
      fby: 3.5,
      turn: 0.9,
      sa: -1.55
    };
  }
  if (s === "jump") {
    return {
      weapon,
      air: true,
      crouch: 2,
      lean: 6,
      fx: -4,
      fy: -24,
      bx: 7,
      by: -22,
      ffx: 4,
      ffy: 8,
      fbx: -5,
      fby: 5,
      toeF: true,
      toeB: true,
      sa: -1.35
    };
  }
  if (s === "fly") {
    const hover = Math.sin(t * 7) * 1.4;
    return {
      weapon,
      air: true,
      crouch: 1,
      lean: 16,
      fx: -7,
      fy: -17 + hover,
      bx: 6,
      by: -19 - hover,
      ffx: -2,
      ffy: 5 + hover * 0.5,
      fbx: -7,
      fby: 7 - hover * 0.5,
      toeF: true,
      toeB: true,
      sa: -2.25
    };
  }
  if (s === "dash") {
    return {
      weapon,
      crouch: 6,
      lean: 24,
      fx: -10,
      fy: -16,
      bx: -8,
      by: -19,
      ffx: 10,
      ffy: 6,
      fbx: -10,
      fby: 4,
      sa: -2.6,
      air: true
    };
  }
  if (s === "farm") {
    const dig = Math.sin(t * 9) * 3;
    return {
      weapon,
      crouch: 7,
      lean: 22,
      fx: 9,
      fy: -9 + dig,
      bx: 7,
      by: -11 + dig * 0.6,
      ffx: 5,
      ffy: 3,
      fbx: -6,
      fby: 3,
      sa: 0.65
    };
  }
  // Idle breathing
  const br = Math.sin(t * 2.8);
  return {
    weapon,
    crouch: br * 0.6,
    lean: 1,
    fx: -2,
    fy: -15 - br * 0.7,
    bx: 5,
    by: -16 - br * 0.5,
    ffx: -2.5,
    ffy: 3.5,
    fbx: 3.5,
    fby: 3.5,
    sa: -1.18 + br * 0.05
  };
}

/** Vẽ trực tiếp PixelFX Humanoid Mage lên Frame của PixelFX */
export function drawMageToFrame(frame, wx, wy, pose, style, opts = {}) {
  const { flip = false, alpha = 1, flashColor = 0, flashAmt = 0, upgradeLv = 0, timeSec = 0, scaleMul = 1 } = opts;
  const r = renderMage(pose, style, timeSec);
  const fxSign = flip ? -1 : 1;
  const W = frame.w, H = frame.h, ox = frame.ox | 0, oy = frame.oy | 0;

  const putPx = (sx, sy, col, glow) => {
    const px = sx - ox, py = sy - oy;
    if (px < 0 || py < 0 || px >= W || py >= H) return;
    const idx = py * W + px;
    if (alpha < 1) {
      // Ordered 4x4 Bayer dither
      const bayer = ((sy & 3) << 2) | (sx & 3);
      if (alpha * 16 <= bayer) return;
    }
    if (flashAmt > 0 && flashColor) {
      const r0 = col & 255, g0 = (col >>> 8) & 255, b0 = (col >>> 16) & 255;
      const r1 = flashColor & 255, g1 = (flashColor >>> 8) & 255, b1 = (flashColor >>> 16) & 255;
      col = rgb(r0 + (r1 - r0) * flashAmt, g0 + (g1 - g0) * flashAmt, b0 + (b1 - b0) * flashAmt);
    }
    frame.color[idx] = col;
    if (glow) {
      const d = frame.light[idx];
      const rr = Math.min(255, (d & 255) + (glow & 255)) | 0;
      const gg = Math.min(255, ((d >>> 8) & 255) + ((glow >>> 8) & 255)) | 0;
      const bb = Math.min(255, ((d >>> 16) & 255) + ((glow >>> 16) & 255)) | 0;
      frame.light[idx] = (255 << 24) | (bb << 16) | (gg << 8) | rr;
    }
  };

  // Hào quang Cường Hóa +6 / +9 / +12 / +15 Cánh Ma Pháp sau lưng
  if (upgradeLv >= 6) {
    const auraCol = upgradeLv >= 12 ? (hex("#ffd84a") >>> 0) : upgradeLv >= 9 ? (hex("#c684ff") >>> 0) : (hex("#48e5ff") >>> 0);
    if (upgradeLv >= 15) {
      // Đôi cánh ma pháp PixelFX xòe sau lưng (chỉ vẽ phần ngoài cơ thể)
      const flap = Math.sin(timeSec * 5) * 1.6;
      for (let side = -1; side <= 1; side += 2) {
        for (let t = 4; t <= 16; t++) {
          const u = (t - 4) / 12;
          const kx = Math.round(wx + (side * t * 0.95 - 3) * fxSign);
          const ky = Math.round(wy - 26 - u * 11 + flap * u);
          putPx(kx, ky, auraCol, auraCol);
          putPx(kx, ky + 3, auraCol, 0);
        }
      }
    }
    // Hạt linh khí bay lên quanh nhân vật
    for (let i = 0; i < (upgradeLv >= 12 ? 8 : 5); i++) {
      const ph = (timeSec * 1.3 + i * 0.37) % 1;
      const ax = Math.round(wx + Math.sin(ph * 6.28 + i) * 11);
      const ay = Math.round(wy - ph * 38);
      putPx(ax, ay, auraCol, auraCol);
    }
  }

  for (let i = 0; i < r.n; i++) {
    const sx = Math.round(wx + r.xs[i] * fxSign * scaleMul);
    const sy = Math.round(wy + r.ys[i] * scaleMul);
    const px = sx - ox, py = sy - oy;
    if (px >= 0 && py >= 0 && px < W && py < H && !r.light[i]) {
      frame.light[py * W + px] = 0; // Thân người che khuất ánh sáng cánh phía sau
    }
    putPx(sx, sy, r.color[i], r.light[i]);
  }
}
