import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const revision=createHash('sha256').update(await readFile(new URL('../site/modern.css',import.meta.url))).digest('hex').slice(0,12);
// Inline, so the browser knows before the first paint how page changes look (styled at the end of modern.css).
// The old page stays on screen until the new one has its pictures, then fades into it, so no empty page flashes between.
const arrive=()=>{
 const root=document.documentElement,frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 let inside=false;try{inside=new URL(document.referrer).origin===location.origin;}catch{}
 // Land on a section directly instead of gliding down to it from the top.
 if(inside)root.classList.add('page-arriving');
 const loaded=new Promise(resolve=>addEventListener('load',()=>setTimeout(resolve,100),{once:true}));
 let finished=Promise.resolve();
 loaded.then(()=>finished).catch(()=>{}).then(()=>root.classList.remove('page-arriving'));
 async function pictures(){
  if(document.readyState==='loading')await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}));
  await window.artReady;
  while(root.matches('.play-layout-boot'))await frame();
  await frame();
  // Be at the linked section before looking at which pictures are on screen.
  const target=location.hash.length>1&&document.getElementById(location.hash.slice(1));
  if(target&&!scrollY){target.scrollIntoView({behavior:'instant'});await frame();}
  const seen=[...document.images].filter(image=>{const r=image.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;});
  await Promise.allSettled(seen.map(image=>{image.loading='eager';return image.decode();}));
  await frame();await frame();
 }
 addEventListener('pagereveal',event=>{
  if(!event.viewTransition)return;
  finished=event.viewTransition.finished;
  root.classList.add('page-holding');
  // A slow connection never holds the old page for long.
  Promise.race([pictures(),new Promise(resolve=>setTimeout(resolve,1500))]).finally(()=>root.classList.remove('page-holding'));
 });
};
export const pageFade=`<style>@view-transition{navigation:auto}@media(prefers-reduced-motion:reduce){@view-transition{navigation:none}}.page-arriving{scroll-behavior:auto!important}</style><script data-page-fade>(${arrive})()</script>`;
export const withoutPageFade=html=>html.replace(/<style>@view-transition\{[\s\S]*?<\/style>/g,'').replace(/<script data-page-fade>[\s\S]*?<\/script>/g,'');
export const themeLink=`${pageFade}<link rel="stylesheet" href="https://use.typekit.net/liy1aeu.css?v=source-sans-20261122"><link rel="stylesheet" href="/modern.css?v=${revision}">`;
