const content = window.portfolioContent;
const art = window.projectArt;
const projects=document.querySelector('#projects');
content.projects.filter(p=>!p.hidden).forEach((p,i)=>{
 const card=document.createElement('article');
 card.className=`project project-${p.id}`;
 card.dataset.category=p.category;
 const artwork=window.projectThumbnails?.[p.id] || art[p.id];
 const name=p.caseStudy.name || p.title;
 const preview=p.comingSoon
  ? `<div class="project-preview" data-cursor-label="Coming Soon" aria-label="${name} — coming soon">${artwork}</div>`
  : `<a class="project-preview" href="/work/${p.caseStudy.slug}/" aria-label="Explore ${name}, sample case study">${artwork}</a>`;
 const title=p.comingSoon ? `${name}<span class="visually-hidden"> — Coming Soon</span>` : `<a href="/work/${p.caseStudy.slug}/">${name}</a>`;
 card.innerHTML=`${preview}<div class="project-meta"><div><p class="project-number">0${i+1} / SAMPLE PROJECT</p><h3>${title}</h3></div>${!p.tags.length ? '' : document.body.classList.contains('home-page') ? `<ul class="project-tags" aria-label="Project disciplines">${p.tags.map(tag=>`<li>${tag}</li>`).join('')}</ul>` : `<span class="project-tags">${p.tags.join(' / ')}</span>`}</div><p class="project-description">${p.description}</p>`;
 projects.append(card);
});
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});document.querySelectorAll('.project').forEach(card=>card.hidden=button.dataset.filter!=='all'&&card.dataset.category!==button.dataset.filter);updateProjectCount();}));
const dialog=document.querySelector('#preview');let lastTrigger;
function openPreview(trigger,{title,description,artwork,label='SAMPLE PROJECT',interaction=''}){lastTrigger=trigger;document.querySelector('#dialog-title').textContent=title;document.querySelector('#dialog-description').textContent=description;document.querySelector('#dialog-label').textContent=label;document.querySelector('#dialog-art').classList.remove('alternate');document.querySelector('#dialog-art').innerHTML=artwork;document.querySelector('#dialog-interaction').innerHTML=interaction;dialog.showModal();document.body.classList.add('dialog-open');document.querySelector('#close-dialog').focus();}
document.querySelector('#close-dialog')?.addEventListener('click',()=>dialog.close());dialog?.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});dialog?.addEventListener('close',()=>{document.body.classList.remove('dialog-open');lastTrigger?.focus();});
document.querySelectorAll('[data-study]').forEach(b=>b.addEventListener('click',()=>openPreview(b,{title:b.querySelector('.study-caption span').textContent.slice(5),description:'An original CSS composition created as a placeholder for this portfolio. Replace it with a supplied artwork, title, and description when ready. This is not presented as Emily’s own artwork.',artwork:b.querySelector('.study-art').outerHTML,label:'PLACEHOLDER VISUAL STUDY'})));
let composition=0;document.querySelector('#sculpture')?.addEventListener('click',e=>{composition=(composition+1)%3;e.currentTarget.dataset.composition=composition;document.querySelector('#play-caption').textContent=`Composition 0${composition+1} · Click to play ↗`;});

function updateProjectCount(){const status=document.querySelector('#project-count');if(status){const count=document.querySelectorAll('.project:not([hidden])').length;status.textContent=`${String(count).padStart(2,'0')} ${count===1?'concept':'concepts'} shown`;}}
updateProjectCount();

// A decorative cursor label keeps the whole thumbnail available as the link.
{
 const finePointer=window.matchMedia('(hover:hover) and (pointer:fine)');
 const viewPill=document.createElement('span');
 viewPill.className='project-cursor-pill';
 viewPill.textContent='View';
 viewPill.setAttribute('aria-hidden','true');
 document.body.append(viewPill);
 const hide=()=>viewPill.classList.remove('is-visible');
 document.querySelectorAll('.project-preview').forEach(link=>{
  const follow=event=>{
   if(!finePointer.matches || event.pointerType==='touch')return;
   viewPill.textContent=link.dataset.cursorLabel || 'View';
   viewPill.style.left=`${Math.max(40,Math.min(window.innerWidth-40,event.clientX))}px`;
   viewPill.style.top=`${Math.max(24,Math.min(window.innerHeight-24,event.clientY))}px`;
   viewPill.classList.add('is-visible');
  };
  link.addEventListener('pointerenter',follow);
  link.addEventListener('pointermove',follow);
  link.addEventListener('pointerleave',hide);
  link.addEventListener('pointerdown',hide);
 });
 window.addEventListener('scroll',hide,{passive:true});
 window.addEventListener('blur',hide);
 finePointer.addEventListener('change',hide);
}
