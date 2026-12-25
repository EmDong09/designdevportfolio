// Wordmark navigation always opens the full landing view, without an anchor offset.
{
 try{
  const home=location.pathname==='/'||location.pathname==='/index.html';
  if(home&&sessionStorage.getItem('emily-portfolio:home-top')==='1'){
   sessionStorage.removeItem('emily-portfolio:home-top');
   history.scrollRestoration='manual';
   const top=()=>window.scrollTo({top:0,left:0,behavior:'instant'});
   top();
   window.addEventListener('load',top,{once:true});
  }
 }catch{}
}

// The wordmark explicitly replays the homepage entrance, including from home itself.
{
 const wordmark=document.querySelector('.header .wordmark');
 wordmark?.addEventListener('click',event=>{
  if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  // Already home: stay on the page, so the painting keeps moving and only the name types out again.
  if(window.replayHomeIntro){
   event.preventDefault();
   history.replaceState(null,'','/');
   // Changing the address this way is silent, so tell the menu that Work is no longer the current section.
   window.dispatchEvent(new HashChangeEvent('hashchange'));
   window.replayHomeIntro();
   return;
  }
  try{
   sessionStorage.removeItem('emily-portfolio:skip-intro');
   sessionStorage.setItem('emily-portfolio:replay-intro','1');
   sessionStorage.setItem('emily-portfolio:home-top','1');
  }catch{}
 });
}

// The home, About and Playground navigation gets its bottom line as soon as the page scrolls.
{
 const header=document.querySelector('.home-page .header,.about-page .header,.playground-page .header');
 if(header){
  const update=()=>header.classList.toggle('is-scrolled',window.scrollY>0);
  update();
  window.addEventListener('scroll',update,{passive:true});
 }
}

// Shared optional navigation, contact destinations, and footer behavior.
{
  const { email, linkedin, resume } = window.portfolioContent;
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();
  const details = document.querySelector('#contact-details');
  if (details && (email || linkedin)) {
    const links = [];
    if (email) { const link = document.createElement('a'); link.href = `mailto:${email}`; link.textContent = email; links.push(link); }
    if (linkedin) { const link = document.createElement('a'); link.href = linkedin; link.textContent = 'LinkedIn ↗'; links.push(link); }
    details.replaceChildren();
    links.forEach((link, index) => { if (index) details.append(' · '); details.append(link); });
  }
  if (resume) {
    const link = document.createElement('a');
    link.href = /^(https?:\/\/|\/)/.test(resume) ? resume : `/${resume.replace(/^\.\//, '')}`;
    link.textContent = 'Resume ↗';
    document.querySelector('nav')?.append(link);
  }
}

// Keep pending contact destinations as text until real links are supplied.
{
 const content=window.portfolioContent;
 const emailLink=document.querySelector('[data-footer-email]');
 if(emailLink && content.email){
  let resetTimer;
  emailLink.addEventListener('click',async()=>{
   const status=document.querySelector('[data-footer-copy-status]');
   clearTimeout(resetTimer);
   try{
    await navigator.clipboard.writeText(content.email);
    emailLink.textContent='Copied!';
    if(status)status.textContent='Email address copied to clipboard.';
   }catch{
    emailLink.textContent=content.email;
    if(status)status.textContent='Unable to copy automatically. Email address: '+content.email;
   }
   resetTimer=setTimeout(()=>{emailLink.textContent='Email';if(status)status.textContent='';},3000);
  });
 }
 document.querySelectorAll('[data-footer-link]').forEach(placeholder=>{
  const url=content[placeholder.dataset.footerLink];
  if(!url)return;
  const link=document.createElement('a');
  link.href=url;
  link.textContent=placeholder.textContent;
  placeholder.replaceWith(link);
 });
}

// The landing view has no active page. Work is active while the case studies are on screen.
{
 const workLink=document.querySelector('.home-page .header nav a[href="/#work"]'),work=document.querySelector('#work');
 if(workLink&&work){
  // A click on Work or the logo shows its result at once, and holds it until the page has finished gliding there.
  let chosen=null,timer=0;
  const mark=active=>{if(active)workLink.setAttribute('aria-current','page');else workLink.removeAttribute('aria-current');};
  const update=()=>mark(chosen??work.getBoundingClientRect().top<window.innerHeight*.5);
  const hold=ms=>{clearTimeout(timer);timer=setTimeout(()=>{chosen=null;update();},ms);};
  const follow=ms=>{chosen=window.location.hash==='#work';update();hold(ms);};
  window.addEventListener('hashchange',()=>follow(400));
  window.addEventListener('scroll',()=>{if(chosen!==null)hold(600);update();},{passive:true});
  // Scrolling by hand takes over straight away.
  for(const type of ['wheel','touchmove','keydown'])window.addEventListener(type,()=>{if(chosen!==null)hold(0);},{passive:true});
  window.addEventListener('resize',update);
  // Arriving from another page, the glide to the case studies can take a moment to start.
  if(window.location.hash==='#work'&&performance.getEntriesByType('navigation')[0]?.type==='navigate')follow(3000);else update();
 }
}
