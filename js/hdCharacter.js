import { mixedFighterPose } from './fighterPose.js';
import { getEvolution } from './evolution.js';
const TAU=Math.PI*2;
function oval(c,x,y,rx,ry,fill,stroke='#20343b',width=.65){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function gradient(c,x,y,r,light,base,dark){const g=c.createRadialGradient(x-r*.35,y-r*.45,r*.08,x,y,r);g.addColorStop(0,light);g.addColorStop(.6,base);g.addColorStop(1,dark);return g;}
function limb(c,a,b,d,width,base,light){c.lineCap='round';c.lineJoin='round';for(const [w,col,dx]of [[width+1,'#263740',0],[width,base,0],[width*.25,light,-width*.19]]){c.beginPath();c.moveTo(a[0]+dx,a[1]);c.lineTo(b[0]+dx,b[1]);c.lineTo(d[0]+dx,d[1]);c.strokeStyle=col;c.lineWidth=w;c.stroke();}}
function path(c,points,fill,stroke='#263740',width=.7){c.beginPath();for(const [i,p]of points.entries()){if(i===0)c.moveTo(...p);else if(p.length===4)c.quadraticCurveTo(...p);else if(p.length===6)c.bezierCurveTo(...p);else c.lineTo(...p);}c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
export function drawHDFighter(c,x,y,o={}){
 const p=mixedFighterPose(o),form=getEvolution(o.level||1).id,human=form==='horned',frog=form==='frog'||form==='warrior',high=form==='frog'?-3:form==='warrior'?0:4;
 const skin=human?'#d2a583':'#63ae80',light=human?'#fff0ce':'#c3e6a0',dark=human?'#966655':'#336b60';
 const robe=o.academy==='thuy'?'#3976aa':o.academy==='loi'?'#735a9e':'#a95349';
 const gold='#dfc389',t=o.animTime||0,hy=-33-high;
 c.save();c.globalAlpha*=o.alpha??1;c.translate(x,y);c.scale(o.flip?-1:1,1);c.translate(p.lean,-p.bob);c.scale(1+p.squash,1-p.squash);
 const cloth=c.createLinearGradient(-9,-30,9,-10);cloth.addColorStop(0,'#273e4c');cloth.addColorStop(.4,robe);cloth.addColorStop(.7,robe);cloth.addColorStop(1,'#293541');
 path(c,[[-7,-28-high],[-11-p.scarf,-15],[-14-p.scarf,-6],[-5,-9],[0,-24]],cloth);
 for(const [hip,knee,foot,col]of [[-4,p.farKnee,p.farFoot,'#293f50'],[4,p.nearKnee,p.nearFoot,'#405a6b']]){
  limb(c,[hip,-15],knee,foot,4.5,col,'#81939d');
  path(c,[[foot[0]-2.5,foot[1]-3],[foot[0]+2.5,foot[1]-3],[foot[0]+3,foot[1]-1],[foot[0]+6,foot[1]],[foot[0]+5.5,foot[1]+2],[foot[0]-3,foot[1]+2]],'#33404c');
  c.strokeStyle=gold;c.lineWidth=.55;c.beginPath();c.moveTo(foot[0]-2,foot[1]-1);c.lineTo(foot[0]+2,foot[1]-1);c.stroke();
 }
 limb(c,[-6,-26-high],[p.farElbow[0],p.farElbow[1]-high],[p.farHand[0],p.farHand[1]-high],4,dark,skin);
 path(c,[[-6,-29-high],[5,-29-high],[7,-15],[-7,-15]],cloth);
 // Tailored lapels, seams and fabric folds are vector detail, not enlarged pixels.
 path(c,[[-4,-28-high],[0,-24-high],[-1,-16],[-4,-17]],'#e6cf9e',null);
 path(c,[[4,-28-high],[0,-24-high],[1,-16],[4,-17]],'#caa97d',null);
 c.strokeStyle='#ffffff25';c.lineWidth=.4;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-4+i*2,-22);c.quadraticCurveTo(-3+i*2,-19,-4+i*2,-16);c.stroke();}
 if(form==='frog')oval(c,.5,-22-high,4.3,5.3,gradient(c,0,-22-high,6,'#e2e1a0','#b9c486','#70a77b'),null);
 path(c,[[-7,-16],[7,-16],[7,-13],[-7,-13]],'#263a46');oval(c,0,-14.5,1.8,1.6,gold,'#6f6249',.45);
 c.fillStyle=gold;c.fillRect(1,-13,1.1,5);c.strokeStyle='#dcc795';c.lineWidth=.5;c.strokeRect(-.8,-15.3,1.6,1.6);
 oval(c,.5,hy,8.8,8,gradient(c,0,hy,10,light,skin,dark));
 if(frog){for(const ex of [-4.5,5.1]){oval(c,ex,hy-5.7,4.1,4.6,gradient(c,ex,hy-6,5,light,skin,dark));oval(c,ex+.8,hy-6,2.25,3.0,'#fff4cf','#344b43',.45);oval(c,ex+1.2,hy-5.8,.9,2.2,'#224039',null);oval(c,ex+.7,hy-7,.55,.8,'#ffffff',null);}
  c.strokeStyle='#386a57';c.lineWidth=.5;c.beginPath();c.moveTo(-4,hy+3);c.quadraticCurveTo(2,hy+6,7,hy+2.5);c.stroke();for(const [xx,yy]of [[-6,0],[-3,2],[6,2]])oval(c,xx,hy+yy,.55,.4,'#4f8e6b',null);
 }else{
  for(const side of [-1,1])path(c,[[side*6,hy-5],[side*8,hy-11],[side*10,hy-17],[side*10,hy-10],[side*8,hy-4]],gradient(c,side*8,hy-10,7,'#fff1c0','#c4b185','#7c7962'));
  path(c,[[-8,hy-1],[-10,hy-7],[-5,hy-9],[-2,hy-12],[1,hy-9],[6,hy-10],[10,hy-5],[8,hy],[5,hy-5],[2,hy-2],[-1,hy-5],[-5,hy]],gradient(c,-2,hy-7,12,'#6b8494','#324b5a','#1d303e'));
  for(const ex of [0,5.4]){oval(c,ex,hy+1,1.8,2.3,'#fef6e1','#5d6659',.35);oval(c,ex+.4,hy+1.1,1.1,1.8,'#467f83',null);oval(c,ex+.55,hy+1.2,.5,1.4,'#192c38',null);oval(c,ex,hy+.3,.5,.6,'#ffffff',null);}
  c.strokeStyle=dark;c.lineWidth=.5;c.beginPath();c.moveTo(2,hy+5);c.quadraticCurveTo(4,hy+6,5,hy+4.5);c.stroke();
 }
 if(o.hat!=='none'){path(c,[[-8,hy-3.5],[8,hy-4],[8,hy-2],[-8,hy-1.5]],gold,'#747555',.4);path(c,[[-7,hy-2],[-10-p.scarf*.3,hy+7],[-12-p.scarf*.4,hy+6],[-10,hy-2]],robe);}
 const [hx,handY]=p.nearHand,[ex,ey]=p.nearElbow;limb(c,[6,-26-high],[ex,ey-high],[hx,handY-high],4.6,skin,light);
 oval(c,hx+1,handY-high,3.4,3.0,gradient(c,hx,handY-high,4,light,skin,dark));
 c.strokeStyle=dark;c.lineWidth=.35;for(let i=0;i<3;i++){c.beginPath();c.moveTo(hx+.3+i*.9,handY-high-1);c.lineTo(hx+.5+i*.9,handY-high+.6);c.stroke();}
 c.strokeStyle=robe;c.lineWidth=1.4;c.beginPath();c.moveTo(hx-2,handY-high-2);c.lineTo(hx-2,handY-high+2);c.stroke();
 if(p.cast>.4){const g=c.createRadialGradient(18,-35,0,18,-35,9);g.addColorStop(0,'#f0ffff');g.addColorStop(.3,'#91e9ed');g.addColorStop(1,'#75d5eb00');c.fillStyle=g;c.fillRect(9,-44,18,18);}
 if(p.hit>10){c.strokeStyle='#ffedb5aa';c.lineWidth=.8;c.beginPath();c.arc(hx-1,handY-high,7,-.9,.8);c.stroke();}
 c.restore();
}
