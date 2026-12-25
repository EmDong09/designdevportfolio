// Let the painting's own snow fall. Each flake was lifted out of the painting and starts exactly where it was painted,
// so the first frame, which is also what a paused page shows, is the painting itself.
(()=>{
 const hero=document.querySelector('.play-hero'),canvas=hero?.querySelector('.play-snow'),flare=hero?.querySelector('.play-flare'),image=hero?.querySelector('.play-painting img'),button=document.querySelector('[data-arc-pause]');
 if(!canvas||!button)return;
 const pen=canvas.getContext('2d'),sheet=new Image();
 // The painted snow repeats after 995 rows, so the fall can loop without a seam. SKY is the extended sky above the painting.
 const WIDTH=1500,SKY=450,PERIOD=995;
 let flakes=[],time=0,last=0,frame=0,ready=false,onScreen=true,ratio=1,scale=1,left=0,top=0,width=0,height=0;
 function place(){
  width=hero.clientWidth;height=hero.clientHeight;ratio=Math.min(2,devicePixelRatio||1);
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  scale=image.offsetWidth/WIDTH;left=image.offsetLeft;top=image.offsetTop+SKY*scale;
 }
 function draw(){
  pen.setTransform(ratio,0,0,ratio,0,0);pen.clearRect(0,0,width,height);
  for(const f of flakes){
   const sway=(Math.sin(time*f.pace+f.start)-Math.sin(f.start))*f.reach;
   const y=(f.y+f.fall*time)%PERIOD,x=(((f.x+f.fall*.2*time+sway)%WIDTH)+WIDTH)%WIDTH,w=f.w*scale,h=f.h*scale;
   for(let row=y-PERIOD;row<PERIOD*2;row+=PERIOD){
    const py=top+row*scale;
    if(py>height||py+h<0)continue;
    for(const column of [x,x-WIDTH]){
     const px=left+column*scale;
     if(px<width&&px+w>0)pen.drawImage(sheet,f.sx,f.sy,f.w,f.h,px,py,w,h);
    }
   }
  }
 }
 function tick(now){
  frame=0;time+=last?Math.min(.05,(now-last)/1000):0;last=now;
  draw();update();
 }
 // The Pause button stops the snow and the flare together with the artwork, and it starts paused for reduced motion.
 function update(){
  const run=ready&&onScreen&&!document.hidden&&button.getAttribute('aria-pressed')!=='true';
  flare?.classList.toggle('is-live',run);
  if(run&&!frame)frame=requestAnimationFrame(tick);
  if(!run){cancelAnimationFrame(frame);frame=0;last=0;}
 }
 sheet.src='/assets/playground/snowflakes.webp';
 Promise.all([sheet.decode(),fetch('/assets/playground/snowflakes.json').then(response=>response.json()),window.artReady]).then(([,list])=>{
  // Bigger flakes are nearer, so they fall faster.
  flakes=list.map(([sx,sy,w,h,x,y,area],i)=>{
   const near=Math.min(1,Math.sqrt(area)/22),vary=(i*7919%997)/997;
   return {sx,sy,w,h,x,y,fall:46+near*78+vary*16,start:vary*6.28,pace:.4+vary*.5,reach:4+vary*9};
  });
  place();draw();ready=true;canvas.classList.add('is-live');update();
  new ResizeObserver(()=>{place();draw();}).observe(hero);
 }).catch(()=>{});
 new MutationObserver(update).observe(button,{attributes:true,attributeFilter:['aria-pressed']});
 document.addEventListener('visibilitychange',update);
 new IntersectionObserver(entries=>{onScreen=entries[entries.length-1].isIntersecting;update();}).observe(hero);
})();
