// The picnic on the About page: pick up a polaroid to read about it, or open the book to turn its pages.
(()=>{
 const root=document.querySelector('.picnic');if(!root)return;
 const view=root.querySelector('.picnic-view'),close=view.querySelector('.picnic-close');
 const book=root.querySelector('.picnic-book'),bookArea=view.querySelector('.book-area'),cardArea=view.querySelector('.card-area');
 const slot=view.querySelector('.card-slot'),copy=view.querySelector('.card-text'),frame=view.querySelector('.journal-frame');
 const still=matchMedia('(prefers-reduced-motion: reduce)'),phone=matchMedia('(max-width: 767px)');
 let shut=null,busy=false;
 // Where the cover's four corners sit inside the drawn book (as shares of its width and height).
 const COVER=[[47/477,54/652],[355/477,6/652],[471/477,525/652],[139/477,586/652]];
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 const run=(ms,draw)=>new Promise(done=>{if(still.matches)ms=1;const t0=performance.now();(function f(now){const t=Math.min(1,Math.max(0,(now-t0)/ms));draw(ease(t));t<1?requestAnimationFrame(f):done();})(t0);});
 const nap=ms=>new Promise(r=>setTimeout(r,still.matches?0:ms));
 // The perspective matrix that lays a w×h rectangle onto four corners.
 function lay(w,h,[a,b,c,d]){
  const sx=a[0]-b[0]+c[0]-d[0],sy=a[1]-b[1]+c[1]-d[1],x1=b[0]-c[0],x2=d[0]-c[0],y1=b[1]-c[1],y2=d[1]-c[1],D=x1*y2-x2*y1;
  const g=(sx*y2-x2*sy)/D,k=(x1*sy-sx*y1)/D;
  return `matrix3d(${(b[0]-a[0]+g*b[0])/w},${(b[1]-a[1]+g*b[1])/w},0,${g/w},${(d[0]-a[0]+k*d[0])/h},${(d[1]-a[1]+k*d[1])/h},0,${k/h},0,0,1,0,${a[0]},${a[1]},0,1)`;
 }
 const mix=(p,q,t)=>p.map((v,i)=>[v[0]+(q[i][0]-v[0])*t,v[1]+(q[i][1]-v[1])*t]);
 function bookCorners(){const r=book.getBoundingClientRect();return COVER.map(([x,y])=>[r.left+x*r.width,r.top+y*r.height]);}
 function pageCorners(){const r=frame.getBoundingClientRect(),l=phone.matches?r.left:r.left+r.width/2;return[[l,r.top],[r.right,r.top],[r.right,r.bottom],[l,r.bottom]];}
 function show(area){bookArea.hidden=area!==bookArea;cardArea.hidden=area!==cardArea;view.showModal();document.documentElement.style.overflow='hidden';void view.offsetWidth;view.classList.add('is-on');}
 function done(from){view.classList.remove('is-on','is-open');view.close();document.documentElement.style.overflow='';from.removeAttribute('data-out');from.focus({preventScroll:true});}
 function cover(){
  const fly=document.createElement('div');fly.className='fly';
  const c=pageCorners(),w=c[1][0]-c[0][0],h=c[3][1]-c[0][1];fly.style.width=w+'px';fly.style.height=h+'px';
  const left=frame.querySelector('.journal-spread .journal-left img');
  fly.innerHTML='<i><img src="/assets/picnic/cover.webp" alt=""></i><i class="back"><img alt=""></i>';
  const back=fly.querySelector('.back');
  if(phone.matches)back.style.background='#f4f1ea';else if(left.src){back.lastChild.src=left.src;back.lastChild.style.objectPosition=left.style.objectPosition;}
  view.append(fly);
  return{fly,w,h,flat:c,
   move:q=>{fly.style.transform=lay(w,h,q);},
   // Swing the cover on its left edge. The perspective matches the flipbook's own.
   swing:t=>{fly.style.transform=`translate(${c[0][0]}px,${c[0][1]}px) perspective(1600px) rotateY(${-180*t}deg)`;fly.style.transformOrigin='0 50%';if(phone.matches)fly.style.opacity=String(1-Math.max(0,t*2-1));}};
 }
 async function openBook(){
  if(busy)return;busy=true;const from=bookCorners();
  bookArea.classList.remove('is-half','is-shown');show(bookArea);
  const c=cover();c.move(from);book.setAttribute('data-out','');
  await run(750,t=>c.move(mix(from,c.flat,t)));
  if(!phone.matches)bookArea.classList.add('is-half');else bookArea.classList.add('is-shown');
  await nap(200);await run(800,c.swing);
  bookArea.classList.remove('is-half');bookArea.classList.add('is-shown');
  await nap(60);c.fly.remove();view.classList.add('is-open');frame.focus({preventScroll:true});busy=false;
  shut=async()=>{
   if(busy)return;busy=true;shut=null;view.classList.remove('is-open');
   const b=cover();b.swing(1);if(!phone.matches){bookArea.classList.replace('is-shown','is-half');}
   await run(650,t=>b.swing(1-t));b.fly.style.transformOrigin='0 0';b.fly.style.opacity='';
   bookArea.classList.remove('is-half','is-shown');view.classList.remove('is-on');
   const to=bookCorners();await run(600,t=>b.move(mix(b.flat,to,t)));
   b.fly.remove();done(book);busy=false;
  };
 }
 async function openCard(card){
  if(busy)return;busy=true;const face=card.querySelector('.polaroid-card'),big=face.cloneNode(true);
  copy.innerHTML=root.querySelector(`template[data-for="${card.dataset.involvement}"]`).innerHTML;slot.replaceChildren(big);
  big.classList.add('is-raised');const angle=+card.dataset.tilt;
  const centre=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];};
  show(cardArea);cardArea.scrollTop=0;
  const pose=t=>{const a=centre(card),b=centre(slot),s=card.getBoundingClientRect().width/big.offsetWidth,k=1-t;
   big.style.transform=`translate(${(a[0]-b[0])*k}px,${(a[1]-b[1])*k}px) rotate(${(-3-angle)*t}deg) scale(${1+(s-1)*k})`;};
  pose(0);card.setAttribute('data-out','');
  await run(550,pose);view.classList.add('is-open');close.focus({preventScroll:true});busy=false;
  shut=async()=>{if(busy)return;busy=true;shut=null;view.classList.remove('is-open','is-on');await run(450,t=>pose(1-t));done(card);slot.replaceChildren();busy=false;};
 }
 // Have the cover ready before the first click.
 addEventListener('load',()=>{new Image().src='/assets/picnic/cover.webp';},{once:true});
 book.addEventListener('click',openBook);
 root.querySelectorAll('.polaroid').forEach(card=>card.addEventListener('click',()=>openCard(card)));
 close.addEventListener('click',()=>shut?.());
 view.addEventListener('cancel',event=>{event.preventDefault();shut?.();});
 view.addEventListener('click',event=>{if(event.target.matches('.picnic-veil,.book-area,.card-area,.journal-orbit'))shut?.();});
})();
