import {drawAnimeSkyline} from './animeVillage.js';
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
 // Branches and irregular leaf sprays, rather than spherical canopy blobs.
 for(let i=0;i<30;i++){const x=12+noise(i,21,seed)*118,y=17+noise(i,22,seed)*65;c.strokeStyle=i%2?'#687765':'#394c44';c.lineWidth=.5+noise(i,23,seed)*1.2;c.beginPath();c.moveTo(70,112);c.bezierCurveTo(66,75,x-9,y+12,x,y);c.stroke();}
 for(let i=0;i<1100;i++){const x=5+noise(i,24,seed)*133,y=7+noise(i,25,seed)*88;
 if(!centers.some(([cx,cy,rx,ry])=>((x-cx)/rx)**2+((y-cy)/ry)**2<.85+noise(i,26,seed)*.30))continue;
 const shade=Math.min(5,Math.max(0,Math.floor(4-y/24+noise(i,27,seed)*2))),r=1+noise(i,28,seed)*3.2;c.fillStyle=cols[shade];c.beginPath();c.ellipse(x,y,r*1.4,r*.6,noise(i,29,seed)*3,0,6.29);c.fill();}
 for(let i=0;i<2800;i++){
  const x=8+noise(i,0,seed)*128,y=10+noise(i,1,seed)*86;
  if(!centers.some(([cx,cy,rx,ry])=>((x-cx)/rx)**2+((y-cy)/ry)**2<.92))continue;
  const r=.35+noise(i,2,seed)*1.6,shade=Math.min(5,Math.max(1,Math.floor((1-y/115)*4+noise(i,3,seed)*2)));
  const g=c.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,cols[Math.min(6,shade+1)]);g.addColorStop(1,cols[Math.max(0,shade-1)]);
  c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.40,noise(i,4,seed)*3,0,Math.PI*2);c.fill();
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
 // Eroded stone is evaluated per pixel, with strata, fissures and moss.
 const img=c.createImageData(cv.width,cv.height),rgba=img.data;
 const rgb=ice?[89,111,128]:[95,88,73];
 const smooth=(x,y,scale)=>{const a=x/scale,b=y/scale,ix=Math.floor(a),iy=Math.floor(b),u=(a-ix)**2*(3-2*(a-ix)),v=(b-iy)**2*(3-2*(b-iy));return (noise(ix,iy,seed)*(1-u)+noise(ix+1,iy,seed)*u)*(1-v)+(noise(ix,iy+1,seed)*(1-u)+noise(ix+1,iy+1,seed)*u)*v;};
 const height=(x,y)=>smooth(x,y,22)*.65+smooth(x,y,7)*.25+smooth(x,y,2)*.1;
 for(let py=0;py<cv.height;py++)for(let px=0;px<cv.width;px++){
  const x=px/4,y=py/4,ht=height(x,y),dx=height(x+.5,y)-height(x-.5,y),dy=height(x,y+.5)-height(x,y-.5);
  const vein=Math.abs(Math.sin(x*.13+smooth(x,y,28)*5+y*.031)),strata=Math.abs(Math.sin(y*.17+smooth(x,y,16)*2)),crack=vein<.028||strata<.025;
  let light=.65+ht*.60-dx*3-dy*5;if(crack)light*=.40;
  const grit=(noise(px,py,seed)-.5)*8,moss=y<13+smooth(x,y,12)*15&&smooth(x,y,5)>.46;
  const i=(py*cv.width+px)*4;
  rgba[i]=Math.max(0,Math.min(255,rgb[0]*light+grit-(moss?21:0)));rgba[i+1]=Math.max(0,Math.min(255,rgb[1]*light+grit+(moss?16:0)));rgba[i+2]=Math.max(0,Math.min(255,rgb[2]*light+grit-(moss?9:0)));rgba[i+3]=255;
 }
 const stone=canvas(cv.width,cv.height);stone.getContext('2d').putImageData(img,0,0);c.drawImage(stone,0,0,w+8,h+10);
 c.restore();
 const grass=ice?['#3c7796','#6db9d2','#b0eced']:['#35684c','#68a653','#b2d569'];
 const turf=c.createLinearGradient(0,0,0,8);turf.addColorStop(0,grass[2]);turf.addColorStop(1,grass[0]);c.fillStyle=turf;c.fillRect(3,1,w,5);
 for(let i=0;i<w*5;i++){const x=3+noise(i,7,seed)*w,y=1+noise(i,8,seed)*4,len=.7+noise(i,9,seed)*3;c.strokeStyle=grass[i%3];c.lineWidth=.18;c.beginPath();c.moveTo(x,y+len);c.quadraticCurveTo(x-.3,y,x+.6,y-len*.4);c.stroke();}
 for(let i=0;i<w/13;i++){const x=4+i*13,y=noise(i,11,seed)*3;if(i%3===0){c.strokeStyle=grass[1];c.lineWidth=.24;c.beginPath();c.moveTo(x,y+3);c.lineTo(x,y-2);c.stroke();for(let j=0;j<5;j++){c.fillStyle=i%2?'#d5b6d4':'#ebd8ae';c.beginPath();c.ellipse(x+Math.cos(j*1.26)*.65,y-2+Math.sin(j*1.26)*.65,.45,.35,j,0,6.29);c.fill();}}}
 textures.set(key,cv);return cv;
}
export function waterfall(c,x,top,bottom,t,width=11){
 const h=bottom-top;if(h<=0)return;c.save();
 const g=c.createLinearGradient(x,0,x+width,0);g.addColorStop(0,'#b9ede6aa');g.addColorStop(.12,'#b6edebee');g.addColorStop(.35,'#4aacc4dd');g.addColorStop(.75,'#5fc2d4cc');g.addColorStop(1,'#dcfff099');c.fillStyle=g;
 c.beginPath();c.moveTo(x,top);c.bezierCurveTo(x+.5,top+h*.3,x-1,bottom-h*.2,x-2,bottom);c.lineTo(x+width+2,bottom);c.bezierCurveTo(x+width-1,bottom-h*.2,x+width+.5,top+h*.3,x+width,top);c.closePath();c.fill();
 c.save();c.clip();for(let i=0;i<width*4;i++){const xx=x+i*.25,yy=top+((t*(43+i%5*5)+i*11)%h),len=4+i%7*1.3;c.strokeStyle=i%3?'#c7f5ed66':'#f1fff3bb';c.lineWidth=.18+i%2*.13;c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+Math.sin(t*3+i)*.4,yy+len*.5,xx+.4,yy+len);c.stroke();}c.restore();
 for(let i=0;i<22;i++){const a=t*4+i*1.7,xx=x+width*.5+Math.sin(a)*width*.8,y=bottom-Math.abs(Math.cos(a*.7))*(2+i%4);c.fillStyle=i%3?'#d4f9ef88':'#f3fff2cc';c.beginPath();c.ellipse(xx,y,.6+i%3*.3,.3+i%2*.2,0,0,6.29);c.fill();}
 const mist=c.createRadialGradient(x+width*.5,bottom,0,x+width*.5,bottom,width*1.8);mist.addColorStop(0,'#d8f7e844');mist.addColorStop(1,'#d8f7e800');c.fillStyle=mist;c.fillRect(x-width*1.5,bottom-width,width*4,width*2);c.restore();
}

export function drawFloatingIsland(c,p,reg,t,ground){
 const ice=reg.id===2,seed=Math.floor(p.x/13),h=35+Math.round(p.w*.13);
 if(p.w>=110)drawTree(c,p.x+p.w*.77,p.y, .37,ice?'ice':reg.night?'mystic':'green',seed%5+1);
 c.drawImage(rockTexture(p.w,h,seed,true,ice),p.x-4,p.y,p.w+8,h+10);
 if(t!==null && (seed%3===1 || p.x===285 || p.x===430))waterfall(c,p.x+p.w*.36,p.y+3,ground,t,8);
}
export function drawLushGround(c,ox,y,reg,t){
 const ice=reg.id===2;for(let x=Math.floor(ox/256)*256-256;x<ox+900;x+=256)c.drawImage(rockTexture(256,78,3,false,ice),x-4,y,264,88);
}
export function drawForegroundGrove(c,ox,y,reg,t){
 for(const [x,scale,seed]of [[78,.92,3],[332,.83,5],[915,.75,1],[1370,.88,4],[1780,.72,2]]){
  if(x<ox-130||x>ox+770)continue;
  drawTree(c,x,y,scale,reg.id===2?'ice':x===332&&reg.id===1?'pink':reg.night?'mystic':'green',seed);
 }
}
function mountainMaterial(col,seed){
 const key='mountain-material:'+col+seed;if(textures.has(key))return textures.get(key);
 const cv=canvas(768,360),c=cv.getContext('2d'),img=c.createImageData(768,360),rgb=col.slice(1).match(/../g).map(v=>parseInt(v,16));
 const grids=[48,17,5].map((step,k)=>{const w=Math.ceil(768/step)+3,h=Math.ceil(360/step)+3,data=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)data[y*w+x]=noise(x,y,seed+k*3);return{step,w,data};});
 const sample=(g,x,y)=>{const xx=x/g.step,yy=y/g.step,ix=Math.floor(xx),iy=Math.floor(yy),u=xx-ix,v=yy-iy,a=g.data[iy*g.w+ix],b=g.data[iy*g.w+ix+1],d=g.data[(iy+1)*g.w+ix],e=g.data[(iy+1)*g.w+ix+1];return(a*(1-u)+b*u)*(1-v)+(d*(1-u)+e*u)*v;};
 for(let y=0;y<360;y++)for(let x=0;x<768;x++){const broad=sample(grids[0],x,y),mid=sample(grids[1],x,y),fine=sample(grids[2],x,y),erosion=Math.abs(Math.sin(x*.085+broad*7+y*.008)),shade=.88+broad*.15+(mid-.5)*.11+(fine-.5)*.045-(erosion<.06?.055:0),i=(y*768+x)*4;img.data[i]=rgb[0]*shade;img.data[i+1]=rgb[1]*shade;img.data[i+2]=rgb[2]*shade;img.data[i+3]=255;}
 c.putImageData(img,0,0);textures.set(key,cv);return cv;
}
function animeCloud(seed){
 const key='anime-cloud:'+seed;if(textures.has(key))return textures.get(key);const cv=canvas(512,224),c=cv.getContext('2d'),img=c.createImageData(512,224);
 const lobes=[[16,35,16,8],[29,28,17,12],[46,20,19,18],[67,23,20,16],[86,30,18,12],[108,36,17,8]];
 for(let py=0;py<224;py++)for(let px=0;px<512;px++){const x=px/4,y=py/4;let dist=10,cy=0;for(const [cx,yy,rx,ry]of lobes){const d=((x-cx)/rx)**2+((y-yy)/ry)**2;if(d<dist){dist=d;cy=yy;}}const edge=(1-dist)*10+(noise(Math.floor(px/4),Math.floor(py/4),seed)-.5)*.25;if(edge<=0)continue;const shade=Math.max(0,Math.min(1,(y-cy+8)/24)),grain=noise(px,py,seed)*1.5,i=(py*512+px)*4;img.data[i]=255-shade*38+grain;img.data[i+1]=255-shade*16+grain;img.data[i+2]=243-shade*17+grain;img.data[i+3]=Math.min(255,edge*255);}
 c.putImageData(img,0,0);textures.set(key,cv);return cv;
}
export function drawLushBackdrop(c,ox,t,reg){
 const cave=reg.biome==='cave',night=reg.night,sky=c.createLinearGradient(0,0,0,360);sky.addColorStop(0,night?'#143547':'#54bee4');sky.addColorStop(1,night?'#527c83':'#d7f3dc');c.fillStyle=sky;c.fillRect(0,0,640,360);
 // Puffy cloud banks consist of lit clusters with a shadowed base, not flat ellipses.
 if(night){
  const mx=420-ox*.035,g=c.createRadialGradient(mx,62,10,mx,62,65);g.addColorStop(0,'#b6e4db44');g.addColorStop(1,'#b6e4db00');c.fillStyle=g;c.fillRect(mx-65,-3,130,130);c.fillStyle='#cee7da';c.beginPath();c.arc(mx,62,23,0,Math.PI*2);c.fill();for(let i=0;i<12;i++){c.fillStyle='#92b4ad33';c.beginPath();c.ellipse(mx-13+noise(i,0)*26,47+noise(i,1)*27,1+noise(i,2)*4,1+noise(i,3)*3,0,0,6.29);c.fill();}
  for(let i=0;i<25;i++){c.fillStyle='#ccded477';c.fillRect(i*27%640,noise(i,7)*90,1,1);}
 }
 if(!night&&!cave)for(let i=-1;i<6;i++){
  const x=i*155-(ox*.06)%155+(t*.7)%155,y=12+(i%3)*22;
  c.drawImage(animeCloud((i+6)%3),x,y,140,61);
 }

 const layers=night?[['#3c6375',.10,115],['#315b6c',.19,155],['#224e5d',.32,205]]:[['#97ced2',.10,105],['#72b4bf',.19,150],['#51989f',.32,193]];
 for(const [col,speed,base]of layers){
  const ridge=c.createLinearGradient(0,base-40,0,360);ridge.addColorStop(0,col);ridge.addColorStop(1,night?'#4c777b':'#b1d4a2');
  c.fillStyle=ridge;c.beginPath();c.moveTo(0,360);const height=wx=>base+Math.sin(wx*.014)*25+Math.sin(wx*.033)*14+Math.sin(wx*.071)*5+Math.sin(wx*.129)*2;
  for(let x=0;x<=650;x+=3)c.lineTo(x,height(x+ox*speed));c.lineTo(650,360);c.closePath();c.fill();
  c.save();c.clip();c.globalAlpha=.76;c.drawImage(mountainMaterial(col,Math.round(base)),0,0,650,360);c.restore();
 }
 if(!night&&!cave){
  const sx=96-ox*.025,sy=53,g=c.createRadialGradient(sx,sy,4,sx,sy,83);g.addColorStop(0,'#fff1bf88');g.addColorStop(1,'#ffe7b000');c.fillStyle=g;c.fillRect(sx-83,sy-83,166,166);
  c.fillStyle='#fff0c6';c.beginPath();c.arc(sx,sy,12,0,6.29);c.fill();
  c.save();c.globalCompositeOperation='screen';for(let i=0;i<5;i++){const ray=c.createLinearGradient(sx,sy,sx+160+i*15,350);ray.addColorStop(0,'#fff2bd00');ray.addColorStop(.3,'#fff2bd15');ray.addColorStop(1,'#fff2bd00');polygon(c,[[sx-4+i*4,sy],[sx+5+i*4,sy],[sx+190+i*46,360],[sx+140+i*39,360]],ray);}c.restore();
 }

 for(let i=-1;i<6;i++){
  const x=i*170-(ox*.26)%170,base=250+Math.sin(i*3)*11,top=base-100;
  const stone=c.createLinearGradient(x,top,x+75,base);stone.addColorStop(0,night?'#567680':'#84a6a5');stone.addColorStop(.3,night?'#365d6b':'#618b90');stone.addColorStop(1,night?'#264b5c':'#46777f');
  c.fillStyle=stone;c.beginPath();c.moveTo(x-20,360);c.bezierCurveTo(x+5,base-12,x-3,top+30,x+21,top+6);c.bezierCurveTo(x+34,top-13,x+45,top+4,x+52,top+19);c.bezierCurveTo(x+72,top+23,x+65,base-20,x+91,360);c.closePath();c.fill();
  c.save();c.clip();for(let j=0;j<35;j++){const xx=x+noise(i,j,4)*80,yy=top+noise(j,i,5)*150;c.strokeStyle=j%2?'#a5b2a120':'#1f425333';c.lineWidth=.4+noise(j,i,6);c.beginPath();c.moveTo(xx,yy);c.bezierCurveTo(xx-5,yy+9,xx+4,yy+15,xx-3,yy+28);c.stroke();}c.restore();
 }

 if(night)for(let i=-1;i<6;i++){
  const x=i*150-(ox*.32)%150,base=274-i%2*16;c.fillStyle='#355966';c.fillRect(x,base-66,9,66);c.fillRect(x+43,base-66,9,66);c.fillRect(x-4,base-72,60,8);c.fillStyle='#6a8280';c.fillRect(x-4,base-72,60,1);c.fillRect(x+2,base-61,2,50);c.fillRect(x+45,base-61,2,50);c.fillStyle='#685470';c.fillRect(x+21,base-60,11,29);c.strokeStyle='#a99269';c.lineWidth=.6;c.beginPath();c.ellipse(x+26.5,base-47,3,5,0,0,6.29);c.stroke();
 }
 drawAnimeSkyline(c,reg);
 // Distant treeline and soft valley haze separate gameplay islands from the landscape.
 for(let i=0;i<14;i++)drawTree(c,i*55-(ox*.41)%55,300+Math.sin(i)*14,.45,night?'mystic':'green',i%4+1);
 const mist=c.createLinearGradient(0,230,0,360);mist.addColorStop(0,'#c3e5d100');mist.addColorStop(1,night?'#8ab9b433':'#d2ebcd77');c.fillStyle=mist;c.fillRect(0,230,640,130);
}

export function drawPlatformWater(c,platforms,t,ground,ox=0){for(const p of platforms){if(p.x+p.w<ox-30||p.x>ox+680)continue;const seed=Math.floor(p.x/13);if(seed%3===1||p.x===285||p.x===430)waterfall(c,p.x+p.w*.36,p.y+3,ground,t,8);}}
