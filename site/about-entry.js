// Open the title's letters one by one, then reveal the supporting copy and remaining sections together.
(()=>{
 const copy=document.querySelector('.about-hero-copy');
 // Only the title in use: one line on wide screens, two on phones.
 const units=[...copy?.querySelectorAll('.about-cutout')??[]].filter(cutout=>cutout.getClientRects().length).flatMap(cutout=>[...cutout.querySelectorAll('.hero-letter')]);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 if(!units.length||motion.matches){document.documentElement.classList.remove('about-entry-boot');return;}
 units.forEach(letter=>letter.classList.add('is-closed'));
 const targets=[...copy.querySelectorAll('.about-lead,.about-bio'),...document.querySelectorAll('.about-next'),...document.querySelectorAll('.life-journal,.campus-section,.about-page > footer')];
 targets.forEach(target=>target.classList.add('about-entry-target'));
 document.querySelectorAll('.life-journal,.campus-section,.about-page > footer').forEach(target=>target.classList.add('about-entry-follow'));
 document.body.classList.add('about-entry-pending');
 document.documentElement.classList.remove('about-entry-boot');
 let index=0,timer=0,done=false;
 function finish(immediate=false){
  if(done)return;
  done=true;clearTimeout(timer);
  if(immediate)document.body.classList.add('about-entry-instant');
  units.forEach(letter=>letter.classList.remove('is-closed'));
  document.body.classList.remove('about-entry-pending');
  document.removeEventListener('keydown',onKey);
  document.removeEventListener('visibilitychange',onVisibility);
  motion.removeEventListener('change',onMotion);
  window.removeEventListener('pagehide',onExit);
  window.removeEventListener('resize',onExit);
 }
 function next(){
  if(index===units.length){timer=setTimeout(()=>finish(),200);return;}
  units[index++].classList.remove('is-closed');
  timer=setTimeout(next,65);
 }
 function onKey(event){if(event.key==='Tab'||event.key==='Escape')finish(true);}
 function onVisibility(){if(document.hidden)finish(true);}
 function onMotion(event){if(event.matches)finish(true);}
 function onExit(){finish(true);}
 document.addEventListener('keydown',onKey);
 document.addEventListener('visibilitychange',onVisibility);
 motion.addEventListener('change',onMotion);
 window.addEventListener('pagehide',onExit);
 window.addEventListener('resize',onExit);
 // The letters are windows onto the painted sky, so open them once it is there.
 (window.artReady||Promise.resolve()).then(()=>{if(!done)timer=setTimeout(next,100);});
})();
