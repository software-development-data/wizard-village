import { drawPixelBeast, beastAlias, BEASTS } from './pixelBeasts.js';
const TAU=Math.PI*2;
function material(c,x,y,r,light,base,dark){const g=c.createRadialGradient(x-r*.35,y-r*.45,.1,x,y,r);g.addColorStop(0,light);g.addColorStop(.65,base);g.addColorStop(1,dark);return g;}
function ellipse(c,x,y,rx,ry,fill,stroke='#243b43',w=.7){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
function shape(c,fill,fn,stroke='#243b43',w=.7){c.beginPath();fn();c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
function eyes(c,x,y,color='#e7d390',gap=4,blink=false){for(const dx of [-gap,gap]){ellipse(c,x+dx,y,2.0,blink?.4:2.7,'#fff6dc','#324844',.4);if(!blink){ellipse(c,x+dx+.6,y+.2,1,1.9,color,null);ellipse(c,x+dx+.8,y+.3,.45,1.4,'#173139',null);ellipse(c,x+dx+.2,y-.7,.5,.7,'#ffffff',null);}}}
export function drawHDCreature(c,x,y,type,t=0,o={}){
 if(beastAlias[type] || BEASTS.includes(type)) return drawPixelBeast(c,x,y,beastAlias[type]||type,t,o);
 const boss=!!o.isBoss,s=o.scale??(boss?1.8:1),phase=t*3+(o.seed||0)*.2,bob=Math.sin(phase)*1.5;
 c.save();c.globalAlpha*=o.alpha??1;c.translate(x,y);c.scale(o.flip?-s:s,s);c.translate(0,bob);c.lineCap='round';c.lineJoin='round';
 if(o.hitFlash>0)c.filter='brightness(1.6)';
 const green=material(c,-2,-13,18,'#d2f3af','#60b986','#2d7669'),blue=material(c,-2,-15,21,'#d6f9ef','#74b7c8','#4b7399');
 if(type==='slime'){
  const squash=Math.sin(phase*2)*.07;c.save();c.scale(1+squash,1-squash);shape(c,green,()=>{c.moveTo(-15,0);c.bezierCurveTo(-20,-7,-12,-24,0,-23);c.bezierCurveTo(13,-24,19,-7,15,0);c.quadraticCurveTo(0,4,-15,0);});ellipse(c,-6,-16,4,2,'#e8ffdb99',null);eyes(c,3,-10,'#46866b',4);c.strokeStyle='#3e856c';c.beginPath();c.arc(3,-4,3,0,Math.PI);c.stroke();for(let i=0;i<5;i++)ellipse(c,-10+i*5,-4,1,.6,'#c6ecc499',null);c.restore();
 }else if(type==='frog'){
  ellipse(c,-9,-3,7,4,green);ellipse(c,9,-3,7,4,green);ellipse(c,0,-10,12,9,green);ellipse(c,2,-8,8,5,'#ddd19d');ellipse(c,0,-20,13,8,green);for(const ex of [-7,7])ellipse(c,ex,-25,5,5,green);eyes(c,0,-25,'#bb9e4e',7);c.strokeStyle='#386a57';c.beginPath();c.moveTo(-8,-17);c.quadraticCurveTo(0,-13,8,-17);c.stroke();
 }else if(['ghost','wisp','spirit-flame','arcane-orb'].includes(type)){
  if(type==='arcane-orb'){c.save();c.translate(0,-21);c.rotate(t);c.strokeStyle='#bca5e7';for(let i=0;i<3;i++){c.rotate(TAU/3);c.beginPath();c.ellipse(0,0,21,8,.4,0,TAU);c.stroke();}ellipse(c,0,0,8,8,blue);c.restore();}
  else{const isFire=type!=='ghost';shape(c,isFire?material(c,0,-16,26,'#f2ffde','#7fd8d6','#467ca6'):blue,()=>{c.moveTo(-11,0);c.bezierCurveTo(-17,-15,-6,-27,3,-32);c.quadraticCurveTo(0,-21,11,-17);c.quadraticCurveTo(20,-5,10,1);for(let i=0;i<4;i++)c.quadraticCurveTo(7-i*5,-4+Math.sin(phase+i)*2,5-i*5,2);});if(!isFire)eyes(c,2,-15,'#657f9d',4);else ellipse(c,0,-12,3,8,'#edfff4bb',null);}
 }else if(type==='flying-skull'){
  for(let i=0;i<5;i++){const xx=-9+i*4,h=12+Math.sin(phase*2+i)*7;shape(c,material(c,xx,-29,22,'#fff3be','#f9b455','#c9664d'),()=>{c.moveTo(xx-5,-24);c.quadraticCurveTo(xx-8,-33,xx-2,-40-h*.5);c.quadraticCurveTo(xx+2,-32,xx+5,-25);});}
  const bone=material(c,-2,-13,17,'#fff7de','#d1c6a6','#8f9285');shape(c,bone,()=>{c.moveTo(-10,-6);c.bezierCurveTo(-18,-24,-8,-32,5,-28);c.bezierCurveTo(18,-26,16,-11,10,-6);c.lineTo(6,0);c.lineTo(-6,0);});for(const xx of [-5,6]){ellipse(c,xx,-15,4.2,4.6,'#354754');ellipse(c,xx+1,-15,1.5,2.2,'#e8bb7c',null);}shape(c,'#53616a',()=>{c.moveTo(0,-10);c.lineTo(-2,-6);c.lineTo(2,-6);});for(let i=-2;i<=2;i++){c.strokeStyle='#68736e';c.lineWidth=.5;c.beginPath();c.moveTo(i*2.5,-3);c.lineTo(i*2.5,.2);c.stroke();}c.strokeStyle='#8d9b90';c.beginPath();c.moveTo(0,-27);c.lineTo(2,-23);c.lineTo(-1,-20);c.stroke();
 }else if(['bat','butterfly','bird','phoenix'].includes(type)){
  const flap=Math.sin(phase*4)*10,butterfly=type==='butterfly',fire=type==='phoenix';
  for(const side of [-1,1]){const wing=material(c,side*10,-15,27,fire?'#ffe0a0':butterfly?'#d8c7ef':'#b2b4d7',fire?'#d99261':butterfly?'#8874b2':'#73799b','#3d5267');shape(c,wing,()=>{c.moveTo(0,-11);c.quadraticCurveTo(side*9,-32-flap,side*25,-22-flap);c.quadraticCurveTo(side*21,-15-flap*.5,side*19,-5);c.quadraticCurveTo(side*11,-14,side*6,-5);});c.strokeStyle='#ebe5db66';c.lineWidth=.45;for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,-12);c.lineTo(side*(10+i*5),-15-flap*.6+i*2);c.stroke();}if(butterfly)ellipse(c,side*14,-15-flap*.5,4,3,'#d9c5a5');}
  ellipse(c,0,-12,5,8,blue);eyes(c,0,-17,'#e7d390',2);if(type==='bird'||fire)shape(c,'#e4b26c',()=>{c.moveTo(4,-15);c.lineTo(11,-12);c.lineTo(4,-10);});
 }else if(type==='eyeball'){
  for(let i=0;i<5;i++){c.strokeStyle='#a480a1';c.lineWidth=.8;c.beginPath();c.moveTo(-2,-2);c.bezierCurveTo(-15+i*5,5,-5+i*5,9,-10+i*4,15+Math.sin(phase+i)*4);c.stroke();}ellipse(c,0,-14,14,13,material(c,-3,-17,18,'#fff7ec','#e1d8d1','#9b9eaf'));ellipse(c,5,-14,7,8,green);for(let i=0;i<18;i++){const a=i*TAU/18;c.strokeStyle='#4f8c83';c.lineWidth=.4;c.beginPath();c.moveTo(5+Math.cos(a)*3,-14+Math.sin(a)*3);c.lineTo(5+Math.cos(a)*6,-14+Math.sin(a)*7);c.stroke();}ellipse(c,6,-14,3,5,'#1c3743',null);ellipse(c,3,-18,2,2,'#ffffff',null);
 }else if(type==='jellyfish'){
  for(let i=0;i<9;i++){c.strokeStyle=i%2?'#9abde0':'#d4e2ec';c.lineWidth=i%3?.6:1.3;c.beginPath();const xx=-11+i*2.7;c.moveTo(xx,-10);c.bezierCurveTo(xx+Math.sin(phase+i)*8,3,xx-6,14,xx+Math.sin(phase*2+i)*6,22);c.stroke();}shape(c,material(c,-2,-24,23,'#f6e8ff','#b29dd6','#6e8cb9'),()=>{c.moveTo(-17,-10);c.bezierCurveTo(-18,-35,17,-35,17,-10);c.quadraticCurveTo(0,-3,-17,-10);});ellipse(c,-5,-23,5,2,'#ffffff88',null);
 }else if(type==='snake'||type==='dragon'){
  const dragon=type==='dragon';for(let i=0;i<9;i++){const xx=-27+i*6,yy=-5+Math.sin(phase+i*.6)*4;ellipse(c,xx,yy,6,dragon?6:4,green);if(dragon)shape(c,'#d9c992',()=>{c.moveTo(xx-2,yy-5);c.lineTo(xx,yy-11);c.lineTo(xx+2,yy-5);});}ellipse(c,25,-8,dragon?11:8,6,green);eyes(c,26,-10,'#bcba7d',3);if(dragon){c.strokeStyle='#d7c995';for(const side of [-1,1]){c.beginPath();c.moveTo(22+side*3,-12);c.quadraticCurveTo(17+side*8,-22,20+side*7,-24);c.stroke();}}c.strokeStyle='#c58b99';c.beginPath();c.moveTo(33,-7);c.lineTo(39,-6);c.stroke();
 }else if(['lion','shark','whale','eagle'].includes(type)){
  if(type==='eagle'){drawHDCreature(c,0,3,'bird',t,{scale:1.4});}
  else if(type==='lion'){const fur=material(c,-4,-14,30,'#eed6a2','#c5a06d','#8b7862');for(const xx of [-16,12]){c.strokeStyle='#7c7161';c.lineWidth=5;c.beginPath();c.moveTo(xx,-11);c.lineTo(xx+Math.sin(phase*3)*3,0);c.stroke();}ellipse(c,-2,-15,22,10,fur);ellipse(c,18,-21,14,15,material(c,15,-25,19,'#d7b17e','#9d7958','#665e53'));ellipse(c,21,-22,8,9,fur);eyes(c,24,-24,'#927b57',3);ellipse(c,26,-17,5,3,'#e0c49a');c.strokeStyle='#7b705e';c.lineWidth=2;c.beginPath();c.moveTo(-22,-18);c.quadraticCurveTo(-38,-30,-29,-34);c.stroke();}
  else{const whale=type==='whale';ellipse(c,0,-15,29,whale?14:11,blue);ellipse(c,3,-10,22,5,'#d4ece8',null);shape(c,'#6b9eb0',()=>{c.moveTo(-23,-15);c.lineTo(-40,-28);c.lineTo(-35,-15);c.lineTo(-40,-3);});eyes(c,20,-19,'#7194a4',2);if(!whale)shape(c,'#568697',()=>{c.moveTo(-8,-23);c.lineTo(-10,-37);c.lineTo(7,-24);});else{c.strokeStyle='#b7ecef';c.lineWidth=1.7;c.beginPath();c.moveTo(14,-27);c.bezierCurveTo(8,-44,16,-48,22,-43);c.stroke();}}
 }else{
  const fox=type==='fox',hound=type==='hound',fur=material(c,-3,-9,20,fox?'#f1d6d3':hound?'#ddc9a0':'#92a5bb',fox?'#b87f98':hound?'#a48c6b':'#485d78',fox?'#745d7e':'#273e54');
  for(let i=0;i<(fox?6:1);i++){c.strokeStyle=fox?'#d4a7bb':'#526b83';c.lineWidth=fox?5:3;c.beginPath();c.moveTo(-8,-4);c.bezierCurveTo(-23-i,-3-i*2,-21-i,-20-i*2,-15-i,-17-i*2+Math.sin(phase+i)*3);c.stroke();}
  ellipse(c,-2,-5,11,8,fur);for(const xx of [-6,5])ellipse(c,xx,1,3,3,fur);ellipse(c,6,-15,hound?10:8,8,fur);
  for(const side of [-1,1])shape(c,fur,()=>{c.moveTo(6+side*5,-19);c.lineTo(6+side*8,-29);c.lineTo(6+side*1,-23);});
  eyes(c,7,-15,'#dbcc8e',3,t%4>3.87);ellipse(c,8,-10,1.3,.8,'#d3a5b3',null);c.strokeStyle='#abb9c5';c.lineWidth=.35;for(const side of [-1,1])for(let i=0;i<3;i++){c.beginPath();c.moveTo(8+side*2,-9);c.lineTo(8+side*9,-11+i*2);c.stroke();}
  if(type==='cat'){ellipse(c,5,-23,14,2.5,'#31465c');shape(c,'#34485d',()=>{c.moveTo(-2,-24);c.quadraticCurveTo(1,-31,-3,-35);c.quadraticCurveTo(8,-32,12,-24);});c.strokeStyle='#d9c48b';c.lineWidth=1.5;c.beginPath();c.moveTo(0,-25);c.lineTo(10,-25);c.stroke();}
 }
 c.restore();
}
export function petSpecies(pet){return {meo_den:'cat',coc_vang:'frog',doi_tinh:'bat',linh_cau:'hound',tieu_long:'dragon',ho_ly_tinh:'fox',phuong_hoang:'phoenix',co_long:'dragon'}[pet.id]||'wisp';}
export function drawHDMount(c,x,y,flip,id,t){const type={su_tu:'lion',dai_bang:'eagle',ca_map:'shark',ca_voi:'whale',rong_xanh:'dragon'}[id];if(type)drawHDCreature(c,x,y,type,t,{flip,scale:1.05});}
