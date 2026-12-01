import { VIETNAM_OUTLINE } from './data/vietnamOutline.js';
// Keep geographic anchors and spread numbered markers with leader lines in dense areas.
export function mapPins(provinces) {
 const pins=provinces.map(p=>({id:p.id,x:p.x,y:p.y,ax:p.x,ay:p.y}));
 for(let pass=0;pass<140;pass++){
  for(let i=0;i<pins.length;i++)for(let j=i+1;j<pins.length;j++){
   const a=pins[i],b=pins[j],dx=b.x-a.x,dy=(b.y-a.y)*1.25;
   const d=Math.hypot(dx,dy)||.01,min=5.3;
   if(d<min){const f=(min-d)/d*.35,ux=d===.01?.5:dx,uy=d===.01?.5:dy;
    a.x-=ux*f;a.y-=uy*f/1.25;b.x+=ux*f;b.y+=uy*f/1.25;}
  }
  for(const p of pins){p.x+=(p.ax-p.x)*.012;p.y+=(p.ay-p.y)*.012;p.x=Math.max(6,Math.min(93,p.x));p.y=Math.max(5,Math.min(94,p.y));}
 }
 return pins;
}
export function renderProvinceMap(provinces,state,current,status){
 const pins=mapPins(provinces);
 return `<svg class="vn-outline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="vn-land" x2="1" y2="1"><stop stop-color="#3a6765"/><stop offset="1" stop-color="#22484e"/></linearGradient></defs>
  <path d="${VIETNAM_OUTLINE}" fill="url(#vn-land)" stroke="#8daaa0" stroke-width=".35"/>
  ${pins.map(p=>`<line x1="${p.ax}" y1="${p.ay}" x2="${p.x}" y2="${p.y}" stroke="#8bb3b0" stroke-width=".16"/><circle cx="${p.ax}" cy="${p.ay}" r=".35" fill="#c1d0ba"/>`).join('')}
  <text x="80" y="43" fill="#7ea3ae" font-size="2.7" text-anchor="middle">BIỂN ĐÔNG</text>
  </svg>
  ${provinces.map((p,i)=>{const pin=pins[i],st=status(state,p);return `<button class="map-node ${st} ${p.id===current.id?'current':''}" style="left:${pin.x}%;top:${pin.y}%" data-prov="${p.id}" aria-label="${p.name}, cấp ${p.minLevel}" title="${i+1}. ${p.name}  -  Lv.${p.minLevel}  -  ${p.landmark}"><span class="node-dot">${i+1}</span><span class="node-lbl">${p.name}</span></button>`}).join('')}
  <div class="map-caption">34 điểm đến  -  Bấm số để chọn<br><small>Sơ đồ hành trình, không thể hiện ranh giới tỉnh</small></div>`;
}
