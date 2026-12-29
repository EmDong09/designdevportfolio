// Section navigation is independent of the illustrative concept controls below.
{
 const navigation=document.querySelector('.case-contents');
 const intro=document.querySelector('.case-opening');
 const overviewHeading=document.querySelector('#case-headline');
 // The first line of the title: the client's name when there is one.
 const firstLine=document.querySelector('.case-client') || overviewHeading;
 const back=document.querySelector('.case-back');
 // How far down an element the tops of its capital letters sit, for the site's Source Sans type.
 function capTop(element,height){return height/2-parseFloat(getComputedStyle(element).fontSize)*.348;}
 const header=document.querySelector('.header');
 const footerContent=document.querySelector('.site-footer .footer-layout');
 const links=[...document.querySelectorAll('.case-contents a[href^="#"]')];
 const targets=links.map(link=>document.querySelector(link.getAttribute('href')));
 let scheduled=false,shown=-1;
 function updateCurrentSection(){
  scheduled=false;
  if(!navigation || !intro)return;
  const mobile=window.matchMedia('(max-width: 700px)').matches;
  const headerBottom=Math.max(0,header?.getBoundingClientRect().bottom || 0);
  const introTop=intro.getBoundingClientRect().top;
  const viewportHeight=window.innerHeight;
  // On desktop, enter with the white introduction, never over the cover artwork.
  // Keep the rail until the footer's own content comes on screen, not just its empty top margin.
  // Line up the tops of "Back" and the title's first line, until the menu reaches its place under the header.
  let railTop=headerBottom;
  if(!mobile){
   let aligned=introTop+36;
   if(firstLine&&back){
    const backBox=back.getBoundingClientRect(),backOffset=backBox.top-navigation.getBoundingClientRect().top+navigation.scrollTop;
    aligned=firstLine.getBoundingClientRect().top+capTop(firstLine,parseFloat(getComputedStyle(firstLine).lineHeight))-capTop(back,backBox.height)-backOffset;
   }
   railTop=Math.max(headerBottom+24,aligned);
  }
  const beforeFooter=!footerContent || footerContent.getBoundingClientRect().top>=viewportHeight;
  const visible=beforeFooter&&(mobile?introTop<=headerBottom+1:introTop<viewportHeight-120);
  navigation.style.setProperty('--case-sidebar-top',`${railTop.toFixed(1)}px`);
  document.body.classList.toggle('case-sidebar-visible',visible);
  navigation.inert=!visible;
  navigation.setAttribute('aria-hidden',String(!visible));
  const threshold=mobile?headerBottom+148:Math.max(headerBottom+40,viewportHeight*.28);
  let current=0;
  targets.forEach((target,index)=>{if(target && target.getBoundingClientRect().top<=threshold)current=index;});
  links.forEach((link,index)=>{if(index===current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
  // On phones the links are a sideways row, so keep the current one in view.
  if(!mobile)shown=-1;
  else if(current!==shown && links[current]){
   shown=current;
   const link=links[current].getBoundingClientRect(),row=navigation.getBoundingClientRect();
   navigation.scrollTo({left:navigation.scrollLeft+link.left-row.left-(row.width-link.width)/2,behavior:window.matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  }
 }
 function scheduleUpdate(){if(!scheduled){scheduled=true;requestAnimationFrame(updateCurrentSection);}}
 window.addEventListener('scroll',scheduleUpdate,{passive:true});
 document.addEventListener('scroll',scheduleUpdate,{passive:true,capture:true});
 window.addEventListener('resize',scheduleUpdate);
 window.addEventListener('hashchange',scheduleUpdate);
 window.addEventListener('load',scheduleUpdate);
 window.addEventListener('pageshow',scheduleUpdate);
 updateCurrentSection();
}

// Temporary concept interactions; no data leaves this page.
document.querySelector('#case-interaction')?.addEventListener('click',event=>{
 const button=event.target.closest('button');if(!button)return;
 button.parentElement.querySelectorAll('button').forEach(item=>{item.setAttribute('aria-pressed',String(item===button));item.classList.toggle('selected',item===button);});
 const status=document.querySelector('.demo-status');
 if(button.dataset.resource)status.textContent=`${button.dataset.resource} selected. Real resource listings and verified campus information would be added after research.`;
 if(button.dataset.mood)status.textContent=button.dataset.mood;
 if(button.dataset.palette){document.querySelector('#case-demo-art').classList.toggle('alternate',button.dataset.palette==='alternate');status.textContent=button.dataset.palette==='alternate'?'Plum & lime palette selected.':'Cobalt & peach palette selected.';}
});

// Process images open in an accessible on-page card.
{
 const dialog=document.querySelector('#aspect-image-dialog');
 const triggers=[...document.querySelectorAll('[data-preview-src], [data-preview-markup]')];
 if(dialog && triggers.length){
  const image=dialog.querySelector('.aspect-preview-full');
  const title=dialog.querySelector('#aspect-preview-title');
  const rendered=dialog.querySelector('.aspect-preview-render');
  let opener=null,previousOverflow='';
  triggers.forEach(trigger=>{
   trigger.addEventListener('click',()=>{
    if(dialog.open)return;
    opener=trigger;title.textContent=trigger.dataset.previewTitle;
    const isMarkup=trigger.hasAttribute('data-preview-markup');
    image.hidden=isMarkup;rendered.hidden=!isMarkup;rendered.replaceChildren();
    if(isMarkup){rendered.append(trigger.querySelector('.af-screen').cloneNode(true));}
    else{const source=trigger.querySelector('img');image.src=trigger.dataset.previewStill&&matchMedia('(prefers-reduced-motion: reduce)').matches?trigger.dataset.previewStill:trigger.dataset.previewSrc;image.alt=source.alt;
     // Small crops open a little larger instead of stretching blurry across the dialog.
     image.style.maxWidth=source.naturalWidth?`${Math.round(source.naturalWidth*1.5)}px`:'';}
    previousOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';dialog.showModal();
   });
  });
  dialog.querySelector('.aspect-preview-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
   if(event.target!==dialog)return;
   const rect=dialog.getBoundingClientRect();
   if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();
  });
  dialog.addEventListener('close',()=>{document.documentElement.style.overflow=previousOverflow;opener?.focus({preventScroll:true});});
 }
}

// Recordings wait on their first frame, play from the start once in view, and reset when scrolled away.
(()=>{
 if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 document.querySelectorAll('.question-frames').forEach(group=>{
  const clips=[...group.querySelectorAll('img[data-recording]')].map(img=>({img,start:img.getAttribute('src'),visible:false,url:''}));
  if(!clips.length)return;
  let ready;
  const load=()=>ready||=Promise.all(clips.map(async clip=>{try{const response=await fetch(clip.img.dataset.recording);if(response.ok)clip.blob=await response.blob()}catch{}}));
  const reset=clip=>{if(!clip.url)return;clip.img.src=clip.start;if(clip.blob)URL.revokeObjectURL(clip.url);clip.url=''};
  // A new address each time makes the browser begin at the first frame. Loading the pair first keeps both in step.
  const play=async()=>{await load();clips.forEach(clip=>{if(!clip.visible||clip.url)return;clip.url=clip.blob?URL.createObjectURL(clip.blob):clip.img.dataset.recording;clip.img.src=clip.url})};
  const nearby=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){load();nearby.disconnect()}},{rootMargin:'600px 0px'});
  nearby.observe(group);
  const inView=new IntersectionObserver(entries=>{entries.forEach(entry=>{const clip=clips.find(item=>item.img===entry.target);if(entry.intersectionRatio>=.5)clip.visible=true;else if(!entry.isIntersecting){clip.visible=false;reset(clip)}});if(clips.some(clip=>clip.visible&&!clip.url))play()},{threshold:[0,.5]});
  clips.forEach(clip=>inView.observe(clip.img));
 });
})();

// Product tabs: click or use the arrow keys to switch dashboard pages.
document.querySelectorAll('.product-tour').forEach(tour=>{
 const tabs=[...tour.querySelectorAll('[role=tab]')];
 const panels=tabs.map(tab=>document.getElementById(tab.getAttribute('aria-controls')));
 const select=index=>tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;panels[i].hidden=i!==index;if(i===index)panels[i].querySelector('.product-scroll').scrollTop=0});
 tabs.forEach((tab,index)=>{
  tab.addEventListener('click',()=>select(index));
  tab.addEventListener('keydown',event=>{
   const next={ArrowRight:(index+1)%tabs.length,ArrowLeft:(index+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
   if(next===undefined)return;
   event.preventDefault();select(next);tabs[next].focus();
  });
 });
 // Fetch the other pages early so switching tabs is instant.
 const loadAll=()=>tour.querySelectorAll('img').forEach(img=>{img.loading='eager'});
 if('IntersectionObserver' in window){const near=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){loadAll();near.disconnect()}},{rootMargin:'500px 0px'});near.observe(tour)}else loadAll();
});
