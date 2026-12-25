// The picnic on the About page: three polaroids (campus involvements), a book (the photo flipbook) and painted pieces.
// Every x, y, w, h below is a spot on Emily's 2000x1500 drawing. `phone` is [x, y, width] on the 1000x1700 upright layout.
const STAGE={x:80,y:60};
const PIECES=[
 {name:'star1',x:266,y:253,w:80,h:76,height:'low',phone:[215,20,95]},
 {name:'acorn',x:393,y:256,w:123,h:133,height:'tall',phone:[20,30,170]},
 {name:'ginkgo1',x:228,y:378,w:216,h:204,height:'flat',phone:[-40,330,230]},
 {name:'ginkgo2',x:384,y:503,w:132,h:135,height:'flat',phone:[40,590,150]},
 {name:'persimmon',x:1232,y:179,w:163,h:135,height:'tall',phone:[640,0,190]},
 {name:'apple',x:1389,y:238,w:148,h:136,height:'tall',phone:[815,100,170]},
 {name:'slice',x:1518,y:299,w:99,h:84,height:'low',phone:[870,270,120]},
 {name:'star2',x:1424,y:392,w:81,h:80,height:'low',phone:[870,540,95]},
 {name:'leaves',x:333,y:1072,w:344,h:277,height:'flat',phone:[-28,1430,330]},
 {name:'leaf2',x:689,y:1133,w:68,h:163,height:'flat',phone:[277,1520,80]},
 {name:'star3',x:791,y:1242,w:96,h:90,height:'low',phone:[70,1245,100]},
 {name:'ginkgo3',x:1480,y:862,w:193,h:322,height:'flat',phone:[775,1330,205]},
 {name:'leaf3',x:1665,y:883,w:121,h:111,height:'flat',phone:[680,1580,135]}
];
// Back to front. `paper` is the frame's own size and tilt inside its picture; `photo` is the picture area as
// percentages of the paper (left, top, right, bottom) and `clip` its hand-drawn outline.
const POLAROIDS=[
 {id:'mae-magazine',x:777,y:605,w:258,h:276,paper:{w:248.7,h:255.6,tilt:-3.27},photo:[8.19,6.81,93.27,70.96],clip:[[92.59,6.29],[10.81,8.92],[7.55,71.14],[92.38,69.43]],wide:true},
 {id:'atlas-digital',x:517,y:456,w:366,h:332,paper:{w:248.8,h:243.9,tilt:-27.41},photo:[7.89,7.01,94.11,73.0],clip:[[92.93,6.5],[10.98,11.29],[7.67,71.94],[92.17,70.73]]},
 {id:'michigan-daily',x:664,y:761,w:318,h:316,paper:{w:238.4,h:243.5,tilt:13.72},photo:[7.0,7.01,94.71,73.3],clip:[[9.12,10.21],[7.89,72.12],[93.59,71.62],[92.88,6.91]],logo:'/assets/picnic/michigan-daily-logo.webp'}
];
// On phones the three polaroids keep the arrangement they were drawn in, enlarged as one group.
const GROUP={x:547,y:457,scale:1.35,left:158,top:815};
const phoneSpot=p=>[(p.x-GROUP.x)*GROUP.scale+GROUP.left,(p.y-GROUP.y)*GROUP.scale+GROUP.top,p.w*GROUP.scale].map(value=>+value.toFixed(1));

export function picnic({involvements,flipbook,text,url}){
 const pieces=PIECES.map(({name,x,y,w,h,height,phone})=>`<img class="picnic-item is-${height}" src="/assets/picnic/${name}.webp" alt="" width="${w}" height="${h}" loading="lazy" decoding="async" style="--x:${x-STAGE.x};--y:${y-STAGE.y};--w:${w};--mx:${phone[0]};--my:${phone[1]};--mw:${phone[2]}">`).join('');
 const shown=POLAROIDS.map(spot=>({spot,item:involvements.find(item=>item.id===spot.id)})).filter(({item})=>item);
 const cards=shown.map(({spot:p,item})=>{
  const [mx,my,mw]=phoneSpot(p),[left,top,right,bottom]=p.photo,base=`/assets/picnic/${p.id}`;
  const team=item.hoverImage?`<span class="polaroid-team" style="clip-path:polygon(${p.clip.map(([x,y])=>`${x}% ${y}%`).join(',')})"><img src="${url(item.hoverImage.src)}" alt="" loading="lazy" decoding="async" style="left:${left}%;top:${top}%;width:${+(right-left).toFixed(2)}%;height:${+(bottom-top).toFixed(2)}%"></span>`:'';
  return `<button type="button" class="polaroid" data-involvement="${p.id}" data-tilt="${p.paper.tilt}" aria-label="${text(item.organization)}" aria-haspopup="dialog" style="--x:${p.x-STAGE.x};--y:${p.y-STAGE.y};--w:${p.w};--h:${p.h};--mx:${mx};--my:${my};--mw:${mw}"><span class="polaroid-card" style="--w:${p.w};--h:${p.h};--pw:${p.paper.w};--ph:${p.paper.h};--tilt:${p.paper.tilt}deg"><img class="polaroid-rest" src="${base}.webp" alt="" loading="lazy" decoding="async"><img class="polaroid-raised" src="${base}-raised.webp" alt="" loading="lazy" decoding="async"><span class="polaroid-paper"><span class="polaroid-logo${p.wide?' is-wide':''}" style="inset:${top}% ${+(100-right).toFixed(2)}% ${+(100-bottom).toFixed(2)}% ${left}%"><img src="${p.logo||url(item.image.src)}" alt="" loading="lazy" decoding="async"></span>${team}</span></span></button>`;
 }).join('');
 const details=shown.map(({item})=>`<template data-for="${text(item.id)}"><h3>${item.url?`<a href="${url(item.url)}">${text(item.organization)}</a>`:text(item.organization)}</h3><ul>${item.roles.map(role=>`<li>${text(role.title)}${role.dates?` <span>· ${text(role.dates)}</span>`:''}</li>`).join('')}</ul><p>${text(item.description)}</p></template>`).join('');
 return `<section id="picnic" class="picnic" aria-labelledby="picnic-heading"><h2 id="picnic-heading" class="visually-hidden">Campus involvements and life journal</h2><p class="picnic-hint">Pick up a photo, or open the book.</p><div class="picnic-stage"><picture class="picnic-cloth"><source media="(max-width:700px)" srcset="/assets/picnic/blanket-tall.webp" width="1050" height="1320"><img src="/assets/picnic/blanket.webp" alt="" width="1320" height="1050" decoding="async"></picture>${pieces}<button type="button" class="picnic-book" aria-haspopup="dialog" aria-label="Open My Life, a book of photos"><img src="/assets/picnic/book.webp" alt="" width="477" height="652" decoding="async"></button><img class="polaroid-shadows" src="/assets/picnic/polaroid-shadows.webp" alt="" loading="lazy" decoding="async">${cards}</div>${details}<dialog class="picnic-view" aria-label="Opened from the picnic blanket"><div class="picnic-veil"></div><div class="book-area" hidden>${flipbook}</div><div class="card-area" hidden><div class="card-slot"></div><div class="card-text"></div></div><button type="button" class="picnic-close">Put it back</button></dialog></section>`;
}
