// The row of artworks drifts slowly from left to right. A piece that leaves on the right comes back in on the left.
(()=>{
 const drift=document.querySelector('.drift'),view=document.querySelector('.art-view');
 if(!drift||!view)return;
 const pieces=[...drift.querySelectorAll('.drift-piece')].map(el=>({el,button:el.querySelector('button'),x:+el.style.getPropertyValue('--x'),w:+el.style.getPropertyValue('--w')}));
 const total=+drift.style.getPropertyValue('--total');
 // The flock crosses the whole sky from right to left, behind the artworks and faster than they drift.
 const birds=drift.querySelector('.drift-birds');
 const flock={el:birds,x:+birds.style.getPropertyValue('--x'),w:80,speed:8.5};
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 // Everything is measured in the row's own unit, a hundredth of its height, so resizing never makes it jump.
 const SPEED=3.4;
 let flown=null,unit=1,offset=0,pace=1,last=0,frame=0,onScreen=true,hovering=false,drag=null,dragged=false;
 const wrap=(value,size)=>((value%size)+size)%size;
 const at=piece=>wrap(piece.x+offset+piece.w,total)-piece.w;
 function place(){for(const piece of pieces)piece.el.style.transform=`translate3d(${((at(piece)-piece.x)*unit).toFixed(2)}px,0,0)`;}
 function measure(){unit=drift.getBoundingClientRect().height/100;if(!motion.matches)place();sizeBirds();}
 function tick(now){
  frame=0;const step=last?Math.min(.05,(now-last)/1000):0;last=now;
  // Ease to a stop under the pointer or keyboard focus, so a piece is easy to pick, then ease back in.
  const rest=hovering||drag||drift.querySelector(':focus-visible');
  pace+=((rest?0:1)-pace)*Math.min(1,step*5);
  if(!drag){offset=wrap(offset+SPEED*pace*step,total);place();}
  time+=step;if(flown!==null)flown-=flock.speed*step;drawBirds();
  update();
 }
 function update(){
  const run=!motion.matches&&onScreen&&!document.hidden&&!view.open;
  if(run&&!frame)frame=requestAnimationFrame(tick);
  if(!run){cancelAnimationFrame(frame);frame=0;last=0;}
 }
 // With reduced motion the row stays still and scrolls sideways like any other list.
 function setMotion(){
  drift.classList.toggle('is-drifting',!motion.matches);
  if(motion.matches){[...pieces,flock].forEach(piece=>piece.el.style.transform='');}
  else{drift.scrollLeft=0;place();}
  update();
 }
 // Emily's birds, each where it was drawn. Every bird keeps its own drawing, with its wings turned at the shoulder in steps
 // of 4 degrees (scripts/cut-birds.py makes them), and never stops flapping. RANGES holds how far each one's wings go down and up.
 const SPOTS=[[609,812],[640,808],[672,815],[676,836],[724,814],[726,844],[758,856],[773,816],[812,823],[842,851],[865,814],[909,844],[927,818],[933,876],[972,852],[1004,812],[1076,936],[1085,848],[1210,956],[1367,1015],[1416,1016]];
 const RANGES=[[-60,12],[-56,20],[-12,44],[-28,44],[-48,28],[-56,16],[-24,44],[-40,36],[-40,36],[-48,28],[-40,32],[-60,12],[-12,44],[-28,44],[-48,24],[-56,20],[-12,44],[-60,12],[-60,12],[-52,24],[-12,44]];
 const CELL=60,LEFT=598,TOP=798,SCALE=76/836,TURN=4,LOWEST=-60;
 const pen=birds.getContext('2d'),sheet=new Image();
 let time=0,ratio=1;
 const flyers=SPOTS.map(([x,y],i)=>({x:x-LEFT,y:y-TOP,own:i,low:RANGES[i][0],high:RANGES[i][1],beat:.78+(i*7%5)*.05,start:i*1.37%4.1}));
 function sizeBirds(){
  ratio=Math.min(2,devicePixelRatio||1);
  birds.width=Math.round(flock.w*unit*ratio);birds.height=Math.round(26*unit*ratio);drawBirds();
 }
 function drawBirds(){
  if(!sheet.complete||!sheet.naturalWidth)return;
  if(!motion.matches){
   // Begin in the open sky above the low artworks, or on a narrow screen with the leaders just coming in from the right.
   const width=drift.clientWidth/unit;
   if(flown===null)flown=flock.x+flock.w/2<width?flock.x:width-20;
   // Once the last bird has left, the flock comes back in on the right.
   if(flown<-flock.w)flown=width;
   birds.style.transform=`translate3d(${((flown-flock.x)*unit).toFixed(2)}px,${((1-Math.cos(time*.35))*2*unit).toFixed(2)}px,0)`;
  }
  const scale=SCALE*unit*ratio,size=CELL*scale;
  pen.clearRect(0,0,birds.width,birds.height);
  for(const bird of flyers){
   let turn=0,x=bird.x+20,y=bird.y+34;
   if(!motion.matches){
    // One steady beat after another, a little quicker on the way down, with the body lifting as the wings push.
    const phase=(time+bird.start)/bird.beat*Math.PI*2,wing=Math.cos(phase+.35*Math.sin(phase));
    turn=(bird.low+bird.high)/2+(bird.high-bird.low)/2*wing;
    y+=Math.sin(time*.9+bird.own*1.9)*4+wing*1.4;x+=Math.sin(time*.5+bird.own*2.3)*5;
   }
   pen.drawImage(sheet,Math.round((turn-LOWEST)/TURN)*CELL,bird.own*CELL,CELL,CELL,x*scale-size/2,y*scale-size/2,size,size);
  }
 }
 sheet.onload=()=>drawBirds();sheet.src='/assets/playground/birds.webp';
 drift.addEventListener('pointerover',event=>{if(event.pointerType==='mouse')hovering=Boolean(event.target.closest('button'));});
 drift.addEventListener('pointerleave',()=>{hovering=false;});
 // Drag or swipe to move along the row.
 drift.addEventListener('pointerdown',event=>{
  dragged=false;
  if(motion.matches||event.button||drag)return;
  drag={id:event.pointerId,x:event.clientX,from:offset};
 });
 window.addEventListener('pointermove',event=>{
  if(!drag||event.pointerId!==drag.id)return;
  const moved=event.clientX-drag.x;
  if(!dragged&&Math.abs(moved)<6)return;
  dragged=true;drift.classList.add('is-dragging');
  offset=wrap(drag.from+moved/unit,total);place();
 });
 function release(event){
  if(!drag||event.pointerId!==drag.id)return;
  drag=null;drift.classList.remove('is-dragging');
 }
 window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
 // Tabbing to a piece that is off screen brings it to the middle.
 drift.addEventListener('focusin',event=>{
  const piece=pieces.find(item=>item.button===event.target);
  if(!piece||motion.matches||!event.target.matches(':focus-visible'))return;
  drift.scrollLeft=0;
  const width=drift.clientWidth/unit,left=at(piece);
  if(left<0||left+piece.w>width){offset=wrap((width-piece.w)/2-piece.x,total);place();}
 });

 // Open the whole artwork: the picture already on screen first, then the full-size one when it arrives.
 const image=view.querySelector('img'),title=view.querySelector('#art-view-title'),medium=view.querySelector('.art-view-medium');
 let opener=null;
 pieces.forEach(({button})=>button.addEventListener('click',event=>{
  if(dragged&&event.detail){dragged=false;return;}
  const study=window.portfolioContent.playground.studies.find(item=>item.id===button.dataset.studyId),thumb=button.querySelector('img');
  opener=button;title.textContent=study.title;medium.textContent=study.medium||'';
  image.alt=study.alt;image.width=study.width;image.height=study.height;image.src=thumb.currentSrc||thumb.src;
  const full=new Image();full.src=study.src;
  full.decode().then(()=>{if(view.open&&opener===button)image.src=study.src;}).catch(()=>{});
  view.showModal();document.body.classList.add('dialog-open');update();
 }));
 view.querySelector('.art-view-close').addEventListener('click',()=>view.close());
 view.addEventListener('click',event=>{if(event.target===view)view.close();});
 view.addEventListener('close',()=>{document.body.classList.remove('dialog-open');opener?.focus({preventScroll:true});opener=null;hovering=false;update();});

 new ResizeObserver(measure).observe(drift);
 new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;update();}).observe(drift);
 document.addEventListener('visibilitychange',update);
 motion.addEventListener('change',setMotion);
 measure();setMotion();
})();
