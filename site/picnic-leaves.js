// The leaves around the picnic drop from behind the bottom of the autumn painting as you scroll down, and settle in
// their places. Without this script, or with reduced motion, they simply lie there.
(()=>{
 const root=document.querySelector('.picnic'),stage=root?.querySelector('.picnic-stage');if(!stage)return;
 const still=matchMedia('(prefers-reduced-motion: reduce)');
 // Fixed "random" numbers, so every visit has the same well-spaced fall.
 const pick=(i,k)=>{const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v);};
 const leaves=[...root.querySelectorAll('.picnic-falls')].map((el,i)=>({el,at:0,wait:pick(i,1),side:pick(i,2)<.5?-1:1,sway:.6+pick(i,3)*.8,swings:1.1+pick(i,4)*.9,spin:(60+pick(i,5)*110)*(pick(i,6)<.5?-1:1)}));
 let frame=0,last=0,height=1;
 function measure(){
  height=stage.offsetHeight;
  leaves.forEach(leaf=>{
   const {el}=leaf;leaf.shown=el.offsetWidth>0;if(!leaf.shown)return;
   // Far enough up that the leaf is wholly behind the painting; .picnic clips it at the painting's edge.
   leaf.drop=el.offsetTop+stage.offsetTop-root.offsetTop+Math.max(el.offsetWidth,el.offsetHeight)*1.5;
   leaf.width=el.offsetWidth;
   leaf.span=Math.min(.72,.34+.4*leaf.drop/height);leaf.start=leaf.wait*(1-leaf.span);
  });
 }
 // 0 when the picnic is still below the screen, 1 once its middle has come up to the middle of the screen.
 function scrolled(){const r=stage.getBoundingClientRect(),top=root.getBoundingClientRect().top;return Math.max(0,(innerHeight-top)/(r.top-top+r.height*.5+innerHeight*.45));}
 const target=(leaf,s)=>Math.max(0,Math.min(1,(s-leaf.start)/leaf.span));
 function draw({el,at,drop,width,side,sway,swings,spin,shown}){
  if(!shown)return;
  if(at>=1){el.style.transform='';el.style.removeProperty('--spin');return;}
  const left=1-at,swing=Math.sin(left*swings*Math.PI*2),ease=Math.min(1,left*2.5);
  // Slower at the far end of each swing, like a leaf sliding on air, and gently landing.
  const y=-drop*(Math.pow(left,1.25)+.018*Math.sin(left*swings*Math.PI*4)*ease);
  el.style.transform=`translate3d(${side*(swing*sway*width*.55*ease+left*width*.7)}px,${y}px,0)`;
  el.style.setProperty('--spin',`${spin*left+side*swing*24*ease}deg`);
 }
 function tick(now){
  frame=0;const dt=Math.min(.05,(now-last)/1000||.016);last=now;
  const s=scrolled();let moving=false;
  if(s<=0)leaves.forEach(leaf=>{leaf.at=0;draw(leaf);});
  else leaves.forEach(leaf=>{
   // A leaf only ever falls: scrolling back up doesn't lift it. It drifts after the scroll rather than jumping to it.
   const gap=target(leaf,s)-leaf.at;if(gap<=0)return;
   leaf.at+=Math.min(gap,Math.max(.0015,Math.min(gap*(1-Math.exp(-dt*5)),dt*.62)));
   if(leaf.at>.9995)leaf.at=1;
   draw(leaf);if(leaf.at<target(leaf,s))moving=true;
  });
  if(moving)wake();
 }
 function wake(){if(!frame&&!still.matches){if(performance.now()-last>100)last=performance.now();frame=requestAnimationFrame(tick);}}
 // Start where the page already is: leaves that should have landed are down.
 function place(){measure();const s=scrolled();leaves.forEach(leaf=>{leaf.at=still.matches?1:Math.max(leaf.at,target(leaf,s));draw(leaf);});}
 place();addEventListener('load',place,{once:true});
 addEventListener('scroll',wake,{passive:true});addEventListener('resize',()=>{place();wake();});still.addEventListener('change',()=>{place();wake();});
})();
