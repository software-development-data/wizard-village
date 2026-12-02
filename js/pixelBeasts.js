// Original procedural sprites. Integer raster operations only; no image assets.
export const BEASTS = ['dien_thu','ha_mo','da_lang','da_tru','hac_bao','thiet_hung','thach_te','huyet_doi','kim_hat','hac_ngac','kiem_ho','u_ho','huyet_lang','hoa_su','thanh_loan','loi_ung','loi_long'];
const colors=['#866653','#6d8b43','#62646b','#504349','#242930','#795d49','#7d8485','#94403d','#b3944d','#435850','#bfc7cc','#79638f','#934848','#b3945c','#487c9c','#464f68','#79668b'];
export function beastFrame(id,frame=0,action='walk') {
 const n=BEASTS.indexOf(id);if(n<0)throw new Error('Unknown beast '+id);
 const density=4,w=96*density,h=80*density,p=new Uint8Array(w*h),f=((frame%4)+4)%4;
 const dot=(x,y,k)=>{const xx=Math.round(x*density),yy=Math.round(y*density);for(let j=0;j<density;j++)for(let i=0;i<density;i++)if(xx+i>=0&&xx+i<w&&yy+j>=0&&yy+j<h)p[(yy+j)*w+xx+i]=k;};
 const hash=(x,y)=>{const a=Math.sin(x*12.9898+y*78.233+n*13)*43758.5453;return a-Math.floor(a);};
 // Each shape is evaluated on a dense pixel grid, with a lit surface normal.
 const disk=(x,y,rx,ry,k)=>{for(let b=Math.max(0,Math.floor((y-ry)*density));b<Math.min(h,(y+ry)*density);b++)for(let a=Math.max(0,Math.floor((x-rx)*density));a<Math.min(w,(x+rx)*density);a++){
 const nx=(a/density-x)/rx,ny=(b/density-y)/ry,r=nx*nx+ny*ny;if(r>1)continue;
 const nz=Math.sqrt(1-r),light=Math.max(0,Math.min(1,.40-nx*.12-ny*.23+nz*.16));
 const grain=(hash(a,b)-.5)*.055,shade=Math.max(0,Math.min(47,Math.round((light+grain)*47)));
 p[b*w+a]=k===2?8+shade:k;
 }};
 const line=(x,y,a,b,r,k)=>{const d=Math.max(Math.abs(a-x),Math.abs(b-y),1)*2;for(let i=0;i<=d;i++)disk(x+(a-x)*i/d,y+(b-y)*i/d,r,r,k);};
 const poly=(v,k)=>{const xmin=Math.max(0,Math.floor(Math.min(...v.map(v=>v[0]))*density)),xmax=Math.min(w,Math.ceil(Math.max(...v.map(v=>v[0]))*density)),ymin=Math.max(0,Math.floor(Math.min(...v.map(v=>v[1]))*density)),ymax=Math.min(h,Math.ceil(Math.max(...v.map(v=>v[1]))*density));
 for(let yy=ymin;yy<ymax;yy++)for(let xx=xmin;xx<xmax;xx++){const x=xx/density,y=yy/density;let inside=false;for(let i=0,j=v.length-1;i<v.length;j=i++){const a=v[i],b=v[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;}if(inside)p[yy*w+xx]=k===2?8+Math.max(0,Math.min(47,Math.round(17+(1-(yy-ymin)/Math.max(1,ymax-ymin))*21+(hash(xx,yy)-.5)*2))):k;}};
 const soft=(v,k)=>{const out=[];for(let i=0;i<v.length;i++){const a=v[(i+v.length-1)%v.length],b=v[i],c=v[(i+1)%v.length],d=v[(i+2)%v.length];for(let j=0;j<5;j++){const t=j/5,t2=t*t,t3=t2*t;out.push([.5*((2*b[0])+(-a[0]+c[0])*t+(2*a[0]-5*b[0]+4*c[0]-d[0])*t2+(-a[0]+3*b[0]-3*c[0]+d[0])*t3),.5*((2*b[1])+(-a[1]+c[1])*t+(2*a[1]-5*b[1]+4*c[1]-d[1])*t2+(-a[1]+3*b[1]-3*c[1]+d[1])*t3)]);}}poly(out,k);};
 const flying=[7,14,15].includes(n),frog=n===1,scorpion=n===8,bear=n===5,dragon=[7,16].includes(n),bird=[14,15].includes(n);
 const step=action==='idle'?0:[-5,1,5,-1][f],bob=action==='walk'?[0,-1,0,1][f]:0,attack=action==='attack'?[0,-3,5,1][f]:0;
 const by=49+bob-(flying?8:0),head=by-13, hx=67+attack;
 if(scorpion){
  for(let i=0;i<10;i++){const a=i*.22;disk(29-Math.sin(a)*19,by-4-i*3,4,4,2);disk(28-Math.sin(a)*19,by-5-i*3,2,2,4);}disk(13,17,5,4,2);dot(14,19,6);
  disk(46,by,20,8,2);for(let i=0;i<4;i++)for(const s of [-1,1]){line(34+i*7,by,30+i*9,by+s*13,1,2);line(30+i*9,by+s*13,34+i*9,by+s*18,1,3);}
  for(const y of [-10,10]){line(61,by,72,by+y,2,2);disk(78,by+y,8,5,2);line(77,by+y,84,by+y-3,2,4);}dot(62,by-3,5);
 }else{
  const furry=[0,2,3,4,5,10,11,12,13].includes(n),cat=[4,10,13].includes(n),rat=n===0,croc=n===9,rhino=n===6,boar=n===3;
  const cy=by-(bear?8:0),neckX=cat?65:61,neckY=cy-9,faceX=rat?72:cat?72:70,faceY=cy-(bear?22:bird?20:frog?8:13);
  const curve=(a,b,d,e,r1,r2,k)=>{const points=[];for(let i=0;i<=20;i++){const t=i/20,q=1-t,x=q*q*q*a[0]+3*q*q*t*b[0]+3*q*t*t*d[0]+t*t*t*e[0],y=q*q*q*a[1]+3*q*q*t*b[1]+3*q*t*t*d[1]+t*t*t*e[1];points.push([x,y]);}const left=[],right=[];points.forEach(([x,y],i)=>{const prev=points[Math.max(0,i-1)],next=points[Math.min(20,i+1)],dx=next[0]-prev[0],dy=next[1]-prev[1],len=Math.hypot(dx,dy)||1,r=r1+(r2-r1)*i/20;left.push([x-dy/len*r,y+dx/len*r]);right.push([x+dy/len*r,y-dx/len*r]);});poly([...left,...right.reverse()],k);};
  // Species-specific tails: rat cord, feline sweep, fox plume, reptile counterweight.
  for(let i=0;i<(n===11?7:1);i++){
   const tailY=cy-3-i*1.7;
   if([2,3,12].includes(n)){curve([27,cy-4],[18,cy],[14,cy+6],[9,cy+3+f],3,1,2);continue;}
   if(frog)continue;
   curve([27,cy],[8,tailY+10],[8-i*1.0,tailY-17-i*2],[n===11?5+i*5:16+i*3,tailY-24+i*2+(f-1)*1.3],rat?.8:n===11?4.6:dragon||croc?5:2.5,rat?.3:n===11?1.2:.5,rat?6:2);
  }
  // Far legs have bent hocks and weight-bearing paws, not straight pegs.
  const leg=(x,side,hind=false)=>{const d=step*side,hipY=cy+1,kneeX=x+(hind?6:-1)+d*.4,kneeY=cy+11,hockX=x+(hind?-1:0)+d,hockY=cy+17;
   soft([[x-4,hipY-3],[x+5,hipY],[kneeX+2,kneeY],[hockX+1.8,hockY],[hockX+6,hockY+1],[hockX+6,hockY+3],[hockX-2,hockY+3],[hockX-3,hockY-1],[kneeX-2,kneeY],[x-5,hipY+4]],side<0?3:2);
   if(!boar&&!rhino)for(let j=0;j<3;j++)line(hockX+2+j*1.4,hockY+2,hockX+3+j*1.4,hockY+3,.22,7);
   else line(hockX+2,hockY+1,hockX+2,hockY+3,.35,1);
  };
  if(!frog&&!bird){leg(35,-1,true);leg(60,1);}
  if(bird){
   // Feathered wing fans and long rectrices replace the mammal body template.
   for(let i=0;i<7;i++)curve([39,cy],[17-i*2,cy+9+i],[14-i,cy+14+i*2],[6+i*2,cy+11+i*2],2.3,.25,2);
   disk(49,cy-1,13,10,2);curve([58,cy-4],[61,cy-14],[63,cy-20],[68,cy-20],6,4,2);
   const lift=[0,8,16,6][f];for(let i=0;i<12;i++){const x=13+i*2.8,y=cy-32+lift+Math.abs(i-4)*1.2;curve([48,cy-4],[34,cy-13],[x+4,y+8],[x,y],4-i*.12,.2,i%3===0?3:2);}
   for(const x of [47,55]){line(x,cy+6,x-2+step*.2,cy+18,1,4);for(let j=0;j<3;j++)line(x-2+step*.2,cy+18,x+1+j*2,cy+20,.5,4);}
   disk(69,cy-21,7,6,2);poly([[73,cy-22],[82,cy-19],[76,cy-16],[76,cy-19]],4);disk(72,cy-22,1.4,1.1,7);disk(72.7,cy-22,.7,.9,1);
   for(let i=0;i<4;i++)curve([65+i,cy-24],[63+i,cy-30],[61+i,cy-32],[62+i,cy-35],1.4,.1,2);
  }else if(frog){
   disk(46,cy+2,19,11,2);disk(36,cy+7,10,7,2);poly([[31,cy+9],[38,cy+15],[49,cy+15],[46,cy+17],[31,cy+16],[25,cy+12]],2);
   curve([63,cy+1],[61,cy+9],[60,cy+14],[69,cy+15],2.7,1.2,2);for(let i=0;i<3;i++)line(65,cy+15,71+i*2,cy+14+i, .7,2);
   disk(65,cy-6,17,9,2);disk(70,cy-13,4.7,4.2,2);disk(71,cy-13,3,2.1,4);disk(71,cy-13,2.2,.6,1);disk(70.3,cy-13.8,.6,.4,7);line(56,cy-1,78,cy-1,.4,1);disk(78,cy-5,.7,.4,1);
   for(let i=0;i<25;i++){const x=30+(i*7.7)%44,y=cy-7+(i*3.7)%14;disk(x,y,.55+i%3*.22,.4+i%2*.3,3);}
  }else{
   // Ribcage, tucked waist, shoulder and neck are continuous anatomical masses.
   soft([[24,cy-8],[32,cy-13],[48,cy-14],[59,cy-13],[65,cy-18],[73,cy-13],[73,cy-3],[67,cy+7],[58,cy+10],[46,cy+6],[34,cy+8],[25,cy+3]],2);
   disk(35,cy-1,11,10,2);disk(54,cy-3,13,11,2);curve([59,cy+1],[63,cy-2],[64,cy-14],[67,faceY+3],8,6,2);
   if(bear){disk(48,cy-13,15,18,2);curve([54,cy-13],[61,cy-8],[67+step,cy+1],[65+step,cy+8],5,3,2);}
   if(n===13)for(let i=0;i<23;i++){const a=i*6.28/23;poly([[67+Math.cos(a)*9,faceY+3+Math.sin(a)*10],[67+Math.cos(a+.1)*15,faceY+3+Math.sin(a+.1)*16],[67+Math.cos(a+.3)*10,faceY+3+Math.sin(a+.3)*10]],i%3?2:3);}
   // Long canid muzzle / short feline muzzle / heavy boar and rhino snout.
   disk(faceX-4,faceY,cat?8:rat?8:11,cat?8:boar?11:8,2);
   const snout=croc?18:cat?6:rat?8:10;
   soft([[faceX-1,faceY-4],[faceX+snout-1,faceY-1],[faceX+snout,faceY+4],[faceX+snout-3,faceY+6],[faceX-4,faceY+5]],2);
   disk(faceX+snout-1,faceY+1,boar?2.2:1.5,boar?2.2:1.1,boar?6:1);
   line(faceX+2,faceY+5,faceX+snout-2,faceY+5,.35,1);
   if(rat||bear){disk(faceX-9,faceY-6,rat?4.5:3,rat?5:3,2);disk(faceX-9,faceY-6,rat?3:1.6,rat?3.5:1.6,6);}
   else if(!croc&&!rhino){poly([[faceX-11,faceY-4],[faceX-10,faceY-15],[faceX-4,faceY-7]],2);poly([[faceX-9,faceY-6],[faceX-9,faceY-12],[faceX-6,faceY-7]],6);}
   disk(faceX+1,faceY-2,2.0,1.1,4);disk(faceX+1.5,faceY-2,.6,1,1);disk(faceX+.5,faceY-2.5,.4,.25,7);line(faceX-1.5,faceY-4,faceX+3.2,faceY-3,.45,3);
   if(rat||cat)for(let i=0;i<4;i++)line(faceX+3,faceY+3,faceX+12,faceY-1+i*2,.13,7);
   if(boar)curve([faceX+5,faceY+5],[faceX+8,faceY+3],[faceX+8,faceY],[faceX+6,faceY-2],1.5,.1,7);
   if(rhino)poly([[faceX+7,faceY],[faceX+11,faceY-14],[faceX+13,faceY+2]],7);
   if(dragon){for(let i=0;i<8;i++)poly([[27+i*5,cy-11],[28+i*5,cy-17-i%2*3],[31+i*5,cy-11]],3);for(const x of [faceX-8,faceX-1])curve([x,faceY-5],[x-2,faceY-10],[x-7,faceY-14],[x-3,faceY-18],1.6,.1,7);}
   leg(30,1,true);if(!bear)leg(59,-1);
   if([5,6].includes(n))for(let i=0;i<3;i++){poly([[27+i*10,cy-12],[34+i*10,cy-17],[41+i*10,cy-9],[36+i*10,cy],[27+i*10,cy-2]],3);line(29+i*10,cy-11,35+i*10,cy-14,.45,7);for(let j=0;j<3;j++)line(29+i*10,cy-9+j*2,37+i*10,cy-10+j*2,.25,4);}
   if(n===10)for(let i=0;i<9;i++)curve([28+i*4,cy-11],[27+i*4,cy-7],[33+i*4,cy-4],[31+i*4,cy],.6,.15,1);
   if([2,3,12].includes(n))for(let i=0;i<16;i++){const x=48+i*1.2;poly([[x,cy-10],[x-2,cy-17-i%3],[x+3,cy-11]],i%3===0?3:2);}
   if(croc)for(let i=0;i<8;i++)poly([[27+i*5,cy-10],[29+i*5,cy-15],[32+i*5,cy-10]],3);
  }
  if(dragon){const lift=[0,6,12,4][f];poly([[47,cy-6],[27,cy-35+lift],[15,cy-37+lift],[22,cy-25+lift],[14,cy-17+lift],[25,cy-18+lift],[30,cy-7+lift],[37,cy-12+lift]],2);for(const [x,y]of [[15,cy-37+lift],[22,cy-25+lift],[14,cy-17+lift]])curve([47,cy-6],[35,cy-20],[x+3,y+2],[x,y],.7,.25,3);}
  // Fur strands are confined to the animal silhouette, with directional grain.
  if(furry){const mask=p.slice();for(let i=0;i<900;i++){const x=20+hash(i,1)*58,y=cy-15+hash(i,2)*28,idx=Math.floor(y*density)*w+Math.floor(x*density);if(mask[idx]<8)continue;const k=hash(i,3)>.5?Math.min(55,mask[idx]+4):Math.max(8,mask[idx]-5);const len=.5+hash(i,4)*1.6;for(let j=0;j<5;j++){const xx=Math.floor((x+j*len/5)*density),yy=Math.floor((y+j*.12)*density),at=yy*w+xx;if(mask[at]>=8)p[at]=k;}}}

 }
 // Fine skin/fur/scale detail follows the shaded mass instead of a flat fill.
 const source=p.slice();for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;
 if(source[i]>=8){const grain=hash(x,y);if(grain>.985)p[i]=Math.max(8,source[i]-6);if([1,9,16].includes(n)&&x%9===0&&y%7===0)p[i]=Math.max(8,source[i]-8);}
 if(!source[i]&&[source[i-1],source[i+1],source[i-w],source[i+w]].some(Boolean))p[i]=1;
 }
 const tint=(hex,f)=>'#'+hex.slice(1).match(/../g).map(v=>Math.min(255,Math.round(parseInt(v,16)*f)).toString(16).padStart(2,'0')).join('');
 const palette=['transparent','#262934',colors[n],tint(colors[n],.63),tint(colors[n],1.35),'#78e8b7','#d86a78','#f5f1d6'];
 for(let i=0;i<48;i++){const rgb=colors[n].slice(1).match(/../g).map(v=>parseInt(v,16)),l=i/47;palette.push('#'+rgb.map((v,j)=>Math.round(Math.min(255,v*(.48+l*.79)+l*l*(j===2?12:19))).toString(16).padStart(2,'0')).join(''));}
 return {width:w,height:h,pixels:p,palette};
}

const cache=new Map();
export function drawPixelBeast(ctx,x,y,id,t=0,o={}){
 const action=o.hitFlash>0?'hurt':o.attackTimer>0?'attack':'walk',frame=Math.floor(t*10+(o.seed||0))%4,key=id+action+frame;
 let canvas=cache.get(key);if(!canvas){const s=beastFrame(id,frame,action);canvas=document.createElement('canvas');canvas.width=s.width;canvas.height=s.height;const c=canvas.getContext('2d');for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++){const k=s.pixels[y*s.width+x];if(k){c.fillStyle=s.palette[k];c.fillRect(x,y,1,1);}}cache.set(key,canvas);}
 ctx.save();ctx.globalAlpha*=o.alpha??1;ctx.translate(x,y);const scale=(o.scale??(o.isBoss?1.8:1))*.58;ctx.scale(o.flip?-scale:scale,scale);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';if(o.hitFlash>0)ctx.filter='brightness(1.7)';ctx.drawImage(canvas,-48,-69,96,80);ctx.restore();
}
export const beastAlias={cat:'hac_bao',frog:'ha_mo',hound:'da_lang',fox:'u_ho',dragon:'loi_long',lion:'hoa_su',eagle:'loi_ung',phoenix:'thanh_loan',bird:'thanh_loan',snake:'hac_ngac'};
