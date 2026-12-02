// PixelFX is the source of creature silhouettes, animation and particle behavior.
// Dense material samples are additional code, never cropped reference images.
import {createFrame, clearFrame, createFx, composite} from '../pixelfx/core/fx.js';
import * as slime from '../pixelfx/fx/critters/slime.js';
import * as frog from '../pixelfx/fx/critters/frog.js';
import * as bat from '../pixelfx/fx/critters/bat.js';
import * as bird from '../pixelfx/fx/critters/bird.js';
import * as butterfly from '../pixelfx/fx/critters/butterfly.js';
import * as skull from '../pixelfx/fx/critters/flying-skull.js';
import * as ghost from '../pixelfx/fx/critters/ghost.js';
import * as wisp from '../pixelfx/fx/critters/wisp.js';
import * as eye from '../pixelfx/fx/critters/eyeball.js';
import * as jelly from '../pixelfx/fx/critters/jellyfish.js';
import * as snake from '../pixelfx/fx/critters/snake.js';
export const CREATURE_MODULES={slime,frog,bat,bird,butterfly,'flying-skull':skull,ghost,wisp,eyeball:eye,jellyfish:jelly,snake,'spirit-flame':wisp,'arcane-orb':eye};
const frames=new Map(),gelFrames=new Map();
const frame=createFrame(160,160,-80,-140);
function originalSurface(type,t){
 const mod=CREATURE_MODULES[type]||slime,slot=Math.floor((t%mod.meta.duration)*24),key=type+':'+slot;
 if(frames.has(key))return frames.get(key);
 clearFrame(frame);const fx=createFx(mod,{seed:1});fx.update(slot/24);fx.draw(frame);
 const cv=document.createElement('canvas');cv.width=cv.height=160;const c=cv.getContext('2d'),img=c.createImageData(160,160);composite(frame,img.data);c.putImageData(img,0,0);
 if(frames.size>=384)frames.delete(frames.keys().next().value);frames.set(key,cv);return cv;
}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function gelSample(x,y,t,pose=null){
 const P=pose||slime.materialPose(t,24),v=(P.by-1-y)/P.H,hw=slime.materialHalfWidth(v,P),cx=P.lean*v*P.H;
 if(hw<=0||Math.abs(x-cx)>hw)return null;
 const nx=(x-cx)/hw,ny=clamp((v-.40)*1.35,-.8,.8),nz=Math.sqrt(Math.max(0,1-nx*nx))*Math.sqrt(1-ny*ny);
 const diffuse=clamp(-nx*.38+ny*.46+nz*.72),spec=Math.pow(clamp(-nx*.32+ny*.38+nz*.87),40)*.62;
 // Subsurface absorption, pooling at the base, and a thin transmitted rim.
 const transmission=Math.pow(1-nz,3)*.24,pool=Math.exp(-(((v-.12)/.11)**2))*.17;
 const veins=(Math.sin(x*1.3+y*.8+Math.sin(y*.7+t)*2)+Math.sin(x*.7-y*1.1))*1.1;
 const grain=(Math.sin(x*93.7+y*59.1)*43758.5)%1;
 let r=24+diffuse*69+spec*150+transmission*95+veins,g=66+diffuse*94+spec*120+pool*150+transmission*75,b=39+diffuse*43+spec*110+transmission*71;
 for(let i=0;i<5;i++){const bx=Math.sin(i*7.3)*P.W*.24,by=P.by-P.H*(.2+((t*.11+i*.17)%.65)),d=Math.hypot((x-bx),y-by),rad=.6+(i%3)*.4;if(d<rad+.2){const ring=Math.exp(-(((d-rad)/.20)**2));r+=ring*38;g+=ring*55;b+=ring*46;}}
 const edge=clamp((hw-Math.abs(x-cx))*4)*clamp(v*P.H*4)*clamp((1-v)*P.H*4);
 return [clamp(r+grain*1.2,0,255),clamp(g+grain*1.2,0,255),clamp(b,0,255),Math.round(edge*242)];
}
function gelSurface(t){
 const slot=Math.floor((t%slime.meta.duration)*24),key=slot;if(gelFrames.has(key))return gelFrames.get(key);
 const cv=document.createElement('canvas');cv.width=256;cv.height=352;const c=cv.getContext('2d'),img=c.createImageData(cv.width,cv.height),tt=slot/24;
 const pose=slime.materialPose(tt,24),minY=Math.max(0,Math.floor((80+pose.by-2-pose.H)*4)),maxY=Math.min(cv.height,Math.ceil((80+pose.by)*4)),minX=Math.max(0,Math.floor((32-pose.W*.7)*4)),maxX=Math.min(cv.width,Math.ceil((32+pose.W*.7)*4));
 for(let py=minY;py<maxY;py++)for(let px=minX;px<maxX;px++){const col=gelSample(px/4-32,py/4-80,tt,pose);if(col){const i=(py*cv.width+px)*4;img.data.set(col,i);}}
 c.putImageData(img,0,0);const P=slime.materialPose(tt,24),ey=P.by-1-P.H*.47,ex=Math.max(3,P.W*.16),shut=P.age<.16&&P.q<0,blink=tt>.22&&tt<.29;
 c.save();c.scale(4,4);c.translate(32,80);
 for(const s of [-1,1]){c.fillStyle='#253f29';c.beginPath();c.ellipse(s*ex,ey,1.15,shut||blink?.35:2.15,0,0,Math.PI*2);c.fill();if(!shut&&!blink){c.fillStyle='#e5eed1';c.beginPath();c.ellipse(s*ex-.35,ey-.9,.35,.55,0,0,6.29);c.fill();}}
 c.strokeStyle='#314f2e';c.lineWidth=.55;c.beginPath();c.moveTo(-1.4,P.by-1-P.H*.30);c.quadraticCurveTo(0,P.by+1-P.H*.30,1.4,P.by-1-P.H*.30);c.stroke();c.restore();gelFrames.set(key,cv);return cv;
}
export function drawPixelFXCreature(c,x,y,type,t,o={}){
 const mod=CREATURE_MODULES[type]||slime,phase=((t+(o.seed||0)*.618)%mod.meta.duration+mod.meta.duration)%mod.meta.duration;
 const scale=o.scale??(o.isBoss?1.8:1.05);
 c.save();c.globalAlpha*=o.alpha??1;c.translate(x,y);c.scale(o.flip?-scale:scale,scale);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(o.hitFlash>0)c.filter='brightness(1.6)';
 c.drawImage(originalSurface(type,phase),-80,-140,160,160);
 if(type==='slime')c.drawImage(gelSurface(phase),-32,-80,64,88);
 c.restore();
}
