// The row of artworks drifts slowly from left to right. A piece that leaves on the right comes back in on the left.
(()=>{
 const drift=document.querySelector('.drift'),view=document.querySelector('.art-view');
 if(!drift||!view)return;
 const pieces=[...drift.querySelectorAll('.drift-piece')].map(el=>({el,button:el.querySelector('button'),x:+el.style.getPropertyValue('--x'),w:+el.style.getPropertyValue('--w')}));
 const total=+drift.style.getPropertyValue('--total');
 // The flock crosses the whole sky from right to left, behind the artworks and faster than they drift.
 const birds=drift.querySelector('.drift-birds');
 const flock={el:birds,w:80,speed:8.5};
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 // Everything is measured in the row's own unit, a hundredth of its height, so resizing never makes it jump.
 const SPEED=3.4;
 let flown=null,unit=1,offset=0,pace=1,last=0,frame=0,onScreen=true,hovering=false,covered=false,drag=null,dragged=false;
 const wrap=(value,size)=>((value%size)+size)%size;
 const at=piece=>wrap(piece.x+offset+piece.w,total)-piece.w;
 function place(){for(const piece of pieces)piece.el.style.transform=`translate3d(${((at(piece)-piece.x)*unit).toFixed(2)}px,0,0)`;}
 function measure(){unit=drift.getBoundingClientRect().height/100;if(!motion.matches)place();sizeBirds();}
 function tick(now){
  frame=0;const step=last?Math.min(.05,(now-last)/1000):0;last=now;
  // Ease to a stop under the pointer or keyboard focus, so a piece is easy to pick, then ease back in.
  const rest=hovering||drag||drift.querySelector(':focus-visible');
  pace+=((rest?0:1)-pace)*Math.min(1,step*5);
  if(!drag&&!view.open){offset=wrap(offset+SPEED*pace*step,total);place();}
  time+=step;spread(step);if(flown!==null)flown-=flock.speed*step;drawBirds();
  update();
 }
 function update(){
  const run=!motion.matches&&onScreen&&!document.hidden&&!covered;
  if(run&&!frame)frame=requestAnimationFrame(tick);
  if(!run){cancelAnimationFrame(frame);frame=0;last=0;}
 }
 // With reduced motion the row stays still and scrolls sideways like any other list.
 function setMotion(){
  drift.classList.toggle('is-drifting',!motion.matches);
  if(motion.matches){pieces.forEach(piece=>piece.el.style.transform='');}
  else{drift.scrollLeft=0;place();}
  sizeBirds();
  update();
 }
 // Emily's birds, each where it was drawn. Every bird keeps its own drawing, with its wings turned at the shoulder in steps
 // of 4 degrees (scripts/cut-birds.py makes them), and never stops flapping. RANGES holds how far each one's wings go down and up.
 const SPOTS=[[609,812],[640,808],[672,815],[676,836],[724,814],[726,844],[758,856],[773,816],[812,823],[842,851],[865,814],[909,844],[927,818],[933,876],[972,852],[1004,812],[1076,936],[1085,848],[1210,956],[1367,1015],[1416,1016]];
 const RANGES=[[-60,12],[-56,20],[-12,44],[-28,44],[-48,28],[-56,16],[-24,44],[-40,36],[-40,36],[-48,28],[-40,32],[-60,12],[-12,44],[-28,44],[-48,24],[-56,20],[-12,44],[-60,12],[-60,12],[-52,24],[-12,44]];
 const CELL=60,LEFT=598,TOP=798,SCALE=76/836,TURN=4,LOWEST=-60;
 const pen=birds.getContext('2d'),sheet=new Image();
 let time=0,ratio=1;
 // Each bird wanders along its own path around its place in the flock: ahead and behind, up and down, never in step with the others.
 // Every wave is [size in row units, speed, starting point].
 const SWAY=10,HEADROOM=2.2;
 function pathFor(i){
  const own=n=>(i*n)%1;
  return {
   along:[[3+own(.618)*1.4,.24+own(.414)*.16,i*2.4],[.6,.7+own(.732)*.3,i*1.7]],
   up:[[1+own(.732)*.7,.55+own(.618)*.35,i*3.9],[.45,1.3+own(.414)*.6,i*2.9]]
  };
 }
 const wave=parts=>parts.reduce((sum,[size,rate,from])=>sum+size*Math.sin(time*rate+from),0);
 const slope=parts=>parts.reduce((sum,[size,rate,from])=>sum+size*rate*Math.cos(time*rate+from),0);
 const flyers=SPOTS.map(([x,y],i)=>({x:x-LEFT,y:y-TOP,own:i,low:RANGES[i][0],high:RANGES[i][1],beat:.78+(i*7%5)*.05,start:i*1.37%4.1,path:pathFor(i),dx:0,dy:0,drift:0,climb:0}));
 // Birds that come close ease apart, so their wings never tangle: each keeps about ROOM[0] row units clear to its sides and
 // ROOM[1] above and below. dx and dy are how far a bird has moved aside, and they shrink again once it has space.
 const ROOM=[6,4.4],HIGHEST=4.8,DEEPEST=28;
 function spread(step){
  for(const bird of flyers){
   bird.px=(bird.x+20)*SCALE+wave(bird.path.along)+bird.dx;bird.py=(bird.y+34)*SCALE+HEADROOM+wave(bird.path.up)+bird.dy;
   bird.fx=-bird.dx*.5;bird.fy=-bird.dy*.5;
   if(bird.py<HIGHEST)bird.fy+=(HIGHEST-bird.py)*5;
   if(bird.py>DEEPEST)bird.fy-=(bird.py-DEEPEST)*5;
  }
  for(let i=1;i<flyers.length;i++)for(let j=0;j<i;j++){
   const a=flyers[i],b=flyers[j],x=(a.px-b.px)/ROOM[0],y=(a.py-b.py)/ROOM[1],gap=Math.hypot(x,y);
   if(gap>=1)continue;
   const push=(1-gap)*2.5/Math.max(gap,.25);
   a.fx+=x*push*ROOM[0];b.fx-=x*push*ROOM[0];a.fy+=y*push*ROOM[1];b.fy-=y*push*ROOM[1];
  }
  for(const bird of flyers){
   const ease=1-Math.exp(-step*14);
   bird.drift+=(bird.fx-bird.drift)*ease;bird.climb+=(bird.fy-bird.climb)*ease;
   bird.dx+=bird.drift*step;bird.dy+=bird.climb*step;
  }
 }
 // Settle into open spacing before the birds are first seen.
 for(let i=0;i<400;i++)spread(.03);
 function sizeBirds(){
  ratio=Math.min(2,devicePixelRatio||1);
  birds.width=Math.round(birds.clientWidth*ratio);birds.height=Math.round(birds.clientHeight*ratio);drawBirds();
 }
 function drawBirds(){
  if(!sheet.complete||!sheet.naturalWidth)return;
  if(!motion.matches){
   // Begin with half the flock already in view on the right.
   const width=drift.clientWidth/unit;
   if(flown===null)flown=width-40;
   // Once the last bird has left, the flock comes back in on the right.
   if(flown<-flock.w-SWAY)flown=width+SWAY;
  }
  const scale=SCALE*unit*ratio,size=CELL*scale;
  pen.setTransform(1,0,0,1,0,0);pen.clearRect(0,0,birds.width,birds.height);
  for(const bird of flyers){
   let turn=0,tilt=0,x=(bird.x+20)*scale,y=(bird.y+34)*scale;
   if(!motion.matches){
    // One steady beat after another, a little quicker on the way down, with the body lifting as the wings push.
    const phase=(time+bird.start)/bird.beat*Math.PI*2,wing=Math.cos(phase+.35*Math.sin(phase));
    turn=(bird.low+bird.high)/2+(bird.high-bird.low)/2*wing;
    x+=(flown+wave(bird.path.along)+bird.dx)*unit*ratio;
    y+=(HEADROOM+wave(bird.path.up)+bird.dy)*unit*ratio+wing*1.4*scale;
    // Lean gently into each climb and dip.
    tilt=-.7*Math.atan2(slope(bird.path.up)+bird.climb,flock.speed-slope(bird.path.along)-bird.drift);
    if(x<-size||x>birds.width+size)continue;
   }
   const c=Math.cos(tilt),s=Math.sin(tilt);
   pen.setTransform(c,s,-s,c,x,y);
   pen.drawImage(sheet,Math.round((turn-LOWEST)/TURN)*CELL,bird.own*CELL,CELL,CELL,-size/2,-size/2,size,size);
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

 // Open the whole artwork: it grows out of its place in the row, and shrinks back into it when it closes.
 // It has its final size from the first frame, so nothing jumps when the full-size file replaces the row's picture.
 const image=view.querySelector('img'),title=view.querySelector('#art-view-title'),medium=view.querySelector('.art-view-medium');
 const extras=[view.querySelector('figcaption'),view.querySelector('.art-view-close')];
 let opener=null,moves=[],closing=false;
 function play(element,frames,options){const move=element.animate(frames,{fill:'both',...options});moves.push(move);return move;}
 function stopMoves(){moves.forEach(move=>move.cancel());moves=[];}
 // The keyframe that puts the large picture exactly over a box on screen. Scaled evenly, so the art never stretches.
 function over(box,home,border){
  const scale=box.width/home.width;
  return {transform:`translate(${box.left+box.width/2-home.left-home.width/2}px,${box.top+box.height/2-home.top-home.height/2}px) scale(${scale})`,boxShadow:`0 0 0 ${border/scale}px #fff`};
 }
 const HOME={transform:'none',boxShadow:'0 0 0 0 #fff'},EASE='cubic-bezier(.3,.75,.2,1)';
 pieces.forEach(({el,button})=>button.addEventListener('click',async event=>{
  if(dragged&&event.detail){dragged=false;return;}
  if(view.open)return;
  const study=window.portfolioContent.playground.studies.find(item=>item.id===button.dataset.studyId),thumb=button.querySelector('img');
  const from=thumb.getBoundingClientRect(),small=thumb.currentSrc||thumb.src;
  opener=button;closing=false;title.textContent=study.title;medium.textContent=study.medium||'';
  image.alt=study.alt;image.width=study.width;image.height=study.height;image.src=small;
  image.style.setProperty('--ratio',study.width/study.height);image.style.setProperty('--full',`${study.width}px`);
  image.style.backgroundImage=`url("${small}")`;
  const full=new Image();full.src=study.src;const ready=full.decode();ready.catch(()=>{});
  view.showModal();
  if(!motion.matches){
   el.classList.add('is-lifted');
   play(view,[{backgroundColor:'#fff0'},{backgroundColor:'#fff'}],{duration:380,easing:'ease-out'});
   extras.forEach(item=>play(item,[{opacity:0},{opacity:1}],{duration:220,delay:300}));
   const opened=play(image,[over(from,image.getBoundingClientRect(),4),HOME],{duration:520,easing:EASE});
   await opened.finished.catch(()=>{});
  }
  if(!view.open||closing||opener!==button)return;
  stopMoves();covered=true;update();
  ready.then(()=>{if(view.open&&opener===button)image.src=study.src;}).catch(()=>{});
 }));
 async function closeView(){
  if(!view.open||closing)return;
  closing=true;covered=false;update();
  if(!motion.matches&&opener){
   const now=image.getBoundingClientRect(),shade=getComputedStyle(view).backgroundColor,seen=extras.map(item=>getComputedStyle(item).opacity);
   stopMoves();
   const home=image.getBoundingClientRect(),to=opener.querySelector('img').getBoundingClientRect();
   play(view,[{backgroundColor:shade},{backgroundColor:'#fff0'}],{duration:340,easing:'ease-in'});
   extras.forEach((item,i)=>play(item,[{opacity:seen[i]},{opacity:0}],{duration:120}));
   await play(image,[over(now,home,0),over(to,home,4)],{duration:420,easing:EASE}).finished.catch(()=>{});
  }
  view.close();
 }
 extras[1].addEventListener('click',closeView);
 view.addEventListener('click',event=>{if(event.target===view)closeView();});
 view.addEventListener('cancel',event=>{event.preventDefault();closeView();});
 view.addEventListener('close',()=>{
  drift.querySelector('.is-lifted')?.classList.remove('is-lifted');stopMoves();
  opener?.focus({preventScroll:true});opener=null;closing=covered=hovering=false;pace=0;update();
 });
 // The page behind stays put. Hiding its scrollbar instead would make everything shift sideways.
 view.addEventListener('wheel',event=>{if(!event.ctrlKey)event.preventDefault();},{passive:false});
 view.addEventListener('touchmove',event=>{if(event.touches.length<2)event.preventDefault();},{passive:false});
 view.addEventListener('keydown',event=>{if(/^(Arrow|Page|Home|End)/.test(event.key))event.preventDefault();});

 new ResizeObserver(measure).observe(drift);
 new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;update();}).observe(drift);
 document.addEventListener('visibilitychange',update);
 motion.addEventListener('change',setMotion);
 measure();setMotion();
})();
