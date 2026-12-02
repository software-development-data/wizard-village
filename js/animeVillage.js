// Original anime village architecture, drawn entirely in Canvas code.
const INK='#39465b',TAU=Math.PI*2;
function p(c,pts,col,line=INK,w=.55){c.beginPath();pts.forEach((a,i)=>{if(!i)c.moveTo(a[0],a[1]);else if(a.length===4)c.quadraticCurveTo(...a);else if(a.length===6)c.bezierCurveTo(...a);else c.lineTo(...a);});c.closePath();c.fillStyle=col;c.fill();if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke();}}
function stroke(c,pts,col,w=.4){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.stroke();}
function roof(c,x,y,w,h,red=false){
 const base=red?'#b95d51':'#38778a',light=red?'#e8a171':'#8dc1c2',dark=red?'#703c4c':'#325166';
 p(c,[[x-w*.55,y+3],[x-w*.39,y-h*.2],[x-w*.18,y-h*.66],[x,y-h],[x+w*.2,y-h*.6],[x+w*.42,y-h*.15],[x+w*.56,y+1],[x+w*.48,y+7],[x-w*.48,y+8]],dark);
 p(c,[[x-w*.55,y],[x-w*.30,y-h*.26],[x,y-h],[x+w*.3,y-h*.27],[x+w*.55,y],[x+w*.3,y+3],[x,y+1],[x-w*.3,y+4]],base);
 for(let row=1;row<=5;row++){const t=row/6,yy=y-h*(1-t)*(1-t),span=w*.50*t;const pts=[[x-span,yy+2],[x,yy-1],[x+span,yy+1]];stroke(c,pts,light,.50);stroke(c,pts.map(([a,b])=>[a,b+1]),dark,.45);}
 for(let i=-5;i<=5;i++){const end=x+i*w*.047;c.strokeStyle=dark;c.lineWidth=.30;c.beginPath();c.moveTo(x+i*.20,y-h+2);c.quadraticCurveTo(x+i*w*.02,y-h*.4,end,y+2);c.stroke();}
 stroke(c,[[x-w*.55,y],[x-w*.30,y+4],[x,y+1],[x+w*.3,y+3],[x+w*.55,y]],'#d2c3a2',1.0);
}
function window(c,x,y,w=7,h=13){
 p(c,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],'#516d7f',INK,.35);p(c,[[x+.7,y+.7],[x+w-.7,y+.7],[x+w-.7,y+h*.4],[x+.7,y+h*.65]],'#b6d8d3',null);
 stroke(c,[[x+w*.5,y],[x+w*.5,y+h]],'#d5bc90',.65);stroke(c,[[x,y+h*.5],[x+w,y+h*.5]],'#d5bc90',.65);
}
function banner(c,x,y,w,h){
 p(c,[[x,y],[x+w,y+1],[x+w-1,y+h],[x+w*.55,y+h-3],[x+1,y+h]],'#b84250','#653b4e',.45);
 p(c,[[x+1,y+1],[x+3,y+1],[x+2,y+h-1],[x+1,y+h]],'#e3746d',null);
 c.strokeStyle='#f3dcaa';c.lineWidth=.55;c.beginPath();c.ellipse(x+w*.5,y+h*.43,w*.26,w*.32,.3,0,TAU);c.stroke();stroke(c,[[x+w*.5,y+h*.24],[x+w*.72,y+h*.45],[x+w*.5,y+h*.6],[x+w*.3,y+h*.4],[x+w*.5,y+h*.24]],'#f7e5bc',.55);
 stroke(c,[[x-1,y],[x+w+2,y+1]],'#6b5140',1.1);
}
function tower(c,x,y,w,h,red=false){
 const g=c.createLinearGradient(x-w*.5,0,x+w*.5,0);g.addColorStop(0,'#87a5a6');g.addColorStop(.30,'#f4e5bf');g.addColorStop(.65,'#dfd6b8');g.addColorStop(1,'#879da5');
 p(c,[[x-w*.42,y],[x-w*.5,y-h+8],[x-w*.34,y-h-2],[x+w*.33,y-h-2],[x+w*.5,y-h+8],[x+w*.42,y]],g,'#667e8a',.4);
 for(let row=1;row<4;row++)for(let j=-1;j<=1;j++)window(c,x+j*w*.25-2.4,y-h+row*h*.21,4.8,8);
 for(let row=1;row<6;row++)stroke(c,[[x-w*.46,y-h+row*h/6],[x+w*.46,y-h+row*h/6]],'#c4b59b',.30);
 roof(c,x,y-h+5,w*1.2,h*.20,red);roof(c,x,y-h*.52,w*1.08,h*.16,red);
 if(w>35)banner(c,x+w*.23,y-h*.43,8,23);
}
export function drawAnimeSkyline(c,reg){
 if(!['city','village','temple','citadel','gate','cham'].includes(reg.biome))return;
 c.save();c.globalAlpha=reg.night?.44:.72;
 for(const [x,w,h,red]of [[28,44,98,false],[126,36,83,true],[224,52,120,false],[349,42,89,true],[466,49,116,false],[586,38,78,true]])tower(c,x,290,w,h,red);
 c.restore();
}
export function drawAnimeDojo(c,y){
 c.save();c.translate(153,y);
 // Foundation and porch establish a grounded building, with a visible side wall.
 p(c,[[-48,0],[-44,-7],[39,-7],[48,0],[48,5],[-48,5]],'#76877f');
 p(c,[[-39,-4],[-39,-57],[27,-57],[36,-5]],'#f0dbaf');
 p(c,[[27,-57],[43,-51],[43,-4],[36,-5]],'#a68f7a');
 p(c,[[-39,-57],[-39,-50],[27,-50],[27,-57]],'#b59879',null);
 for(const x of [-38,-12,13,30]){p(c,[[x,-54],[x+3,-54],[x+3,-5],[x,-5]],'#765243');stroke(c,[[x+.8,-50],[x+.8,-7]],'#b28b62',.4);}
 p(c,[[-38,-31],[31,-31],[31,-28],[-38,-28]],'#765243');
 roof(c,0,-52,104,28,false);
 // Small upper roof and an inset timber sign.
 p(c,[[-16,-72],[-16,-88],[13,-88],[16,-72]],'#dfd3b0');window(c,-6,-85,10,10);roof(c,-1,-86,42,13,true);
 p(c,[[-14,-48],[13,-48],[13,-39],[-14,-39]],'#6a4c3f');stroke(c,[[-12,-46],[11,-46]],'#d7bd83',.4);
 c.fillStyle='#f3dca1';c.font='bold 4px serif';c.textAlign='center';c.fillText('LÀNG PHÙ THỦY',-.5,-42.1);
 // Sliding entrance, panels, lattice and steps.
 p(c,[[-8,-27],[11,-27],[11,-5],[-8,-5]],'#483e3e');for(let i=0;i<5;i++)stroke(c,[[-6+i*3.5,-25],[-6+i*3.5,-7]],'#b8956e',.65);
 stroke(c,[[-7,-20],[10,-20]],'#b8956e',.6);stroke(c,[[-7,-13],[10,-13]],'#b8956e',.6);
 window(c,-31,-45,13,13);window(c,17,-45,11,13);
 for(const yy of [-4,-1,2])p(c,[[-15,yy],[18,yy],[21,yy+2],[-17,yy+2]],'#acaa92',INK,.25);
 banner(c,-46,-47,10,29);banner(c,34,-46,8,25);
 // Hanging paper lantern, shaped rim, ribs and tassel, all procedural.
 for(const x of [-32,27]){stroke(c,[[x,-51],[x,-43]],'#5f4c3d',.6);c.fillStyle='#eab16d';c.beginPath();c.ellipse(x,-38,3.3,5.2,0,0,TAU);c.fill();stroke(c,[[x,-43],[x,-33]],'#f7d798',.6);stroke(c,[[x-2,-42],[x+2,-42]],'#775249',.8);stroke(c,[[x-2,-34],[x+2,-34]],'#775249',.8);stroke(c,[[x,-33],[x,-29]],'#bf6357',.6);}
 c.restore();
}
