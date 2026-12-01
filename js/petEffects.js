import { hex } from '../pixelfx/core/color.js';
import * as frog from '../pixelfx/fx/critters/frog.js';
import * as bat from '../pixelfx/fx/critters/bat.js';
import * as bird from '../pixelfx/fx/critters/bird.js';
// Companion species use the same Painter, color/light buffers and createFx lifecycle as monsters.
const C=['#0d1826','#243449','#455575','#8293b4','#d0dcec','#f6e5af'].map(hex);
const gold=['#211e14','#51431a','#897333','#bcaa49','#e5d273','#fff4ae','#fffbd9'];
const spectral={meta:{name:'Companion',duration:3.2,loop:true,options:{species:'cat',seed:1}},
 draw(p,t,o){
  const kind=o.species, phase=t*Math.PI*2/3.2,bob=Math.sin(phase*2)*1.5;
  const fur=kind==='fox'?['#3b1c42','#8b4771','#d588ae','#f4b4ca']:kind==='dragon'?['#123b45','#267f82','#6ccac3','#c5f3da']:kind==='hound'?['#302333','#785240','#bd8b5a','#eed2a0']:['#101b2c','#27384c','#485b78','#8397b6'];
  const f=fur.map(hex),G=hex(kind==='dragon'?'#8ef5de':'#e9c56b');
  p.glow(0,bob,19,hex(kind==='fox'?'#e3a0d8':kind==='dragon'?'#64d9dc':'#a49cdd'),.08);
  const ball=(x,y,rx,ry)=>{p.ellipse(x,y+bob,rx+1,ry+1,C[0]);p.ellipse(x,y+bob,rx,ry,f[1]);p.ellipse(x-1,y-2+bob,Math.max(1,rx-2),Math.max(1,ry-2),f[2]);p.ellipse(x-2,y-3+bob,Math.max(1,rx-4),1,f[3]);};
  if(kind==='dragon'){
   for(let i=0;i<6;i++){const x=-20+i*6,y=Math.sin(phase*2+i*.8)*3;ball(x,y,5,4);p.rect(x-1,y-8+bob,2,4,G);}
   ball(15,-4,8,5);p.rect(15,-5+bob,3,2,hex('#fff7b6'));p.dot(16,-5+bob,C[0]);p.line(12,-8+bob,8,-16+bob,G);p.line(19,-8+bob,22,-15+bob,G);p.line(20,-1+bob,28,1+bob,G);
  }else{
   const tails=kind==='fox'?7:1;
   for(let i=0;i<tails;i++){const a=phase+i*.5,x=-12-Math.cos(a)*3-i*1.3,y=-4-i*2+Math.sin(a)*3;ball(x,y,kind==='fox'?4:2,kind==='fox'?7:4);}
   ball(-1,1,10,7);for(const x of [-6,5]){p.rect(x,5+bob,4,4,C[0]);p.rect(x+1,5+bob,2,3,f[2]);}
   ball(6,-7,kind==='hound'?9:8,7);
   for(const x of [0,10]){p.rect(x-1,-19+bob,4,8,C[0]);p.rect(x,-17+bob,2,5,f[2]);p.dot(x,-18+bob,f[3]);}
   if(kind==='hound'){ball(14,-4,5,3);p.rect(17,-5+bob,2,2,C[0]);}
   const blink=t%3.2>3.05;
   for(const x of [4,10]){p.rect(x,-8+bob,3,blink?1:3,G);if(!blink)p.rect(x+1,-8+bob,1,3,C[0]);}
   p.rect(7,-3+bob,2,1,hex('#d493a7'));p.rect(-4,-2+bob,12,2,G);p.rect(1,0+bob,2,3,G);
   if(kind==='cat'){p.ellipse(5,-14+bob,13,2,C[0]);p.rect(-2,-21+bob,10,6,f[0]);p.rect(-4,-24+bob,7,4,f[0]);p.rect(-1,-17+bob,10,2,G);}
  }
  for(let i=0;i<5;i++){const a=phase+i*1.25,x=Math.cos(a)*23,y=Math.sin(a)*13;p.dot(x,y,hex('#c9ecdd'),.65);p.glow(x,y,2,G,.12);}
 }};
export function petEffect(pet){
 if(pet.id==='coc_vang')return {module:frog,options:{palette:gold,hop:5}};
 if(pet.id==='doi_tinh')return {module:bat,options:{palette:['#091c32','#153853','#246185','#3d95b6','#74c9dc','#c4f4ee','#ffffff']}};
 if(pet.id==='phuong_hoang')return {module:bird,options:{palette:['#371628','#813229','#b9532d','#e38c3c','#ffd16b','#fff0b1','#ffffff'],breast:['#6e262a','#c5552f','#f5a445','#ffeda1']}};
 return {module:spectral,options:{species:pet.id==='ho_ly_tinh'?'fox':pet.id==='linh_cau'?'hound':['tieu_long','co_long'].includes(pet.id)?'dragon':'cat'}};
}
