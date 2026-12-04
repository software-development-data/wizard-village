import {mixedFighterPose} from './fighterPose.js';
import {getEvolution} from './evolution.js';
const TAU=Math.PI*2,INK='#252e47';
function path(c,pts,fill,line=INK,w=.6){c.beginPath();pts.forEach((p,i)=>{if(!i)c.moveTo(p[0],p[1]);else if(p.length===4)c.quadraticCurveTo(...p);else if(p.length===6)c.bezierCurveTo(...p);else c.lineTo(...p);});c.closePath();c.fillStyle=fill;c.fill();if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke();}}
function oval(c,x,y,rx,ry,col,line=null,w=.4){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=col;c.fill();if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke();}}
function line(c,pts,col=INK,w=.4){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.stroke();}
function limb(c,a,b,d,r,pal){
 const vs=[a,b,d],L=[],R=[];vs.forEach(([x,y],i)=>{const p=vs[Math.max(0,i-1)],n=vs[Math.min(2,i+1)],dx=n[0]-p[0],dy=n[1]-p[1],len=Math.hypot(dx,dy)||1,rr=r*[1,.87,.68][i];L.push([x-dy/len*rr,y+dx/len*rr]);R.push([x+dy/len*rr,y-dx/len*rr]);});
 path(c,[L[0],[L[1][0],L[1][1],L[2][0],L[2][1]],R[2],[R[1][0],R[1][1],R[0][0],R[0][1]]],pal[2]);
 c.save();c.clip();path(c,[[a[0],a[1]-r],[b[0]+r*.5,b[1]],[d[0]+r,d[1]],[d[0]-r,d[1]],[b[0]-r,b[1]],[a[0]-r,a[1]+r]],pal[3],null);line(c,[[a[0]-r*.4,a[1]],[b[0]-r*.5,b[1]],[d[0]-r*.3,d[1]]],pal[1],.65);c.restore();
}
export const ANIME_COLORS={
 hoa:['#ffe8bf','#ffb467','#f17b32','#b84239','#64283f'],
 thuy:['#c7faff','#73d5fa','#3299d2','#245598','#243458'],
 loi:['#eee0ff','#c19df3','#9164cb','#573f91','#303253']
};
export function drawAnimeFighter(c,x,y,o={}){
 const p=mixedFighterPose(o),form=getEvolution(o.level||1).id,elite=form==='mage'||form==='archmage',master=form==='archmage';
 const cloth=o.disciple?['#d7f8bb','#91d4a7','#4d9f98','#326177','#293e5b']:ANIME_COLORS[o.academy]||ANIME_COLORS.hoa;
 const skin=['#fff0db','#ffdcbd','#eab18d','#bf7b72','#754858'];
 const pants=['#b6c4e5','#7c91bc','#4d638c','#344567','#242f49'];
 c.save();c.globalAlpha*=o.alpha??1;c.translate(x,y);if(o.disciple)c.scale(.82,.82);c.scale(o.flip?-1:1,1);c.translate(p.lean*.65,-p.bob*.6);c.scale(1+p.squash*.6,1-p.squash*.6);c.lineJoin='round';c.lineCap='round';if(o.hitFlash>0)c.filter='brightness(1.5)';
 // Scarf tails carry delayed motion; the silhouette stays readable behind the arms.
 path(c,[[-5,-27],[-13-p.scarf,-24],[-18-p.scarf,-14],[-12-p.scarf,-17],[-10,-15],[-5,-22]],cloth[3]);
 path(c,[[-5,-26],[-12-p.scarf*.6,-19],[-15-p.scarf*.5,-7],[-10,-10],[-8,-8],[-3,-23]],cloth[2]);
 line(c,[[-7,-25],[-11-p.scarf*.5,-20],[-13-p.scarf*.4,-12]],cloth[1],.45);
 const foot=q=>[q[0]*.86,q[1]*.88],knee=q=>[q[0]*.8,q[1]*.8];
 for(const [hx,k,f,far]of [[-3,p.farKnee,p.farFoot,true],[3,p.nearKnee,p.nearFoot,false]]){
  const K=knee(k),F=foot(f);limb(c,[hx,-15],K,[F[0],F[1]-3],3.0,far?[pants[2],pants[2],pants[3],pants[4]]:pants);
  path(c,[[F[0]-2.6,F[1]-6],[F[0]+2.5,F[1]-6],[F[0]+2.6,F[1]-1.5],[F[0]+5.0,F[1]-.2],[F[0]+5.1,F[1]+1.5],[F[0]-3,F[1]+1.5]],pants[4]);
  for(let wrap=0;wrap<4;wrap++)line(c,[[F[0]-2.0,F[1]-5.6+wrap*.7],[F[0]+1.8,F[1]-5.1+wrap*.7]],wrap%2?'#a8b4c6':'#d2d5d5',.4);line(c,[[F[0]-2.5,F[1]+.9],[F[0]+4.7,F[1]+.9]],'#98b2bf',.5);
 }
 const hand=q=>[q[0]*.87,q[1]*.84-(q===p.nearHand?4:0)],elbow=q=>[q[0]*.87,q[1]*.84-(q===p.nearElbow?1.7:0)];
 limb(c,[-6,-25],elbow(p.farElbow),hand(p.farHand),2.6,[skin[2],skin[2],skin[3],skin[4]]);
 // Tailored vest, cross collar, folded sleeves and broad cel shadow.
 path(c,[[-6,-28],[-2,-29],[5,-27],[8,-24],[6,-16],[7,-13],[-6,-13],[-7,-20],[-8,-24]],cloth[2]);
 path(c,[[1,-28],[6,-26],[7,-22],[5,-16],[6,-14],[0,-14],[2,-21]],cloth[3],null);
 path(c,[[-5,-27],[-2,-28],[0,-24],[-2,-16],[-4,-17]],'#f8e9d1',INK,.3);
 path(c,[[4,-27],[0,-24],[1,-17],[3,-18]],cloth[1],INK,.3);
 line(c,[[-6,-19],[-3,-20],[-4,-17]],cloth[4],.5);
 for(let i=0;i<3;i++){const yy=-23+i*2.1;line(c,[[-5.5,yy],[-4.6,yy+.8],[-5.5,yy+1.4]],cloth[0],.24);}line(c,[[5.2,-23],[3.8,-18],[5.2,-17]],cloth[0],.25);line(c,[[3,-21],[5,-20],[3,-19]],cloth[1],.5);
 path(c,[[-6,-15],[6,-15],[6,-12],[-6,-12]],'#ead9b8');path(c,[[-1,-15],[2,-15],[3,-9],[1,-10],[0,-8]],cloth[3]);
 line(c,[[-5,-13.5],[5,-13.5]],'#ae8d78',.35);
 if(form!=='novice'){path(c,[[-7,-28],[-4,-29],[-2,-25],[-6,-23],[-9,-25]],'#d7b46e',INK,.4);path(c,[[5,-28],[8,-27],[10,-24],[7,-22],[4,-25]],'#b9945c',INK,.4);line(c,[[-6,-27],[-4,-27],[-3,-25]],'#fff0bd',.5);}
 if(elite){
  path(c,[[-6,-13],[-2,-12],[-5,-3],[-10,-1],[-8,-7]],cloth[3]);path(c,[[3,-13],[6,-13],[9,-3],[5,-4]],cloth[2]);
  line(c,[[-5,-10],[-7,-4],[-9,-3]],cloth[0],.4);line(c,[[5,-10],[7,-4]],cloth[0],.4);
  path(c,[[-1.5,-22],[0,-24],[1.5,-22],[0,-19.7]],'#80dfe9',INK,.3);oval(c,-.3,-22.2,.3,.5,'#eaffff');
 }
 if(master){
  c.save();c.globalAlpha=.30;c.strokeStyle=cloth[1];c.lineWidth=.4;c.beginPath();c.ellipse(0,-27,15,20,0,0,TAU);c.stroke();for(let i=0;i<6;i++){const a=i*TAU/6;oval(c,Math.cos(a)*15,-27+Math.sin(a)*20,.5,.5,cloth[0]);}c.restore();
 }
 // Neck is visible between scarf and jaw.
 path(c,[[-2.6,-31],[3,-31],[3,-27],[0,-25.5],[-2.5,-27]],skin[2]);
 const hy=-36;
 path(c,[[-8,hy-6],[-5,hy-10,0,hy-10],[7,hy-10,9,hy-5],[10,hy-1,8.7,hy+4],[6,hy+9,1.5,hy+10],[-3,hy+10,-6.7,hy+6],[-10,hy+2,-8,hy-6]],skin[2],INK,.72);
 c.save();c.clip();path(c,[[4,hy-10],[11,hy-5],[11,hy+8],[2,hy+11],[-5,hy+7],[2,hy+8],[6,hy+4]],skin[3],null);oval(c,-3,hy-2,5,6,skin[1]);c.restore();
 oval(c,-8.2,hy+1,1.6,2.6,skin[2],INK,.45);line(c,[[-8.5,hy],[-7.8,hy+1],[-8.4,hy+2]],skin[3],.4);
 {
  // Three-quarter almond eyes: dark upper lash, shaded iris, pupil and two glints.
  for(const [xx,yy,rx]of [[-2.7,hy+1,2.7],[5,hy+.8,2.15]]){
   if(p.blink&&p.skillEnergy<.2){line(c,[[xx-rx,yy+.5],[xx,yy+1.2],[xx+rx,yy+.4]],INK,.7);continue;}
   path(c,[[xx-rx,yy-1.6],[xx,yy-2.1,xx+rx,yy-1],[xx+rx-.1,yy+2,xx,yy+2.5],[xx-rx+.4,yy+1.9,xx-rx,yy-1.6]],'#fff9ed',INK,.45);
   oval(c,xx+.4,yy+.5,rx*.68,2.0,o.academy==='thuy'?'#368eaa':o.academy==='loi'?'#8d63b4':'#b97537');oval(c,xx+.6,yy+.9,rx*.4,1.45,'#69413a');oval(c,xx+.6,yy+.4,.55,1.3,INK);oval(c,xx-.3,yy-.5,.65,.7,'#ffffff');oval(c,xx+1,yy+1.3,.28,.3,'#fff0cb');
   line(c,[[xx-rx-.2,yy-1.8],[xx-.6,yy-2.4],[xx+rx+.2,yy-1.7]],INK,.85);line(c,[[xx-rx+.2,yy-(p.skillEnergy>.2?(xx<0?3.8:2.7):3.4)],[xx+rx,yy-(p.skillEnergy>.2?(xx<0?2.7:3.8):3)]],'#43404e',.7);
  }
  path(c,[[2,hy+3],[2.7,hy+4.5],[1.5,hy+4.5]],skin[3],null);c.strokeStyle=skin[4];c.lineWidth=.45;c.beginPath();c.moveTo(-.5,hy+6.2);c.quadraticCurveTo(2,hy+7.7,4.3,hy+5.7);c.stroke();
  oval(c,-4.5,hy+4,1.2,.5,'#e7a4a0');
 }
 {
  const spikes=[[-9,hy+1],[-12,hy-4],[-9,hy-5],[-12,hy-9,-10,hy-12],[-7,hy-10,-6,hy-9],[-7,hy-17],[-2,hy-15,-1,hy-12],[3,hy-18],[4,hy-13,3,hy-11],[10,hy-15],[10,hy-10,7,hy-8],[13,hy-10],[12,hy-5,9,hy-4],[11,hy+1],[7,hy,5,hy-4],[3,hy-6,1,hy-1],[-1,hy-5],[-2,hy-2,-5,hy+1],[-5,hy-3],[-8,hy-1,-8,hy+3]];

  path(c,spikes,master?'#bacddd':o.academy==='hoa'?'#39324b':o.academy==='loi'?'#403557':'#283b5b',INK,.7);
  for(const pts of [[[ -9,hy-10],[-5,hy-9],[-5,hy-5]], [[-6,hy-14],[-2,hy-11],[-2,hy-6]], [[2,hy-14],[1,hy-8],[.5,hy-3]], [[9,hy-12],[5,hy-7],[4,hy-4]], [[10,hy-7],[7,hy-5],[7,hy-2]]])path(c,pts,master?'#f1f2df':o.academy==='hoa'?'#766680':'#536ca0',null);

 }
 // Original magical headband emblem, not a symbol copied from the reference.
 if(o.hat!=='none'){
 path(c,[[-8,hy-6],[8.5,hy-5],[8.5,hy-2.8],[-8.3,hy-3.8]],cloth[3],INK,.4);
 path(c,[[-3,hy-6],[3.7,hy-5.6],[3.5,hy-2.9],[-3.1,hy-3.4]],'#a8bdce',INK,.35);line(c,[[-.3,hy-5.3],[1.5,hy-4.3],[-.3,hy-3.6],[-1.2,hy-4.5],[-.3,hy-5.3]],'#f5edc9',.35);}
 const H=hand(p.nearHand),E=elbow(p.nearElbow);limb(c,[6,-25],E,H,2.7,skin);
 // Sleeve cap and wrist binding frame a rounded fist, with thumb and knuckles.
 path(c,[[4,-27],[7,-26],[E[0]+1,E[1]-1],[E[0]-.8,E[1]+1],[4,-22]],cloth[2],INK,.45);
 oval(c,H[0]+.4,H[1],2.6,2.5,skin[2],INK,.5);oval(c,H[0]-.8,H[1]-.7,1.1,1.5,skin[1]);for(let i=0;i<3;i++)line(c,[[H[0]-.3+i*.8,H[1]-1],[H[0]-.2+i*.8,H[1]+.4]],skin[3],.25);
 line(c,[[H[0]-2,H[1]-1.5],[H[0]-2,H[1]+1.5]],cloth[4],1.2);
 const handLight=(point,energy)=>{
  if(energy<.02)return;const col=p.skillColor||'#82d9f4',r=3+energy*5;
  c.save();c.globalCompositeOperation='screen';const g=c.createRadialGradient(point[0]+2,point[1],0,point[0]+2,point[1],r);g.addColorStop(0,'#fff6dc');g.addColorStop(.20,col+'d9');g.addColorStop(.6,col+'55');g.addColorStop(1,col+'00');c.globalAlpha=energy;c.fillStyle=g;c.fillRect(point[0]+2-r,point[1]-r,r*2,r*2);
  c.strokeStyle=col;c.lineWidth=.35;c.beginPath();c.ellipse(point[0]+2,point[1],r*.7,r*.40,(o.animTime||0)*5,0,TAU);c.stroke();for(let i=0;i<4;i++){const a=(o.animTime||0)*8+i*TAU/4;oval(c,point[0]+2+Math.cos(a)*r*.8,point[1]+Math.sin(a)*r*.6,.25,.25,'#fff7df');}c.restore();
 };
 handLight(H,p.skillEnergy||0);handLight(hand(p.farHand),p.offhandEnergy||0);

 c.restore();
}
