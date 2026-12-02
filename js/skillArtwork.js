import {createFrame,createFx,composite} from '../pixelfx/core/fx.js';
import * as fire from '../pixelfx/fx/fire/fireball.js';
import * as ice from '../pixelfx/fx/ice/ice-lance.js';
import * as bolt from '../pixelfx/fx/lightning/chain-lightning.js';
import * as hole from '../pixelfx/fx/shadow/black-hole.js';
import * as meteor from '../pixelfx/fx/fire/meteor.js';
import * as circle from '../pixelfx/fx/arcane/magic-circle-cast.js';
import * as blink from '../pixelfx/fx/arcane/blink-out.js';
import * as blessing from '../pixelfx/fx/holy/blessing.js';
import * as hit from '../pixelfx/fx/impacts/hit-spark.js';
const modules={basic:hit,fireball:fire,icelance:ice,lightning:bolt,clones:circle,dash:blink,meteor,blackhole:hole,awaken:blessing};
export function installSkillArtwork(){
 for(const [id,mod]of Object.entries(modules)){
  const btn=document.getElementById('skill-btn-'+id);if(!btn)continue;
  const f=createFrame(160,160,-80,-100),fx=createFx(mod,{seed:1});fx.update(id==='blackhole'?.8:id==='basic'?.07:.35);fx.draw(f);
  const source=document.createElement('canvas');source.width=source.height=160;const c=source.getContext('2d'),im=c.createImageData(160,160);composite(f,im.data);c.putImageData(im,0,0);
  let x0=160,y0=160,x1=0,y1=0;for(let y=0;y<160;y++)for(let x=0;x<160;x++)if(im.data[(y*160+x)*4+3]>65){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
  const icon=document.createElement('canvas');icon.width=icon.height=96;icon.className='sk-ico skill-art';icon.setAttribute('aria-hidden','true');const d=icon.getContext('2d'),bg=d.createLinearGradient(0,0,96,96);bg.addColorStop(0,id==='fireball'||id==='meteor'?'#af5426':'#236e7a');bg.addColorStop(1,'#132736');d.fillStyle=bg;d.fillRect(0,0,96,96);d.imageSmoothingEnabled=true;
  if(x1>x0){const size=Math.max(x1-x0+1,y1-y0+1),pad=4;d.drawImage(source,(x0+x1-size)/2-pad,(y0+y1-size)/2-pad,size+pad*2,size+pad*2,0,0,96,96);}
  btn.querySelector('.sk-ico')?.replaceWith(icon);
 }
}
