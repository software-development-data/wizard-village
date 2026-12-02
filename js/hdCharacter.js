import { mixedFighterPose } from './fighterPose.js';
import { getEvolution } from './evolution.js';
const TAU=Math.PI*2;
function oval(c,x,y,rx,ry,fill,stroke='#20343b',width=.65){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function gradient(c,x,y,r,light,base,dark){const g=c.createRadialGradient(x-r*.35,y-r*.45,r*.08,x,y,r);g.addColorStop(0,light);g.addColorStop(.6,base);g.addColorStop(1,dark);return g;}
function limb(c,a,b,d,width,base,light){
 const points=[a,b,d],left=[],right=[];for(let i=0;i<3;i++){const prev=points[Math.max(0,i-1)],next=points[Math.min(2,i+1)],dx=next[0]-prev[0],dy=next[1]-prev[1],len=Math.hypot(dx,dy)||1,r=width*(i===0?.52:i===1?.47:.34);left.push([points[i][0]-dy/len*r,points[i][1]+dx/len*r]);right.push([points[i][0]+dy/len*r,points[i][1]-dx/len*r]);}
 const grad=c.createLinearGradient(a[0]-width,a[1],d[0]+width,d[1]);grad.addColorStop(0,light);grad.addColorStop(.36,base);grad.addColorStop(1,'#263b39');path(c,[left[0],[left[1][0],left[1][1],left[2][0],left[2][1]],right[2],[right[1][0],right[1][1],right[0][0],right[0][1]]],grad,'#243732',.30);
}

function path(c,points,fill,stroke='#263740',width=.7){c.beginPath();for(const [i,p]of points.entries()){if(i===0)c.moveTo(...p);else if(p.length===4)c.quadraticCurveTo(...p);else if(p.length===6)c.bezierCurveTo(...p);else c.lineTo(...p);}c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
export function drawHDFighter(c,x,y,o={}){
 const p=mixedFighterPose(o),form=getEvolution(o.level||1).id,human=form==='horned',frog=form==='frog'||form==='warrior',high=form==='frog'?-3:form==='warrior'?0:4;
 const skin=human?'#c69a7d':'#748849',light=human?'#f4d8ba':'#bec887',dark=human?'#795546':'#384d36';
 const robe=o.academy==='thuy'?'#355767':o.academy==='loi'?'#574565':'#654653';
 const gold='#dfc389',t=o.animTime||0,hy=-33-high;
 c.save();c.globalAlpha*=o.alpha??1;c.translate(x,y);c.scale(o.flip?-1:1,1);c.translate(p.lean,-p.bob);c.scale(1+p.squash,1-p.squash);
 const cloth=c.createLinearGradient(-9,-30,9,-10);cloth.addColorStop(0,'#273e4c');cloth.addColorStop(.4,robe);cloth.addColorStop(.7,robe);cloth.addColorStop(1,'#293541');
 path(c,[[-5,-29-high],[-11,-24],[-13-p.scarf,-15],[-15-p.scarf,-3],[-11,-6],[-7,-4],[-4,-14],[0,-25]],cloth);
 for(const [hip,knee,foot,col]of [[-4,p.farKnee,p.farFoot,'#293f50'],[4,p.nearKnee,p.nearFoot,'#405a6b']]){
  limb(c,[hip,-15],knee,foot,4.5,col,'#81939d');
  path(c,[[foot[0]-2.5,foot[1]-3],[foot[0]+2.5,foot[1]-3],[foot[0]+3,foot[1]-1],[foot[0]+6,foot[1]],[foot[0]+5.5,foot[1]+2],[foot[0]-3,foot[1]+2]],'#33404c');
  c.strokeStyle=gold;c.lineWidth=.55;c.beginPath();c.moveTo(foot[0]-2,foot[1]-1);c.lineTo(foot[0]+2,foot[1]-1);c.stroke();
 }
 limb(c,[-6,-26-high],[p.farElbow[0],p.farElbow[1]-high],[p.farHand[0],p.farHand[1]-high],4,dark,skin);
 path(c,[[-6,-29-high],[5,-29-high],[8,-22],[6,-14],[8,-8],[1,-10],[-6,-8],[-7,-17],[-8,-23]],cloth);
 // Fine stitched clothing, sampled directly at the output resolution.
 path(c,[[-4,-28-high],[0,-24-high],[-1,-16],[-4,-17]],'#e6cf9e',null);
 path(c,[[4,-28-high],[0,-24-high],[1,-16],[4,-17]],'#caa97d',null);
 c.strokeStyle='#ffffff25';c.lineWidth=.4;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-4+i*2,-22);c.quadraticCurveTo(-3+i*2,-19,-4+i*2,-16);c.stroke();}
 // Layered tunic and metallic embroidery remain attached to the torso.
 for(let i=0;i<7;i++){const yy=-26+i*1.5;c.strokeStyle=i%2?'#d7b87788':'#1d273b66';c.lineWidth=.22;c.beginPath();c.moveTo(-5,yy);c.quadraticCurveTo(0,yy+2,5,yy);c.stroke();}
 for(const side of [-1,1]){c.strokeStyle=gold;c.lineWidth=.28;c.beginPath();c.moveTo(side*5,-27-high);c.bezierCurveTo(side*8,-22,side*3,-19,side*6,-16);c.stroke();for(let i=0;i<4;i++){c.beginPath();c.ellipse(side*(4+i%2),-24+i*2,.65,1.0,side*.7,0,TAU);c.stroke();}}
 if(form==='frog')oval(c,.5,-22-high,3.3,4.8,gradient(c,0,-22-high,6,'#c9c38e','#989a65','#5c7554'),null);
 path(c,[[-7,-16],[7,-16],[7,-13],[-7,-13]],'#263a46');oval(c,0,-14.5,1.8,1.6,gold,'#6f6249',.45);
 c.fillStyle=gold;c.fillRect(1,-13,1.1,5);c.strokeStyle='#dcc795';c.lineWidth=.5;c.strokeRect(-.8,-15.3,1.6,1.6);
 oval(c,.5,hy,frog?8.3:7.2,frog?7:8,gradient(c,0,hy,10,light,skin,dark));
 if(frog){
  // Broad amphibian muzzle, asymmetric brow and a horizontal iris, not round toy eyes.
  oval(c,2.5,hy+2.1,9.0,4.7,gradient(c,0,hy,11,'#c5c58d',skin,dark),'#394a35',.38);
  for(const [ex,ey,rx] of [[-3.7,hy-5,2.7],[5.3,hy-4.7,3.1]]){
   oval(c,ex,ey,rx+1.1,3.7,gradient(c,ex,ey,5,light,skin,dark),'#354b34',.3);
   oval(c,ex+.3,ey+.5,rx,2.15,gradient(c,ex,ey,4,'#ffdf7f','#b7983e','#6a542c'),'#303a2b',.35);
   oval(c,ex+.5,ey+.6,rx*.83,.57,'#19291f',null);oval(c,ex-.7,ey-.3,.55,.35,'#fff6ca',null);
   c.strokeStyle='#53643b';c.lineWidth=.7;c.beginPath();c.ellipse(ex,ey,rx+1,2.5,0,Math.PI,TAU);c.stroke();
  }
  c.strokeStyle='#4c5436';c.lineWidth=.38;c.beginPath();c.moveTo(-5.6,hy+3.5);c.bezierCurveTo(-1,hy+6.2,7,hy+5.3,10.2,hy+2.5);c.stroke();
  for(let i=0;i<46;i++){const rand=v=>{const n=Math.sin(v*12.9898)*43758.5453;return n-Math.floor(n);};const xx=-7+rand(i+3)*15,yy=hy-2+rand(i+71)*6;if(((xx-1)/8)**2+((yy-hy)/6)**2>1)continue;oval(c,xx,yy,.16+i%3*.07,.12+i%2*.08,i%3?'#465b3977':'#cad19788',null);}
  oval(c,8,hy+1,.45,.25,'#34442d',null);
 }else{
  for(const side of [-1,1])path(c,[[side*6,hy-5],[side*8,hy-11],[side*10,hy-17],[side*10,hy-10],[side*8,hy-4]],gradient(c,side*8,hy-10,7,'#fff1c0','#c4b185','#7c7962'));
  path(c,[[-8,hy-1],[-10,hy-7],[-5,hy-9],[-2,hy-12],[1,hy-9],[6,hy-10],[10,hy-5],[8,hy],[5,hy-5],[2,hy-2],[-1,hy-5],[-5,hy]],gradient(c,-2,hy-7,12,'#6b8494','#324b5a','#1d303e'));
  for(const ex of [0,5.4]){oval(c,ex,hy+1,1.8,2.3,'#fef6e1','#5d6659',.35);oval(c,ex+.4,hy+1.1,1.1,1.8,'#467f83',null);oval(c,ex+.55,hy+1.2,.5,1.4,'#192c38',null);oval(c,ex,hy+.3,.5,.6,'#ffffff',null);}
  c.strokeStyle=dark;c.lineWidth=.5;c.beginPath();c.moveTo(2,hy+5);c.quadraticCurveTo(4,hy+6,5,hy+4.5);c.stroke();
 }
 if(o.hat!=='none'){path(c,[[-8,hy-3.5],[8,hy-4],[8,hy-2],[-8,hy-1.5]],gold,'#747555',.4);path(c,[[-7,hy-2],[-10-p.scarf*.3,hy+7],[-12-p.scarf*.4,hy+6],[-10,hy-2]],robe);}
 const [hx,handY]=p.nearHand,[ex,ey]=p.nearElbow;limb(c,[6,-26-high],[ex,ey-high],[hx,handY-high],3.6,skin,light);limb(c,[6,-26-high],[(6+ex)/2,(-26+ey)/2-high],[ex,ey-high],5.1,robe,'#a59b8a');
 oval(c,hx+1,handY-high,2.5,2.4,gradient(c,hx,handY-high,4,light,skin,dark));
 c.strokeStyle=dark;c.lineWidth=.35;for(let i=0;i<3;i++){c.beginPath();c.moveTo(hx+.3+i*.9,handY-high-1);c.lineTo(hx+.5+i*.9,handY-high+.6);c.stroke();}
 c.strokeStyle=robe;c.lineWidth=1.4;c.beginPath();c.moveTo(hx-2,handY-high-2);c.lineTo(hx-2,handY-high+2);c.stroke();
 if(p.cast>.4){const g=c.createRadialGradient(18,-35,0,18,-35,9);g.addColorStop(0,'#f0ffff');g.addColorStop(.3,'#91e9ed');g.addColorStop(1,'#75d5eb00');c.fillStyle=g;c.fillRect(9,-44,18,18);}
 if(p.hit>10){c.strokeStyle='#ffedb5aa';c.lineWidth=.8;c.beginPath();c.arc(hx-1,handY-high,7,-.9,.8);c.stroke();}
 c.restore();
}
