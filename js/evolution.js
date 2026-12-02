// Appearance is derived from level, so existing saves keep their progress.
export const EVOLUTIONS = [
 {species:'human',id:'novice',level:1,name:'Pháp Sư Tập Sự',description:'Nhân vật người, rèn luyện võ thuật và phép thuật đầu tiên.'},
 {species:'human',id:'adept',level:10,name:'Chiến Pháp Sư',description:'Mở võ phục chiến đấu, giáp vai và ma pháp mạnh hơn.'},
 {species:'human',id:'mage',level:30,name:'Pháp Sư Tinh Anh',description:'Áo choàng khắc ấn, bảo thạch và khả năng làm chủ nguyên tố.'},
 {species:'human',id:'archmage',level:60,name:'Đại Pháp Sư',description:'Bậc thầy ma pháp với linh phục và hào quang nguyên tố.'}
];
export function getEvolution(level=1){return [...EVOLUTIONS].reverse().find(e=>level>=e.level)||EVOLUTIONS[0];}
export function nextEvolution(level=1){return EVOLUTIONS.find(e=>e.level>level)||null;}
