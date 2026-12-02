// Original procedural sprites. Integer raster operations only; no image assets.
export const BEASTS = ['dien_thu','ha_mo','da_lang','da_tru','hac_bao','thiet_hung','thach_te','huyet_doi','kim_hat','hac_ngac','kiem_ho','u_ho','huyet_lang','hoa_su','thanh_loan','loi_ung','loi_long'];
const colors=['#986247','#58ae47','#647080','#423846','#252938','#89563c','#89939a','#bb2336','#dda638','#344e59','#e5e9ef','#9863d0','#bd3544','#eeb04e','#2788d8','#343d74','#9255d1'];
export function beastFrame(id,frame=0,action='walk') {
 const n=BEASTS.indexOf(id);if(n<0)throw new Error('Unknown beast '+id);
 const w=96,h=80,p=new Uint8Array(w*h),f=((frame%4)+4)%4;
 const dot=(x,y,k)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<w&&y>=0&&y<h)p[y*w+x]=k;};
 const disk=(x,y,rx,ry,k)=>{for(let b=Math.floor(y-ry);b<=y+ry;b++)for(let a=Math.floor(x-rx);a<=x+rx;a++)if(((a-x)/rx)**2+((b-y)/ry)**2<=1)dot(a,b,k);};
 const line=(x,y,a,b,r,k)=>{const d=Math.max(Math.abs(a-x),Math.abs(b-y),1);for(let i=0;i<=d;i++)disk(x+(a-x)*i/d,y+(b-y)*i/d,r,r,k);};
 const poly=(v,k)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){let inside=false;for(let i=0,j=v.length-1;i<v.length;j=i++){const a=v[i],b=v[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;}if(inside)dot(x,y,k);}};
 const flying=[7,14,15].includes(n),frog=n===1,scorpion=n===8,bear=n===5,dragon=[7,16].includes(n),bird=[14,15].includes(n);
 const step=action==='idle'?0:[-3,1,3,-1][f],bob=action==='walk'?[0,-1,0,1][f]:0,attack=action==='attack'?[0,-3,5,1][f]:0;
 const by=49+bob-(flying?8:0),head=by-13, hx=67+attack;
 if(scorpion){
  for(let i=0;i<10;i++){const a=i*.22;disk(29-Math.sin(a)*19,by-4-i*3,4,4,2);disk(28-Math.sin(a)*19,by-5-i*3,2,2,4);}disk(13,17,5,4,2);dot(14,19,6);
  disk(46,by,20,8,2);for(let i=0;i<4;i++)for(const s of [-1,1]){line(34+i*7,by,30+i*9,by+s*13,1,2);line(30+i*9,by+s*13,34+i*9,by+s*18,1,3);}
  for(const y of [-10,10]){line(61,by,72,by+y,2,2);disk(78,by+y,8,5,2);line(77,by+y,84,by+y-3,2,4);}dot(62,by-3,5);
 }else{
  // Tails are behind the body, with discrete follow-through poses.
  const tails=n===11?7:1;
  for(let i=0;i<tails;i++){const ty=by-7-i*4;line(31,by-1,17-i,ty, n===0?1:3,2);line(17-i,ty,13+i*2,ty-13+(f-1)*2,n===0?1:3,2);if(n===11)line(13+i*2,ty-13,23+i*3,ty-23,3,4);}
  if(flying||dragon){for(const s of [-1,1]){const lift=[0,7,13,5][f];poly([[43,by-7],[43+s*29,by-39+lift],[43+s*23,by-13+lift],[43+s*10,by-7]],2);line(43,by-7,43+s*29,by-39+lift,1,3);for(let j=0;j<4;j++)line(44+s*j*5,by-14-j*3+lift/2,43+s*(14+j*5),by-8+lift,1,4);}}
  for(let i=0;i<4;i++){const x=[31,41,57,66][i],d=(i%2?step:-step);line(x,by+4,x+d,by+17,3,i%2?2:3);line(x+d,by+17,x+d+5,by+18,2,4);}
  disk(45,by-1,frog?20:23,frog?12:13,2);disk(51,by+3,16,7,4);
  if(bear){disk(47,by-16,16,20,2);line(55,by-13,67+step,by+1,5,2);}
  if(n===13){disk(hx-3,head,16,18,6);for(let i=0;i<13;i++){const a=i*6.28/13;poly([[hx-3+Math.cos(a)*12,head+Math.sin(a)*14],[hx-3+Math.cos(a+.2)*21,head+Math.sin(a+.2)*21],[hx-3+Math.cos(a+.4)*12,head+Math.sin(a+.4)*14]],2);}}
  disk(hx,head,frog?16:12,frog?10:12,2);disk(hx+9,head+5,n===9?16:8,5,4);
  if(!frog&&!bird){poly([[hx-10,head-7],[hx-9,head-22],[hx,head-10]],2);poly([[hx+1,head-10],[hx+5,head-20],[hx+9,head-7]],2);dot(hx-7,head-14,6);}
  if(frog){disk(hx-7,head-9,5,6,2);disk(hx+6,head-9,5,6,2);disk(hx+6,head-10,3,4,7);dot(hx+7,head-10,1);disk(31,by+7,11,8,2);}
  if(bird)poly([[hx+7,head],[hx+19,head+5],[hx+7,head+7]],4);
  if([3,6,7,16].includes(n))poly([[hx+7,head+3],[hx+15,head-11],[hx+14,head+4]],7);
  if([3,7].includes(n))poly([[hx+8,head+8],[hx+10,head+1],[hx+13,head+8]],7);
  if([2,4,12].includes(n))for(let i=0;i<6;i++)poly([[49+i*2,by-13],[51+i*2,by-21+i],[53+i*2,by-11]],3);
  if([5,6].includes(n))for(let i=0;i<3;i++){poly([[27+i*10,by-15],[34+i*10,by-20],[41+i*10,by-12],[36+i*10,by-2],[27+i*10,by-4]],3);line(29+i*10,by-13,35+i*10,by-16,1,7);}
  if(n===4)line(31,by-5,57,by-3,1,3);
  if(n===12)for(let i=0;i<4;i++)poly([[28+i*6,by-12],[30+i*6,by-23],[34+i*6,by-10]],2);
  if(n===15)for(let i=0;i<4;i++)line(27+i*6,by-28,32+i*5,by-15,1,7);
  if(n===16)for(let i=0;i<5;i++)poly([[28+i*6,by-12],[30+i*6,by-22],[34+i*6,by-12]],4);
  if(n===10)for(let i=0;i<6;i++)line(28+i*6,by-11,32+i*5,by-1,1,3);
  if(n===0){disk(hx-8,head-9,5,6,6);line(25,by,17,by-8,1,3);}
  if([1,9,16].includes(n))for(let i=0;i<12;i++)dot(29+(i*13)%35,by-10+(i*7)%16,3);
  disk(hx+5,head-3,3,2,7);dot(hx+6,head-3,1);dot(hx+12,head+4,1);line(hx+5,head+9,hx+12,head+9,0.6,1);
 }
 // Shade each filled pixel and add a one-pixel silhouette outline.
 const source=p.slice();for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(source[i]===2){if(!source[i-w]||!source[i-2*w])p[i]=4;else if(y>by+3)p[i]=3;else if((x*17+y*31)%29===0)p[i]=3;}if(!source[i]&&[source[i-1],source[i+1],source[i-w],source[i+w]].some(Boolean))p[i]=1;}
 const tint=(hex,f)=>'#'+hex.slice(1).match(/../g).map(v=>Math.min(255,Math.round(parseInt(v,16)*f)).toString(16).padStart(2,'0')).join('');
 return {width:w,height:h,pixels:p,palette:['transparent','#20212d',colors[n],tint(colors[n],.63),tint(colors[n],1.35),'#78e8b7','#d86a78','#f5f1d6']};
}
const cache=new Map();
export function drawPixelBeast(ctx,x,y,id,t=0,o={}){
 const action=o.hitFlash>0?'hurt':o.attackTimer>0?'attack':'walk',frame=Math.floor(t*10+(o.seed||0))%4,key=id+action+frame;
 let canvas=cache.get(key);if(!canvas){const s=beastFrame(id,frame,action);canvas=document.createElement('canvas');canvas.width=s.width;canvas.height=s.height;const c=canvas.getContext('2d');for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++){const k=s.pixels[y*s.width+x];if(k){c.fillStyle=s.palette[k];c.fillRect(x,y,1,1);}}cache.set(key,canvas);}
 ctx.save();ctx.globalAlpha*=o.alpha??1;ctx.translate(x,y);const scale=(o.scale??(o.isBoss?1.8:1))*.58;ctx.scale(o.flip?-scale:scale,scale);ctx.imageSmoothingEnabled=false;if(o.hitFlash>0)ctx.filter='brightness(1.7)';ctx.drawImage(canvas,-48,-69);ctx.restore();
}
export const beastAlias={cat:'hac_bao',frog:'ha_mo',hound:'da_lang',fox:'u_ho',dragon:'loi_long',lion:'hoa_su',eagle:'loi_ung',phoenix:'thanh_loan',bird:'thanh_loan',snake:'hac_ngac',shark:'hac_ngac',whale:'thach_te'};
