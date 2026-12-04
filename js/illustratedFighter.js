// Illustrated 2D mage. All shapes, material samples and portraits are original Canvas code.
import {mixedFighterPose} from './fighterPose.js';
import {getEvolution} from './evolution.js';
const TAU=Math.PI*2,INK='#263044',heads=new Map();
const COLORS={hoa:['#f9dcac','#dba076','#a95350','#653c50','#e7bf79'],thuy:['#c9e9e8','#7cb8c5','#3b6a90','#2b3c64','#c7c5a0'],loi:['#e7d7f0','#b6a4cd','#6b558c','#383653','#d5bb87']};
function shape(c,p,fill,outline=INK,w=.42){c.beginPath();p.forEach((a,i)=>{if(!i)c.moveTo(a[0],a[1]);else if(a.length===4)c.quadraticCurveTo(...a);else if(a.length===6)c.bezierCurveTo(...a);else c.lineTo(...a);});c.closePath();c.fillStyle=fill;c.fill();if(outline){c.lineWidth=w;c.strokeStyle=outline;c.stroke();}}
function ellipse(c,x,y,rx,ry,col,outline=null,w=.3){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=col;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=w;c.stroke();}}
function stroke(c,p,col,w=.3){c.beginPath();p.forEach((a,i)=>{if(!i)c.moveTo(...a);else if(a.length===4)c.quadraticCurveTo(...a);else if(a.length===6)c.bezierCurveTo(...a);else c.lineTo(...a);});c.strokeStyle=col;c.lineWidth=w;c.stroke();}
function linear(c,x,y,xx,yy,colors){const g=c.createLinearGradient(x,y,xx,yy);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
function radial(c,x,y,r,colors){const g=c.createRadialGradient(x-r*.25,y-r*.25,.1,x,y,r);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
function headSurface(form,academy,hat,blink,focus){
 const key=[form,academy,hat,blink,focus].join(':');if(heads.has(key))return heads.get(key);
 const cv=document.createElement('canvas');cv.width=240;cv.height=248;const c=cv.getContext('2d');c.scale(8,8);c.translate(15,23);c.lineCap='round';c.lineJoin='round';
 const master=form==='archmage',hair=master?['#f5e9d1','#c4cbd2','#8697b0','#4c5b78']:academy==='hoa'?['#a19ca9','#685d75','#38354d','#202b40']:academy==='loi'?['#aaa3bf','#71688c','#403c5c','#272c44']:['#9caecc','#5c779d','#304762','#202e45'];
 // Back of the hair follows the skull. Individual swept locks break its contour.
 shape(c,[[-8.8,1],[-11,-3,-9.8,-8.8],[-10.5,-13,-6.3,-16],[-3,-20,2,-18],[6.5,-20,10,-15],[13,-11,10.3,-6],[12,-2,9,2],[7,5,5.5,7],[-4,8,-8.8,1]],linear(c,-8,-17,8,4,[hair[1],hair[2],hair[3]]),INK,.55);
 // Face: rounded cheek, tapered jaw and warm reflected light rather than a flat oval.
 shape(c,[[-7.9,-7],[-5,-11,1,-10.1],[6.7,-10.3,8.7,-5.6],[9.8,-1.9,8.3,3.3],[7,7,2.1,9.2],[-1.2,10,-5.4,6.3],[-8.5,3,-7.9,-7]],radial(c,-2,-2,14,['#fff0d7','#f0c4a2','#d49680','#ad7070']),'#624c51',.44);
 c.save();c.clip();shape(c,[[5,-10],[11,-6],[10,6],[3,10],[-2,8.6],[3.7,6.4,5.9,2],[6.8,-3,5,-10]],'#bd7b7950',null);shape(c,[[-6,3],[-2,6,.7,7.1],[4.1,7.8,5.9,5],[3.8,9,-.3,8.9],[-5,7,-6,3]],'#fff0c933',null);c.restore();
 ellipse(c,-8,1,1.7,2.7,linear(c,-10,-1,-7,3,['#f2c6a0','#c58b7a']),'#695354');stroke(c,[[-8.6,-.2],[-7.4,.2,-8.1,2]],'#a46f6b',.35);
 // Near eye is slightly larger; iris fibers and reflected windows are painted separately.
 for(const [x,y,rx]of [[-2.55,.8,2.9],[4.6,.65,2.3]]){
  if(blink){stroke(c,[[x-rx,y],[x,y+1.1,x+rx,y-.2]],'#3c354a',.65);continue;}
  shape(c,[[x-rx,y-1.45],[x-.7,y-2.5,x+rx,y-1.1],[x+rx-.1,y+1.7,x+.4,y+2.3],[x-rx+.3,y+2,x-rx,y-1.45]],linear(c,x,y-2,x,y+3,['#d5d9dc','#fffaf0','#efe5d3']),'#5f4d58',.34);
  const eye=academy==='thuy'?['#b8f1e3','#4f9cb6','#315c82']:academy==='loi'?['#dcb6ef','#9876b6','#55456d']:['#f7d498','#b98c50','#674d4f'];
  c.save();c.beginPath();c.ellipse(x+.45,y+.4,rx*.64,2.05,0,0,TAU);c.clip();c.fillStyle=linear(c,0,y-2,0,y+2.6,[eye[2],eye[1],eye[0]]);c.fillRect(x-rx,y-2.3,rx*2,5);
  for(let i=0;i<12;i++){const a=i*TAU/12;stroke(c,[[x+.45+Math.cos(a)*.7,y+.4+Math.sin(a)*.9],[x+.45+Math.cos(a)*rx*.61,y+.4+Math.sin(a)*1.9]],i%2?eye[2]:eye[0],.10);}ellipse(c,x+.5,y+.25,.56,1.45,'#283140');c.restore();
  ellipse(c,x-.3,y-.6,.75,.68,'#fffdf4');ellipse(c,x+1.1,y+1.2,.29,.32,'#fbefd4');stroke(c,[[x-rx-.15,y-1.4],[x-.5,y-2.35,x+rx+.15,y-1.1]],'#303047',.72);
  stroke(c,[[x-rx+.1,y-(focus?(x<0?3.4:2.5):3.3)],[x+.2,y-3.6,x+rx,y-(focus?(x<0?2.5:3.4):3.1)]],hair[3],.55);
 }
 stroke(c,[[1.9,2.9],[2.8,4.4],[1.7,4.65]],'#ba8275',.24);stroke(c,[[-.6,6.1],[1.9,7.4,4.4,5.9]],'#995f64',.36);stroke(c,[[.3,7.3],[2.1,7.8,3.2,7]],'#ffe6c0',.26);ellipse(c,-4.8,4.1,1.3,.7,'#e9999333');
 // Curved clumps: every lock has a dark underside, a broad lit plane, and fine strands.
 const locks=[
  [[-9.3,-2],[-11.8,-8,-7.5,-13],[-6.4,-16,-4.4,-18.1],[-5.6,-10,-3.8,-7],[-5.5,-2.6,-7.4,1.8],[-7.7,-2,-9.3,-2]],
  [[-8,-9],[-6.9,-17,-1.4,-19.6],[-3.5,-14,-1,-12.4],[-.7,-7.3,-4.8,-3.8],[-4.8,-8.2,-8,-9]],
  [[-3.3,-13],[-.6,-21.2,5,-20.1],[1.6,-17.5,3.6,-14.5],[3.2,-8.2,-1,-4.6],[-.9,-9.5,-3.3,-13]],
  [[1.3,-13.8],[6,-20,10.7,-17],[8.8,-16.4,8,-12.2],[6.4,-8.2,3.3,-6.2],[5,-11.5,1.3,-13.8]],
  [[6.7,-12.8],[11,-16.5,13,-12.2],[10.4,-12.8,9.9,-8.4],[9.9,-5.6,7.2,-3.1],[7.9,-8,6.7,-12.8]],
  [[-4,-8],[-3.5,-13,.4,-13],[2.3,-9.3,-.2,-5.2],[-1.6,-2.4,-3.1,-1.1],[-2.8,-5.6,-4,-8]],
  [[2,-9.5],[5.1,-13.6,7.8,-10.6],[8.2,-6.5,5,-2.7],[4.9,-6.7,2,-9.5]],
  [[8,-6],[11.7,-7.1,10.2,-1.2],[9.9,1.6,8.4,3.9],[8.7,-.3,7.5,-1.5],[8,-6]]
 ];
 locks.forEach((pts,i)=>{shape(c,pts,linear(c,-6,-19,8,1,[hair[0],hair[1],hair[2],hair[3]]),'#273147',.36);c.save();c.clip();const bx=-8+i*2.6;stroke(c,[[bx,-18],[bx-3,-12,bx+.5,-7],[bx+1,-4,bx-1,-1]],hair[0]+'88',.25);stroke(c,[[bx+1,-17],[bx-1,-10,bx+2,-5]],hair[3]+'88',.19);c.restore();});
 if(hat!=='none'){
  const band=COLORS[academy]||COLORS.hoa;shape(c,[[-8.5,-5.8],[-.5,-6.4,8.4,-4.7],[8.8,-2.8],[0,-4.2,-8.3,-3.8]],linear(c,0,-6,0,-3,[band[1],band[2],band[3]]),'#344052',.33);
  shape(c,[[-3,-5.9],[3.8,-5.3],[3.7,-3.1],[-3.2,-3.6]],linear(c,-2,-6,2,-3,['#e2ebea','#94afc1','#5f7d96']),'#455169',.28);stroke(c,[[-.3,-5.1],[1.1,-4.1],[-.3,-3.7],[-1,-4.5],[-.3,-5.1]],'#fff1c6',.22);
 }
 heads.set(key,cv);return cv;
}
function limb(c,a,b,d,width,colors,kind='arm'){
 const nodes=[],left=[],right=[],profile=kind==='leg'?[1,1.14,.80,.72,.91,.70,.52]:[.82,.98,.72,.63,.82,.60,.43];
 for(let i=0;i<=32;i++){const t=i/32,u=t<.5?t*2:(t-.5)*2,A=t<.5?a:b,B=t<.5?b:d;nodes.push([A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u]);}
 nodes.forEach(([x,y],i)=>{const prev=nodes[Math.max(0,i-1)],next=nodes[Math.min(32,i+1)],dx=next[0]-prev[0],dy=next[1]-prev[1],len=Math.hypot(dx,dy)||1,at=i/32*6,k=Math.min(5,Math.floor(at)),r=width*(profile[k]+(profile[k+1]-profile[k])*(at-k));left.push([x-dy/len*r,y+dx/len*r]);right.push([x+dy/len*r,y-dx/len*r]);});
 shape(c,[...left,...right.reverse()],linear(c,a[0]-width,a[1],d[0]+width,d[1],colors),'#414052',.27);
 c.save();c.clip();stroke(c,[[a[0]-width*.35,a[1]],[b[0]-width*.35,b[1],d[0]-width*.2,d[1]]],colors[0]+'66',.4);stroke(c,[[a[0]+width*.5,a[1]+.5],[b[0]+width*.45,b[1]+.3,d[0]+width*.25,d[1]-.5]],colors[3]+'88',.45);c.restore();
 const dx=d[0]-a[0],dy=d[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
 stroke(c,[[b[0]-nx*width*.4,b[1]-ny*width*.4],[b[0]-.2,b[1]+.3],[b[0]+nx*width*.4,b[1]+ny*width*.4]],colors[3]+'77',.20);
}
function fist(c,wrist,elbow,colors){
 const angle=Math.atan2(wrist[1]-elbow[1],wrist[0]-elbow[0]);c.save();c.translate(...wrist);c.rotate(angle);
 shape(c,[[-.8,-1.1],[.3,-1.7,1.5,-1.25],[2.2,-.8,2.05,.2],[2,1.2,1.1,1.45],[-.6,1.3],[-1.2,.6,-.8,-1.1]],linear(c,-1,-1.4,2,1.5,colors),'#775d66',.26);
 shape(c,[[-.6,-1.0],[.6,-1.6,1,-.6],[.7,.2,-.25,.25],[-1,.05,-.6,-1]],colors[1],null);
 for(const yy of [-.72,-.12,.47])stroke(c,[[1.3,yy],[1.8,yy+.1]],colors[3],.15);
 stroke(c,[[-1.15,-1.0],[-1.15,1.0]],'#738198',.65);c.restore();
}
// A casting palm has a separate thumb and four tapered fingers; it is not a fist.
function castingHand(c,wrist,elbow,colors){
 c.save();c.translate(...wrist);c.rotate(Math.atan2(wrist[1]-elbow[1],wrist[0]-elbow[0]));
 const fill=linear(c,-1,-2,3,2,colors);
 shape(c,[[-1,-1.15],[.5,-1.7,1.6,-1.3],[2.1,-.8,1.9,.6],[1.1,1.6,-.5,1.25],[-1,-1.15]],fill,'#775d66',.24);
 const fingers=[[1,-1,3.8,-2.1],[1.6,-.5,4.6,-.9],[1.7,.1,4.4,.35],[1.4,.7,3.7,1.5]];
 for(const [x,y,xx,yy]of fingers){stroke(c,[[x,y],[(x+xx)*.5,y,xx,yy]],'#936c70',.70);stroke(c,[[x,y],[(x+xx)*.5,y,xx,yy]],colors[1],.43);}
 stroke(c,[[.3,-.8],[.1,-2,-.7,-2.45]],'#936c70',.85);stroke(c,[[.3,-.8],[.1,-2,-.7,-2.45]],colors[1],.56);
 stroke(c,[[-1.05,-1.05],[-1.05,1]],'#738198',.65);c.restore();
}
function boot(c,F,K,far,air){
 if(!air&&F[1]>-2.6)ellipse(c,F[0]+1,F[1]+1.7,4.1,.55,'#182b3744');
 c.save();c.translate(F[0],F[1]);if(air)c.rotate(Math.max(-.25,Math.min(.30,(F[0]-K[0])*.025)));
 shape(c,[[-1.8,-4.8],[1.9,-4.8],[2.1,-2.6,2.8,-1.3],[5.4,-.6,5.0,.8],[4.3,1.45,2.1,1.35],[-2.5,1.2],[-3,-.1,-2.1,-1.1],[-1.8,-4.8]],linear(c,-2,-4,4,1,far?['#5c5e6c','#3c4557','#273349']:['#89818a','#555766','#303d53']),'#313c50',.30);
 stroke(c,[[-2.2,.75],[.5,1.1,4.5,.8]],'#a7b6c4',.32);
 for(let j=0;j<4;j++)stroke(c,[[-1.55,-4.4+j*.65],[1.6,-4.05+j*.65]],j%2?'#b3b7bd':'#ded5c4',.23);stroke(c,[[1.8,-1.6],[3,-1.1,3.5,-.4]],'#a6a2a7',.22);c.restore();
}

export function drawIllustratedFighter(c,x,y,o={}){
 const p=mixedFighterPose(o),form=getEvolution(o.level||1).id,elite=['mage','archmage'].includes(form),master=form==='archmage';
 const pal=o.disciple?COLORS.thuy:COLORS[o.academy]||COLORS.hoa,skin=['#ffe3bf','#eac0a0','#cf9987','#9a6b70'],pants=['#91a3bb','#566b87','#34465e','#253148'];
 c.save();c.globalAlpha*=o.alpha??1;c.translate(x,y);if(o.disciple)c.scale(.82,.82);c.scale(o.flip?-1:1,1);c.translate(p.lean*.65,-p.bob*.6);c.scale(1+p.squash*.6,1-p.squash*.6);c.lineJoin='round';c.lineCap='round';if(o.hitFlash>0)c.filter='brightness(1.5)';
 // Weighty cape, split hem and deep folds; fabric is curved instead of polygon wedges.
 shape(c,[[-4,-28],[-11,-26,-12-p.scarf*.6,-18],[-14-p.scarf*.7,-8,-12-p.scarf*.5,-3],[-10-p.scarf*.4,-6,-8,-5],[-6,-11,-2,-20]],linear(c,-11,-25,0,-4,[pal[1],pal[2],pal[3]]));
 for(let i=0;i<5;i++){const xx=-5-i*1.45;stroke(c,[[xx,-25],[xx-3-p.scarf*.4,-16,xx-2-p.scarf*.4,-7]],i%2?pal[0]+'66':pal[3]+'99',i%2?.23:.5);}stroke(c,[[-10,-23],[-14-p.scarf*.4,-13,-11-p.scarf*.4,-5]],pal[4],.27);
 const foot=q=>[q[0]*.86,q[1]*.88],knee=q=>[q[0]*.8,q[1]*.9-1];
 for(const[h,k,f,far]of [[-3,p.farKnee,p.farFoot,true],[3,p.nearKnee,p.nearFoot,false]]){
  const K=knee(k),F=foot(f);limb(c,[h,-15],K,[F[0],F[1]-2],3.0,far?[pants[1],pants[2],pants[3],pants[3]]:pants,'leg');
  stroke(c,[[h-1,-13],[K[0]-2,K[1],K[0]+1,K[1]+1],[F[0]-.4,F[1]-5]],'#b2c4d955',.32);stroke(c,[[K[0]-2,K[1]],[K[0]+1,K[1]+1],[K[0]-1,K[1]+2]],'#18283d77',.35);
  boot(c,F,K,far,p.air);
 }
 const guard=1-Math.min(1,(p.skillEnergy||0)*2+Math.abs(p.hit||0)/4);
 const hand=q=>[q[0]*.87,q[1]*.84-(q===p.nearHand?4+guard*7:0)],elbow=q=>[q[0]*.87+(q===p.nearElbow?guard*2:0),q[1]*.84-(q===p.nearElbow?1.7-guard:0)];
 limb(c,[-6,-25],elbow(p.farElbow),hand(p.farHand),2.6,['#d4aa94','#bd8c7f','#9b6f71','#705867']);
 (p.offhandEnergy>.12?castingHand:fist)(c,hand(p.farHand),elbow(p.farElbow),skin);
 // Double-breasted tunic, fitted waist, piping, threadwork, leather harness and clasp.
 shape(c,[[-5.5,-28],[-2,-30,2,-28.8],[5.8,-28,7.4,-24.5],[6.4,-20,5.9,-17],[6,-14.5,7,-12.8],[-6.5,-12.8],[-6.1,-17,-7.1,-22],[-8.2,-26,-5.5,-28]],linear(c,-6,-27,6,-13,[pal[0],pal[1],pal[2],pal[3]]));
 shape(c,[[1.2,-27],[4.8,-26,5.7,-23],[4.6,-18,6,-14],[-.3,-14],[1.9,-18,.5,-21]],pal[3]+'77',null);
 shape(c,[[-4.4,-28],[-1.7,-28.7],[.8,-24.7],[-1.7,-17.2],[-3.7,-18.2]],linear(c,-4,-27,0,-18,['#fff1d6','#d8c9af','#a89a92']),INK,.3);
 shape(c,[[3.3,-27.8],[.8,-24.7],[1.7,-18.1],[3.6,-20]],pal[0],INK,.25);
 for(let i=0;i<5;i++){const yy=-24+i*1.8;stroke(c,[[-5.5,yy],[-4.6,yy+.4,-5.3,yy+1]],pal[4],.18);}stroke(c,[[-5.7,-26],[-6,-20,-4.8,-15]],pal[0]+'99',.22);
 for(const [yy,dx]of [[-22,-.5],[-19,.3],[-16,-.2]]){stroke(c,[[2.3,yy],[4,yy-.6],[5.5+dx,yy+.3]],pal[3],.25);stroke(c,[[-5,yy+1],[-3.4,yy+.4]],pal[0]+'aa',.22);}
 shape(c,[[-6,-14.8],[6.4,-14.8],[6.4,-12],[-6.3,-12]],linear(c,0,-15,0,-12,['#b69a6a','#7e6b52','#4e4950']),INK,.3);ellipse(c,.8,-13.4,1.4,1.25,'#b99f68','#efdb9f',.3);ellipse(c,.8,-13.4,.75,.7,'#79694f');
 shape(c,[[1,-12],[3,-12],[3.6,-7],[2.3,-6.2],[1.6,-8.7]],pal[2],INK,.28);
 if(form!=='novice')for(const side of [-1,1]){shape(c,[[side*4.3,-28],[side*7.2,-28],[side*9,-25.7],[side*7.8,-23.7],[side*4,-25.1]],linear(c,-5,-28,7,-23,['#e7d2a5','#b39b73','#75687a']),INK,.32);stroke(c,[[side*5,-27],[side*7,-26.8],[side*8,-25.5]],'#fff0c4',.22);}
 if(elite){for(const side of [-1,1]){shape(c,[[side*3,-13],[side*6,-13],[side*8,-6,side*8.5,-1.5],[side*4.5,-3],[side*2.5,-9]],linear(c,-7,-13,7,0,[pal[1],pal[2],pal[3]]),INK,.32);stroke(c,[[side*5,-11],[side*7,-4],[side*7.5,-3]],pal[4],.25);}shape(c,[[-1.3,-22],[0,-24],[1.4,-22],[0,-19.8]],'#8cdee3','#e1f9f3',.25);}
 shape(c,[[-2.4,-31],[3,-31],[3.2,-27.4],[.5,-25.9],[-2.4,-27]],linear(c,-2,-31,3,-26,skin),INK,.35);
 // Cached, high-resolution facial painting is reused by the live fighter and portrait.
 const head=headSurface(form,o.disciple?'thuy':o.academy||'hoa',o.hat,p.blink&&p.skillEnergy<.2,p.skillEnergy>.2);c.drawImage(head,-15,-59,30,31);
 const H=hand(p.nearHand),E=elbow(p.nearElbow);limb(c,[6,-25],E,H,2.55,skin);
 const shoulder=[6,-25],cuff=[6+(E[0]-6)*.42,-25+(E[1]+25)*.42];
 limb(c,shoulder,[(shoulder[0]+cuff[0])*.5,(shoulder[1]+cuff[1])*.5],cuff,2.8,[pal[0],pal[1],pal[2],pal[3]]);
 stroke(c,[[cuff[0]-.8,cuff[1]+.8],[cuff[0]+.8,cuff[1]-.8]],pal[4],.35);(p.skillEnergy>.12?castingHand:fist)(c,H,E,skin);

 if(master){c.save();c.globalAlpha=.32;c.strokeStyle=pal[4];c.lineWidth=.27;c.beginPath();c.ellipse(0,-27,15,20,0,0,TAU);c.stroke();c.restore();}
 const light=(h,energy)=>{if(energy<.02)return;c.save();c.globalCompositeOperation='screen';const col=p.skillColor||'#9cdef3',r=3+energy*5,g=c.createRadialGradient(h[0]+2,h[1],0,h[0]+2,h[1],r);g.addColorStop(0,'#fff6dc');g.addColorStop(.3,col+'bb');g.addColorStop(1,col+'00');c.globalAlpha=energy;c.fillStyle=g;c.fillRect(h[0]+2-r,h[1]-r,r*2,r*2);c.strokeStyle=col;c.lineWidth=.3;c.beginPath();c.ellipse(h[0]+2,h[1],r*.7,r*.4,(o.animTime||0)*5,0,TAU);c.stroke();c.restore();};light(H,p.skillEnergy||0);light(hand(p.farHand),p.offhandEnergy||0);
 c.restore();
}
