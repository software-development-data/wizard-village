import { provinceVisual, destinationPoint } from "./provinceVisuals.js";
// 34 Đại Linh Tỉnh Việt Nam chia theo 6 Vùng Linh Mạch (Level 1 - 120)

export const REGIONS = [
  { id: 1, name: "1. Bắc Bộ Tổ Đình", levelRange: "Lv 1–20", color: "#4ade80", ground: ["#1f3a24", "#2b5230", "#3a6b3b", "#142618"], sky: ["#0c1026", "#161d40", "#222c5c"] },
  { id: 2, name: "2. Việt Bắc - Tây Bắc", levelRange: "Lv 21–40", color: "#38bdf8", ground: ["#1e323b", "#284552", "#355d6e", "#122026"], sky: ["#0a1224", "#152542", "#203960"] },
  { id: 3, name: "3. Bắc Trung Bộ", levelRange: "Lv 41–55", color: "#fbbf24", ground: ["#382b24", "#4d3a2f", "#664d3e", "#221a16"], sky: ["#160e20", "#281938", "#3d2552"] },
  { id: 4, name: "4. Duyên Hải & Tây Nguyên", levelRange: "Lv 56–75", color: "#fb7185", ground: ["#3d211f", "#542d29", "#703c36", "#241312"], sky: ["#1e0d18", "#361628", "#52213b"] },
  { id: 5, name: "5. Đông Nam Bộ Ma Pháp", levelRange: "Lv 76–95", color: "#c084fc", ground: ["#231d3b", "#312854", "#443873", "#151124"], sky: ["#0b091c", "#181338", "#261f54"] },
  { id: 6, name: "6. Tây Nam Bộ Sông Nước", levelRange: "Lv 96–120", color: "#2dd4bf", ground: ["#173330", "#204742", "#2c615a", "#0d1f1d"], sky: ["#071821", "#0f2d3b", "#194557"] },
];

export const PROVINCES = [
  // === 1. BẮC BỘ TỔ ĐÌNH (6) ===
  {
    id: "hanoi", name: "Hà Nội (Làng Phù Thủy)", regionId: 1, minLevel: 1, x: 46, y: 20,
    landmark: "Làng Hương Tích  -  Hồ Hoàn Kiếm Linh Mạch",
    neighbors: ["bacninh", "haiphong", "hungyen", "phutho", "ninhbinh"],
    monsters: [{ name: "Ma Rơm Tập Sự", fx: "slime", hp: 70, atk: 7, exp: 28, gold: 18 }, { name: "Bù Nhìn Bí Ngô", fx: "ghost", hp: 110, atk: 11, exp: 42, gold: 28 }],
    boss: { name: "Cóc Tinh Đầm Sen", fx: "slime", hp: 520, atk: 24, exp: 260, gold: 220, jewel: 0 }
  },
  {
    id: "haiphong", name: "Hải Phòng - Hải Dương", regionId: 1, minLevel: 5, x: 56, y: 21,
    landmark: "Đại Cảng Pháp Thuật  -  Đảo Cát Bà",
    neighbors: ["hanoi", "bacninh", "hungyen", "quangninh"],
    monsters: [{ name: "Thủy Quỷ Cảng Cổ", fx: "jellyfish", hp: 145, atk: 14, exp: 55, gold: 36 }, { name: "Dơi Đêm Bến Cảng", fx: "bat", hp: 130, atk: 16, exp: 50, gold: 34 }],
    boss: { name: "Thuyền Trưởng Hồn Ma", fx: "flying-skull", hp: 850, atk: 34, exp: 420, gold: 340 }
  },
  {
    id: "bacninh", name: "Bắc Ninh - Bắc Giang", regionId: 1, minLevel: 8, x: 51, y: 17,
    landmark: "Kinh Bắc Cổ Tự  -  Rừng Trúc Bùa Chú",
    neighbors: ["hanoi", "haiphong", "quangninh", "thainguyen", "langson"],
    monsters: [{ name: "Yêu Nhện Rừng Trúc", fx: "eyeball", hp: 200, atk: 19, exp: 75, gold: 48 }, { name: "Đom Đóm Ma Trơi", fx: "wisp", hp: 180, atk: 21, exp: 70, gold: 45 }],
    boss: { name: "Hồ Ly Kinh Bắc", fx: "ghost", hp: 1200, atk: 44, exp: 600, gold: 480 }
  },
  {
    id: "hungyen", name: "Hưng Yên - Thái Bình", regionId: 1, minLevel: 12, x: 53, y: 24,
    landmark: "Phố Hiến Đèn Lồng  -  Cánh Đồng Linh Thảo",
    neighbors: ["hanoi", "haiphong", "ninhbinh"],
    monsters: [{ name: "Bọ Lửa Đồng Chiêm", fx: "wisp", hp: 260, atk: 24, exp: 105, gold: 65 }, { name: "Ma Rơm Cuồng Nộ", fx: "slime", hp: 290, atk: 26, exp: 115, gold: 70 }],
    boss: { name: "Trâu Sắt Phố Hiến", fx: "flying-skull", hp: 1750, atk: 55, exp: 900, gold: 650 }
  },
  {
    id: "quangninh", name: "Quảng Ninh", regionId: 1, minLevel: 15, x: 64, y: 18,
    landmark: "Vịnh Hạ Long Huyền Ảo  -  Đỉnh Yên Tử",
    neighbors: ["haiphong", "bacninh", "langson"],
    monsters: [{ name: "Rồng Đá Vịnh Cổ", fx: "flying-skull", hp: 360, atk: 32, exp: 145, gold: 88 }, { name: "Hồn Ma Thủy Triều", fx: "ghost", hp: 330, atk: 30, exp: 135, gold: 82 }],
    boss: { name: "Giao Long Hạ Long", fx: "flying-skull", hp: 2400, atk: 68, exp: 1350, gold: 950, jewel: 1 }
  },
  {
    id: "ninhbinh", name: "Ninh Bình - Hà Nam - Nam Định", regionId: 1, minLevel: 18, x: 47, y: 27,
    landmark: "Tràng An Thạch Động  -  Rừng Cúc Phương",
    neighbors: ["hanoi", "hungyen", "phutho", "thanhhoa"],
    monsters: [{ name: "Độc Nấm Tinh", fx: "slime", hp: 450, atk: 38, exp: 190, gold: 110 }, { name: "Dơi Hang Động", fx: "bat", hp: 410, atk: 40, exp: 180, gold: 105 }],
    boss: { name: "Trưởng Lão Nấm Độc", fx: "eyeball", hp: 3200, atk: 82, exp: 1800, gold: 1200 }
  },

  // === 2. VIỆT BẮC - TÂY BẮC (9) ===
  {
    id: "phutho", name: "Phú Thọ - Vĩnh Phúc - Hòa Bình", regionId: 2, minLevel: 21, x: 39, y: 19,
    landmark: "Đền Hùng Tổ Mạch  -  Hồ Hòa Bình",
    neighbors: ["hanoi", "ninhbinh", "thainguyen", "tuyenquang", "sonla", "thanhhoa"],
    monsters: [{ name: "Sơn Tinh Hắc Ám", fx: "ghost", hp: 580, atk: 46, exp: 250, gold: 140 }, { name: "Rắn Đá Rừng Già", fx: "snake", hp: 540, atk: 48, exp: 240, gold: 135 }],
    boss: { name: "Chằn Tinh Đồi Tổ", fx: "flying-skull", hp: 4400, atk: 98, exp: 2600, gold: 1650 }
  },
  {
    id: "thainguyen", name: "Thái Nguyên - Bắc Kạn", regionId: 2, minLevel: 24, x: 48, y: 12,
    landmark: "Hồ Ba Bể Linh Tuyền  -  Rừng Chè Cổ",
    neighbors: ["bacninh", "phutho", "tuyenquang", "caobang", "langson"],
    monsters: [{ name: "Linh Hồn Hồ Ba Bể", fx: "wisp", hp: 720, atk: 54, exp: 310, gold: 170 }, { name: "Ma Nhãn Rừng Sâu", fx: "eyeball", hp: 690, atk: 56, exp: 300, gold: 165 }],
    boss: { name: "Thủy Quái Ba Bể", fx: "jellyfish", hp: 5800, atk: 115, exp: 3400, gold: 2100 }
  },
  {
    id: "tuyenquang", name: "Tuyên Quang - Hà Giang", regionId: 2, minLevel: 27, x: 40, y: 8,
    landmark: "Cao Nguyên Đá Đồng Văn  -  Cổng Trời",
    neighbors: ["phutho", "thainguyen", "caobang", "laocai"],
    monsters: [{ name: "Khỉ Đá Đỉnh Mây", fx: "flying-skull", hp: 880, atk: 64, exp: 390, gold: 210 }, { name: "Bướm Độc Thung Lũng", fx: "butterfly", hp: 820, atk: 62, exp: 365, gold: 195 }],
    boss: { name: "Thạch Quỷ Đồng Văn", fx: "eyeball", hp: 7500, atk: 135, exp: 4500, gold: 2600 }
  },
  {
    id: "langson", name: "Lạng Sơn", regionId: 2, minLevel: 30, x: 58, y: 12,
    landmark: "Ải Chi Lăng  -  Động Tam Thanh",
    neighbors: ["bacninh", "quangninh", "thainguyen", "caobang"],
    monsters: [{ name: "Quỷ Biên Ải", fx: "ghost", hp: 1050, atk: 74, exp: 480, gold: 250 }, { name: "Dơi Huyết Động", fx: "bat", hp: 980, atk: 76, exp: 460, gold: 240 }],
    boss: { name: "Ma Tướng Chi Lăng", fx: "flying-skull", hp: 9400, atk: 155, exp: 5800, gold: 3200 }
  },
  {
    id: "caobang", name: "Cao Bằng", regionId: 2, minLevel: 32, x: 50, y: 6,
    landmark: "Thác Bản Giốc  -  Hang Pác Bó",
    neighbors: ["thainguyen", "tuyenquang", "langson"],
    monsters: [{ name: "Tinh Linh Thác Bạc", fx: "jellyfish", hp: 1250, atk: 84, exp: 570, gold: 290 }, { name: "Ngạ Quỷ Vách Đá", fx: "flying-skull", hp: 1320, atk: 88, exp: 600, gold: 310 }],
    boss: { name: "Bạch Long Bản Giốc", fx: "wisp", hp: 11500, atk: 175, exp: 7000, gold: 3800, jewel: 2 }
  },
  {
    id: "laocai", name: "Lào Cai - Yên Bái", regionId: 2, minLevel: 34, x: 31, y: 9,
    landmark: "Đỉnh Fansipan  -  Ruộng Bậc Thang Mù Cang Chải",
    neighbors: ["tuyenquang", "laichau", "sonla"],
    monsters: [{ name: "Băng Tinh Đỉnh Mây", fx: "wisp", hp: 1520, atk: 96, exp: 700, gold: 340 }, { name: "Ác Linh Tuyết Sơn", fx: "ghost", hp: 1600, atk: 102, exp: 740, gold: 360 }],
    boss: { name: "Đại Ma Thần Fansipan", fx: "flying-skull", hp: 14500, atk: 200, exp: 8800, gold: 4500 }
  },
  {
    id: "sonla", name: "Sơn La", regionId: 2, minLevel: 36, x: 28, y: 18,
    landmark: "Cao Nguyên Mộc Châu  -  Rừng Mơ Tuyết",
    neighbors: ["phutho", "laocai", "dienbien", "thanhhoa"],
    monsters: [{ name: "Mộc Tinh Mộc Châu", fx: "slime", hp: 1800, atk: 112, exp: 840, gold: 400 }, { name: "Dạ Xoa Sương Mù", fx: "bat", hp: 1750, atk: 115, exp: 820, gold: 390 }],
    boss: { name: "Bạch Hổ Cao Nguyên", fx: "eyeball", hp: 17500, atk: 225, exp: 10500, gold: 5200 }
  },
  {
    id: "dienbien", name: "Điện Biên", regionId: 2, minLevel: 38, x: 20, y: 14,
    landmark: "Cánh Đồng Mường Thanh  -  Đèo Pha Đin",
    neighbors: ["sonla", "laichau"],
    monsters: [{ name: "Chiến Hồn Pha Đin", fx: "ghost", hp: 2100, atk: 128, exp: 990, gold: 460 }, { name: "Hỏa Diệm Quái", fx: "wisp", hp: 2050, atk: 132, exp: 970, gold: 450 }],
    boss: { name: "Tướng Quân Bất Tử", fx: "flying-skull", hp: 21000, atk: 255, exp: 12800, gold: 6000 }
  },
  {
    id: "laichau", name: "Lai Châu", regionId: 2, minLevel: 40, x: 23, y: 7,
    landmark: "Đỉnh Pu Si Lung  -  Đèo Ô Quy Hồ",
    neighbors: ["laocai", "dienbien"],
    monsters: [{ name: "Phong Linh Ô Quy Hồ", fx: "wisp", hp: 2450, atk: 145, exp: 1180, gold: 520 }, { name: "Xà Vương Đỉnh Núi", fx: "snake", hp: 2500, atk: 150, exp: 1220, gold: 540 }],
    boss: { name: "Phong Ma Vương", fx: "eyeball", hp: 25000, atk: 285, exp: 15500, gold: 7000 }
  },

  // === 3. BẮC TRUNG BỘ (5) ===
  {
    id: "thanhhoa", name: "Thanh Hóa", regionId: 3, minLevel: 41, x: 43, y: 31,
    landmark: "Thành Nhà Hồ  -  Suối Cá Thần Cẩm Lương",
    neighbors: ["ninhbinh", "phutho", "sonla", "nghean"],
    monsters: [{ name: "Binh Đoàn Đất Nung", fx: "slime", hp: 2800, atk: 160, exp: 1350, gold: 590 }, { name: "Hồn Đá Thành Cổ", fx: "eyeball", hp: 2950, atk: 165, exp: 1420, gold: 620 }],
    boss: { name: "Thạch Tướng Lam Kinh", fx: "flying-skull", hp: 29000, atk: 315, exp: 18500, gold: 8000 }
  },
  {
    id: "nghean", name: "Nghệ An", regionId: 3, minLevel: 44, x: 40, y: 38,
    landmark: "Đỉnh Pù Mát  -  Đồi Chè Thanh Chương",
    neighbors: ["thanhhoa", "hatinh"],
    monsters: [{ name: "Yêu Lang Pù Mát", fx: "bat", hp: 3400, atk: 188, exp: 1680, gold: 700 }, { name: "Ma Trơi Đồi Gió", fx: "wisp", hp: 3300, atk: 182, exp: 1620, gold: 680 }],
    boss: { name: "Hắc Báo Đại Ngàn", fx: "ghost", hp: 35000, atk: 360, exp: 23000, gold: 9500 }
  },
  {
    id: "hatinh", name: "Hà Tĩnh", regionId: 3, minLevel: 47, x: 46, y: 43,
    landmark: "Núi Hồng Lĩnh  -  Hồ Kẻ Gỗ",
    neighbors: ["nghean", "quangtri"],
    monsters: [{ name: "Hỏa Hồ Hồng Lĩnh", fx: "wisp", hp: 4100, atk: 215, exp: 2050, gold: 820 }, { name: "Lệ Quỷ Kẻ Gỗ", fx: "ghost", hp: 4200, atk: 220, exp: 2100, gold: 850 }],
    boss: { name: "Phượng Hoàng Hắc Ám", fx: "flying-skull", hp: 43000, atk: 410, exp: 28500, gold: 11000, jewel: 3 }
  },
  {
    id: "quangtri", name: "Quảng Trị - Quảng Bình", regionId: 3, minLevel: 50, x: 52, y: 49,
    landmark: "Hang Sơn Đoòng  -  Thành Cổ Quảng Trị",
    neighbors: ["hatinh", "hue"],
    monsters: [{ name: "Dơi Khổng Lồ Sơn Đoòng", fx: "bat", hp: 5000, atk: 250, exp: 2550, gold: 980 }, { name: "Nhũ Thạch Tinh", fx: "eyeball", hp: 5200, atk: 258, exp: 2650, gold: 1020 }],
    boss: { name: "Hắc Long Sơn Đoòng", fx: "flying-skull", hp: 54000, atk: 470, exp: 36000, gold: 13500 }
  },
  {
    id: "hue", name: "TP. Huế", regionId: 3, minLevel: 53, x: 59, y: 54,
    landmark: "Cố Đô Hoàng Thành  -  Sông Hương Huyền Bí",
    neighbors: ["quangtri", "danang"],
    monsters: [{ name: "Ma Trơi Hoàng Thành", fx: "wisp", hp: 6000, atk: 290, exp: 3100, gold: 1150 }, { name: "Cấm Vệ Hồn Ma", fx: "ghost", hp: 6300, atk: 300, exp: 3250, gold: 1200 }],
    boss: { name: "Hoàng Đế Bóng Đêm", fx: "flying-skull", hp: 66000, atk: 540, exp: 45000, gold: 16500 }
  },

  // === 4. DUYÊN HẢI & TÂY NGUYÊN (6) ===
  {
    id: "danang", name: "Đà Nẵng - Quảng Nam", regionId: 4, minLevel: 56, x: 66, y: 59,
    landmark: "Thư Viện Ngũ Hành Sơn  -  Phố Cổ Hội An",
    neighbors: ["hue", "quangngai"],
    monsters: [{ name: "Thạch Hầu Ngũ Hành", fx: "slime", hp: 7400, atk: 340, exp: 3900, gold: 1400 }, { name: "Đèn Lồng Yêu Quái", fx: "wisp", hp: 7200, atk: 335, exp: 3800, gold: 1360 }],
    boss: { name: "Kỳ Lân Ngũ Hành", fx: "eyeball", hp: 82000, atk: 620, exp: 56000, gold: 20000 }
  },
  {
    id: "quangngai", name: "Quảng Ngãi - Kon Tum", regionId: 4, minLevel: 60, x: 64, y: 65,
    landmark: "Đỉnh Ngọc Linh  -  Đảo Lý Sơn",
    neighbors: ["danang", "gialai"],
    monsters: [{ name: "Sâm Tinh Ngọc Linh", fx: "slime", hp: 9200, atk: 400, exp: 4900, gold: 1700 }, { name: "Hải Yêu Lý Sơn", fx: "jellyfish", hp: 9500, atk: 410, exp: 5100, gold: 1760 }],
    boss: { name: "Thần Rừng Ngọc Linh", fx: "ghost", hp: 105000, atk: 730, exp: 72000, gold: 25000 }
  },
  {
    id: "gialai", name: "Gia Lai - Bình Định", regionId: 4, minLevel: 64, x: 67, y: 71,
    landmark: "Núi Lửa Chư Đăng Ya  -  Tháp Chăm Đồ Bàn",
    neighbors: ["quangngai", "daklak"],
    monsters: [{ name: "Người Đá Bazan", fx: "eyeball", hp: 11500, atk: 475, exp: 6200, gold: 2100 }, { name: "Hỏa Hồ Chín Đuôi", fx: "wisp", hp: 12000, atk: 495, exp: 6500, gold: 2200 }],
    boss: { name: "Thần Lửa Chư Đăng Ya", fx: "flying-skull", hp: 135000, atk: 860, exp: 92000, gold: 32000, jewel: 4 }
  },
  {
    id: "daklak", name: "Đắk Lắk - Phú Yên", regionId: 4, minLevel: 68, x: 62, y: 76,
    landmark: "Thác Dray Nur  -  Gành Đá Đĩa",
    neighbors: ["gialai", "khanhhoa", "lamdong"],
    monsters: [{ name: "Voi Ma Pháp Bản Đôn", fx: "slime", hp: 14500, atk: 570, exp: 7900, gold: 2600 }, { name: "Hắc Điệp Dray Nur", fx: "butterfly", hp: 14000, atk: 560, exp: 7700, gold: 2500 }],
    boss: { name: "Tù Trường Bóng Tối", fx: "ghost", hp: 170000, atk: 1020, exp: 118000, gold: 40000 }
  },
  {
    id: "khanhhoa", name: "Khánh Hòa - Ninh Thuận", regionId: 4, minLevel: 71, x: 71, y: 80,
    landmark: "Tháp Pô Klong Garai  -  Vịnh Nha Trang",
    neighbors: ["daklak", "lamdong"],
    monsters: [{ name: "Xác Ướp Tháp Chàm", fx: "ghost", hp: 17500, atk: 670, exp: 9600, gold: 3100 }, { name: "Thủy Tộc Nha Trang", fx: "jellyfish", hp: 18000, atk: 690, exp: 9900, gold: 3200 }],
    boss: { name: "Long Vương Biển Đông", fx: "flying-skull", hp: 210000, atk: 1200, exp: 148000, gold: 48000 }
  },
  {
    id: "lamdong", name: "Lâm Đồng - Đắk Nông - Bình Thuận", regionId: 4, minLevel: 74, x: 61, y: 83,
    landmark: "Đỉnh Langbiang  -  Đồi Cát Bay Mũi Né",
    neighbors: ["daklak", "khanhhoa", "dongnai"],
    monsters: [{ name: "Ma Sương Langbiang", fx: "ghost", hp: 21500, atk: 780, exp: 12000, gold: 3700 }, { name: "Sa Mạc Thần Thú", fx: "snake", hp: 22000, atk: 800, exp: 12400, gold: 3850 }],
    boss: { name: "Nữ Hoàng Sương Mù", fx: "wisp", hp: 260000, atk: 1420, exp: 185000, gold: 58000 }
  },

  // === 5. ĐÔNG NAM BỘ MA PHÁP (3) ===
  {
    id: "dongnai", name: "Đồng Nai - Bình Phước", regionId: 5, minLevel: 76, x: 54, y: 84,
    landmark: "Vườn Quốc Gia Cát Tiên  -  Núi Chứa Chan",
    neighbors: ["lamdong", "tayninh", "hcm"],
    monsters: [{ name: "Cơ Giới Ma Pháp", fx: "eyeball", hp: 26000, atk: 910, exp: 14800, gold: 4500 }, { name: "Quỷ Rừng Cát Tiên", fx: "bat", hp: 25500, atk: 890, exp: 14400, gold: 4400 }],
    boss: { name: "Golem Ma Lực", fx: "flying-skull", hp: 320000, atk: 1680, exp: 230000, gold: 70000 }
  },
  {
    id: "tayninh", name: "Tây Ninh - Long An", regionId: 5, minLevel: 82, x: 43, y: 84,
    landmark: "Núi Bà Đen  -  Đồng Tháp Mười Bắc",
    neighbors: ["dongnai", "hcm", "dongthap"],
    monsters: [{ name: "Quỷ Hút Hồn", fx: "ghost", hp: 35000, atk: 1180, exp: 20500, gold: 5800 }, { name: "Hắc Linh Đỉnh Vân Sơn", fx: "wisp", hp: 36000, atk: 1220, exp: 21200, gold: 6000 }],
    boss: { name: "Hắc Đế Bà Đen", fx: "eyeball", hp: 440000, atk: 2150, exp: 320000, gold: 95000, jewel: 5 }
  },
  {
    id: "hcm", name: "TP. HCM - Bình Dương - BRVT", regionId: 5, minLevel: 88, x: 50, y: 88,
    landmark: "Đại Đô Thị Phù Thủy Sài Gòn  -  Bến Bạch Đằng",
    neighbors: ["dongnai", "tayninh", "dongthap", "vinhlong"],
    monsters: [{ name: "Phù Thủy Hắc Ám Đô Thị", fx: "ghost", hp: 48000, atk: 1550, exp: 29000, gold: 7800 }, { name: "Hồn Máy Hơi Nước", fx: "eyeball", hp: 50000, atk: 1620, exp: 30500, gold: 8200 }],
    boss: { name: "Đại Pháp Sư Phản Đồ", fx: "flying-skull", hp: 620000, atk: 2800, exp: 460000, gold: 130000 }
  },

  // === 6. TÂY NAM BỘ SÔNG NƯỚC (5) ===
  {
    id: "dongthap", name: "Đồng Tháp - Tiền Giang", regionId: 6, minLevel: 96, x: 42, y: 90,
    landmark: "Đầm Lầy Tràm Chim  -  Vườn Sen Hồng",
    neighbors: ["tayninh", "hcm", "vinhlong", "cantho", "angiang"],
    monsters: [{ name: "Hạc Tinh Đầm Lầy", fx: "bat", hp: 68000, atk: 2100, exp: 42000, gold: 10500 }, { name: "Độc Xà Đồng Tháp", fx: "snake", hp: 71000, atk: 2200, exp: 44000, gold: 11000 }],
    boss: { name: "Chúa Đầm Tràm Chim", fx: "jellyfish", hp: 900000, atk: 3800, exp: 680000, gold: 185000 }
  },
  {
    id: "vinhlong", name: "Vĩnh Long - Bến Tre - Trà Vinh", regionId: 6, minLevel: 102, x: 49, y: 93,
    landmark: "Xứ Dừa Cổ Tự  -  Cù Lao An Bình",
    neighbors: ["hcm", "dongthap", "cantho"],
    monsters: [{ name: "Mộc Quỷ Dừa Xanh", fx: "slime", hp: 88000, atk: 2650, exp: 56000, gold: 13500 }, { name: "Thủy Linh Cửu Long", fx: "jellyfish", hp: 92000, atk: 2780, exp: 59000, gold: 14200 }],
    boss: { name: "Cửu Đầu Xà", fx: "snake", hp: 1250000, atk: 4900, exp: 920000, gold: 240000 }
  },
  {
    id: "cantho", name: "Cần Thơ - Sóc Trăng - Hậu Giang", regionId: 6, minLevel: 108, x: 41, y: 94,
    landmark: "Chợ Nổi Đèn Lồng Cái Răng  -  Chùa Dơi",
    neighbors: ["dongthap", "vinhlong", "angiang", "camau"],
    monsters: [{ name: "Ma Đèn Chợ Nổi", fx: "wisp", hp: 115000, atk: 3400, exp: 75000, gold: 17500 }, { name: "Huyết Bức Chùa Dơi", fx: "bat", hp: 120000, atk: 3550, exp: 78000, gold: 18200 }],
    boss: { name: "Thuồng Luồng Sông Hậu", fx: "jellyfish", hp: 1700000, atk: 6200, exp: 1280000, gold: 320000, jewel: 6 }
  },
  {
    id: "angiang", name: "An Giang - Kiên Giang", regionId: 6, minLevel: 114, x: 32, y: 91,
    landmark: "Thất Sơn Huyền Bí  -  Đảo Ngọc Phú Quốc",
    neighbors: ["dongthap", "cantho", "camau"],
    monsters: [{ name: "Thất Sơn Yêu Tăng", fx: "ghost", hp: 150000, atk: 4300, exp: 98000, gold: 22500 }, { name: "Hải Long Phú Quốc", fx: "flying-skull", hp: 158000, atk: 4500, exp: 104000, gold: 24000 }],
    boss: { name: "Thiên Hổ Thất Sơn", fx: "eyeball", hp: 2300000, atk: 7800, exp: 1750000, gold: 420000 }
  },
  {
    id: "camau", name: "Cà Mau - Bạc Liêu", regionId: 6, minLevel: 120, x: 37, y: 98,
    landmark: "Đất Mũi Tận Cùng  -  Rừng Tràm U Minh",
    neighbors: ["cantho", "angiang"],
    monsters: [{ name: "Thuồng Luồng Đen", fx: "snake", hp: 200000, atk: 5600, exp: 135000, gold: 30000 }, { name: "Ác Ma U Minh", fx: "flying-skull", hp: 215000, atk: 5900, exp: 145000, gold: 32000 }],
    boss: { name: "Ma Vương Hắc Ám Thôn Thiên", fx: "flying-skull", hp: 3500000, atk: 10500, exp: 3000000, gold: 750000 }
  }
];

// Preserve save IDs and gameplay links while displaying the current 34 province names.
for (const province of PROVINCES) {
  const visual = provinceVisual(province.id);
  province.previousName = province.name;
  province.name = visual.name;
  province.landmark = visual.landmark;
  Object.assign(province, destinationPoint(province.id));
}

export function getProvince(id) {
  return PROVINCES.find(p => p.id === id) || PROVINCES[0];
}

export function getRegion(regionId) {
  return REGIONS.find(r => r.id === regionId) || REGIONS[0];
}
