// Animates the painted hero layers with WebGL: wind through the leaves and grass,
// a slow swing, a breathing cat and a few drifting leaves.
// The still image underneath stays visible if any of this cannot run.
(() => {
 const hero=document.querySelector('.scene-hero'),L=window.HERO_LAYOUT;
 if(!hero||!L)return;
 // Tune the feel here. Sizes are in artwork units (2000 across).
 const MOTION={swing:24,swingSpeed:1.1,wind:1,leaves:6,motes:14};
 const canvas=hero.querySelector('.hero-canvas'),button=hero.querySelector('.hero-motion');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const NAMES=['ground','shadow','meadow','rope','seat','cat','tail','front','canopyBack','canopyFront','leaves'];
 let gl,program,U,textures,failed=false,loading=false,ready=false;
 let onScreen=true,paused=false,frame=0,last=0,time=0,view;

 const VERTEX=`attribute vec4 a;uniform vec4 view;varying vec2 uv;
void main(){uv=a.zw;gl_Position=vec4((a.x-view.x)*view.z*2.-1.,1.-(a.y-view.y)*view.w*2.,0.,1.);}`;
 // wind = sway size, flutter size, shimmer, phase. bend curves a sprite toward its lower end.
 const FRAGMENT=`precision highp float;varying vec2 uv;uniform sampler2D map;uniform vec2 art;uniform vec4 wind;uniform float t,bend,alpha;
void main(){vec2 p=uv*art;float k=t+wind.w;
vec2 d=wind.x*vec2(sin(p.x*.006+p.y*.004-k*1.1)+.6*sin(p.x*.011-p.y*.009-k*1.7+1.3),.45*sin(p.x*.008-p.y*.005-k*1.3+.7));
d+=wind.y*vec2(sin(p.x*.085+p.y*.055-k*3.1)+sin(p.y*.1-p.x*.045-k*2.3),.7*sin(p.x*.07-p.y*.09-k*2.7));
vec2 edge=smoothstep(vec2(0.),vec2(.02),uv)*smoothstep(vec2(0.),vec2(.02),1.-uv);d*=edge.x*edge.y; // no smearing at the artwork's edge
vec2 q=uv+d/art;q.x-=bend*uv.y*uv.y;
vec4 c=texture2D(map,q);
float band=sin(p.x*.0045-p.y*.003-k*.9)*sin(p.x*.0021+p.y*.0052-k*.5);
c.rgb*=1.+wind.z*band;gl_FragColor=min(c,vec4(c.a))*alpha;}`;

 function setup(){
  gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
  if(!gl)return false;
  const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);return s;};
  program=gl.createProgram();
  gl.attachShader(program,compile(gl.VERTEX_SHADER,VERTEX));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,FRAGMENT));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return false;
  gl.useProgram(program);
  U=Object.fromEntries(['view','art','wind','t','bend','alpha'].map(name=>[name,gl.getUniformLocation(program,name)]));
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  return true;
 }
 async function load(){
  const images=await Promise.all(NAMES.map(async name=>{const image=new Image();image.src=`/assets/hero/${name}.webp`;await image.decode();return image;}));
  textures=Object.fromEntries(images.map((image,i)=>{
   const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
   for(const [key,value] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,key,value);
   return[NAMES[i],texture];
  }));
 }
 function resize(){
  const w=hero.clientWidth,h=hero.clientHeight;if(!w||!h||!gl)return;
  // Cap the resolution; painted edges do not need every pixel of a dense screen.
  const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(3.2e6/(w*h)));
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  gl.viewport(0,0,canvas.width,canvas.height);
  const scale=Math.max(w/L.width,h/L.height),vw=w/scale,vh=h/scale;
  view={x:(L.width-vw)*L.position[0],y:(L.height-vh)*L.position[1],w:vw,h:vh};
  gl.uniform4f(U.view,view.x,view.y,1/vw,1/vh);
 }
 // corners: top-left, top-right, bottom-left, bottom-right
 function draw(name,corners,{u=[0,0,1,1],art=[L.width,L.height],wind=[0,0,0,0],bend=0,alpha=1}={}){
  const [a,b,c,d]=corners;
  gl.bindTexture(gl.TEXTURE_2D,textures[name]);
  gl.uniform2f(U.art,...art);gl.uniform4f(U.wind,...wind);gl.uniform1f(U.bend,bend);gl.uniform1f(U.alpha,alpha);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([...a,u[0],u[1],...b,u[2],u[1],...c,u[0],u[3],...d,u[2],u[3]]),gl.DYNAMIC_DRAW);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 }
 const boxCorners=({x,y,w,h},move=p=>p)=>[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(move);
 const FULL=boxCorners({x:0,y:0,w:L.width,h:L.height});
 const turn=([cx,cy],angle,sy=1)=>([x,y])=>{const c=Math.cos(angle),s=Math.sin(angle),dx=x-cx,dy=(y-cy)*sy;return[cx+dx*c-dy*s,cy+dx*s+dy*c];};

 const random=(a,b)=>a+Math.random()*(b-a);
 // Leaves enter from the upwind (left) side of whatever is visible, then wait before returning.
 const newLeaf=wait=>({x:null,wait,kind:Math.floor(random(0,4)),size:random(16,28),speed:random(120,210),fall:random(18,58),spin:random(-1.6,1.6),angle:random(0,6),phase:random(0,6),start:random(.08,.62)});
 const leaves=Array.from({length:MOTION.leaves},(_,i)=>newLeaf(i*2.1));
 const motes=Array.from({length:MOTION.motes},()=>({x:Math.random(),y:random(.15,.8),size:random(4,9),phase:random(0,6),speed:random(.004,.013)}));

 function render(dt){
  const t=time,ease=Math.min(1,t/2.5),settle=ease*ease*(3-2*ease)*MOTION.wind;
  // Slow gusts rise and fall; everything in the scene shares them.
  const gust=.7+.3*Math.sin(t*.37)+.22*Math.sin(t*.83+1);
  const blow=settle*gust;
  gl.uniform1f(U.t,t);
  const swing=Math.sin(t*MOTION.swingSpeed)*settle*(.72+.28*Math.sin(t*.19));
  const shift=[-MOTION.swing*swing,MOTION.swing*.4*swing],tilt=turn([1212,690],-.014*swing);
  const ride=p=>{const [x,y]=tilt(p);return[x+shift[0],y+shift[1]];};

  draw('ground',FULL);
  draw('shadow',boxCorners(L.shadow,([x,y])=>[x+shift[0]*1.2,y+shift[1]*.5]));
  draw('meadow',FULL,{wind:[3.2*blow,1.5*blow,.07*settle,0]});
  draw('front',FULL,{wind:[4.4*blow,2*blow,.08*settle,2]});
  for(const m of motes){
   m.x+=m.speed*dt;if(m.x>1.03)m.x=-.03;
   const x=view.x+m.x*view.w,y=view.y+(m.y+.02*Math.sin(t*.6+m.phase))*view.h;
   draw('leaves',boxCorners({x:x-m.size,y:y-m.size,w:m.size*2,h:m.size*2}),{u:[.8,0,1,1],alpha:ease*(.35+.35*Math.sin(t*1.3+m.phase*3))});
  }
  // Loose leaves slip out from under the canopy and pass behind the cat, never over its face.
  leaves.forEach((leaf,i)=>{
   if(leaf.x===null){leaf.wait-=dt;if(leaf.wait>0)return;leaf.x=view.x-40;leaf.y=view.y+leaf.start*view.h;}
   leaf.x+=leaf.speed*gust*dt;leaf.y+=(leaf.fall+36*Math.sin(t*1.5+leaf.phase))*dt;leaf.angle+=leaf.spin*dt;
   if(leaf.x>view.x+view.w+40||leaf.y>view.y+view.h+40){leaves[i]=newLeaf(random(.5,7));return;}
   const {x,y,size:s}=leaf,flip=.35+.65*Math.abs(Math.cos(t*1.9+leaf.phase));
   const spin=turn([x,y],leaf.angle);
   draw('leaves',boxCorners({x:x-s,y:y-s*flip,w:s*2,h:s*2*flip},spin),{u:[leaf.kind/5,0,(leaf.kind+1)/5,1]});
  });
  for(const rope of L.ropes){
   const end=ride(rope.end),[x0,y0]=rope.top,dx=end[0]-x0,dy=end[1]-y0,length=Math.hypot(dx,dy),half=L.ropeWidth/2,nx=dy/length*half,ny=-dx/length*half;
   // The strip repeats every 36 units; the edge is hidden behind the knot.
   for(let at=0;at<length;at+=36){
    const f=at/length,n=Math.min(1,(length-at)/36),g=Math.min(1,(at+36)/length);
    const A=[x0+dx*f,y0+dy*f],B=[x0+dx*g,y0+dy*g];
    draw('rope',[[A[0]-nx,A[1]-ny],[A[0]+nx,A[1]+ny],[B[0]-nx,B[1]-ny],[B[0]+nx,B[1]+ny]],{u:[0,0,1,n]});
   }
  }
  draw('seat',boxCorners(L.seat,ride));
  // Cat: slow breath, a small counter-lean, and a lazy tail.
  const breath=turn(L.cat.pivot,.02*swing,1+.011*Math.sin(t*1.7)*ease);
  draw('cat',boxCorners(L.cat,p=>ride(breath(p))));
  const flick=Math.sin(t*.9)*.6+Math.sin(t*.43+.5)*.4-.19;
  const hang=turn(L.tail.pivot,(.05*flick+.03*swing)*ease);
  draw('tail',boxCorners(L.tail,p=>ride(hang(p))),{bend:.07*flick*ease});

  draw('canopyBack',FULL,{wind:[4.2*blow,1.5*blow,.05*settle,4]});
  draw('canopyFront',FULL,{wind:[6.4*blow,2.1*blow,.06*settle,1]});
 }
 function tick(now){
  frame=requestAnimationFrame(tick);
  const dt=Math.min(.05,(now-last)/1000);last=now;time+=dt;render(dt);
 }
 function fail(){failed=true;ready=false;canvas.classList.remove('is-live');button.hidden=true;update();}
 async function start(){
  loading=true;
  try{if(!setup())throw 0;await load();if(failed)return;ready=true;resize();}
  catch{fail();return;}
  finally{loading=false;}
  update();
 }
 // One place decides whether the scene should be moving.
 function update(){
  const wanted=!failed&&!reduced.matches;
  if(wanted&&!ready){if(!loading)start();return;}
  canvas.classList.toggle('is-live',ready&&wanted);button.hidden=!(ready&&wanted);
  const run=ready&&wanted&&!paused&&onScreen&&!document.hidden;
  if(run&&!frame){last=performance.now();frame=requestAnimationFrame(tick);}
  if(!run&&frame){cancelAnimationFrame(frame);frame=0;}
 }
 button.addEventListener('click',()=>{
  paused=!paused;button.classList.toggle('is-paused',paused);button.setAttribute('aria-label',paused?'Play animation':'Pause animation');update();
 });
 canvas.addEventListener('webglcontextlost',fail);
 document.addEventListener('visibilitychange',update);
 reduced.addEventListener?.('change',update);
 new IntersectionObserver(entries=>{onScreen=entries[entries.length-1].isIntersecting;update();}).observe(hero);
 new ResizeObserver(()=>{if(ready){resize();render(0);}}).observe(hero);
 update();
})();
