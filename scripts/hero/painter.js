// Paints the hero artwork, one transparent layer at a time. Runs in a browser page.
window.paintHero=()=>{
const L=window.HERO_LAYOUT,W=L.width,H=L.height;
let seed=1;
const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const R=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)],gauss=()=>(rnd()+rnd()+rnd()-1.5)/1.5;
const make=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')];};
// --- brushes ---
function shard(x,c,r,a,col,al=1,squash=.6){ // angular gouache chip
 const n=4+Math.floor(rnd()*3),[px,py]=c;
 x.save();x.translate(px,py);x.rotate(a);x.globalAlpha=al;x.fillStyle=col;x.beginPath();
 for(let i=0;i<n;i++){const t=(i+R(-.3,.3))/n*6.283,q=r*R(.6,1.15);x.lineTo(Math.cos(t)*q,Math.sin(t)*q*squash);}
 x.closePath();x.fill();x.restore();
}
function leaf(x,px,py,r,a,col,al=1){
 x.save();x.translate(px,py);x.rotate(a);x.globalAlpha=al;x.fillStyle=col;x.beginPath();
 x.moveTo(-r,0);x.quadraticCurveTo(-r*.1,-r*.62,r,0);x.quadraticCurveTo(-r*.1,r*.5,-r,0);x.fill();x.restore();
}
function stroke(x,px,py,len,wid,a,bend,col,al){ // tapered, slightly bristled stroke
 x.save();x.translate(px,py);x.rotate(a);x.fillStyle=col;
 for(let k=0;k<3;k++){const o=(k-1)*wid*.3,l=len*R(.75,1);x.globalAlpha=al*R(.55,1);x.beginPath();
  x.moveTo(-l/2,o);x.quadraticCurveTo(0,o-bend-wid*.35,l/2,o+R(-2,2));x.quadraticCurveTo(0,o-bend+wid*.35,-l/2,o);x.fill();}
 x.restore();
}
function blade(x,px,py,h,lean,w,col,al=1){
 x.globalAlpha=al;x.fillStyle=col;x.beginPath();x.moveTo(px-w/2,py);
 x.quadraticCurveTo(px+lean*.2,py-h*.6,px+lean,py-h);x.quadraticCurveTo(px+lean*.2+w,py-h*.55,px+w/2,py);x.fill();x.globalAlpha=1;
}
function flower(x,px,py,r,col='#fffef2',al=1){
 const n=4+Math.floor(rnd()*2),a0=rnd()*6;x.fillStyle=col;x.globalAlpha=al;
 for(let i=0;i<n;i++){const a=a0+i/n*6.283;x.beginPath();x.ellipse(px+Math.cos(a)*r*.6,py+Math.sin(a)*r*.48,r*.52,r*.27,a,0,6.3);x.fill();}
 x.globalAlpha=1;
}
function flowers(x,cx,cy,sx,sy,n,r,col,al=1){for(let i=0;i<n;i++)flower(x,cx+gauss()*sx,cy+gauss()*sy,R(r*.5,r*1.2),col,al*R(.6,1));}
function limb(x,pts,w0,w1,col){ // tapered branch through points
 const S=[];for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;
  for(let t=0;t<1;t+=.04){const f=k=>.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t*t*t);S.push([f(0),f(1)]);}}
 const a=[],b=[];S.forEach((p,i)=>{const q=S[Math.min(i+1,S.length-1)],o=S[Math.max(i-1,0)],d=Math.hypot(q[0]-o[0],q[1]-o[1])||1,w=(w0+(w1-w0)*i/S.length)/2*(1+gauss()*.07),nx=-(q[1]-o[1])/d,ny=(q[0]-o[0])/d;a.push([p[0]+nx*w,p[1]+ny*w]);b.unshift([p[0]-nx*w,p[1]-ny*w]);});
 x.fillStyle=col;x.beginPath();[...a,...b].forEach(p=>x.lineTo(...p));x.closePath();x.fill();return S;
}
const layers={};
// --- 1. shaded ground, trunk and branches ---
{
 seed=11;const[c,x]=make();
 let g=x.createLinearGradient(300,200,1900,1000);g.addColorStop(0,'#3c7a4c');g.addColorStop(.45,'#4b8562');g.addColorStop(1,'#5a7f6c');
 x.fillStyle=g;x.fillRect(0,0,W,H);
 const cool=['#3b7a4f','#4c8f62','#5d9470','#2f6a40','#648c74','#578b5b','#44804a','#6c9480'];
 for(let i=0;i<1500;i++){const px=R(-50,W+50),py=R(-50,H+50);stroke(x,px,py,R(70,240),R(10,42),-.42+gauss()*.4,R(-22,22),pick(cool),R(.1,.34));}
 for(let i=0;i<420;i++)shard(x,[R(0,W),R(200,H)],R(8,34),R(-1,1),pick([...cool,'#6fa07d','#5c8f3c']),R(.12,.4),.4);
 // slate shade behind the swing
 g=x.createRadialGradient(1290,430,60,1290,430,520);g.addColorStop(0,'rgba(82,104,112,.6)');g.addColorStop(1,'rgba(82,104,112,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
 for(let i=0;i<160;i++)stroke(x,1290+gauss()*430,450+gauss()*330,R(60,190),R(6,22),-.5+gauss()*.3,R(-14,14),pick(['#6d8a8c','#52736f','#7b9a94','#46695f']),R(.12,.3));
 // moss-warm light creeping in near the meadow
 for(let i=0;i<260;i++)stroke(x,R(0,W),R(700,1000),R(50,170),R(6,22),-.6+gauss()*.4,R(-10,10),pick(['#5f9a34','#4e8a3a','#7aa93a','#3f7a3c']),R(.12,.4));
 // hatched grass across the shade, so it reads as lawn
 for(let k=0;k<620;k++){const bx=R(0,W),by=R(260,1000),col=pick(['#6fa56e','#5a955c','#83b27a','#2f6a42','#3a7848','#7fae88']);for(let j=0;j<5+rnd()*8;j++)blade(x,bx+j*R(6,11),by+R(-9,9),R(20,54),R(8,30),R(2,4.5),col,R(.2,.6));}
 for(const[dx,dy,sx,sy,m]of[[520,640,70,26,34],[1560,540,60,22,30],[1010,740,50,18,24],[1640,690,50,20,26],[430,820,60,24,30]])for(let i=0;i<m;i++)shard(x,[dx+gauss()*sx,dy+gauss()*sy],R(8,26),R(-.8,.2),pick(['#8fb84a','#a7c950','#79a845']),R(.25,.6),.45);
 // trunk, seen from above, with spreading roots
 const T='#2b2a22',root=(p,a,b)=>limb(x,p,a,b,T);
 root([[850,120],[850,260],[838,370],[800,450],[748,490],[690,540]],150,4);
 root([[860,120],[866,260],[880,370],[920,452],[960,476],[1010,524]],150,4);
 root([[855,120],[855,300],[850,420],[830,490],[822,540]],160,10);
 root([[868,200],[874,360],[890,470],[930,560]],130,8);
 root([[838,330],[796,420],[742,436],[706,462]],70,3);
 root([[884,330],[930,412],[975,420],[1012,446]],66,3);
 for(let i=0;i<260;i++){const t=rnd(),s=gauss();stroke(x,856+s*(52+t*t*70),170+t*320,R(40,130),R(3,10),1.57-s*.5*t,R(-8,8),pick(['#4c4a38','#5f5d42','#1c1d19','#3a3f2e','#6f7048','#22261f']),R(.25,.7));}
 for(let i=0;i<26;i++)stroke(x,812+gauss()*26,240+rnd()*180,R(60,140),R(3,7),1.65,R(-6,6),pick(['#8a8f56','#7b8a62']),R(.2,.45));
 // branch that holds the swing, plus twigs
 const B='#1f231e';
 limb(x,[[2060,120],[1800,212],[1600,236],[1420,214],[1260,206],[1120,192],[960,150]],66,22,B);
 limb(x,[[1640,232],[1560,170],[1490,120],[1440,30]],30,8,B);limb(x,[[1500,226],[1580,300],[1640,330]],20,3,B);
 limb(x,[[1760,216],[1720,310],[1660,390]],26,4,B);limb(x,[[1230,204],[1200,120],[1150,60]],18,5,B);
 limb(x,[[-40,330],[90,380],[210,470],[270,560]],44,6,B);limb(x,[[90,380],[190,360],[300,400]],20,3,B);limb(x,[[150,420],[160,540],[210,640]],16,3,B);
 limb(x,[[840,230],[700,220],[560,280],[470,360]],46,6,B);
 for(let i=0;i<150;i++){const t=rnd();stroke(x,1000+t*980,(166+Math.sin(t*3)*66)+gauss()*9-(t>.75?(t-.75)*230:0),R(40,110),R(2,6),.03,R(-3,3),pick(['#4a5240','#5b6448','#343a30','#6b7552']),R(.25,.6));}
 // rope loops
 for(const r of L.ropes){x.strokeStyle='#15191a';x.lineWidth=5;for(let k=-1;k<2;k++){x.beginPath();x.ellipse(r.top[0]+k*6,r.top[1]+6,5,24,.1,0,6.3);x.stroke();}}
 // tufts at the roots and shaded flowers
 for(let i=0;i<420;i++){const px=858+gauss()*230,d=Math.abs(px-858)/230;blade(x,px,596-d*105+gauss()*26,R(24,70),R(-22,26),R(3,6),pick(['#5f9b72','#79ae80','#3f7a55','#8cb98f']),R(.4,.8));}
 [[1000,570,95,60,26],[640,600,90,50,20],[600,720,90,36,16],[1560,820,120,60,30],[1720,740,90,60,18],[1480,620,60,40,12],[860,640,80,30,22]].forEach(f=>flowers(x,...f,10,'#dcebe6',.85));
 layers.ground=[c,.8];
}
// --- 2. meadow layers ---
const lime=['#d3e648','#e2ef58','#c3da3e','#eef873','#b3cc37','#f4fb8c','#dcec62'],deep=['#8fb52f','#7ba42e','#a4c23a','#6a9630'];
function meadow(edge,{fade,n,dark,flowersAt}){
 const[c,x]=make();
 // body, with a ragged top edge made of blades and chips
 x.fillStyle='#cfe34a';x.beginPath();x.moveTo(-10,H+10);for(let px=-10;px<=W+10;px+=10)x.lineTo(px,edge(px)+12+gauss()*10);x.lineTo(W+10,H+10);x.fill();
 for(let px=-10;px<W+10;px+=2.4){const e=edge(px)+R(0,34),s=(edge(px+8)-edge(px-8))/16;
  if(rnd()<.55)shard(x,[px,e],R(8,28),R(-.9,.3),pick(rnd()<.7?lime:deep),R(.6,1),.5);
  if(rnd()<.62)blade(x,px,e+26,R(26,rnd()<.12?104:58),R(-8,34)+s*8,R(2.5,6),pick(rnd()<.62?lime:deep),R(.7,1));}
 const inside=(px,py)=>py-edge(px);
 x.globalCompositeOperation='source-atop';
 for(let i=0;i<n;i++){const px=R(-40,W+40),py=R(300,H+40),d=inside(px,py);if(d<0)continue;
  const v=Math.sin(px*.0062+py*.011)+Math.sin(px*.013-py*.017+2)*.7+gauss()*.8;
  const col=pick(v>.1?lime:v>-1?['#c3da3e','#b3cc37','#a9c63a','#d3e648']:deep);
  rnd()<.6?stroke(x,px,py,R(40,150),R(8,34),-.75+gauss()*.4,R(-16,16),col,R(.18,.55)):shard(x,[px,py],R(10,46),R(-1.2,.2),col,R(.2,.62),.5);}
 // sun glow
 for(const[gx,gy,gr,ga]of fade){const g=x.createRadialGradient(gx,gy,10,gx,gy,gr);g.addColorStop(0,`rgba(252,255,150,${ga})`);g.addColorStop(1,'rgba(252,255,150,0)');x.fillStyle=g;x.fillRect(0,0,W,H);}
 // cast-shade pools and hatched blades
 for(const[dx,dy,sx,sy,m]of dark)for(let i=0;i<m;i++)shard(x,[dx+gauss()*sx,dy+gauss()*sy],R(10,40),R(-1,0),pick(['#7ba42e','#8fb52f','#5f9140','#a4c23a']),R(.18,.5),.45);
 for(let k=0;k<70;k++){const bx=R(0,W),by=R(420,H);if(inside(bx,by)<50)continue;const col=pick(rnd()<.6?deep:['#f4fb8c','#eef873']);for(let j=0;j<8+rnd()*9;j++)blade(x,bx+j*R(6,10),by+R(-8,8),R(26,72),R(14,40),R(2,4),col,R(.35,.8));}
 x.globalCompositeOperation='source-over';
 flowersAt.forEach(f=>flowers(x,...f));
 return c;
}
seed=22;
const bump=(p,c,w)=>Math.exp(-(((p-c)/w)**2));
layers.meadow=[meadow(p=>912-215/(1+Math.pow(Math.abs(p-690)/285,5))+bump(p,210,150)*50-bump(p,1950,260)*80+Math.sin(p*.017)*17+Math.sin(p*.041)*11+Math.sin(p*.093)*7,
 {fade:[[690,800,340,.5],[1180,1040,420,.25]],n:3800,dark:[[1260,1000,170,50,60],[330,1010,120,46,40]],
 flowersAt:[[720,810,150,56,34,11],[900,780,70,70,18,10],[560,900,120,50,18,11],[1130,985,160,40,20,11],[1530,940,170,46,28,12],[1800,960,130,56,20,12],[930,930,110,40,14,12]]}),.8];
seed=33;
layers.front=[meadow(p=>1085-bump(p,1750,330)*60+Math.sin(p*.011+1)*20+Math.sin(p*.037)*9,
 {fade:[[420,1200,520,.4],[1400,1230,420,.3]],n:2300,dark:[[1040,1170,120,30,26],[1890,1180,90,46,34]],
 flowersAt:[[1240,1130,150,56,42,14],[1360,1190,150,44,30,16],[1620,1130,130,50,22,14],[1840,1090,110,50,20,13]]}),.8];
// --- 3. canopy ---
const field=(px,py)=>Math.sin(px*.011+py*.007)+Math.sin(px*.021-py*.017+1.7)*.8+Math.sin(px*.006+py*.024+4)*.7;
function clump(x,cx,cy,r,pal,dense=1){ // pal: [dark, mid, light, glow]
 const sq=R(.7,.95),tilt=R(-.5,.5);
 const at=(a,q)=>{const u=Math.cos(a)*q,v=Math.sin(a)*q*sq;return[cx+u*Math.cos(tilt)-v*Math.sin(tilt),cy+u*Math.sin(tilt)+v*Math.cos(tilt)];};
 const spot=k=>at(rnd()*6.283,Math.sqrt(rnd())*r*k),n=r*dense;
 for(let i=0;i<n*.9;i++)shard(x,spot(1),R(12,34),R(0,6.3),pick(pal[0]),R(.8,1));
 // light falls from the upper left; the shared field breaks it into patches
 for(let i=0;i<n*3.4;i++){
  const p=spot(1.02),up=-((p[0]-cx)*.35+(p[1]-cy))/r,v=up*1.1+field(...p)*.5+gauss()*.55;
  const tone=v>1.15?3:v>.35?2:v>-.55?1:0,sz=tone===3?R(9,34):R(8,30);
  rnd()<.8?shard(x,p,sz,R(-.9,.7),pick(pal[tone]),R(.55,1),R(.45,.75)):leaf(x,...p,sz*.75,R(-.6,2.2),pick(pal[tone]),R(.7,1));}
 for(let i=0;i<n*.6;i++){const a=rnd()*6.283,p=at(a,r*R(.84,1.16));leaf(x,...p,R(6,17),a+gauss(),pick(rnd()<.6?pal[1]:pal[2]),R(.8,1));}
}
const backPal=[['#3f6b22','#4b7a26','#365f2a'],['#6d9a26','#7fab2a','#5f8c28'],['#a3c232','#94b72c'],['#c5dc44','#b7d03a']],
 frontPal=[['#64912a','#76a02a','#557f28'],['#a2c22e','#b2cc34','#92b52c'],['#d2e44a','#dcec56','#c6dc40'],['#f1fa7c','#f7fd96','#e8f468']];
{
 seed=44;const[c,x]=make();
 const B=[[30,40,140],[1960,60,150],[1990,220,120],[60,560,130],[190,600,110],[320,440,120],[420,330,130],[560,260,130],[700,190,120],[960,150,110],[1080,100,110],[1300,90,110],[1480,80,130],[1640,150,120],[1790,250,130],[1900,420,140],[1960,590,120],[1760,370,80],[130,720,90],[1240,40,100],[860,110,130]];
 B.forEach(b=>clump(x,...b,backPal));layers.canopyBack=[c,.78];
}
{
 seed=55;const[c,x]=make();
 const F=[[40,60,170],[1960,60,150],[-10,640,110],[90,470,150],[250,370,130],[230,520,80],[380,250,150],[530,170,130],[60,250,190],[230,130,210],[680,110,130],[470,40,170],[770,190,72],[830,40,150],[1000,70,115],[1040,150,58],[1180,30,95],[1330,20,90],[1480,10,100],[1640,40,130],[1800,110,150],[1930,250,150],[1990,430,130],[1880,370,80],[1960,560,70],[1530,90,52],[330,460,50]];
 F.forEach(b=>clump(x,...b,frontPal,1.05));
 x.globalCompositeOperation='source-atop';
 for(const[gx,gy,gr,ga]of[[190,150,360,.55],[640,60,300,.4],[1820,90,300,.42],[1080,30,220,.3]]){const g=x.createRadialGradient(gx,gy,10,gx,gy,gr);g.addColorStop(0,`rgba(255,255,160,${ga})`);g.addColorStop(1,'rgba(255,255,160,0)');x.fillStyle=g;x.fillRect(0,0,W,H);}
 layers.canopyFront=[c,.78];
}
// --- 4. sprites, painted at 2x in artwork coordinates ---
function sprite(box,draw){const[c,x]=make(box.w*2,box.h*2);x.scale(2,2);x.translate(-box.x,-box.y);draw(x);return[c,.88];}
layers.shadow=sprite(L.shadow,x=>{x.filter='blur(26px)';x.fillStyle='rgba(18,48,48,.62)';x.beginPath();[[1040,850],[1130,810],[1420,920],[1330,970]].forEach(p=>x.lineTo(...p));x.closePath();x.fill();});
layers.seat=sprite(L.seat,x=>{
 seed=66;
 const A=[1026,628],B=[1112,588],C=[1404,714],D=[1318,764],th=22;
 const poly=(col,...p)=>{x.fillStyle=col;x.beginPath();p.forEach(q=>x.lineTo(...q));x.closePath();x.fill();};
 poly('#12191a',A,D,[D[0],D[1]+th],[A[0],A[1]+th]);poly('#1c2627',D,C,[C[0],C[1]+th],[D[0],D[1]+th]);poly('#36474a',A,B,C,D);
 x.save();x.beginPath();[A,B,C,D].forEach(q=>x.lineTo(...q));x.clip();
 for(let i=0;i<90;i++)stroke(x,R(1030,1400),R(590,760),R(60,190),R(3,11),.42,R(-3,3),pick(['#4b6063','#2b393b','#5d7576','#3d5052']),R(.2,.5));
 x.restore();
 x.strokeStyle='#8fa9a5';x.globalAlpha=.6;x.lineWidth=2.5;x.beginPath();x.moveTo(...A);x.lineTo(...D);x.lineTo(...C);x.stroke();x.globalAlpha=1;
 // rope yokes down to the seat corners
 x.lineCap='round';
 [[L.ropes[0].end,[[1038,628],[1108,594]]],[L.ropes[1].end,[[1324,752],[1396,716]]]].forEach(([k,e])=>e.forEach(p=>{
  x.strokeStyle='#161d1e';x.lineWidth=7;x.beginPath();x.moveTo(...k);x.lineTo(...p);x.stroke();x.strokeStyle='#5d7270';x.lineWidth=1.6;x.beginPath();x.moveTo(k[0]-1.5,k[1]);x.lineTo(p[0]-1.5,p[1]);x.stroke();}));
 L.ropes.forEach(r=>{x.fillStyle='#161d1e';x.beginPath();x.ellipse(r.end[0],r.end[1],8,11,0,0,6.3);x.fill();});
});
// fur: short strokes that follow a direction, clipped to a silhouette with a ragged rim
function fur(x,path,box,dir,n,shade){
 x.fillStyle='#e9f0ee';x.fill(path);
 x.save();x.clip(path);shade();
 for(let i=0;i<n;i++){const px=R(box[0],box[2]),py=R(box[1],box[3]);stroke(x,px,py,R(10,30),R(1.5,5),dir(px,py)+gauss()*.3,R(-3,3),pick(['#ffffff','#f8fbf3','#d3e0de','#c3d4d3','#ffffff']),R(.18,.5));}
 x.restore();
}
const soft=(x,cx,cy,r,col)=>{const g=x.createRadialGradient(cx,cy,2,cx,cy,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2);};
layers.cat=sprite(L.cat,x=>{
 seed=77;
 // contact shadow on the seat
 x.save();x.filter='blur(6px)';x.fillStyle='rgba(8,18,20,.55)';x.beginPath();x.ellipse(1220,686,82,20,.2,0,6.3);x.fill();x.restore();
 // sitting with its back to us, body a soft pear
 const body=new Path2D('M1166 566 C1146 598 1128 630 1136 666 C1142 692 1176 700 1212 700 C1252 700 1288 692 1292 662 C1296 628 1276 596 1256 566 C1240 544 1182 544 1166 566Z');
 fur(x,body,[1125,540,1300,705],(a,b)=>1.57+(a-1212)*-.006,420,()=>{soft(x,1286,660,96,'rgba(132,160,168,.75)');soft(x,1212,706,70,'rgba(140,166,172,.6)');soft(x,1168,600,70,'rgba(255,255,236,.95)');soft(x,1212,560,46,'rgba(140,166,170,.55)');});
 // haunches
 x.strokeStyle='rgba(128,155,162,.6)';x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(1158,640);x.quadraticCurveTo(1172,664,1160,690);x.moveTo(1268,634);x.quadraticCurveTo(1250,662,1262,690);x.stroke();
 // ears, then head, turned a little to the left
 const ear=(p,inner)=>{x.fillStyle='#e6eeeb';x.fill(new Path2D(p));x.fillStyle='rgba(184,200,202,.4)';x.fill(new Path2D(inner));};
 ear('M1152 502 C1148 474 1150 456 1156 446 C1172 454 1188 468 1196 484Z','M1159 494 C1156 476 1157 466 1160 459 C1170 466 1179 474 1185 484Z');
 ear('M1216 482 C1226 464 1242 450 1258 444 C1264 458 1264 482 1258 506Z','M1228 484 C1236 472 1246 462 1254 458 C1257 470 1256 484 1252 496Z');
 const head=new Path2D('M1150 520 C1148 492 1172 474 1204 474 C1238 474 1262 494 1262 524 C1262 554 1238 574 1206 574 C1180 574 1166 568 1156 556 C1146 550 1142 540 1144 534 C1146 529 1149 526 1150 520Z');
 fur(x,head,[1140,470,1266,578],(a,b)=>Math.atan2(b-500,a-1206),210,()=>{soft(x,1250,560,64,'rgba(132,160,168,.7)');soft(x,1176,496,60,'rgba(255,255,238,1)');});
 x.globalCompositeOperation='source-atop';{const g=x.createLinearGradient(1130,470,1310,690);g.addColorStop(0,'rgba(190,214,214,0)');g.addColorStop(1,'rgba(128,162,172,.42)');x.fillStyle=g;x.fillRect(1090,430,240,290);}x.globalCompositeOperation='source-over';
 // cheek fluff, whiskers
 for(let i=0;i<16;i++)leaf(x,1150+R(-4,12),548+R(-10,16),R(6,12),2.6+gauss()*.4,'#f4f8f4',.8);
 x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=1.1;[[1118,528],[1114,540],[1120,552]].forEach(p=>{x.beginPath();x.moveTo(1150,540);x.quadraticCurveTo(1132,(p[1]+534)/2,...p);x.stroke();});
 // ragged fur rim
 for(let i=0;i<90;i++){const a=R(2.0,7.4),px=1213+Math.cos(a)*R(74,82),py=632+Math.sin(a)*R(58,68);if(py<575||py>694)continue;leaf(x,px,py,R(5,11),a+1.2,pick(['#fff','#e3ecea','#cfdcdb']),.65);}
});
layers.tail=sprite(L.tail,x=>{
 seed=88;
 // a slim tail that hangs over the seat and curls up at the tip
 const P=[[1212,664],[1214,700],[1208,738],[1200,772],[1184,800],[1160,808],[1144,794],[1146,778]],wide=[34,40,42,42,40,35,27,12];
 const pt=t=>{const f=t*(P.length-1),i=Math.min(P.length-2,Math.floor(f)),u=f-i,g=k=>{const a=(P[i-1]||P[i])[k],b=P[i][k],c=P[i+1][k],d=(P[i+2]||P[i+1])[k];return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u);};return[g(0),g(1),(wide[i]+(wide[i+1]-wide[i])*u)/2];};
 const shape=new Path2D();for(let t=0;t<=1;t+=.004){const[a,b,w]=pt(t);shape.moveTo(a+w,b);shape.arc(a,b,w,0,6.3);}
 fur(x,shape,[1135,645,1240,830],(a,b)=>b>785?2.8:1.65,0,()=>{});
 for(let i=0;i<620;i++){const t=rnd()*.97,[a,b,w]=pt(t),[a2,b2]=pt(Math.min(1,t+.03)),dir=Math.atan2(b2-b,a2-a),s=gauss(),nx=-Math.sin(dir),ny=Math.cos(dir);
  leaf(x,a+nx*w*s*1.05,b+ny*w*s*1.05,R(6,13),dir-s*.4,pick(s<-.3?['#b9cccf','#cbd9da','#dfe8e7']:['#ffffff','#f3f7f0','#e2ebe9','#fbfde8']),R(.35,.8));}
});
// --- 5. strip of rope, and four loose leaves with a light mote ---
{const[c,x]=make(16,64);x.fillStyle='#141b1c';x.fillRect(4,0,8,64);x.strokeStyle='#5f7775';x.lineWidth=2.4;for(let y=-16;y<80;y+=8){x.beginPath();x.moveTo(5,y+6);x.lineTo(11,y);x.stroke();}layers.rope=[c,.9];}
{const[c,x]=make(640,128);seed=99;
 [['#dcec56','#a2c22e'],['#f1fa7c','#c6dc40'],['#a9c93a','#6d9a26'],['#e6d84e','#b7a02e']].forEach(([a,b],i)=>{const ox=i*128+64;
  leaf(x,ox,64,54,-.12,a);x.save();x.translate(ox,64);x.rotate(-.12);x.fillStyle=b;x.beginPath();x.moveTo(-54,0);x.quadraticCurveTo(-5,27,54,0);x.lineTo(-54,0);x.fill();x.strokeStyle=b;x.lineWidth=3;x.beginPath();x.moveTo(-62,2);x.lineTo(46,0);x.stroke();x.restore();});
 const g=x.createRadialGradient(576,64,2,576,64,50);g.addColorStop(0,'rgba(255,255,225,1)');g.addColorStop(.35,'rgba(255,255,200,.7)');g.addColorStop(1,'rgba(255,255,180,0)');x.fillStyle=g;x.fillRect(512,0,128,128);layers.leaves=[c,.9];}
// Flattened still, shown before the animation loads and for reduced motion.
{const[c,x]=make();const full=n=>x.drawImage(layers[n][0],0,0),sp=n=>{const b=L[n];x.drawImage(layers[n][0],b.x,b.y,b.w,b.h);};
 full('ground');sp('shadow');full('meadow');full('front');
 for(const r of L.ropes){const dx=r.end[0]-r.top[0],dy=r.end[1]-r.top[1],len=Math.hypot(dx,dy);x.save();x.translate(...r.top);x.rotate(Math.atan2(dy,dx)-Math.PI/2);for(let y=0;y<len;y+=36)x.drawImage(layers.rope[0],0,0,16,64*Math.min(1,(len-y)/36),-L.ropeWidth/2,y,L.ropeWidth,Math.min(36,len-y));x.restore();}
 sp('seat');sp('cat');sp('tail');full('canopyBack');full('canopyFront');layers.still=[c,.8];}
return Object.fromEntries(Object.entries(layers).map(([k,[c,q]])=>[k,c.toDataURL('image/webp',q)]));
};
