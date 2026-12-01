import { provinceVisual } from './data/provinceVisuals.js';
const box=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
function poly(c,pts,col){c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function roof(c,x,y,w,col){poly(c,[[x-4,y],[x+w/2,y-12],[x+w+4,y]],col);box(c,x-5,y,w+10,3,'#d4ac78');}
export function drawProvinceScenery(c,province,ox,t,baseY){
 const v=provinceVisual(province.id),kind=v.biome,x=390-ox*.28,y=baseY-16;
 c.save();c.translate(x,y);const water=['city','bay','karst','coast','market','island','coconut','lotus','mangrove','bridge','citadel','waterfall'].includes(kind);
 if(water){box(c,-650,-18,1600,38,'#3d778c');for(let i=-80;i<100;i++)box(c,i*11+Math.sin(t+i)*2,-8+i%4*7,7,1,'#8ab6bb88');}
 const mountain=['karst','bay','mountain','pine','terraces','hills','volcanic','island','waterfall','forest','mangrove','cave'].includes(kind);
 if(mountain){
  for(let i=-3;i<4;i++){const px=i*94,h=kind==='bay'||kind==='karst'?80+(i%3)*15:45+Math.abs(Math.sin(i*7))*72;
   poly(c,[[px-52,0],[px-30,-h*.6],[px-11,-h],[px+8,-h+5],[px+30,-h*.5],[px+52,0]],i%2?'#395968':'#4f7375');
   if(kind==='terraces'||kind==='hills')for(let j=0;j<5;j++)box(c,px-32+j*3,-j*12,64-j*7,3,j%2?'#b6ba7d':'#6c996c');
   if(kind==='volcanic')poly(c,[[px-12,-h],[px+9,-h+5],[px+17,-h+17],[px,-h+12]],'#dc9569');
  }
 }
 if(['temple','citadel','gate','cham','city','village'].includes(kind)){
  const red=kind==='citadel'?'#aa665d':'#7a6a55';
  if(kind==='cham'){for(let i=0;i<4;i++)box(c,-25+i*4,-15-i*15,50-i*8,16,'#aa795e');roof(c,-12,-74,24,'#634948');}
  else if(kind==='city'){
   if(province.id==='hanoi'){box(c,-20,-38,40,38,'#d6c49a');for(let i=0;i<3;i++){box(c,-13+i*11,-23,6,20,'#3d5260');}roof(c,-22,-39,44,'#57586a');box(c,-14,-55,28,13,'#c3b497');roof(c,-16,-56,32,'#5a6270');box(c,-5,-72,10,12,'#d2bd94');roof(c,-7,-73,14,'#5a6270');}
   else{for(let i=0;i<5;i++){const h=35+i%3*20;box(c,-65+i*29,-h,23,h,'#7a8391');for(let j=0;j<h/9;j++)for(let k=0;k<2;k++)box(c,-61+i*29+k*9,-h+5+j*9,3,4,'#e6c88f');}box(c,35,-112,13,112,'#a9a591');box(c,30,-92,24,6,'#d5c9a5');}
  }else{
   const w=kind==='citadel'?130:kind==='gate'?86:68;box(c,-w/2,-39,w,39,'#b5a17d');box(c,-w/2-8,-16,w+16,16,'#857c6a');
   for(let i=-1;i<=1;i++){box(c,i*23-6,-28,12,28,'#39434d');box(c,i*23-7,-31,14,4,'#5a5360');}
   roof(c,-w/2-3,-40,w+6,red);box(c,-20,-59,40,17,'#b8a177');roof(c,-26,-60,52,red);
  }
 }
 if(kind==='bridge'){for(let i=0;i<11;i++){box(c,-100+i*20,-25-Math.sin(i/10*Math.PI)*22,16,5,'#d3b577');box(c,-100+i*20,-20,2,20,'#bba26c');}box(c,-110,-20,230,5,'#a9825f');}
 if(kind==='waterfall'){box(c,-16,-91,33,94,'#68b8d1');for(let i=0;i<7;i++)box(c,-14+i*5,-88+(t*35+i*11)%60,2,26,'#caf7f1');for(let i=0;i<9;i++)box(c,-26+i*6,-3+Math.sin(t*8+i)*3,5,3,'#c0ece6');}
 if(kind==='cave'){poly(c,[[-66,0],[-55,-60],[-12,-95],[43,-74],[70,0]],'#3e5262');poly(c,[[-32,0],[-26,-42],[0,-61],[26,-40],[36,0]],'#111f32');for(let i=0;i<5;i++)box(c,-20+i*10,-39+Math.abs(i-2)*5,3,13,'#7bc4ba');}
 if(['forest','pine','coconut','mangrove','village','lotus','market'].includes(kind)){
  for(let i=-3;i<=3;i++){const px=i*65,h=48+i%2*10;box(c,px,-h,4,h,'#7f8064');
   if(kind==='coconut'||kind==='market'){for(let s=-1;s<=1;s++)poly(c,[[px,-h],[px+s*31,-h-9],[px+s*39,-h+6],[px,-h+3]],'#62a28b');}
   else if(kind!=='lotus')for(let j=0;j<3;j++)poly(c,[[px-18-j*4,-h+18+j*13],[px+1,-h-12+j*13],[px+22+j*4,-h+18+j*13]],'#568879');
  }
 }
 if(['market','coast','island','coconut','lotus'].includes(kind)){
  for(let i=-1;i<3;i++){const px=i*80;poly(c,[[px-22,-4],[px+28,-4],[px+15,5],[px-12,5]],'#b18c64');box(c,px,-42,2,38,'#b8b095');if(kind!=='lotus')poly(c,[[px+3,-40],[px+3,-9],[px+24,-9]],'#ded0a0');else{box(c,px-12,-9,25,2,'#7ca98a');box(c,px-3,-15,6,6,'#dd9fb4');}}
 }
 c.restore();
}
