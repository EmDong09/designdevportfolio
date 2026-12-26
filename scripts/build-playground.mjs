import {headerFor} from './header.mjs';
import {themeLink} from './theme.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const root=fileURLToPath(new URL('../',import.meta.url));const ctx={window:{}};
vm.runInNewContext(await readFile(`${root}site/content.js`,'utf8'),ctx);
const {playground:p}=ctx.window.portfolioContent;
const t=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// The sky painting runs down behind this footer, so it goes without the blossoms the other pages have.
const footer=(await readFile(`${root}scripts/templates/shared-footer.html`,'utf8')).replace(/<div class="footer-garden"[\s\S]*?<\/div>/,'').trim();
// The row, from left to right: each artwork's height and top edge, in hundredths of the row's height.
// Widths follow from each picture's own proportions, so nothing is cropped, and every piece starts where the last one ends.
const levels=[['portrait-purple',56,8],['autumn',46,26],['seated-figures',32,50],['christmas-cookies',50,14],['comic',34,38],['painting-01',28,62],['street-painter',56,18],['painted-tote',42,44],['cherry-blossoms',50,6],['clover-stool',28,55],['youthful-chaos',52,28],['figure-study',30,14],['morning-commute',46,34],['cooking-study',54,12],['serenity',24,60],['set-free',48,34],['festival-of-lights',42,20],['tomato-study',26,56],['cola',36,28]];
// With reduced motion the birds stay in the open sky above Autumn and the low piece after it. Otherwise they cross the whole screen.
const perch='autumn';let birdsLeft=0;
const placed=new Set(levels.map(([id])=>id));
// Artworks added to content.js later join the end of the row at a middle size.
const row=[...levels,...p.studies.filter(study=>!placed.has(study.id)).map((study,i)=>[study.id,40,i%2?14:44])];
let x=0;
const pieces=row.map(([id,height,top])=>{
 const study=p.studies.find(item=>item.id===id),width=+(height*study.width/study.height).toFixed(3),left=+x.toFixed(3);x+=width;if(id===perch)birdsLeft=left+3;
 const small=study.src.replace(/\.[^.]+$/,'-thumb.webp'),large=study.src.replace(/\.[^.]+$/,'-thumb-2x.webp'),ratio=study.width/study.height;
 return `<li class="drift-piece" style="--x:${left};--y:${top};--w:${width};--h:${height}"><button type="button" data-study-id="${t(id)}" aria-label="Open ${t(study.title)}, ${t((study.medium||'artwork').toLowerCase())}"><img src="${t(large)}" srcset="${t(small)} ${Math.round(360*ratio)}w, ${t(large)} ${Math.round(720*ratio)}w" sizes="${(width*.85).toFixed(1)}vh" alt="${t(study.alt)}" width="${study.width}" height="${study.height}" decoding="async" draggable="false"></button></li>`;
}).join('');
await mkdir(`${root}site/art`,{recursive:true});
await writeFile(`${root}site/art/index.html`,`<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Art — Emily Dong</title><meta name="description" content="Art, illustration, and creative explorations by Emily Dong."><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/style.css?v=6"><script src="/content.js" defer></script><script src="/shared.js" defer></script>${themeLink}<link rel="stylesheet" href="/playground.css"><link rel="preload" as="image" href="/assets/playground/sky.webp" type="image/webp"><script src="/playground.js" defer></script></head><body id="top" class="playground-page"><a class="skip" href="#main">Skip to content</a>${headerFor('art')}<div class="play-page"><main id="main"><div class="play-frame"><div class="play-sky"><img src="/assets/playground/sky.webp" width="2000" height="1400" alt="Emily’s painting of soft white clouds in a pale blue sky"></div><h1 class="visually-hidden">${t(p.tagline)}</h1><section class="drift" style="--total:${x.toFixed(3)}" aria-label="Artwork"><canvas class="drift-birds" style="--x:${birdsLeft.toFixed(3)}" aria-hidden="true"></canvas><ul class="drift-row">${pieces}</ul></section></div></main>${footer}</div><dialog class="art-view" aria-labelledby="art-view-title"><button type="button" class="art-view-close" aria-label="Close artwork"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button><figure><img alt=""><figcaption><span id="art-view-title"></span><span class="art-view-medium"></span></figcaption></figure></dialog></body></html>\n`);
// The page used to be called Playground. Vercel forwards the old address (see vercel.json); this page does it anywhere else.
await mkdir(`${root}site/playground`,{recursive:true});
await writeFile(`${root}site/playground/index.html`,`<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Art — Emily Dong</title><meta name="robots" content="noindex"><link rel="canonical" href="/art/"><meta http-equiv="refresh" content="0;url=/art/"></head><body><p><a href="/art/">Go to the Art page</a></p></body></html>`);
console.log(`Built the Art row with ${row.length} artworks.`);
