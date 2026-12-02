import {mixedFighterPose} from './fighterPose.js';
import {getEvolution} from './evolution.js';
const TAU=Math.PI*2;
const textureCache=new Map();
function texture(kind){
 if(textureCache.has(kind))return textureCache.get(kind);
 const cv=document.createElement('canvas');cv.width=cv.height=192;const c=cv.getContext('2d'),img=c.createImageData(192,192);
 let seed=kind==='skin'?1327:kind==='cloth'?913:411;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let y=0;y<192;y++)for(let x=0;x<192;x++){const i=(y*192+x)*4,r=rand(),weave=kind==='cloth'?(x%3===0?1:0)+(y%3===0?1:0):0;img.data[i]=img.data[i+1]=img.data[i+2]=r>.55?210:23;img.data[i+3]=kind==='skin'?(r>.93?42:8):12+weave*10;}
 c.putImageData(img,0,0);textureCache.set(kind,cv);return cv;
}
function shape(c,pts,fill,stroke='#293331',width=.32){c.beginPath();for(let i=0;i<pts.length;i++){const p=pts[i];if(!i)c.moveTo(p[0],p[1]);else if(p.length===4)c.quadraticCurveTo(...p);else if(p.length===6)c.bezierCurveTo(...p);else c.lineTo(...p);}c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function material(c,pts,fill,kind){shape(c,pts,fill);c.save();c.clip();c.globalAlpha=.55;c.drawImage(texture(kind),-24,-64,48,64);c.restore();}
function oval(c,x,y,rx,ry,col,stroke=null){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.28;c.stroke();}}
function grad(c,x,y,r,a,b,d){const g=c.createRadialGradient(x-r*.4,y-r*.5,.2,x,y,r);g.addColorStop(0,a);g.addColorStop(.55,b);g.addColorStop(1,d);return g;}
function stroke(c,points,col,width=.3){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=width;c.stroke();}
function arm(c,a,b,d,skin,far=false,human=false){
 const pts=[a,b,d],left=[],right=[];
 for(let i=0;i<3;i++){const prev=pts[Math.max(0,i-1)],next=pts[Math.min(2,i+1)],dx=next[0]-prev[0],dy=next[1]-prev[1],L=Math.hypot(dx,dy)||1,r=[2.5,1.8,1.3][i];left.push([pts[i][0]-dy/L*r,pts[i][1]+dx/L*r]);right.push([pts[i][0]+dy/L*r,pts[i][1]-dx/L*r]);}
 const tone=grad(c,(a[0]+d[0])/2-1,(a[1]+d[1])/2,Math.hypot(d[0]-a[0],d[1]-a[1])*.8+5,human?'#d8b18d':'#b7bc87',human?'#ad8061':'#788951',human?'#73533e':'#43583e');
 material(c,[left[0],[left[1][0],left[1][1],left[2][0],left[2][1]],[d[0],d[1]+.8,right[2][0],right[2][1]],[right[1][0],right[1][1],right[0][0],right[0][1]],[a[0],a[1]-1,left[0][0],left[0][1]]],tone,'skin');
 c.strokeStyle=far?'#31493466':'#c7cda166';c.lineWidth=.33;c.beginPath();c.moveTo(a[0]-.6,a[1]+1);c.quadraticCurveTo(b[0]-.5,b[1]-.5,d[0]-.6,d[1]-1);c.stroke();
 oval(c,d[0],d[1],1.8,2.0,tone,'#344334');for(let i=0;i<3;i++)stroke(c,[[d[0]-.9+i*.65,d[1]-.8],[d[0]-.8+i*.65,d[1]+.4]],'#47523f',.20);
}

export function drawNaturalFighter(c,x,y,o={}){
 const p=mixedFighterPose(o),form=getEvolution(o.level||1).id,human=form==='horned',frog=['frog','warrior'].includes(form),t=o.animTime||0;
 const skin=grad(c,-1,-40,28,human?'#d4ad87':'#aab17a',human?'#ab7e60':'#73844e',human?'#704d3c':'#3b503b');
 const coat=o.disciple?grad(c,-5,-28,27,'#7b8c71','#465b4e','#293a39'):grad(c,-5,-28,27,'#76606c','#493946','#272b36'),leather=grad(c,-3,-36,22,'#b09a6b','#806c4a','#494338');
 c.save();c.globalAlpha*=o.alpha??1;c.translate(x,y);if(o.disciple)c.scale(.84,.84);c.scale(o.flip?-1:1,1);c.translate(p.lean*.65,-p.bob*.8);c.scale(1+p.squash*.5,1-p.squash*.5);if(o.hitFlash>0)c.filter='brightness(1.4)';
 // A draped cloak with an asymmetric silhouette and sewn hem.
 const cape=[[-6,-41],[-11,-35],[-12-p.scarf*.5,-20],[-17-p.scarf,-4],[-12,-7],[-9,-5],[-6,-15],[-2,-36]];
 material(c,cape,coat,'cloth');for(let i=0;i<5;i++){c.strokeStyle=i%2?'#91728188':'#171f2b77';c.lineWidth=.35;c.beginPath();c.moveTo(-6-i*.7,-37);c.quadraticCurveTo(-8-i*1.3,-22,-8-i*1.6-p.scarf*.6,-8-i%2*2);c.stroke();}
 stroke(c,[[-10,-34],[-12,-20],[-15-p.scarf*.7,-7]],'#b49a6b99',.30);
 // Bent knees and planted boots; front and rear legs have different foreshortening.
 for(const [hip,knee,foot,far]of [[-3,p.farKnee,p.farFoot,true],[3,p.nearKnee,p.nearFoot,false]]){
  const k=[knee[0]*1.15,knee[1]*1.48-3],f=[foot[0]*1.12,foot[1]*1.2],pants=grad(c,hip-2,-17,20,far?'#536064':'#6e7778','#3d494e','#243139');
  material(c,[[hip-3,-23],[hip+3,-23],[hip+4,-18,k[0]+2.5,k[1]-1],[k[0]+2.5,k[1]+3,f[0]+1.8,f[1]-6],[f[0]-1.8,f[1]-5],[k[0]-2,k[1]+3,k[0]-2.3,k[1]],[hip-4,-18,hip-3,-23]],pants,'cloth');
  stroke(c,[[hip-1,-20],[k[0]-1,k[1]],[f[0]-.7,f[1]-7]],'#9ca9a266',.4);stroke(c,[[k[0]-2,k[1]-1],[k[0]+2,k[1]+1],[k[0]-1,k[1]+2]],'#202f3888',.4);
  material(c,[[f[0]-2.7,f[1]-8],[f[0]+2.1,f[1]-8],[f[0]+2.7,f[1]-2],[f[0]+5.5,f[1]-.7],[f[0]+5.5,f[1]+1],[f[0]-3,f[1]+1]],grad(c,f[0]-1,f[1]-6,10,'#8a7e62','#514c3e','#30352f'),'leather');
  stroke(c,[[f[0]-2,f[1]-6],[f[0]+2,f[1]-6]],'#b5a273',.6);stroke(c,[[f[0]-2.5,f[1]+.6],[f[0]+5,f[1]+.6]],'#182930',.5);
 }
 const hand=q=>[q[0]*1.16,q[1]*1.38-1],elbow=q=>[q[0]*1.16,q[1]*1.38-1];
 arm(c,[-6,-38],elbow(p.farElbow),hand(p.farHand),skin,true,human);
 // Chest armor follows the ribcage, pinches at the waist and overlaps in plates.
 material(c,[[-5.5,-42],[0,-43],[5,-41],[7,-35],[5.5,-25],[6,-22],[-5,-22],[-6.5,-29],[-7,-36]],leather,'leather');
 for(let i=0;i<7;i++){const yy=-40+i*2.3;stroke(c,[[-4.8,yy],[0,yy+1],[5,yy+.3]],'#d0b784',.35);stroke(c,[[-4.7,yy+.5],[0,yy+1.5],[5,yy+.8]],'#483e32',.25);}
 stroke(c,[[.8,-41],[.5,-23]],'#433d31',.7);stroke(c,[[1.4,-41],[1.1,-23]],'#d0b785',.3);
 for(let i=0;i<6;i++){const yy=-38+i*2.5;stroke(c,[[-5.3,yy],[-3.8,yy+1],[-5.2,yy+1.6]],'#c4b080',.3);oval(c,-5.3,yy,.28,.28,'#3c3b2e');}
 shape(c,[[-5,-23],[6,-23],[6,-20],[-5,-20]],'#3f3c31');oval(c,1,-21.4,1.7,1.6,'#a18b54','#dfc98b');oval(c,1,-21.4,1.1,1.0,'#756640');
 shape(c,[[1,-20],[3,-20],[3.5,-13],[2,-11],[1,-13]],'#9b865e');
 // Visible neck and a head roughly one sixth of the full standing figure.
 material(c,[[-2.3,-47],[3,-47],[3.5,-42],[0,-40.5],[-2.5,-43]],skin,'skin');
 const hy=-49;
 if(frog){
  material(c,[[-5.7,hy-3],[-4.8,hy-5,-1.5,hy-4.8],[2.7,hy-4.8,4.7,hy-3.5],[6.5,hy-2.5,7.1,hy],[7.7,hy+2,5,hy+3.4],[2,hy+5,-1,hy+4],[-5.7,hy+3,-6.4,hy]],skin,'skin');
  oval(c,2,hy+2.2,4.3,1.4,grad(c,0,hy,7,'#d2c593','#a7a577','#67764c'));
  for(const [xx,yy,rx]of [[-2.7,hy-2.3,2.1],[3.5,hy-1.8,2.55]]){
   oval(c,xx,yy-.5,rx+1,2.3,skin,'#48563a');oval(c,xx+.3,yy,rx,1.35,grad(c,xx,yy,3,'#e6c66f','#ad8e3f','#78602f'),'#3d4730');oval(c,xx+.4,yy+.2,rx*.86,.38,'#243525');oval(c,xx-.5,yy-.45,.35,.24,'#f9e7ad');stroke(c,[[xx-rx,yy-1],[xx,yy-1.5],[xx+rx,yy-.8]],'#53633e',.5);
  }
  stroke(c,[[-3.5,hy+1.5],[.5,hy+2.7],[4.5,hy+2.5],[6.5,hy+1.5]],'#4b573b',.33);oval(c,5.7,hy+.5,.35,.22,'#3b4c33');
  for(let i=0;i<22;i++){const xx=-4.8+(Math.sin(i*12.98)*43758.5%1+1)%1*10,yy=hy-.2+(Math.sin(i*43.2)*2345.8%1+1)%1*3;oval(c,xx,yy,.13+i%2*.05,.10,'#dae0aa55');}
 }else{
  material(c,[[-4.8,hy-4],[-1,hy-6,3.5,hy-4],[4.5,hy-3,5,hy-.2],[6.2,hy+1],[4.8,hy+1.8],[4.5,hy+4,1.3,hy+5],[-2.3,hy+4,-4.4,hy+1]],skin,'skin');
  shape(c,[[-5,hy],[-6,hy-4],[-3.7,hy-6],[-4.8,hy-8],[-.3,hy-6],[1,hy-8],[3,hy-5.8],[5.5,hy-5],[5,hy-1],[2,hy-4],[.2,hy-1],[-1,hy-3],[-3,hy-.7]],grad(c,-2,hy-5,10,'#667073','#36434a','#202d35'));
  for(const xx of [-3,3])shape(c,[[xx-1,hy-4],[xx-2,hy-8],[xx-1.5,hy-11],[xx,hy-7],[xx+1,hy-4]],grad(c,xx,hy-8,5,'#e8d9ac','#b2a37f','#716f59'));
  for(const xx of [-.5,3.2]){oval(c,xx,hy+.4,1.0,.7,'#c6d4be');oval(c,xx+.3,hy+.4,.46,.62,'#3f7472');oval(c,xx+.4,hy+.4,.22,.50,'#243b39');stroke(c,[[xx-1,hy-.7],[xx+1,hy-.8]],'#35443b',.4);}
  stroke(c,[[1,hy+3.4],[3.7,hy+3.4]],human?'#795541':'#516043',.3);
 }
 // Near arm covers the torso with foreshortened fist and visible elbow articulation.
 arm(c,[6,-38],elbow(p.nearElbow),hand(p.nearHand),skin,false,human);
 const h=hand(p.nearHand),e=elbow(p.nearElbow);stroke(c,[[e[0]-.5,e[1]+1],[e[0]+1,e[1]+1]],'#394d3977',.4);
 stroke(c,[[h[0]-1.8,h[1]-1.5],[h[0]-1.9,h[1]+1.4]],'#b49b69',.7);
 if(p.cast>.4){const g=c.createRadialGradient(h[0]+3,h[1],0,h[0]+3,h[1],7);g.addColorStop(0,'#d7fff0cc');g.addColorStop(.3,'#8bddc855');g.addColorStop(1,'#71bfa500');c.fillStyle=g;c.fillRect(h[0]-4,h[1]-7,14,14);}
 c.restore();
}
