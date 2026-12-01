// Layered pixel scenery: cached foliage clusters and faceted cliffs, animated water.
const textures=new Map();
const noise=(x,y,s=1)=>{const n=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return n-Math.floor(n);};
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function polygon(c,p,col){c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
const foliage={mystic:['#153740','#224b50','#2f5c5d','#47736b','#70958a','#98b2a0','#c0cdb0'],green:['#1c3d42','#29564b','#387553','#529553','#79b856','#a3cf68','#d0e78c'],pink:['#393c57','#60516c','#88638d','#b17fae','#d198c9','#edbadc','#f9d9e7'],ice:['#213c54','#285976','#2b83a1','#3ba8c5','#71cde0','#a4e7ec','#dcfcf4']};
function treeTexture(theme,seed){
 const key=`hd-tree:${theme}:${seed}`;if(textures.has(key))return textures.get(key);
 const cv=canvas(576,624),c=cv.getContext('2d');c.scale(4,4);
 const bark=c.createLinearGradient(56,0,88,0);bark.addColorStop(0,'#455d61');bark.addColorStop(.4,'#9c9384');bark.addColorStop(1,'#4d6265');
 c.fillStyle=bark;c.strokeStyle='#354e53';c.lineWidth=1;
 c.beginPath();c.moveTo(58,154);c.bezierCurveTo(75,130,68,111,62,77);c.lineTo(75,65);c.bezierCurveTo(70,110,76,138,93,154);c.quadraticCurveTo(74,146,58,154);c.fill();c.stroke();
 for(const [x,y]of [[30,55],[107,43],[46,30],[112,75]]){c.lineWidth=4;c.strokeStyle='#617572';c.beginPath();c.moveTo(71,115);c.quadraticCurveTo(65,80,x,y);c.stroke();c.lineWidth=.8;c.strokeStyle='#abb3a0';c.stroke();}
 const cols=foliage[theme]||foliage.green,centers=[[34,60,28,22],[59,37,31,27],[91,36,30,26],[111,61,25,24],[73,65,41,28]];
 for(const [cx,cy,rx,ry]of centers){const g=c.createRadialGradient(cx-rx*.3,cy-ry*.4,1,cx,cy,rx);g.addColorStop(0,cols[5]);g.addColorStop(.6,cols[3]);g.addColorStop(1,cols[0]);c.fillStyle=g;c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);c.fill();}
 for(let i=0;i<640;i++){
  const x=8+noise(i,0,seed)*128,y=10+noise(i,1,seed)*86;
  if(!centers.some(([cx,cy,rx,ry])=>((x-cx)/rx)**2+((y-cy)/ry)**2<.92))continue;
  const r=1.2+noise(i,2,seed)*3.6,shade=Math.min(5,Math.max(1,Math.floor((1-y/115)*4+noise(i,3,seed)*2)));
  const g=c.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,cols[Math.min(6,shade+1)]);g.addColorStop(1,cols[Math.max(0,shade-1)]);
  c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.65,noise(i,4,seed)*2,0,Math.PI*2);c.fill();
  if(i%5===0){c.strokeStyle=cols[Math.min(6,shade+1)];c.lineWidth=.25;c.beginPath();c.moveTo(x-r*.4,y);c.lineTo(x+r*.4,y);c.stroke();}
 }
 c.strokeStyle='#bec3a166';c.lineWidth=.45;for(let i=0;i<12;i++){c.beginPath();c.moveTo(66+i%5*2,106+i*2);c.quadraticCurveTo(70+i%5*2,120+i,68+i%5*2,139+i%8);c.stroke();}
 textures.set(key,cv);return cv;
}
export function drawTree(c,x,y,size=1,theme='green',seed=1){const tree=treeTexture(theme,seed);c.drawImage(tree,Math.round(x-72*size),Math.round(y-154*size),Math.round(144*size),Math.round(156*size));}
function rockTexture(w,h,seed,floating,ice){
 const key=`rock:${w}:${h}:${seed}:${floating}:${ice}`;if(textures.has(key))return textures.get(key);
 const cv=canvas((w+8)*4,(h+10)*4),c=cv.getContext('2d');c.scale(4,4);const pal=ice?['#273e52','#3d5363','#5a6a72','#82918d','#a6afa3']:['#283c46','#4b4c49','#726453','#94816a','#bcaa80'];
 c.save();c.beginPath();c.moveTo(3,3);c.lineTo(w+4,3);if(floating){c.lineTo(w-5,h*.48);c.lineTo(w*.74,h*.8);c.lineTo(w*.57,h);c.lineTo(w*.24,h*.76);c.lineTo(8,h*.37);}else{c.lineTo(w+4,h+8);c.lineTo(3,h+8);}c.closePath();c.clip();c.fillStyle=pal[0];c.fillRect(0,0,w+8,h+10);
 for(let row=0;row<Math.ceil(h/18)+1;row++)for(let col=-1;col<Math.ceil(w/22)+1;col++){
  const x=col*22+(row%2)*11,y=row*18+6,n=noise(col,row,seed),light=Math.floor(n*3)+1;
  const pts=[[x+3,y-2],[x+16,y-4],[x+25,y+5],[x+20,y+17],[x+7,y+19],[x-1,y+10]];
  const stone=c.createLinearGradient(x,y-4,x+20,y+19);stone.addColorStop(0,pal[Math.min(4,light+1)]);stone.addColorStop(1,pal[light]);polygon(c,pts,stone);polygon(c,[[x+3,y-2],[x+16,y-4],[x+25,y+5],[x+14,y+3],[x+4,y+6]],pal[Math.min(4,light+1)]);
  c.strokeStyle=pal[0];c.lineWidth=.45;c.beginPath();c.moveTo(x+21,y+6);c.lineTo(x+15,y+10);c.lineTo(x+17,y+17);c.stroke();
  if(n>.6){c.fillStyle='#b2bc9b';c.fillRect(x+5,y+7,2,1);c.fillRect(x+9,y+4,3,1);}
 }
 c.restore();
 const grass=ice?['#3c7796','#6db9d2','#b0eced']:['#35684c','#68a653','#b2d569'];
 for(let x=1;x<w+6;x++){const thick=3+Math.floor(noise(x,0,seed)*4);c.fillStyle=grass[1];c.fillRect(x,1,1,thick);c.fillStyle=grass[2];c.fillRect(x,0,1,2);if(noise(x,2,seed)>.72){c.fillStyle=grass[0];c.fillRect(x,4,1,5+noise(x,3,seed)*9);}}
 for(let i=0;i<w/8;i++){const x=i*8+3;c.fillStyle=grass[1];c.fillRect(x,-1,1,3);if(i%3===0){c.fillStyle=ice?'#e9fcff':'#f0d994';c.fillRect(x,-2,2,2);}}
 textures.set(key,cv);return cv;
}
export function waterfall(c,x,top,bottom,t,width=11){
 const h=bottom-top;if(h<=0)return;c.save();c.fillStyle='#2b7b9caa';c.fillRect(x-2,top,width+4,h);c.fillStyle='#71d5e8dd';c.fillRect(x,top,width,h);c.fillStyle='#cbfaf1';c.fillRect(x,top,width,3);
 for(let i=0;i<7;i++){const xx=x+1+(i*7)%width,yy=top+((t*(38+i*3)+i*17)%h);c.fillStyle=i%2?'#e9fff1':'#adf1ed';c.fillRect(xx,yy,1,Math.min(12,h-(yy-top)));}
 for(let i=0;i<9;i++){const a=t*5+i,y=bottom-2-Math.abs(Math.sin(a))*4;c.fillStyle=i%2?'#f0fff4':'#a8e5e3';c.fillRect(x-width*.4+i*width*.23,y,3,2);}
 c.restore();
}
export function drawFloatingIsland(c,p,reg,t,ground){
 const ice=reg.id===2,seed=Math.floor(p.x/13),h=35+Math.round(p.w*.13);
 if(p.w>=110)drawTree(c,p.x+p.w*.77,p.y, .37,ice?'ice':reg.night?'mystic':'green',seed%5+1);
 c.drawImage(rockTexture(p.w,h,seed,true,ice),p.x-4,p.y,p.w+8,h+10);
 if(seed%3===1 || p.x===285 || p.x===430)waterfall(c,p.x+p.w*.36,p.y+3,ground,t,8);
}
export function drawLushGround(c,ox,y,reg,t){
 const ice=reg.id===2;for(let x=Math.floor(ox/256)*256-256;x<ox+900;x+=256)c.drawImage(rockTexture(256,78,3,false,ice),x-4,y,264,88);
}
export function drawForegroundGrove(c,ox,y,reg,t){
 for(const [x,scale,seed]of [[78,.69,3],[332,.83,5],[915,.75,1],[1370,.88,4],[1780,.72,2]]){
  if(x<ox-130||x>ox+770)continue;
  drawTree(c,x,y,scale,reg.id===2?'ice':x===332&&reg.id===1?'pink':reg.night?'mystic':'green',seed);
 }
}
export function drawLushBackdrop(c,ox,t,reg){
 const cave=reg.biome==='cave',night=reg.night,sky=c.createLinearGradient(0,0,0,360);sky.addColorStop(0,night?'#143547':'#54bee4');sky.addColorStop(1,night?'#527c83':'#d7f3dc');c.fillStyle=sky;c.fillRect(0,0,640,360);
 // Puffy cloud banks consist of lit clusters with a shadowed base, not flat ellipses.
 if(night){
  const mx=420-ox*.035,g=c.createRadialGradient(mx,62,10,mx,62,65);g.addColorStop(0,'#b6e4db44');g.addColorStop(1,'#b6e4db00');c.fillStyle=g;c.fillRect(mx-65,-3,130,130);c.fillStyle='#cee7da';c.beginPath();c.arc(mx,62,23,0,Math.PI*2);c.fill();for(let i=0;i<12;i++){c.fillStyle='#92b4ad33';c.beginPath();c.ellipse(mx-13+noise(i,0)*26,47+noise(i,1)*27,1+noise(i,2)*4,1+noise(i,3)*3,0,0,6.29);c.fill();}
  for(let i=0;i<25;i++){c.fillStyle='#ccded477';c.fillRect(i*27%640,noise(i,7)*90,1,1);}
 }
 if(!night&&!cave)for(let i=-1;i<7;i++){
  const x=i*140-(ox*.06)%140+(t*.7)%140,y=35+(i%3)*27;
  for(let j=0;j<5;j++){const cx=x+j*16,cy=y-Math.sin(j/4*Math.PI)*20;c.fillStyle='#b7e7df';c.beginPath();c.arc(cx,cy+4,14+(j%2)*4,0,6.29);c.fill();c.fillStyle='#f0fff0';c.beginPath();c.arc(cx-2,cy,13+(j%2)*4,0,6.29);c.fill();}
  c.fillStyle='#e4fbec';c.fillRect(x-12,y+6,88,6);
 }
 const layers=night?[['#3c6375',.10,115],['#315b6c',.19,155],['#224e5d',.32,205]]:[['#97ced2',.10,105],['#72b4bf',.19,150],['#51989f',.32,193]];
 for(const [col,speed,base]of layers){c.fillStyle=col;c.beginPath();c.moveTo(0,360);for(let x=0;x<=650;x+=9){const wx=x+ox*speed,h=base+Math.sin(wx*.014)*25+Math.sin(wx*.033)*14;c.lineTo(x,h);}c.lineTo(650,360);c.closePath();c.fill();}
 for(let i=-1;i<6;i++){const x=i*170-(ox*.26)%170,base=244+Math.sin(i*3)*11;polygon(c,[[x,360],[x+7,base-95],[x+37,base-111],[x+66,base-81],[x+74,360]],night?'#315461':'#628f96');polygon(c,[[x+7,base-95],[x+25,base-106],[x+31,360],[x+4,360]],night?'#4b707b':'#85abb0');c.fillStyle=night?'#72918a':'#a0c3bb';for(let j=0;j<6;j++)c.fillRect(x+12+j*7,base-80+j%3*8,2,30+j%2*13);}
 if(night)for(let i=-1;i<6;i++){
  const x=i*150-(ox*.32)%150,base=274-i%2*16;c.fillStyle='#355966';c.fillRect(x,base-66,9,66);c.fillRect(x+43,base-66,9,66);c.fillRect(x-4,base-72,60,8);c.fillStyle='#6a8280';c.fillRect(x-4,base-72,60,1);c.fillRect(x+2,base-61,2,50);c.fillRect(x+45,base-61,2,50);c.fillStyle='#685470';c.fillRect(x+21,base-60,11,29);c.strokeStyle='#a99269';c.lineWidth=.6;c.beginPath();c.ellipse(x+26.5,base-47,3,5,0,0,6.29);c.stroke();
 }
 // Distant treeline and soft valley haze separate gameplay islands from the landscape.
 for(let i=0;i<14;i++)drawTree(c,i*55-(ox*.41)%55,300+Math.sin(i)*14,.45,night?'mystic':'green',i%4+1);
 const mist=c.createLinearGradient(0,230,0,360);mist.addColorStop(0,'#c3e5d100');mist.addColorStop(1,night?'#8ab9b433':'#d2ebcd77');c.fillStyle=mist;c.fillRect(0,230,640,130);
}
