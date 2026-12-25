import {entryGuard} from './entry-guard.mjs';
import {headerFor} from './header.mjs';
import {themeLink} from './theme.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const root=fileURLToPath(new URL('../',import.meta.url));const ctx={window:{}};
vm.runInNewContext(await readFile(`${root}site/content.js`,'utf8'),ctx);
const {playground:p}=ctx.window.portfolioContent;
const t=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const header=headerFor('playground');
// The title artwork: PLAYGROUND cut out of a white plate, in the same letters as the name on the home page.
const title=(await readFile(`${root}scripts/templates/playground-title.html`,'utf8')).trim();
const footer=await readFile(`${root}scripts/templates/shared-footer.html`,'utf8');
let experiments=await readFile(`${root}scripts/templates/playground-experiments.html`,'utf8');
experiments=experiments.replaceAll('class="experiment wrap"','class="experiment" hidden');
// Repeat the uploaded sequence so the hidden return never creates an empty seam.
function pin(study){
 if(study.src){
  const thumbnail=study.src.replace(/\.[^.]+$/,'-thumb.webp');
  const retina=study.src.replace(/\.[^.]+$/,'-thumb-2x.webp');
  // Start small gallery assets immediately; the duplicate loop shares cached URLs.
  // Full-size artwork is requested only when its enlarged preview is opened.
  return `<article class="gallery-pin" data-category="art"><button class="pin-button" data-study-id="${t(study.id)}" aria-label="Open ${t(study.title)}"><span class="pin-art pin-image"><img src="${t(thumbnail)}" srcset="${t(thumbnail)} 1x, ${t(retina)} 2x" alt="${t(study.alt)}" width="${study.width}" height="${study.height}" loading="eager" decoding="async"></span></button></article>`;
 }

 const palette=p.palettes.find(item=>item.id===study.palette);
 return `<article class="gallery-pin" data-category="${study.category}"><button class="pin-button" data-study-id="${t(study.id)}" aria-label="Open ${t(study.title)}, placeholder visual study"><span class="pin-art pin-${t(study.art)}" style="--pin-ratio:${study.ratio};${palette.colors.map((color,i)=>`--pin-${i}:${color}`).join(';')}" aria-hidden="true">${study.art==='type'?`<span class="pin-type">${t(study.words)}</span>`:'<i></i><i></i><i></i><i></i>'}</span></button></article>`;
}
await mkdir(`${root}site/playground`,{recursive:true});
await writeFile(`${root}site/playground/index.html`,`<!doctype html><html lang="en"><head><meta charset="UTF-8">${entryGuard('playground')}<meta name="viewport" content="width=device-width,initial-scale=1"><title>Playground — Emily Dong</title><meta name="description" content="Art, illustration, and creative explorations by Emily Dong."><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/style.css?v=6"><link rel="stylesheet" href="/playground.css?v=5"><script src="/content.js" defer></script><script src="/shared.js" defer></script><script src="/playground.js?v=5" defer></script>${themeLink}<link rel="stylesheet" href="/playground-arc.css"><link rel="stylesheet" href="/playground-hero.css"><script src="/playground-arc.js" defer></script><script src="/playground-snow.js" defer></script><script src="/playground-hover.js" defer></script></head><body id="top" class="playground-page"><a class="skip" href="#main">Skip to content</a>${header}<main id="main"><div class="play-hero-frame"><section class="play-hero" aria-labelledby="play-title"><picture class="play-painting"><img src="/assets/playground/winter.webp" alt="Emily’s painting of snow falling over a valley between blue mountains" width="1500" height="1450" fetchpriority="high" decoding="sync"></picture><script src="/art-ready.js"></script><img class="play-flare" src="/assets/playground/flare.webp" alt="" width="780" height="550" decoding="async"><canvas class="play-snow" aria-hidden="true"></canvas><div class="play-hero-copy"><p class="play-tagline">${t(p.tagline)}</p><h1 id="play-title" class="visually-hidden">${t(p.title)}</h1>${title}</div><a class="page-next" href="#gallery" aria-label="See more below"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5 12 16l8-7.5"/></svg></span></a></section></div><section class="gallery-section" id="gallery" aria-label="Visual study gallery"><div class="arc-gallery"><div class="arc-viewport" role="region" aria-label="Artwork moving clockwise along a semicircle"><div class="arc-track">${[...p.studies,...p.studies].map(pin).join('')}</div></div><div class="arc-controls"><button type="button" data-arc-pause aria-pressed="false">Pause motion</button></div></div></section></main>${footer}<dialog id="study-dialog" aria-labelledby="study-dialog-title"><div class="study-dialog-header"><div><p class="eyebrow">PLACEHOLDER VISUAL STUDY</p><h2 id="study-dialog-title"></h2></div><button id="close-study" aria-label="Close visual study">✕</button></div><div id="study-preview"></div><details class="study-tools"><summary>Try an experiment <span aria-hidden="true">＋</span></summary><div id="study-experiments">${experiments}</div></details><p class="study-disclaimer">An original placeholder made for this portfolio. Settings are temporary and are not saved or submitted.</p></dialog></body></html>\n`);
console.log(`Built semicircle Playground with ${p.studies.length} artworks.`);
