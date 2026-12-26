// The picnic on the About page: three polaroids (campus involvements), a book (the photo flipbook) and painted pieces.
// Every x, y, w, h below is a spot on Emily's 2000x1500 drawing. `phone` is [x, y, width] on the 1000x1700 upright layout.
const STAGE={x:80,y:60};
// `falls` marks the single leaves that drop from behind the autumn painting on scroll (site/picnic-leaves.js).
const PIECES=[
 {name:'star1',x:266,y:253,w:80,h:76,height:'low',phone:[215,20,95]},
 {name:'acorn',x:393,y:256,w:123,h:133,height:'tall',phone:[20,30,170]},
 {name:'ginkgo1',x:228,y:378,w:216,h:204,height:'flat',phone:[-40,330,230],falls:true},
 {name:'ginkgo2',x:384,y:503,w:132,h:135,height:'flat',phone:[40,590,150],falls:true},
 {name:'persimmon',x:1232,y:179,w:163,h:135,height:'tall',phone:[640,0,190]},
 {name:'apple',x:1389,y:238,w:148,h:136,height:'tall',phone:[815,100,170]},
 {name:'slice',x:1518,y:299,w:99,h:84,height:'low',phone:[870,270,120]},
 {name:'star2',x:1424,y:392,w:81,h:80,height:'low',phone:[870,540,95]},
 {name:'leaves',x:333,y:1072,w:344,h:277,height:'flat',phone:[-28,1430,330]},
 {name:'leaf2',x:689,y:1133,w:68,h:163,height:'flat',phone:[277,1520,80],falls:true},
 {name:'star3',x:791,y:1242,w:96,h:90,height:'low',phone:[70,1245,100]},
 {name:'ginkgo3',x:1480,y:862,w:193,h:322,height:'flat',phone:[775,1330,205]},
 {name:'leaf3',x:1665,y:883,w:121,h:111,height:'flat',phone:[680,1580,135],falls:true}
];
// Loose leaves and stars on the white either side of the blanket, on wide screens only. Same drawings, turned:
// x and y are the middle of the piece on the 1840x1400 stage. `far` ones need more room.
const LOOSE=[
 {name:'ginkgo2',x:-50,y:345,w:132,h:135,turn:-35},
 {name:'leaf3',x:-235,y:215,w:115,h:105,turn:150,far:true},
 {name:'leaf2',x:35,y:790,w:65,h:155,turn:62},
 {name:'ginkgo1',x:-215,y:665,w:184,h:173,turn:62,far:true},
 {name:'leaf3',x:-20,y:1190,w:121,h:111,turn:35},
 {name:'ginkgo1',x:1900,y:300,w:184,h:173,turn:112},
 {name:'star1',x:1815,y:585,w:68,h:65,turn:-10},
 {name:'ginkgo2',x:2065,y:765,w:125,h:128,turn:25,far:true},
 {name:'leaf2',x:1850,y:1130,w:68,h:163,turn:78}
];
// Back to front. `paper` is the frame's own size and tilt inside its picture; `photo` is the picture area as
// percentages of the paper (left, top, right, bottom).
const POLAROIDS=[
 {id:'mae-magazine',x:777,y:606,w:258,h:268,paper:{w:248.3,h:250.4,tilt:-3.27},photo:[7.56,6.96,93.26,72.42],wide:true},
 {id:'atlas-digital',x:517,y:456,w:366,h:332,paper:{w:248.8,h:243.9,tilt:-27.41},photo:[7.89,7.01,94.11,73.0]},
 {id:'michigan-daily',x:664,y:766,w:318,h:306,paper:{w:238.4,h:243.5,tilt:13.72},photo:[7.0,7.01,94.71,73.3],logo:'/assets/picnic/michigan-daily-logo.webp'}
];
// On phones the three polaroids keep the arrangement they were drawn in, enlarged as one group.
const GROUP={x:547,y:457,scale:1.35,left:158,top:815};
const phoneSpot=p=>[(p.x-GROUP.x)*GROUP.scale+GROUP.left,(p.y-GROUP.y)*GROUP.scale+GROUP.top,p.w*GROUP.scale].map(value=>+value.toFixed(1));

export function picnic({involvements,flipbook,text,url}){
 // A leaf's shadow stays on the wrapper, so it keeps falling to the lower right while the leaf inside turns.
 const picture=(name,w,h,attrs='')=>`<img${attrs} src="/assets/picnic/${name}.webp" alt="" width="${w}" height="${h}" loading="lazy" decoding="async"`;
 const pieces=PIECES.map(({name,x,y,w,h,height,phone,falls})=>{
  const spot=` style="--x:${x-STAGE.x};--y:${y-STAGE.y};--w:${w};--mx:${phone[0]};--my:${phone[1]};--mw:${phone[2]}"`;
  return falls?`<span class="picnic-item is-${height} picnic-falls"${spot}>${picture(name,w,h)}></span>`:`${picture(name,w,h,` class="picnic-item is-${height}"`)}${spot}>`;
 }).join('');
 const loose=LOOSE.map(({name,x,y,w,h,turn,far})=>{
  const star=name.startsWith('star');
  return `<span class="picnic-item picnic-loose is-${star?'low':'flat picnic-falls'}${far?' is-far':''}" style="--x:${x-w/2};--y:${y-h/2};--w:${w};--turn:${turn}deg">${picture(name,w,h)}></span>`;
 }).join('');
 const shown=POLAROIDS.map(spot=>({spot,item:involvements.find(item=>item.id===spot.id)})).filter(({item})=>item);
 const cards=shown.map(({spot:p,item})=>{
  const [mx,my,mw]=phoneSpot(p),[left,top,right,bottom]=p.photo,base=`/assets/picnic/${p.id}`;
  return `<button type="button" class="polaroid" data-involvement="${p.id}" data-tilt="${p.paper.tilt}" aria-label="${text(item.organization)}" aria-haspopup="dialog" style="--x:${p.x-STAGE.x};--y:${p.y-STAGE.y};--w:${p.w};--h:${p.h};--mx:${mx};--my:${my};--mw:${mw}"><span class="polaroid-card" style="--w:${p.w};--h:${p.h};--pw:${p.paper.w};--ph:${p.paper.h};--tilt:${p.paper.tilt}deg"><span class="glow" style="--shape:url(${base}-glow.webp)"></span><img class="polaroid-rest" src="${base}.webp" alt="" loading="lazy" decoding="async"><img class="polaroid-raised" src="${base}-raised.webp" alt="" loading="lazy" decoding="async"><span class="polaroid-paper"><span class="polaroid-logo${p.wide?' is-wide':''}" style="inset:${top}% ${+(100-right).toFixed(2)}% ${+(100-bottom).toFixed(2)}% ${left}%"><img src="${p.logo||url(item.image.src)}" alt="" loading="lazy" decoding="async"></span></span></span></button>`;
 }).join('');
 const details=shown.map(({item})=>`<template data-for="${text(item.id)}"><h3>${item.url?`<a href="${url(item.url)}">${text(item.organization)}</a>`:text(item.organization)}</h3><ul>${item.roles.map(role=>`<li>${text(role.title)}${role.dates?` <span>· ${text(role.dates)}</span>`:''}</li>`).join('')}</ul><p>${text(item.description)}</p></template>`).join('');
 return `<section id="picnic" class="picnic" aria-labelledby="picnic-heading"><h2 id="picnic-heading" class="visually-hidden">Campus involvements and life journal</h2><div class="picnic-stage"><picture class="picnic-cloth"><source media="(max-width:700px)" srcset="/assets/picnic/blanket-tall.webp" width="1050" height="1320"><img src="/assets/picnic/blanket.webp" alt="" width="1320" height="1050" decoding="async"></picture>${loose}${pieces}<button type="button" class="picnic-book" aria-haspopup="dialog" aria-label="Open My Life, a book of photos"><img class="book-shadow" src="/assets/picnic/book.webp" alt="" width="477" height="652" decoding="async"><span class="glow" style="--shape:url(/assets/picnic/book-glow.webp)"></span><img class="book-closed" src="/assets/picnic/book.webp" alt="" width="477" height="652" decoding="async"></button><img class="polaroid-shadows" src="/assets/picnic/polaroid-shadows.webp" alt="" loading="lazy" decoding="async">${cards}</div>${details}<dialog class="picnic-view" aria-label="Opened from the picnic blanket"><div class="picnic-veil"></div><div class="book-area" hidden>${flipbook}</div><div class="card-area" hidden><div class="card-slot"></div><div class="card-text"></div></div><button type="button" class="picnic-close" aria-label="Close and put it back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button></dialog></section>`;
}
