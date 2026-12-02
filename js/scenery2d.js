// Original, resolution-independent scenery. All coordinates share the physics world.
const TAU = Math.PI * 2;
function shape(c, points, fill, stroke = '#253749') {
  c.beginPath(); points.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
  c.closePath(); c.fillStyle=fill; c.fill();
  if(stroke){ c.strokeStyle=stroke; c.lineWidth=.7; c.stroke(); }
}
export function crystal(c,x,y,size,color) {
  c.save(); c.translate(x,y); c.shadowColor=color; c.shadowBlur=9;
  shape(c,[[0,-size],[size*.48,-size*.42],[size*.3,0],[-size*.3,0],[-size*.46,-size*.4]],color);
  c.shadowBlur=0; shape(c,[[0,-size],[0,-size*.18],[size*.3,0],[size*.48,-size*.42]],'#ffffff66',null);
  c.restore();
}
export function drawForest(c,ox,t,region,groundY) {
  const warm=region.biome==='volcanic', col=warm?'#ffb670':'#8ee8d4';
  // Distant spires and pine groves move more slowly than the player.
  for(let i=-1;i<12;i++){
    const x=i*82-(ox*.32)%82, h=36+(Math.sin(i*7.2)+1)*24;
    c.fillStyle='#183b4c';
    c.fillRect(x,groundY-h,13,h);
    shape(c,[[x-9,groundY-h],[x+6,groundY-h-25],[x+22,groundY-h]],'#244958',null);
    c.fillStyle='#b6f7dd55'; c.fillRect(x+5,groundY-h+12,3,6);
  }
  const haze=c.createLinearGradient(0,groundY-100,0,groundY);
  haze.addColorStop(0,'#78dcc900');haze.addColorStop(1,warm?'#d8844433':'#78dcc933');
  c.fillStyle=haze;c.fillRect(0,groundY-100,640,100);
  for(let i=0;i<24;i++){
    const x=((i*79.73-ox*.65+t*(2+i%3))%680+680)%680-20;
    const y=groundY-25-(i*37.71)%150+Math.sin(t*.7+i)*5;
    c.globalAlpha=.25+.3*(1+Math.sin(t*1.5+i));c.fillStyle=col;
    c.beginPath();c.arc(x,y,i%4===0?1.2:.65,0,TAU);c.fill();
  }c.globalAlpha=1;
}
export function drawTerrain(c,ox,y,region,t){
  const lava=region.biome==='volcanic';
  const colors=lava?['#77574d','#4c3c43','#ffad67']:['#758e9d','#3a5266','#a8dbc1'];
  c.fillStyle=colors[1];c.fillRect(ox-4,y,648,60);
  // Irregular stone faces, lit facets, and seams instead of rectangular tiles.
  for(let row=0;row<3;row++) for(let x=Math.floor(ox/38)*38-38;x<ox+690;x+=38){
    const px=x+(row%2)*19, py=y+row*19;
    shape(c,[[px,py+3],[px+23,py],[px+38,py+9],[px+29,py+22],[px+6,py+20]],row%2?colors[1]:colors[0]);
    c.strokeStyle=lava?'#e7925655':'#c4e3d044';c.beginPath();c.moveTo(px+3,py+4);c.lineTo(px+22,py+2);c.stroke();
  }
  c.strokeStyle=colors[2];c.lineWidth=4;c.beginPath();c.moveTo(ox-4,y);c.lineTo(ox+644,y);c.stroke();
  for(let x=Math.floor(ox/23)*23;x<ox+660;x+=23){
    c.fillStyle=colors[2]; c.beginPath();c.ellipse(x,y-1,15,2.2,0,0,TAU);c.fill();
    const h=4+(1+Math.sin(x))*3;
    c.strokeStyle=lava?'#e9a85f':'#78baaa';c.lineWidth=1;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-2,y-h,x-6,y-h-2);c.moveTo(x+1,y);c.quadraticCurveTo(x+6,y-h,x+7,y-h-3);c.stroke();
    if(Math.floor(x/23)%5===0) crystal(c,x+9,y-2,6,lava?'#ffc77f':'#8be7f0');
  }
}
export function drawRuinPlatform(c,p,region){
  const {x,y,w}=p, lava=region.biome==='volcanic';
  c.save();
  shape(c,[[x,y],[x+w,y],[x+w-3,y+12],[x+w-17,y+22],[x+19,y+20],[x+3,y+11]],'#4c6275');
  for(let i=0;i<w-8;i+=24){
    shape(c,[[x+i+3,y+3],[x+i+22,y+2],[x+i+27,y+11],[x+i+16,y+17],[x+i+2,y+10]],i%48?'#7b94a0':'#98a9ad');
  }
  c.fillStyle=lava?'#edb88b':'#c3d9c6';c.beginPath();c.roundRect(x-2,y-2,w+4,5,2);c.fill();
  c.strokeStyle='#86bca5';c.lineWidth=1.5;
  for(let i=14;i<w;i+=31){c.beginPath();c.moveTo(x+i,y+2);c.bezierCurveTo(x+i-4,y+8,x+i+6,y+12,x+i+2,y+18);c.stroke();}
  crystal(c,x+12,y-2,8,lava?'#ffbd75':'#8ce7eb');
  c.restore();
}
export function drawVillage(c,y,t){
  c.save();c.translate(155,y);
  // Crooked plaster tower, timber framing, luminous windows, scalloped roofs.
  shape(c,[[-38,0],[-38,-54],[31,-54],[37,0]],'#ded1ac');
  c.fillStyle='#725852';c.fillRect(-37,-51,5,51);c.fillRect(29,-51,5,51);c.fillRect(-36,-22,68,3);
  shape(c,[[-49,-50],[-28,-65],[-7,-93],[8,-74],[46,-49],[15,-53],[-5,-59],[-26,-53]],'#355970');
  c.strokeStyle='#6c97a3';c.lineWidth=1;
  for(let i=0;i<4;i++){c.beginPath();c.moveTo(-32+i*3,-54-i*6);c.quadraticCurveTo(-5,-57-i*6,31-i*7,-53-i*6);c.stroke();}
  shape(c,[[20,-69],[20,-88],[29,-90],[30,-65]],'#a08c7b');
  for(const x of [-23,15]){
    const glow=c.createRadialGradient(x,-36,1,x,-36,20);glow.addColorStop(0,'#ffda9377');glow.addColorStop(1,'#ffda9300');
    c.fillStyle=glow;c.fillRect(x-20,-56,40,40);
    c.fillStyle='#ffd98a';c.beginPath();c.roundRect(x-5,-44,10,15,4);c.fill();
    c.strokeStyle='#735f54';c.stroke();c.beginPath();c.moveTo(x,-44);c.lineTo(x,-29);c.moveTo(x-5,-37);c.lineTo(x+5,-37);c.stroke();
  }
  c.fillStyle='#3b3c48';c.beginPath();c.roundRect(-8,-24,17,25,[9,9,0,0]);c.fill();
  c.fillStyle='#eacb83';c.beginPath();c.arc(5,-11,1,0,TAU);c.fill();
  c.strokeStyle='#abc8b5';c.lineWidth=2;c.beginPath();c.moveTo(-33,-48);c.bezierCurveTo(-20,-37,-38,-20,-27,-5);c.stroke();
  for(let i=0;i<6;i++){c.fillStyle='#6ea68c';c.beginPath();c.ellipse(-30+Math.sin(i*2)*4,-42+i*6,4,1.8,i,0,TAU);c.fill();}
  c.save();c.translate(-46,-43);c.rotate(Math.sin(t*2)*.07);c.strokeStyle='#7e6759';c.beginPath();c.moveTo(0,-8);c.lineTo(0,0);c.stroke();
  c.fillStyle='#ffbd78';c.shadowColor='#ffb96a';c.shadowBlur=12;c.beginPath();c.ellipse(0,4,4,6,0,0,TAU);c.fill();c.restore();
  c.restore();
}
export function drawSmoothMagic(c,combat,t){
  c.save();c.globalCompositeOperation='screen';
  for(const p of combat.projectiles){
    c.save();c.translate(p.x,p.y);c.scale(p.vx<0?-1:1,1);
    const ice=p.type==='icelance',color=ice?'#a4f4ff':'#ffb34f';
    c.shadowColor=color;c.shadowBlur=10;
    const g=c.createLinearGradient(-25,0,6,0);g.addColorStop(0,ice?'#74d5ff00':'#ff733300');g.addColorStop(1,color);
    c.fillStyle=g;c.beginPath();c.moveTo(7,0);c.bezierCurveTo(-5,-12,-12,-3,-29,-4);c.quadraticCurveTo(-10,9,7,0);c.fill();
    if(ice)shape(c,[[10,0],[-3,-3],[-8,0],[-3,3]],'#e8ffff',null);
    else{c.fillStyle='#fff2c4';c.beginPath();c.ellipse(0,0,5,3.5,0,0,TAU);c.fill();}
    c.restore();
  }
  for(const h of combat.blackHoles){
    c.save();c.translate(h.x,h.y);c.rotate(t);c.shadowColor='#c6a0ff';c.shadowBlur=12;c.strokeStyle='#e5c2ff';c.lineWidth=1.5;
    for(let i=0;i<3;i++){c.rotate(TAU/3);c.beginPath();c.ellipse(0,0,22,8,.4,0,Math.PI*1.6);c.stroke();}c.restore();
  }c.restore();
}
export function drawPortal2D(c,x,y,t,color='#bf9bf5'){
 c.save();c.translate(x,y-20);const halo=c.createRadialGradient(0,0,5,0,0,30);halo.addColorStop(0,'#9e78cb22');halo.addColorStop(1,'#9e78cb00');c.fillStyle=halo;c.fillRect(-30,-32,60,64);
 c.strokeStyle='#506a80';c.lineWidth=5;c.beginPath();c.ellipse(0,0,12,22,0,Math.PI,TAU);c.stroke();
 const g=c.createRadialGradient(0,0,1,0,0,22);g.addColorStop(0,'#141b3f');g.addColorStop(.8,'#7952bb77');g.addColorStop(1,'#c7b5ff00');c.fillStyle=g;c.beginPath();c.ellipse(0,0,11,21,0,0,TAU);c.fill();
 c.strokeStyle=color;c.lineWidth=1.2;c.beginPath();c.ellipse(0,0,10,20,0,0,TAU);c.stroke();
 for(let i=0;i<8;i++){const a=i*TAU/8+t*.5;c.fillStyle='#eee2ff';c.beginPath();c.arc(Math.cos(a)*10,Math.sin(a)*20,1,0,TAU);c.fill();}
 c.restore();
}
export function drawSpiritPet(c,x,y,t,color='#b6f6e9'){
 c.save();c.translate(x,y+Math.sin(t*4)*2);c.shadowColor=color;c.shadowBlur=9;
 c.fillStyle='#35536b';c.strokeStyle='#c1e7e2';c.lineWidth=.8;
 c.beginPath();c.moveTo(-7,-2);c.lineTo(-6,-10);c.lineTo(-2,-6);c.quadraticCurveTo(0,-7,3,-6);c.lineTo(7,-10);c.lineTo(7,-2);c.bezierCurveTo(10,9,-9,10,-7,-2);c.fill();c.stroke();
 c.strokeStyle=color;c.lineWidth=1.4;c.beginPath();c.moveTo(-3,-1);c.lineTo(-2,1);c.moveTo(3,-1);c.lineTo(4,1);c.stroke();
 c.beginPath();c.moveTo(-6,6);c.bezierCurveTo(-16,6,-9,-2,-13,-2);c.stroke();
 c.restore();
}
