// Type the words first; then let the pills expand into the centered lines.
(() => {
 const heading=document.querySelector('.modern-hero #hero-title');
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const navigationType=window.performance?.getEntriesByType('navigation')[0]?.type;
 const isReload=navigationType==='reload';
 let returningHome=false,internalReferrer=false,replayIntro=false;
 try{
  replayIntro=sessionStorage.getItem('emily-portfolio:replay-intro')==='1';
  sessionStorage.removeItem('emily-portfolio:replay-intro');
  returningHome=sessionStorage.getItem('emily-portfolio:skip-intro')==='1';
  sessionStorage.removeItem('emily-portfolio:skip-intro');
 }catch{}
 try{internalReferrer=Boolean(document.referrer) && new URL(document.referrer).origin===window.location.origin;}catch{}
 const internalReturn=!isReload && (returningHome || internalReferrer || navigationType==='back_forward');
 const projectJump=window.location.hash && window.location.hash!=='#top';
 if(!heading || projectJump || (!replayIntro && internalReturn) || motion.matches){
  document.documentElement.classList.remove('home-intro-boot');
  return;
 }
 const subtitle=heading.querySelector('.hero-subtitle');
 const description=document.querySelector('.modern-hero .hero-description');
 description?.classList.add('hero-description-pending');
 // Fade the header's contents, not the header: its surface must match the hero band from the first frame.
 // Coming from another page here, the header is already on screen, so it stays put.
 const fromSite=document.documentElement.classList.contains('from-site');
 const restOfPage=[...document.querySelectorAll(`${fromSite?'':'.home-page > .header > *, '}.home-page #projects > .project, .home-page > footer`),...(subtitle?[subtitle]:[])];
 restOfPage.forEach(element=>element.classList.add('home-entry-target'));
 document.body.classList.add('home-entry-pending');
 function revealPage(){
  description?.classList.remove('hero-description-pending');
  document.body.classList.remove('home-entry-pending');
 }
 const lines=[...heading.querySelectorAll('.hero-name')];
 const accessibleText=lines.map(line=>{
  const copy=line.cloneNode(true);
  copy.querySelectorAll('.intro-capsule').forEach(pill=>pill.remove());
  return copy.textContent;
 }).join(' ').replace(/\s+/g,' ').replace(/\s+([,.!?])/g,'$1').trim();
 heading.setAttribute('aria-label',`${accessibleText} ${subtitle?.textContent || ''}`.trim());
 const steps=[],pills=[],pillTimers=[];
 const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('en',{granularity:'grapheme'}):null;
 function prepare(parent){
  [...parent.childNodes].forEach(node=>{
   if(node.nodeType===Node.TEXT_NODE){
    const fragment=document.createDocumentFragment();
    const characters=segmenter?[...segmenter.segment(node.textContent)].map(part=>part.segment):Array.from(node.textContent);
    characters.forEach(character=>{
     const span=document.createElement('span');
     span.className='type-unit';span.textContent=character;span.setAttribute('aria-hidden','true');
     fragment.append(span);steps.push({element:span,character});
    });
    node.replaceWith(fragment);
   }else if(node.nodeType===Node.ELEMENT_NODE){
    if(node.matches('.intro-capsule')){
     node.style.setProperty('--capsule-width',`${node.offsetWidth}px`);
     node.classList.add('typing-pending');node.inert=true;pills.push(node);
    }else prepare(node);
   }
  });
 }
 const lineSteps=lines.map(line=>{
  const start=steps.length;prepare(line);
  const units=steps.slice(start);
  if(line.classList.contains('hero-name')){
   units.filter(step=>!step.character.trim()).forEach(step=>step.element.classList.add('is-typed'));
   return units.filter(step=>step.character.trim());
  }
  return units;
 });
 // The home name is cut out of the band above the painting: open each letter as it is typed.
 const cutouts=[...document.querySelectorAll('.scene-hero .hero-cutout')].map(svg=>[...svg.querySelectorAll('.hero-letter')]);
 const typedLetters=steps.filter(step=>step.character.trim());
 cutouts.flat().forEach(letter=>letter.classList.add('is-closed'));
 // A slower character cadence; the subtitle fades in with the pills.
 let elapsed=0;
 const typingEvents=lineSteps.flatMap((units,line)=>{
  return units.map(step=>{
   const event={...step,line,at:elapsed};
   elapsed+=/[,.!?]/.test(step.character)?90:step.character===' '?44:65;
   return event;
  });
 });
 const lineCarets=new Map();
 function clearCarets(){lineCarets.forEach(element=>element.classList.remove('type-current'));lineCarets.clear();}
 let timer=0,index=0,complete=false;
 function finish(immediate=false){
  if(complete)return;
  complete=true;clearTimeout(timer);pillTimers.forEach(clearTimeout);
  if(immediate)document.body.classList.add('home-entry-instant');
  clearCarets();
  steps.forEach(step=>step.element.classList.add('is-typed'));
  cutouts.flat().forEach(letter=>letter.classList.remove('is-closed'));
  pills.forEach(pill=>{pill.classList.remove('typing-pending');pill.inert=false;});
  heading.classList.remove('is-typing','is-entering');
  revealPage();
  document.removeEventListener('keydown',onKey);
  document.removeEventListener('visibilitychange',onVisibility);
  window.removeEventListener('resize',finish);
  motion.removeEventListener?.('change',onMotion);
 }
 function onKey(event){if(event.key==='Tab' || event.key==='Escape')finish(true);}
 function onMotion(event){if(event.matches)finish(true);}
 function onVisibility(){if(document.hidden)finish(true);}
 function revealPills(){
  if(complete)return;
  clearCarets();heading.classList.remove('is-typing');
  pillTimers.push(setTimeout(()=>{
   if(complete)return;
   pills.forEach(pill=>{pill.classList.remove('typing-pending');pill.inert=false;});
   revealPage();
  },80));
  timer=setTimeout(finish,1500);
 }
 function typeNext(){
  if(complete)return;
  if(index>=typingEvents.length){timer=setTimeout(revealPills,120);return;}
  const at=typingEvents[index].at;
  while(index<typingEvents.length&&typingEvents[index].at===at){
   const step=typingEvents[index++];step.element.classList.add('is-typed');
   const letter=typedLetters.findIndex(typed=>typed.element===step.element);
   cutouts.forEach(letters=>letters[letter]?.classList.remove('is-closed'));
   if(step.character.trim()){
    lineCarets.get(step.line)?.classList.remove('type-current');
    lineCarets.set(step.line,step.element);step.element.classList.add('type-current');
   }
  }
  timer=setTimeout(typeNext,index<typingEvents.length?typingEvents[index].at-at:0);
 }
 heading.classList.add('is-entering','is-typing');
 document.documentElement.classList.remove('home-intro-boot');
 document.addEventListener('keydown',onKey);
 document.addEventListener('visibilitychange',onVisibility);
 window.addEventListener('resize',finish,{once:true});
 motion.addEventListener?.('change',onMotion);
 window.addEventListener('pagehide',finish,{once:true});
 // The letters are windows onto the painting, so open them once it is there.
 (window.artReady||Promise.resolve()).then(()=>{if(!complete)timer=setTimeout(typeNext,100);});
})();

// Clicking the logo on the home page: return to the top and type the name out again, without reloading.
window.replayHomeIntro=(()=>{
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const cutouts=[...document.querySelectorAll('.scene-hero .hero-cutout')].map(svg=>[...svg.querySelectorAll('.hero-letter')]);
 const subtitle=document.querySelector('.scene-hero .hero-subtitle');
 let running=false;
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 return async()=>{
  window.scrollTo({top:0,left:0,behavior:reduced.matches?'instant':'smooth'});
  // Leave the first typing alone if it is still going.
  if(running||reduced.matches||!subtitle||document.body.classList.contains('home-entry-pending'))return;
  running=true;
  const fade=subtitle.animate([{opacity:1},{opacity:0}],{duration:280,easing:'ease',fill:'forwards'});
  cutouts.flat().forEach(letter=>letter.classList.add('is-clearing'));
  await wait(340);
  // From further down the page, start once the name is in view.
  for(let i=0;i<40&&window.scrollY>40;i++)await wait(50);
  for(let i=0;i<cutouts[0].length;i++){
   cutouts.forEach(letters=>letters[i]?.classList.remove('is-clearing'));
   await wait(65);
  }
  await wait(200);
  fade.cancel();
  subtitle.animate([{opacity:0},{opacity:1}],{duration:750,easing:'ease'});
  running=false;
 };
})();
