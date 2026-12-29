// The picnic on the About page: pick up a polaroid to read about it, or open the book to turn its pages.
(()=>{
 const root=document.querySelector('.picnic');if(!root)return;
 const view=root.querySelector('.picnic-view'),close=view.querySelector('.picnic-close');
 const book=root.querySelector('.picnic-book'),bookArea=view.querySelector('.book-area'),cardArea=view.querySelector('.card-area');
 const slot=view.querySelector('.card-slot'),copy=view.querySelector('.card-text'),frame=view.querySelector('.journal-frame'),turned=frame.querySelector('.journal-stack-left');
 const still=matchMedia('(prefers-reduced-motion: reduce)'),phone=matchMedia('(max-width: 767px)');
 let shut=null,busy=false;
 // Where the cover's four corners sit inside the drawn book (as shares of its width and height).
 const COVER=[[47/477,54/652],[355/477,6/652],[471/477,525/652],[139/477,586/652]];
 const smooth=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 const run=(ms,draw,ease=smooth)=>new Promise(done=>{if(still.matches)ms=1;const t0=performance.now();(function f(now){const t=Math.min(1,Math.max(0,(now-t0)/ms));draw(ease(t));t<1?requestAnimationFrame(f):done();})(t0);});
 // The perspective matrix that lays a w×h rectangle onto four corners.
 function lay(w,h,[a,b,c,d]){
  const sx=a[0]-b[0]+c[0]-d[0],sy=a[1]-b[1]+c[1]-d[1],x1=b[0]-c[0],x2=d[0]-c[0],y1=b[1]-c[1],y2=d[1]-c[1],D=x1*y2-x2*y1;
  const g=(sx*y2-x2*sy)/D,k=(x1*sy-sx*y1)/D;
  return `matrix3d(${(b[0]-a[0]+g*b[0])/w},${(b[1]-a[1]+g*b[1])/w},0,${g/w},${(d[0]-a[0]+k*d[0])/h},${(d[1]-a[1]+k*d[1])/h},0,${k/h},0,0,1,0,${a[0]},${a[1]},0,1)`;
 }
 const mix=(p,q,t)=>p.map((v,i)=>[v[0]+(q[i][0]-v[0])*t,v[1]+(q[i][1]-v[1])*t]);
 // The reverse: the flat w×h rectangle as seen from the four corners, so the whole drawn book can ride on its cover.
 function unlay(w,h,q){
  const [a,b,,d,e,f,,g,,,,,x,y]=lay(w,h,q).slice(9,-1).split(',').map(Number),[A,B,C,D,E,F,G,H,I]=[a,e,x,b,f,y,d,g,1];
  const m=[E*I-F*H,C*H-B*I,B*F-C*E,F*G-D*I,A*I-C*G,C*D-A*F,D*H-E*G,B*G-A*H,A*E-B*D].map(v=>v/(A*E-B*D));
  return `matrix3d(${m[0]},${m[3]},0,${m[6]},${m[1]},${m[4]},0,${m[7]},0,0,1,0,${m[2]},${m[5]},0,1)`;
 }
 const coverArt=new Image();
 function bookCorners(){const r=book.getBoundingClientRect();return COVER.map(([x,y])=>[r.left+x*r.width,r.top+y*r.height]);}
 // The closed cover lies exactly on the right half of the open leather case.
 function coverCorners(){
  const r=frame.querySelector('.book-board.is-right').getBoundingClientRect();
  return[[r.left,r.top],[r.right,r.top],[r.right,r.bottom],[r.left,r.bottom]];
 }
 function show(area){
  bookArea.hidden=area!==bookArea;cardArea.hidden=area!==cardArea;area.append(close);
  // Keep the page from shifting sideways when its scrollbar goes away.
  const root=document.documentElement;root.style.paddingRight=innerWidth-root.clientWidth+'px';root.style.overflow='hidden';
  view.showModal();void view.offsetWidth;view.classList.add('is-on');
 }
 function done(from){view.classList.remove('is-on','is-open');view.close();const root=document.documentElement;root.style.overflow=root.style.paddingRight='';from.removeAttribute('data-out');from.focus({preventScroll:true});}
 function cover(){
  const fly=document.createElement('div'),body=document.createElement('div'),c=coverCorners(),w=c[1][0]-c[0][0],h=c[3][1]-c[0][1];
  fly.className='fly';body.className='fly is-body';for(const el of[fly,body]){el.style.width=w+'px';el.style.height=h+'px';}
  const drawn=book.querySelector('.book-closed').cloneNode(),r=book.getBoundingClientRect(),front=document.createElement('i'),back=document.createElement('i');
  drawn.style.cssText=`width:${r.width}px;height:${r.height}px;filter:${getComputedStyle(book).filter};transform:${unlay(w,h,COVER.map(([x,y])=>[x*r.width,y*r.height]))}`;
  back.className='back book-board is-left';front.append(coverArt);fly.append(front,back);body.append(drawn);view.append(body,fly);
  // The thick spine and page edges draw in behind the leather case, instead of vanishing.
  const settle=t=>{body.style.transformOrigin='100% 0';body.style.zIndex=4;body.style.opacity=t<1?1:0;
   body.style.transform=`translate(${c[0][0]}px,${c[0][1]}px) scale(${1-.2*t},${1-.16*t})`;};
  return{parts:[fly,body],
   // t runs from the drawn book on the blanket (0) to the flat closed cover (1).
   move:(from,t)=>{fly.style.transformOrigin=body.style.transformOrigin='0 0';fly.style.transform=body.style.transform=lay(w,h,mix(from,c,t));back.style.visibility='hidden';
    front.style.opacity=Math.min(1,t/.45);body.style.opacity=1;body.style.zIndex=9;},
   // Swing on the spine, in the flipbook's own perspective. Once past upright it lies under the pages.
   // The drawn thickness settles into the leather case while the cover lifts.
   swing:t=>{fly.style.transformOrigin='0 50%';fly.style.transform=`translate(${c[0][0]}px,${c[0][1]}px) perspective(1600px) rotateY(${-180*t}deg)`;
    settle(Math.min(1,t/.3));front.style.opacity=1;back.style.visibility='';fly.style.zIndex=t>.5?1:10;}};
 }
 // Loose leaves that flip over in quick succession and end on the open spread. Each one is a pair of facing photo halves.
 function riffle(count){
  const last=+frame.dataset.journalIndex||0,scene=frame.querySelector('.journal-scene'),leaves=[],rest=phone.matches?0:10;
  for(let i=0;i<count;i++){
   const leaf=document.createElement('div');leaf.className='book-leaf is-forward';
   const face=(side,value,sharp)=>{const el=document.createElement('div'),image=new Image(),shade=document.createElement('span');el.className=`journal-face journal-${side}`;image.className='journal-image';image.alt='';shade.className='journal-turn-shade';
    image.src=sharp?SPREADS[value]:SPREADS[value].replace('.webp','-preview.webp');image.style.objectPosition=SPREAD_FOCAL_POINTS[value];el.append(image,shade);leaf.append(el);return{image,shade};};
   const faces=[face('front',Math.max(0,last-count+i)),face('back',last-count+1+i,i===count-1)];
   scene.append(leaf);leaves.push({leaf,faces,start:330+i*95+i*i*4,length:400+i*30});
  }
  const end=Math.max(750,...leaves.map(l=>l.start+l.length));
  return{end,
   ready:Promise.all(leaves.flatMap(l=>l.faces.map(({image})=>image.decode().catch(()=>{})))),
   draw:ms=>leaves.forEach(({leaf,faces,start,length},i)=>{
    const t=smooth(Math.min(1,Math.max(0,(ms-start)/length))),z=(count-i)*(1-t)+(i+1)*t;
    leaf.style.transform=`translateZ(${z*.7}px) rotateY(${-rest-(180-2*rest)*t}deg)`;
    if(phone.matches)leaf.style.opacity=t>.5?0:1;
    faces.forEach(({shade})=>{shade.style.opacity=Math.sin(t*Math.PI)*.3;});
   }),
   remove:()=>leaves.forEach(({leaf})=>leaf.remove())};
 }
 // The pages already turned gather on the left as the leaves land there.
 const gather=(ms,end)=>{turned.style.opacity=Math.min(1,Math.max(0,(ms-end*.7)/(end*.3)));};
 const wait=(promise,ms)=>Promise.race([promise,new Promise(resolve=>setTimeout(resolve,ms))]);
 async function openBook(){
  if(busy)return;busy=true;if(!coverArt.src)coverArt.src='/assets/picnic/cover.webp';await wait(coverArt.decode().catch(()=>{}),1500);
  const from=bookCorners();frame.dispatchEvent(new Event('journal-middle'));
  bookArea.classList.remove('is-half','is-shown');show(bookArea);
  const c=cover(),pages=riffle(still.matches?0:5);pages.draw(0);c.move(from,0);book.setAttribute('data-out','');
  await run(650,t=>c.move(from,t));await wait(pages.ready,1500);
  bookArea.classList.add('is-half');
  await run(pages.end,t=>{const ms=t*pages.end;c.swing(smooth(Math.min(1,ms/750)));pages.draw(ms);gather(ms,pages.end);},t=>t);
  bookArea.classList.replace('is-half','is-shown');pages.remove();turned.style.opacity='';c.parts.forEach(el=>el.remove());
  view.classList.add('is-open');frame.focus({preventScroll:true});
  busy=false;
  shut=async()=>{
   if(busy||frame.getAttribute('aria-busy')==='true')return;busy=true;shut=null;view.classList.remove('is-open');
   const b=cover(),leaves=riffle(still.matches?0:Math.max(1,Math.min(3,+frame.dataset.journalIndex||0)));
   b.swing(1);leaves.draw(leaves.end);await wait(leaves.ready,600);
   bookArea.classList.replace('is-shown','is-half');
   await run(leaves.end*.8,t=>{const ms=(1-t)*leaves.end;b.swing(smooth(Math.min(1,ms/750)));leaves.draw(ms);gather(ms,leaves.end);},t=>t);
   bookArea.classList.remove('is-half');leaves.remove();turned.style.opacity='';view.classList.remove('is-on');
   const to=bookCorners();await run(600,t=>b.move(to,1-t));
   // The polaroid that overlaps the book fades back in over it.
   book.removeAttribute('data-out');await run(140,t=>b.parts.forEach(el=>{el.style.opacity=1-t;}));
   done(book);b.parts.forEach(el=>el.remove());busy=false;
  };
 }
 async function openCard(card){
  if(busy)return;busy=true;// Only the picture comes forward, lifted out of its frame. The polaroid stays on the blanket.
  const photo=card.querySelector('.polaroid-logo'),big=photo.cloneNode(true);
  copy.innerHTML=root.querySelector(`template[data-for="${card.dataset.involvement}"]`).innerHTML;slot.replaceChildren(big);
  big.className=photo.className.replace('polaroid-logo','card-photo');big.removeAttribute('style');big.dataset.organization=card.dataset.involvement;
  slot.style.aspectRatio=photo.offsetWidth+'/'+photo.offsetHeight;const angle=+card.dataset.tilt;
  const centre=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];};
  show(cardArea);cardArea.scrollTop=0;
  const pose=t=>{const a=centre(photo),b=centre(slot),s=photo.offsetWidth*card.getBoundingClientRect().width/card.offsetWidth/big.offsetWidth,k=1-t;
   big.style.transform=`translate(${(a[0]-b[0])*k}px,${(a[1]-b[1])*k}px) rotate(${angle*k}deg) scale(${1+(s-1)*k})`;big.style.opacity=String(Math.min(1,t*6));};
  pose(0);
  await run(550,pose);view.classList.add('is-open');close.focus({preventScroll:true});busy=false;
  shut=async()=>{if(busy)return;busy=true;shut=null;view.classList.remove('is-open','is-on');await run(450,t=>pose(1-t));done(card);slot.replaceChildren();busy=false;};
 }
 // Have the cover ready before the first click.
 addEventListener('load',()=>{coverArt.src='/assets/picnic/cover.webp';coverArt.alt='';},{once:true});
 book.addEventListener('click',openBook);
 root.querySelectorAll('.polaroid').forEach(card=>card.addEventListener('click',()=>openCard(card)));
 close.addEventListener('click',()=>shut?.());
 view.addEventListener('cancel',event=>{event.preventDefault();shut?.();});
 view.addEventListener('click',event=>{if(event.target.matches('.picnic-veil,.book-area,.card-area,.journal-orbit'))shut?.();});
})();
