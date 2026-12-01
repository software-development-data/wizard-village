// The 34 destinations keep their existing IDs and saves; names use the merged provinces.
// Coordinates are representative destination locations, not administrative boundaries.
export const PROVINCE_VISUALS = {
 hanoi:['Hà Nội','city','Tháp Rùa  -  Hồ Hoàn Kiếm',21.03,105.85],
 haiphong:['Hải Phòng','coast','Hải cảng  -  Đảo Cát Bà',20.86,106.68],
 bacninh:['Bắc Ninh','temple','Chùa Dâu  -  Miền Quan Họ',21.18,106.07],
 hungyen:['Hưng Yên','village','Phố Hiến  -  Đồng lúa',20.65,106.06],
 quangninh:['Quảng Ninh','bay','Vịnh Hạ Long  -  Núi đá vôi',20.95,107.08],
 ninhbinh:['Ninh Bình','karst','Tràng An  -  Tam Cốc',20.25,105.97],
 phutho:['Phú Thọ','temple','Đền Hùng  -  Đồi cọ',21.32,105.40],
 thainguyen:['Thái Nguyên','hills','Đồi chè  -  Hồ Ba Bể',21.59,105.85],
 tuyenquang:['Tuyên Quang','karst','Đồng Văn  -  Cổng Trời',22.15,105.22],
 langson:['Lạng Sơn','gate','Ải Chi Lăng  -  Thành cổ',21.85,106.76],
 caobang:['Cao Bằng','waterfall','Thác Bản Giốc',22.67,106.26],
 laocai:['Lào Cai','terraces','Sa Pa  -  Ruộng bậc thang',22.34,104.00],
 sonla:['Sơn La','hills','Mộc Châu  -  Đồi chè',21.32,103.91],
 dienbien:['Điện Biên','terraces','Thung lũng Mường Thanh',21.38,103.02],
 laichau:['Lai Châu','mountain','Đỉnh Putaleng  -  Mây núi',22.39,103.47],
 thanhhoa:['Thanh Hóa','gate','Thành Nhà Hồ',19.81,105.78],
 nghean:['Nghệ An','village','Làng Sen  -  Dòng Lam',18.68,105.68],
 hatinh:['Hà Tĩnh','mountain','Núi Hồng  -  Sông La',18.34,105.90],
 quangtri:['Quảng Trị','cave','Phong Nha  -  Sông Bến Hải',16.75,107.18],
 hue:['Huế','citadel','Đại Nội  -  Sông Hương',16.46,107.59],
 danang:['Đà Nẵng','bridge','Cầu Rồng  -  Phố cổ Hội An',16.05,108.20],
 quangngai:['Quảng Ngãi','coast','Đảo Lý Sơn  -  Núi Ngọc Linh',15.12,108.80],
 gialai:['Gia Lai','volcanic','Chư Đăng Ya  -  Tháp Chăm',13.98,108.00],
 daklak:['Đắk Lắk','waterfall','Thác Dray Nur  -  Nhà dài',12.67,108.04],
 khanhhoa:['Khánh Hòa','cham','Tháp Bà  -  Biển Nha Trang',12.24,109.19],
 lamdong:['Lâm Đồng','pine','Đà Lạt  -  Rừng thông',11.94,108.44],
 dongnai:['Đồng Nai','forest','Rừng Cát Tiên  -  Sông Đồng Nai',10.95,106.82],
 tayninh:['Tây Ninh','mountain','Núi Bà Đen  -  Thánh thất',11.31,106.10],
 hcm:['Thành phố Hồ Chí Minh','city','Bến Nhà Rồng  -  Đô thị',10.78,106.70],
 dongthap:['Đồng Tháp','lotus','Tràm Chim  -  Đồng sen',10.46,105.63],
 vinhlong:['Vĩnh Long','coconut','Cù lao  -  Vườn dừa',10.25,105.97],
 cantho:['Cần Thơ','market','Chợ nổi Cái Răng',10.03,105.78],
 angiang:['An Giang','island','Thất Sơn  -  Phú Quốc',10.39,105.44],
 camau:['Cà Mau','mangrove','Đất Mũi  -  Rừng U Minh',9.18,105.15]
};
const PALETTES={
 coast:['#163b61','#28759b','#a0d7d9'],bay:['#123545','#387886','#8dc5b8'],karst:['#213c4a','#4d737a','#a6c4ad'],
 city:['#19213d','#343954','#7d6e69'],village:['#233d3a','#52795b','#c9c27a'],temple:['#29243d','#5a4d65','#b48a76'],
 hills:['#173b3d','#407663','#a6c79a'],gate:['#25313c','#58696b','#bcad8e'],waterfall:['#153a4d','#427e86','#9ed4ce'],
 terraces:['#234747','#5d8c73','#ccce88'],mountain:['#293f58','#667f91','#b5c9c8'],cave:['#121c30','#263a50','#5e938a'],
 citadel:['#362b44','#765d73','#d19d8a'],bridge:['#223855','#4f7994','#e4b28a'],volcanic:['#332539','#794b4c','#cd9b69'],
 cham:['#342b43','#996d62','#e7c493'],pine:['#183843','#456d70','#a2bbac'],forest:['#153b34','#32614e','#88b68d'],
 lotus:['#283d49','#5e8b7a','#b7b99b'],coconut:['#214440','#4a8d7e','#c2d1a2'],market:['#1d3f4c','#4e818c','#d7ba8c'],
 island:['#143951','#388b9a','#acdcca'],mangrove:['#182f35','#3c6c5d','#a1ad8b']
};
export function provinceVisual(id){
 const [name,biome,landmark,lat,lon]=PROVINCE_VISUALS[id]||PROVINCE_VISUALS.hanoi;
 const sky=PALETTES[biome];return {name,biome,landmark,lat,lon,sky,night:['city','temple','citadel','cave','lotus','mangrove'].includes(biome),ground:[sky[0],sky[1],sky[2],sky[0]]};
}
export function destinationPoint(id){
 const v=provinceVisual(id);return {x:12+(v.lon-102)*10,y:6+(23.5-v.lat)*5.9};
}
