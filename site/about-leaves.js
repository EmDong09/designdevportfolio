// Leaves ride the same breeze as the petals on the home page (see hero-scene.js).
// They pass behind the white plate, so they also show through the letters of the title.
(()=>{
 const hero=document.querySelector('.about-hero'),canvas=hero?.querySelector('.about-leaves'),pen=canvas?.getContext('2d');
 if(!pen)return;
 // HIGH is the share of leaves that fly above the open sky, SPACE how far apart they keep, OPENING where in the wind's cycle the page starts.
 const HIGH=.15,SPACE=430,OPENING=1,CELL=200,KINDS=11;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const title=hero.querySelector('.about-title'),painting=hero.querySelector('.about-painting');
 const random=(low,high)=>low+Math.random()*(high-low);
 const sprites=new Image();
 let leaves=[],view,scale=1,ratio=1,time=0,last=0,frame=0,ready=false,onScreen=true;
 // How hard the wind blows at a spot, from 0 to 1.
 function gust(t,x,y){const q=t+OPENING-x*.0021+y*.0006,g=.5+.5*Math.sin(q*.62+1.1*Math.sin(q*.27));return g*g;}
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  ratio=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  scale=Math.max(w/2400,.4);
  const box=hero.getBoundingClientRect(),picture=painting.getBoundingClientRect(),top=title.getBoundingClientRect().top-box.top;
  const stacked=picture.left-box.left<1,words=hero.querySelector('.about-hero-text').getBoundingClientRect();
  const start=(stacked?words.bottom:picture.top)-box.top,tall=picture.bottom-box.top-start;
  view={w:w/scale,top:top/scale,sky:(stacked?start:start+tall*.1)/scale,bottom:(start+tall*.72)/scale};
 }
 function make(x,y,length,kind){
  const swing=random(0,6.28);
  return {x,y,home:y,length,kind,swing,start:swing,vx:0,vy:0,age:0,roll:0,near:.75+length/330,weight:random(26,40),rock:random(.2,.36),turn:random(-.16,.16),angle:random(-.5,.5)};
 }
 const lap=()=>view.w+400;
 const across=(a,b)=>{const n=lap(),d=(a.x-b.x)%n;return d>n/2?d-n:d<-n/2?d+n:d;};
 // A leaf that has blown off the right edge returns on the left, at the emptiest of a few heights.
 function enter(old){
  const high=Math.random()<HIGH,low=(high?view.top:view.sky)+old.length*.4,end=Math.max(low,high?view.sky:view.bottom);
  const leaf=make(old.x-lap(),low,old.length,Math.floor(random(0,KINDS)));
  let room=-1;
  for(let i=0;i<6;i++){
   const at=random(low,end),gap=Math.min(...leaves.map(other=>other===old?1e9:Math.hypot(across(leaf,other)*.7,other.y-at)));
   if(gap>room){room=gap;leaf.y=leaf.home=at;}
  }
  return leaf;
 }
 // Nearby leaves steer apart, so a gust never sweeps them into a bunch.
 function spread(leaf){
  let x=0,y=0;
  for(const other of leaves){
   if(other===leaf)continue;
   const dx=across(leaf,other),dy=leaf.y-other.y,far=Math.hypot(dx,dy)||1,near=Math.max(0,1-far/SPACE);
   x+=dx/far*near;y+=dy/far*near;
  }
  return [x,y];
 }
 function step(dt){
  time+=dt;
  leaves.forEach((p,i)=>{
   p.age+=dt;
   const t=dt*Math.min(1,p.age/.6),wind=gust(time,p.x,p.y),calm=1-wind;
   p.swing+=(1.5+1.3*wind)*t;p.roll+=(.35+2.1*wind)*t;p.angle+=p.turn*(.25+1.6*wind)*t;
   const [ax,ay]=spread(p),weave=62*Math.max(0,1-p.age/9)*Math.sin(p.swing*.9+p.start*2);
   const goX=Math.max(8,(24+205*wind)*p.near+30*calm*Math.cos(p.swing)+110*ax);
   const goY=p.weight-92*wind+16*calm*Math.cos(p.swing*2)-(p.y-p.home)*.12+75*ay+weave;
   const ease=Math.min(1,dt*2);
   p.vx+=(goX-p.vx)*ease;p.vy+=(goY-p.vy)*ease;p.x+=p.vx*t;p.y+=p.vy*t;
   if(p.x-p.length>view.w){leaves[i]=enter(p);return;}
   const back=Math.min(1,t*1.2);
   if(p.y<view.top)p.y+=(view.top-p.y)*back;
   if(p.y>view.bottom)p.y+=(view.bottom-p.y)*back;
  });
 }
 function draw(){
  pen.setTransform(1,0,0,1,0,0);pen.clearRect(0,0,canvas.width,canvas.height);pen.imageSmoothingQuality='high';
  const k=scale*ratio;
  for(const p of leaves){
   const settle=Math.min(1,p.age/.6),a=p.angle+.45*settle*Math.atan2(p.vy,60+Math.abs(p.vx))+p.rock*Math.sin(p.swing);
   const z=p.length/125,c=Math.cos(a),s=Math.sin(a),thin=1-.5*(.5-.5*Math.cos(p.roll));
   pen.setTransform(k*z*c,k*z*s,-k*z*thin*s,k*z*thin*c,p.x*k,p.y*k);
   pen.drawImage(sprites,p.kind*CELL,0,CELL,CELL,-CELL/2,-CELL/2,CELL,CELL);
  }
 }
 function scatter(){
  const small=view.w<1300,count=small?9:15;
  leaves=Array.from({length:count},(_,i)=>{
   const high=i%7===3,p=make((i+random(.1,.9))/count*lap()-300,0,random(small?70:78,small?125:165),(i*4)%KINDS);
   p.y=p.home=random(high?view.top+40:view.sky+40,high?Math.max(view.top+60,view.sky-40):view.bottom);
   p.vx=110*gust(0,p.x,p.y)*p.near+18;p.vy=random(-35,35);
   return p;
  });
  // Start mid-breeze, already apart from each other.
  for(let i=0;i<90;i++)step(1/45);
 }
 function tick(now){
  frame=0;
  const dt=last?Math.min(.05,(now-last)/1000):1/60;last=now;
  step(dt);draw();update();
 }
 function update(){
  const run=ready&&onScreen&&!document.hidden&&!reduced.matches;
  if(run&&!frame)frame=requestAnimationFrame(tick);
  if(!run){cancelAnimationFrame(frame);frame=0;last=0;}
 }
 sprites.onload=()=>{
  resize();if(!view)return;
  scatter();ready=true;draw();update();
  new ResizeObserver(()=>{resize();draw();}).observe(canvas);
 };
 sprites.src='/assets/about/leaves.webp';
 document.addEventListener('visibilitychange',update);
 reduced.addEventListener('change',update);
 new IntersectionObserver(entries=>{onScreen=entries[entries.length-1].isIntersecting;update();}).observe(hero);
})();
