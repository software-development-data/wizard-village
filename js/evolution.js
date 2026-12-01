export const EVOLUTIONS = [
  { id: 'frog', level: 1, name: 'Ếch Linh', description: 'Ếch nhỏ thức tỉnh linh lực, chiến đấu bằng đôi tay.' },
  { id: 'warrior', level: 10, name: 'Ếch Chiến Binh', description: 'Đứng thẳng, khoác võ phục và tung liên hoàn quyền.' },
  { id: 'hybrid', level: 30, name: 'Bán Nhân Có Sừng', description: 'Giữ làn da ếch, mọc sừng và làm chủ ma pháp.' },
  { id: 'horned', level: 60, name: 'Người Có Sừng', description: 'Hình thái trưởng thành: võ thuật kết hợp linh lực.' }
];
export function getEvolution(level = 1) {
  return [...EVOLUTIONS].reverse().find(e => level >= e.level) || EVOLUTIONS[0];
}
export function nextEvolution(level = 1) { return EVOLUTIONS.find(e => e.level > level) || null; }
