import { getEvolution } from './evolution.js';
// Native 64×72 pixel sprites; integer coordinates, hand-shaded anatomy, no wand.
const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
if (canvas) { canvas.width = 80; canvas.height = 88; }
function rect(c,x,y,w,h,col) { c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); }
function oval(c,x,y,rx,ry,col){
 c.fillStyle=col;for(let yy=-ry;yy<=ry;yy++){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-yy*yy/(ry*ry))));c.fillRect(Math.round(x-w),Math.round(y+yy),w*2+1,1);}
}
function limb(c,x,y,ex,ey,width,col,light){
 const len=Math.max(1,Math.ceil(Math.hypot(ex-x,ey-y)));
 for(let i=0;i<=len;i++){const a=i/len;rect(c,x+(ex-x)*a-width/2,y+(ey-y)*a-width/2,width,width,'#102321');}
 for(let i=0;i<=len;i++){const a=i/len;rect(c,x+(ex-x)*a-width/2+1,y+(ey-y)*a-width/2+1,width-2,width-2,col);}
 if(light)rect(c,x-1,y-1,2,3,light);
}
export function drawPixelFighter(ctx,x,y,o={}){
 if(!canvas)return;
 const c=canvas.getContext('2d');c.clearRect(0,0,80,88);c.save();c.translate(40,76);
 const form=getEvolution(o.level||1).id, t=o.animTime||0, walk=o.animState==='walk', attack=o.animState==='attack', cast=o.animState==='cast', flying=['fly','jump','dash'].includes(o.animState);
 const stride=walk?Math.round(Math.sin(t*11)*4):0,bob=walk?Math.round(Math.abs(Math.cos(t*11))):Math.round(Math.sin(t*3)*.5);
 c.translate(0,-bob);
 const skin=form==='horned'?'#d7b993':'#60af6d',light=form==='horned'?'#f4d9b1':'#b6df86',dark=form==='horned'?'#9f7760':'#307153';
 const robe=o.academy==='thuy'?'#357db4':o.academy==='loi'?'#8156a4':'#ae4d42';
 const rim='#15252d',gold='#efc773';
 if(form==='frog'){
  oval(c,-6, -5-stride*.3,7,4,rim);oval(c,-6,-5-stride*.3,5,3,dark);
  oval(c,6,-5+stride*.3,7,4,rim);oval(c,6,-5+stride*.3,5,3,skin);
  oval(c,0,-13,10,10,rim);oval(c,0,-13,9,9,skin);oval(c,2,-10,6,5,'#d6d28a');
  oval(c,0,-23,13,9,rim);oval(c,0,-23,12,8,skin);oval(c,-5,-29,5,5,rim);oval(c,6,-29,5,5,rim);
  oval(c,-5,-29,4,4,light);oval(c,6,-29,4,4,light);
  for(const ex of [-4,7]){rect(c,ex,-31,3,5,'#faf2c9');rect(c,ex+1,-30,2,4,'#142b25');rect(c,ex+1,-31,1,1,'#ffffff');}
  rect(c,-8,-22,17,1,dark);rect(c,3,-21,4,1,light);
  rect(c,-10,-16,20,3,robe);rect(c,-10,-13,4,9,robe);rect(c,-11,-6,3,4,gold);
  const punch=attack?15:cast?9:0;
  limb(c,-7,-15,-12-stride,-7,5,dark,light);limb(c,8,-15,10+punch,-10-(cast?9:0),5,skin,light);
  oval(c,11+punch,-10-(cast?9:0),4,3,rim);oval(c,11+punch,-10-(cast?9:0),3,2,light);
  for(const [px,py] of [[-8,-25],[0,-28],[7,-24]])rect(c,px,py,2,2,dark);
 }else{
  const high=form==='warrior'?0:4,headY=-33-high;
  // Rear sash and separated legs create a readable martial stance.
  rect(c,-9,-26-high,4,18,robe);rect(c,-12,-11,6,4,robe);
  limb(c,-4,-15,-5-stride,flying?-5:-2,6,'#243b49','#4b6570');
  limb(c,4,-15,5+stride,flying?-7:-2,6,'#2f4b59','#597782');
  rect(c,-9-stride,-3,8,4,'#111e2a');rect(c,3+stride,-3,9,4,'#111e2a');rect(c,4+stride,-3,5,1,gold);
  limb(c,-6,-27-high,-10-stride,-17-high,6,dark,skin);
  rect(c,-7,-29-high,14,16,rim);rect(c,-6,-28-high,12,14,robe);rect(c,-4,-26-high,3,9,'#f2c77d');rect(c,3,-25-high,3,9,'#ffffff22');
  rect(c,-7,-16,14,3,'#253844');rect(c,-1,-16,3,3,gold);rect(c,0,-13,2,5,gold);
  oval(c,0,headY,9,8,rim);oval(c,1,headY,8,7,skin);oval(c,4,headY+2,4,4,light);
  if(form==='warrior'){
   oval(c,-5,headY-6,4,4,dark);oval(c,5,headY-6,4,4,skin);
   for(const ex of [-4,5]){rect(c,ex,headY-7,3,4,'#f8efc4');rect(c,ex+1,headY-6,2,3,'#142d26');}
  }else{
   // Splayed horns remain visible independently of the cosmetic headband.
   for(const side of [-1,1]){rect(c,side*8-1,headY-10,3,7,rim);rect(c,side*9-1,headY-14,3,6,rim);rect(c,side*10-1,headY-16,2,4,gold);rect(c,side*9,headY-13,1,7,'#fff0b2');}
   rect(c,-8,headY-7,16,5,'#1c3038');rect(c,-9,headY-9,5,5,'#203946');rect(c,-3,headY-10,6,5,'#31505c');rect(c,4,headY-8,5,5,'#152a34');
   for(const ex of [0,6]){rect(c,ex,headY,3,3,'#f9efcb');rect(c,ex+1,headY,2,3,'#153e3a');rect(c,ex,headY-1,4,1,'#152a2d');}
  }
  rect(c,2,headY+5,4,1,dark);
  if(o.hat!=='none'){rect(c,-8,headY-4,16,2,gold);rect(c,-11,headY-3,4,7,robe);}
  const punch=attack?((o.combo||0)%2?9:6):0;
  limb(c,6,-26-high,attack?12+punch:cast?13:10-stride,-18-high-(cast?10:0),6,skin,light);
  oval(c,attack?13+punch:cast?14:10-stride,-18-high-(cast?10:0),4,3,rim);oval(c,attack?13+punch:cast?14:10-stride,-18-high-(cast?10:0),3,2,light);
  rect(c,attack?10+punch:cast?11:7-stride,-20-high-(cast?10:0),2,5,robe);
 }
 if(attack){rect(c,29,-21,5,1,'#fff3b1');rect(c,31,-18,6,1,'#ffca69');rect(c,28,-15,5,1,'#fff3b1');}
 if(cast){oval(c,22,-35,4,4,'#679fc2');rect(c,20,-37,4,4,'#d2f9ff');}
 if(o.awakened || (o.upgradeLv||0)>=6){for(let i=0;i<7;i++){const a=t*3+i*6.28/7;rect(c,Math.cos(a)*17,-20+Math.sin(a)*23,1,2,gold);}}
 c.restore();ctx.save();ctx.globalAlpha*=o.alpha??1;ctx.translate(Math.round(x),Math.round(y));ctx.scale(o.flip?-1:1,1);ctx.imageSmoothingEnabled=false;ctx.drawImage(canvas,-40,-76);ctx.restore();
}

const mountCanvas=typeof document!=='undefined'?document.createElement('canvas'):null;
if(mountCanvas){mountCanvas.width=112;mountCanvas.height=80;}
export function drawPixelMount(ctx,x,y,flip,id,t){
 if(!mountCanvas||id==='none')return;const c=mountCanvas.getContext('2d');c.clearRect(0,0,112,80);c.save();c.translate(56,62);
 const flap=Math.round(Math.sin(t*9)*7),step=Math.round(Math.sin(t*12)*3),ink='#13232e';
 if(id==='su_tu'){
  for(const lx of [-14,12]){limb(c,lx,-10,lx+step,0,6,'#b17629','#edbb58');rect(c,lx+step-3,-1,9,3,ink);}
  oval(c,-2,-17,21,10,ink);oval(c,-2,-17,20,9,'#c48d37');oval(c,-3,-20,16,5,'#e8b95b');
  limb(c,-20,-19,-30,-29,3,'#aa6d30');oval(c,-30,-30,4,6,'#f17d35');
  oval(c,18,-23,13,14,ink);oval(c,18,-23,12,13,'#a45529');oval(c,20,-24,8,9,'#e3ac4b');rect(c,22,-27,4,2,'#fff4ae');rect(c,27,-22,4,4,ink);rect(c,18,-16,8,3,'#f3d18b');
 }else if(id==='dai_bang'){
  oval(c,0,-16,19,9,ink);oval(c,0,-16,18,8,'#86654b');
  for(let i=0;i<5;i++)limb(c,-3,-18,-22-i*3,-35+flap+i*3,5,'#b18f60','#e2d4a2');
  oval(c,19,-22,8,8,'#f0e4c6');rect(c,21,-24,3,2,ink);rect(c,26,-21,8,3,'#e5b456');
  for(let i=0;i<3;i++)rect(c,-30,-16+i*3,15,2,'#e6d7a8');
 }else if(id==='ca_map'||id==='ca_voi'){
  const whale=id==='ca_voi';oval(c,0,-17,whale?29:27,whale?13:10,ink);oval(c,0,-17,whale?28:26,whale?12:9,whale?'#426da3':'#539bb7');oval(c,4,-12,21,5,'#b8dce0');
  for(let i=0;i<9;i++)rect(c,-30-i,-22-i/2,3,12-i,'#477e9b');rect(c,16,-21,3,3,'#f5e2a5');rect(c,17,-21,2,2,ink);
  if(!whale)for(let i=0;i<10;i++)rect(c,-6+i/2,-33+i,2,i/2+2,'#42768d');
  else{limb(c,12,-29,10,-43,2,'#9ddde7');limb(c,10,-43,4,-47,2,'#d5fcff');limb(c,10,-43,17,-46,2,'#a4e4ee');}
  for(let i=0;i<8;i++)rect(c,-32+i*9,1+Math.sin(t*5+i)*2,6,1,'#8bdce9');
 }else{
  for(let i=0;i<8;i++){const px=-31+i*7,py=-14+Math.round(Math.sin(t*5+i*.8)*4);oval(c,px,py,7,7,ink);oval(c,px,py,6,6,i%2?'#3f9c70':'#6cb981');rect(c,px,py-10,2,5,'#e8c97f');}
  oval(c,25,-23,11,8,'#458e65');rect(c,24,-26,5,3,'#f5db89');rect(c,25,-26,2,2,'#253b38');limb(c,18,-28,12,-40,3,'#e6c987');limb(c,29,-29,33,-40,3,'#e6c987');rect(c,32,-19,10,2,'#c8dab5');
 }
 c.restore();ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(flip?-1:1,1);ctx.imageSmoothingEnabled=false;ctx.drawImage(mountCanvas,-56,-62);ctx.restore();
}
