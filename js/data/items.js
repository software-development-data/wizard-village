// Dữ liệu Học Viện, Linh Thảo, Pet A/S/SSR, Thú Cưỡi, Trang Bị, Ngọc Linh & Chợ Phù Thủy

export const ACADEMIES = {
  hoa: {
    id: "hoa",
    name: "Hỏa Phù Lục",
    desc: "Tinh thông hỏa thuật & bùa nổ, sát thương phép bùng nổ mạnh mẽ.",
    bonus: { INT: 4, STR: 2 },
    palette: {
      robe: ["#ffb088", "#e63b2e", "#9e1c20", "#540c14"],
      trim: ["#fff0a6", "#f0b424", "#a86c10", "#593408"],
      hair: ["#3a221c", "#261412", "#14090a", "#090406"],
      hat: ["#c42b2b", "#8a1820", "#4d0b14", "#29050a"],
      crystal: ["#ffffff", "#ffd866", "#ff6a2b", "#c41e1e"]
    }
  },
  thuy: {
    id: "thuy",
    name: "Thủy Ấn Sư",
    desc: "Khống chế băng thủy & hồi phục linh lực, bền bỉ giao tranh dài hơi.",
    bonus: { SPI: 4, VIT: 2 },
    palette: {
      robe: ["#9ce8ff", "#2e8ce6", "#18509e", "#0b2654"],
      trim: ["#ffffff", "#a8dcff", "#5c92c4", "#2e5278"],
      hair: ["#283b66", "#1a2647", "#10162b", "#080b17"],
      hat: ["#256bc4", "#174285", "#0c2452", "#06122b"],
      crystal: ["#ffffff", "#b4f4ff", "#38b6ff", "#1560bd"]
    }
  },
  loi: {
    id: "loi",
    name: "Lôi Pháp Giả",
    desc: "Tốc độ thi triển & chí mạng cực cao, triệu hồi thiên lôi liên hoàn.",
    bonus: { AGI: 4, INT: 2 },
    palette: {
      robe: ["#e4a8ff", "#9b42e6", "#5c1e9e", "#2d0b54"],
      trim: ["#fff8b8", "#ffd447", "#b58112", "#5e3e08"],
      hair: ["#dad4eb", "#a49bc2", "#6c638c", "#3b3552"],
      hat: ["#7430b8", "#4c1a82", "#2b0c52", "#150529"],
      crystal: ["#ffffff", "#f5b8ff", "#b84aff", "#6818b8"]
    }
  }
};

export const HERBS = {
  huyet_nguyet: {
    id: "huyet_nguyet",
    name: "Linh Thảo Huyết Nguyệt",
    seedCost: 250,
    growSec: 36,
    sellGold: 1150,
    sellDiamond: 2,
    hpRestore: 600,
    color: ["#ff4d6d", "#c9184a", "#800f2f"],
    desc: "Thảo dược ánh trăng đỏ, bán giá cao hoặc luyện đan tăng công kích."
  },
  nam_tim: {
    id: "nam_tim",
    name: "Nấm Tím Cổ Ngữ",
    seedCost: 420,
    growSec: 52,
    sellGold: 1950,
    sellDiamond: 4,
    mpRestore: 450,
    color: ["#e0aaff", "#9d4edd", "#5a189a"],
    desc: "Hấp thụ linh khí cổ ngữ, hồi phục MP dồi dào và rất được săn đón ở Chợ."
  },
  hoa_bang: {
    id: "hoa_bang",
    name: "Hoa Băng Tinh Thể",
    seedCost: 680,
    growSec: 72,
    sellGold: 3200,
    sellDiamond: 7,
    expBonus: 180,
    color: ["#caf0f8", "#48cae4", "#0077b6"],
    desc: "Bông hoa kết tinh từ sương lạnh vùng cao, dùng chế bùa & bán sinh lời lớn."
  }
};

export const FARM_STEP_NAMES = [
  "0. Đất Hoang",
  "1. Đã Xới Đất Phép",
  "2. Đã Gieo Hạt",
  "3. Đang Tưới & Bón Phân",
  "4. Phát Sinh Sâu Bọ / Bọ Lửa!",
  "5. Đang Sinh Trưởng Sạch Sâu",
  "6. Chín Mọng — Sẵn Sàng Thu Hoạch!",
  "7. Héo Úa (Quá Hạn 24h)"
];

export const PETS_CATALOG = [
  // Tier A
  { id: "meo_den", name: "Mèo Đen Tiên Tri", tier: "A", fx: "wisp", color: "#a855f7", goldBonus: 0.15, mpRegen: 4, atkPct: 0.18, desc: "+15% Vàng rơi & hồi MP." },
  { id: "coc_vang", name: "Cóc Vàng Ngậm Tiền", tier: "A", fx: "slime", color: "#facc15", defBonus: 0.18, goldBonus: 0.20, atkPct: 0.15, desc: "+18% Phòng Thủ & +20% Vàng." },
  { id: "doi_tinh", name: "Dơi Tinh Thể", tier: "A", fx: "bat", color: "#38bdf8", critBonus: 0.08, atkPct: 0.22, desc: "+8% Chí Mạng & hỗ trợ đánh tầm xa." },
  { id: "linh_cau", name: "Linh Cẩu Canh Trườn", tier: "A", fx: "ghost", color: "#fb923c", farmGuard: true, atkPct: 0.24, desc: "Canh giữ Vườn Linh Thảo & cắn trộm." },
  // Tier S
  { id: "tieu_long", name: "Tiểu Long Tinh Thể", tier: "S", fx: "wisp", color: "#22d3ee", critBonus: 0.15, atkBonus: 0.22, atkPct: 0.42, desc: "Phun cầu năng lượng, +15% Chí Mạng, +22% Sát Thương." },
  { id: "ho_ly_tinh", name: "Hồ Ly Chín Đuôi", tier: "S", fx: "ghost", color: "#f472b6", mpRegen: 12, spellBonus: 0.25, atkPct: 0.45, desc: "+25% Sát Thương Phép & hồi MP liên tục." },
  // Tier SSR
  { id: "phuong_hoang", name: "Phượng Hoàng Lửa", tier: "SSR", fx: "spirit-flame", color: "#ff6b2b", atkBonus: 0.40, reviveOnce: true, farmGuard: true, atkPct: 0.78, desc: "Hồi sinh 1 lần mỗi bản đồ, +40% Công & bảo vệ nông trại!" },
  { id: "co_long", name: "Cổ Long Thần Thoại", tier: "SSR", fx: "arcane-orb", color: "#ffd84a", atkBonus: 0.45, allStatsPct: 0.25, farmGuard: true, atkPct: 0.85, desc: "Hào quang Cổ Long: +45% Công, +25% toàn chỉ số & tự đánh + giữ vườn!" }
];

export const MOUNTS = [
  { id: "none", name: "Đi Bộ", domain: "Tự do", speedBonus: 0, costGold: 0, desc: "Di chuyển bằng hai chân." },
  { id: "su_tu", name: "Sư Tử Lửa Hoàng Kim", domain: "Mặt Đất", speedBonus: 0.45, costGold: 2500, desc: "[Mặt Đất] +45% Tốc Độ, bờm lửa uy mãnh càn quét địa hình." },
  { id: "dai_bang", name: "Đại Bàng Bão Tố", domain: "Trên Không", speedBonus: 0.65, costGold: 12000, desc: "[Trên Không] +65% Tốc Độ bay lượn, sải cánh thống lĩnh bầu trời." },
  { id: "ca_map", name: "Cá Mập Sóng Thần", domain: "Đại Dương", speedBonus: 0.80, costGold: 28000, desc: "[Đại Dương] +80% Tốc Độ lướt trên ngọn sóng xanh hung mãnh." },
  { id: "ca_voi", name: "Cá Voi Lam Huyền Thoại", domain: "Đại Dương", speedBonus: 0.95, costGold: 65000, desc: "[Đại Dương] +95% Tốc Độ, linh thú biển khơi phun trào linh thủy." },
  { id: "rong_xanh", name: "Rồng Thiêng Đại Việt", domain: "Thần Thoại", speedBonus: 1.25, costGold: 130000, desc: "[Thần Thoại] +125% Tốc Độ & hào quang rồng thiêng rực sáng." }
];

export const EQUIP_SLOTS = [
  { id: "staff", name: "Hộ Thủ Linh Quyền", stat: "atk", base: 18 },
  { id: "robe", name: "Áo Choàng", stat: "def", base: 12 },
  { id: "hat", name: "Băng Võ Sĩ", stat: "maxHp", base: 140 },
  { id: "ring", name: "Nhẫn Cổ Ngữ", stat: "maxMp", base: 90 }
];

export const DRAGON_JEWELS = [
  "Ngọc Linh 1★ (Thăng Long)",
  "Ngọc Linh 2★ (Hạ Long)",
  "Ngọc Linh 3★ (Bản Giốc)",
  "Ngọc Linh 4★ (Hồng Lĩnh)",
  "Ngọc Linh 5★ (Chư Đăng Ya)",
  "Ngọc Linh 6★ (Bà Đen)",
  "Ngọc Linh 7★ (Sông Hậu)"
];

export const MARKET_TAX = {
  gold: 0.05,    // Thuế 5% trên giao dịch Vàng
  diamond: 0.02  // Thuế 2% trên giao dịch Kim Cương / Linh Thạch
};

export const MARKET_ITEMS_BASE = [
  { id: "stone_1", name: "Đá Cường Hóa Linh Thạch", currency: "gold", basePrice: 650, type: "stone", amount: 1, desc: "Nguyên liệu đập đồ Lò Rèn +0 → +15." },
  { id: "egg_pet_a", name: "Trứng Pet Huyền Bí (Tier A)", currency: "gold", basePrice: 4800, type: "petEgg", amount: 1, desc: "Nở ngẫu nhiên 1 Pet Tier A để luyện hoặc Trùng Ôn." },
  { id: "seed_hy", name: "Hạt Linh Thảo Huyết Nguyệt", currency: "gold", basePrice: 240, type: "seed", seedId: "huyet_nguyet", amount: 1, desc: "Gieo trồng trong Vườn Linh Thảo 8 bước." },
  { id: "seed_nt", name: "Hạt Nấm Tím Cổ Ngữ", currency: "gold", basePrice: 410, type: "seed", seedId: "nam_tim", amount: 1, desc: "Nấm quý giá trị kinh tế cao." },
  { id: "seed_hb", name: "Hạt Hoa Băng Tinh Thể", currency: "diamond", basePrice: 3, type: "seed", seedId: "hoa_bang", amount: 1, desc: "Hoa băng hiếm, giao dịch bằng Kim Cương (thuế 2%)." },
  { id: "stone_pack", name: "Túi 10 Đá Linh Thạch Cao Cấp", currency: "diamond", basePrice: 8, type: "stone", amount: 10, desc: "Đập Pháp Khí mốc +9 trở lên." },
  { id: "jewel_chest", name: "Mảnh Ngọc Linh Cổ Ngữ", currency: "diamond", basePrice: 25, type: "jewel", amount: 1, desc: "Nhận ngay 1 viên Ngọc Linh Việt còn thiếu." }
];
