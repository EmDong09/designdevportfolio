// Brings the hero painting to life with WebGL: clouds drift by, petals float past,
// blossoms sway on their stems as gusts pass, and the lens flare slowly glows.
// The still image underneath stays visible if any of this cannot run.
(() => {
 const hero=document.querySelector('.scene-hero');
 if(!hero)return;
 // Tune the feel here. Sizes and speeds are in artwork pixels.
 // clouds is pixels per second; the loop takes about four minutes and has no seam.
 // drift is how fast loose petals travel, sway how far blossoms lean on their stems, flutter how much petal tips tremble,
 // breeze how far the packed flowers behind them lean.
 const MOTION={petals:11,drift:1,breeze:6,flutter:1,sway:1,flare:1,clouds:11};
 // How often a returning petal flies high enough to pass behind the name. The rest keep to the open sky below it.
 const HIGH=.12;
 // Where in the wind's cycle the scene opens: an ordinary breeze is already blowing, so nothing hangs still at first.
 const OPENING=1;
 // Petals closer together than this drift apart.
 const SPACE=520;
 // Evening shade over the sky behind the name: colour, strength, and where it starts and has fully eased out, from 0 (top) to 1.
 const SHADE={color:[122,104,214],strength:.66,from:.1,to:.82};
 // loop is the width and height of the repeating cloud strip.
 // Petals with a negative x wait off screen and drift in later.
 // flare is the pale circle in the sky: x, y, radius. petals: x, y, length, which petal.
 const ART={
  wide:{size:[2400,1350],loop:[2584,1350],position:[.5,.75],flare:[563,506,171],petals:[[-1250,850,185,0],[1690,610,175,1],[1000,760,205,2],[330,560,230,1],[-950,620,120,0],[560,900,150,0],[2090,800,250,2],[-1550,520,130,2],[1430,960,140,1],[-260,430,160,0],[-620,560,190,2]]},
  tall:{size:[1500,2000],loop:[2450,1240],position:[.5,.8],flare:[490,640,150],petals:[[-820,1000,172,0],[1124,911,168,1],[730,1112,205,2],[250,980,150,1],[-480,1120,120,0],[1010,1370,240,2],[330,1440,230,0],[-120,760,170,2]]},
 };
 const canvas=hero.querySelector('.hero-canvas'),band=hero.querySelector('.hero-band');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),landscape=window.matchMedia('(min-aspect-ratio: 1/1)');
 const textures={};
 let gl,uniforms,petals=[],shape='',blossoms,scene,failed=false,loading=false;
 let onScreen=true,frame=0,last=0,time=0,view;

 const VERTEX=`attribute vec4 a;uniform vec4 view;varying vec2 uv,p;
void main(){uv=a.zw;p=a.xy;gl_Position=vec4((a.x-view.x)*view.z*2.-1.,1.-(a.y-view.y)*view.w*2.,0.,1.);}`;
 const FRAGMENT=`precision highp float;varying vec2 uv,p;uniform sampler2D map,mask,clouds;uniform vec2 art,loop;uniform vec3 flare;uniform float t,breeze,glow,petal,drift,tall;uniform vec4 shade;uniform vec2 fade;
// The strip carries two spare columns on each side so its ends blend when it wraps.
vec3 cloud(vec2 p){return texture2D(clouds,vec2((mod(p.x,loop.x)+2.)/(loop.x+4.),p.y/loop.y)).rgb;}
vec3 evening(){float e=clamp((1.-gl_FragCoord.y/tall-fade.x)/(fade.y-fade.x),0.,1.);return mix(vec3(1.),shade.rgb,shade.a*(1.-e*e*e*(e*(6.*e-15.)+10.)));}
float shine(){
vec2 q=(p-flare.xy)/flare.z;float r=length(q);
float f=smoothstep(1.03,.9,r)*(.05+.17*glow);
f+=exp(-pow((r-.97)/.05,2.))*.16*glow;
f+=exp(-r*r*.3)*.26*glow;
f+=exp(-abs(q.y)*16.)*exp(-abs(q.x)*.75)*.2*glow*glow;
f+=smoothstep(.3,.24,length(q-vec2(2.1,.95)))*.09*glow;
f+=smoothstep(.17,.12,length(q-vec2(3.,1.36)))*.12*glow;
f+=smoothstep(.55,.5,length(q-vec2(4.3,1.95)))*.05*glow;
return min(f,1.);}
void main(){
// Loose petals (petal below 1) keep most of their paleness in the evening shade, so they stay visible inside the name.
if(petal>0.){vec4 k=texture2D(map,uv)*petal;gl_FragColor=vec4((k.a-(k.a-k.rgb)*(1.-shine()*vec3(1.,.93,.86)))*(petal<1.?mix(vec3(1.),evening(),.3):evening()),k.a);return;}
vec2 edge=smoothstep(vec2(0.),vec2(.03),uv)*smoothstep(vec2(0.),vec2(.03),1.-uv);
float m=texture2D(mask,uv).g*breeze*edge.x*edge.y;
// The same gusts as in gust() below, a moment later. Everything leans one way and eases back, instead of rippling.
float q=t-.45-p.x*.0021+p.y*.0006,w=q*.85+.6*sin(q*.31)-.1,g=.5+.5*sin(w+.35*cos(w)),a=g*g;
vec2 d=vec2(a+.16*(.3+a)*sin(q*2.3+p.y*.004),.18*a);
vec2 s=uv-d*m/art;vec3 c=texture2D(map,s).rgb;
// Swap the painted clouds for the same clouds further along, except behind flowers and near the horizon.
c=clamp(c+(1.-texture2D(mask,s).r)*(cloud(s*art-vec2(drift,0.))-cloud(s*art)),0.,1.);
c=(1.-(1.-c)*(1.-shine()*vec3(1.,.93,.86)))*evening();
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.;
gl_FragColor=vec4(c,1.);}`;

 function setup(){
  gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
  if(!gl)throw Error('WebGL unavailable');
  const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);return s;};
  const program=gl.createProgram();
  gl.attachShader(program,compile(gl.VERTEX_SHADER,VERTEX));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,FRAGMENT));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Shader failed');
  gl.useProgram(program);
  uniforms=Object.fromEntries(['view','art','flare','t','breeze','glow','petal','mask','clouds','loop','drift','tall','shade','fade'].map(name=>[name,gl.getUniformLocation(program,name)]));
  gl.uniform1i(uniforms.mask,1);gl.uniform1i(uniforms.clouds,2);
  gl.uniform4f(uniforms.shade,...SHADE.color.map(value=>value/255),SHADE.strength);gl.uniform2f(uniforms.fade,SHADE.from,SHADE.to);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  const at=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,4,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 }
 async function texture(name){
  if(textures[name])return;
  const image=new Image();image.src=`/assets/hero/${name}.webp`;await image.decode();
  const made=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,made);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  for(const [key,value] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,key,value);
  textures[name]=made;
 }
 const random=(a,b)=>a+Math.random()*(b-a);
 // vx and vy are its speed; weight how fast it sinks in still air, swing where it is in its side-to-side flutter,
 // roll how far it has turned over, home the height it tends to stay near.
 const newPetal=([x,y,length,kind])=>{const swing=random(0,6.28);return{x,y,length,kind,home:y,vx:0,vy:0,near:.7+length/500,weight:random(26,40),swing,start:swing,roll:0,rock:random(.2,.36),turn:random(-.12,.12),angle:0,age:0};};
 // Petals circle round: one that leaves on the right comes back on the left the same distance later, which keeps their spacing.
 const lap=()=>view.w+560;
 const across=(a,b)=>{const span=lap(),d=(a.x-b.x)%span;return d>span/2?d-span:d<-span/2?d+span:d;};
 // It returns at the emptiest of a few random heights, judged against the petals closest to it.
 function entry(gone){
  const up=Math.random()<HIGH,low=(up?view.top:view.sky)+gone.length*(up?.3:.6),high=up?view.sky:view.bottom-gone.length*.3,next=newPetal([gone.x-lap(),low,gone.length,Math.floor(random(0,3))]);let room=-1;
  for(let i=0;i<6;i++){const at=random(low,high),gap=Math.min(...petals.map(p=>p===gone?Infinity:Math.hypot(across(next,p)*.7,p.y-at)));if(gap>room){room=gap;next.y=next.home=at;}}
  return next;
 }
 // Nearby petals gently steer apart, so a gust never sweeps them into a bunch.
 function spread(petal){
  let x=0,y=0;
  for(const other of petals){
   if(other===petal)continue;
   const dx=across(petal,other),dy=petal.y-other.y,far=Math.hypot(dx,dy)||1,near=Math.max(0,1-far/SPACE);
   x+=dx/far*near;y+=dy/far*near;
  }
  return [x,y];
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h||!shape)return;
  // Cap the resolution; soft painting does not need every pixel of a dense screen.
  const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(3.2e6/(w*h)));
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(uniforms.tall,canvas.height);
  const {size:[W,H],position}=ART[shape],scale=Math.max(w/W,h/H),vw=w/scale,vh=h/scale;
  // Petals may rise as high as the top of the name, so they show through its letters as they pass behind it.
  const letters=[...hero.querySelectorAll('.hero-cutout')].reduce((tall,cutout)=>Math.max(tall,cutout.getBoundingClientRect().height),0);
  const top=Math.min(h,Math.max(0,(band?.offsetHeight||0)-letters));
  // On phones the picture runs on below the hero, which crops it; petals keep to the part that shows.
  const shown=Math.min(h,hero.clientHeight);
  view={x:(W-vw)*position[0],y:(H-vh)*position[1],w:vw,h:vh,top:(H-vh)*position[1]+top/scale,sky:(H-vh)*position[1]+Math.min(h,band?.offsetHeight||0)/scale,bottom:(H-vh)*position[1]+shown/scale};
  // Petals painted up behind the name start there, then settle into the open sky.
  for(const p of petals){if(p.y<view.top+p.length*.4)p.y=view.top+p.length*random(.4,1.6);if(p.age<1&&p.home<view.sky)p.home=random(view.sky+p.length*.6,(view.sky+view.bottom)/2);}
  gl.uniform4f(uniforms.view,view.x,view.y,1/vw,1/vh);
 }
 function quad([a,b,c,d],u0,u1){
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([...a,u0,0,...b,u1,0,...c,u0,1,...d,u1,1]),gl.DYNAMIC_DRAW);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 }
 // How hard the wind blows at a spot, from 0 to 1. Gusts roll in from the left with uneven lulls between them.
 // Gusts last about 3.5 seconds, with lulls of 2 to 3.5 seconds between them: the cosine hurries the wind through each lull.
 function gust(t,x,y){const q=t+OPENING-x*.0021+y*.0006,p=q*.85+.6*Math.sin(q*.31)-.1,g=.5+.5*Math.sin(p+.35*Math.cos(p));return g*g;}
 // Turn the blossom list into a small bendable grid per petal, back to front.
 const GRID=5;
 function arrange(){
  const {size:[aw,ah],cells,flowers}=blossoms,items=[],index=[],stems=[];
  for(const {f,m,p} of [...blossoms[shape]].reverse()){
   const {c,parts,dir}=flowers[f];
   const cx=m[0]*c[0]+m[2]*c[1]+m[4],cy=m[1]*c[0]+m[3]*c[1]+m[5];
   // Each blossom sits on its own springy stem, so neighbours answer the same gust a little differently.
   const stem={cx,cy,cut:cy>ART[shape].size[1]-120,length:random(190,280),spring:random(2.1,3),phase:random(0,6.28),lean:0,speed:0};stems.push(stem);
   for(const part of p){
    const [ax,ay,w,h,x0,y0]=cells[parts[part]],middle=part===parts.length-1,points=[];
    // The petal's own direction once its blossom has been turned or mirrored.
    const dx=Math.cos(dir[part]||0),dy=Math.sin(dir[part]||0),ux=m[0]*dx+m[2]*dy,uy=m[1]*dx+m[3]*dy,n=Math.hypot(ux,uy);
    let reach=1;
    for(let j=0;j<=GRID;j++)for(let i=0;i<=GRID;i++){
     const sx=w*i/GRID,sy=h*j/GRID,X=x0+sx-c[0],Y=y0+sy-c[1],x=m[0]*X+m[2]*Y,y=m[1]*X+m[3]*Y;
     const along=(x*ux+y*uy)/n;reach=Math.max(reach,along);points.push([x,y,along,(ax+sx)/aw,(ay+sy)/ah]);
    }
    const first=items.length*(GRID+1)**2;
    for(let j=0;j<GRID;j++)for(let i=0;i<GRID;i++){const k=first+j*(GRID+1)+i;index.push(k,k+1,k+GRID+1,k+1,k+GRID+2,k+GRID+1);}
    items.push({stem,middle,points,reach,own:random(0,6.28),beat:random(3.6,5.6),loose:random(.6,1.3)});
   }
  }
  scene={items,stems,count:index.length,vertices:new Float32Array(items.length*(GRID+1)**2*4),buffer:scene?.buffer||gl.createBuffer()};
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,scene.buffer);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(index),gl.STATIC_DRAW);
 }
 function drawBlossoms(t,dt,ease){
  const {items,stems,vertices:v}=scene;let k=0;
  for(const s of stems){
   // The wind pushes the stem over; it springs back, overshoots a little and settles.
   const wind=s.wind=gust(t,s.cx,s.cy);
   const push=MOTION.sway*(.062*wind+.011*(.35+wind)*(Math.sin(t*1.7+s.phase)+.6*Math.sin(t*2.9+s.phase*2.3)));
   s.speed+=(s.spring*s.spring*(push-s.lean)-.42*s.spring*s.speed)*dt;s.lean+=s.speed*dt;
   // The head follows the arc of the stem and tips slightly further.
   s.x=s.cx+s.length*Math.sin(s.lean);s.y=s.cy+s.length*(1-Math.cos(s.lean));s.tip=s.lean*1.35;
   // Blossoms the picture's bottom edge cuts through sink a little, so the cut stays out of sight.
   if(s.cut)s.y+=65*Math.abs(Math.sin(s.tip));
  }
  for(const {stem:s,middle,points,reach,own,beat,loose} of items){
   // Petals keep their shape: the tips only trail the swing and tremble while a gust passes.
   const trail=middle?0:-.22*s.speed*loose;
   const shake=middle?0:MOTION.flutter*ease*loose*(.006+.03*s.wind)*(Math.sin(t*beat+own)+.5*Math.sin(t*beat*1.63+own*2));
   for(const [x,y,along,u,w] of points){
    const out=Math.min(1,Math.max(0,along/reach)),angle=s.tip+(trail+shake)*out*out,ca=Math.cos(angle),sa=Math.sin(angle);
    v[k++]=s.x+x*ca-y*sa;v[k++]=s.y+x*sa+y*ca;v[k++]=u;v[k++]=w;
   }
  }
  gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW);gl.drawElements(gl.TRIANGLES,scene.count,gl.UNSIGNED_SHORT,0);
 }
 function render(dt){
  const {size:[W,H],flare,loop}=ART[shape],t=time,ease=Math.min(1,t/.8);
  // The flare swells about every ten seconds and never quite repeats.
  const swell=.5-.5*Math.cos(t*.62),glow=MOTION.flare*(.75*swell*swell+.25*(.5-.5*Math.cos(t*.27)));
  gl.uniform1f(uniforms.t,t);gl.uniform2f(uniforms.art,W,H);gl.uniform3f(uniforms.flare,...flare);
  gl.uniform1f(uniforms.breeze,MOTION.breeze*ease);gl.uniform1f(uniforms.glow,glow);gl.uniform1f(uniforms.petal,0);
  gl.uniform2f(uniforms.loop,...loop);gl.uniform1f(uniforms.drift,(MOTION.clouds*Math.max(0,t-1.5+1.5*Math.exp(-t/1.5)))%loop[0]);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,textures[`${shape}-mask`]);
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,textures[`${shape}-clouds`]);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,textures[`${shape}-bed`]);
  quad([[0,0],[W,0],[0,H],[W,H]],0,1);
  gl.uniform1f(uniforms.petal,1);gl.bindTexture(gl.TEXTURE_2D,textures.blossoms);drawBlossoms(t,dt,ease);
  gl.uniform1f(uniforms.petal,.96);gl.bindTexture(gl.TEXTURE_2D,textures.petals);
  petals.forEach((petal,i)=>{
   const p=petal;p.age+=dt;
   const settle=Math.min(1,p.age/.6),step=dt*MOTION.drift*settle,wind=gust(t,p.x,p.y),calm=1-wind;
   // A gust carries the petal off and lifts it. In a lull it slows and sinks, rocking from side to side like a falling leaf.
   p.swing+=(1.5+1.3*wind)*dt*settle;p.roll+=(.35+2.1*wind)*dt*settle;p.angle+=p.turn*(.25+1.6*wind)*step;
   const low=view.top+p.length*.3,high=view.bottom-p.length*.3,home=Math.min(high,Math.max(low,p.home));
   const [apartX,apartY]=spread(p);
   // At first each petal also weaves along its own curve, so they do not all set off in one straight line.
   const weave=62*Math.max(0,1-p.age/9)*Math.sin(p.swing*.9+p.start*2);
   const goX=Math.max(8,(24+205*wind)*p.near+30*calm*Math.cos(p.swing)+110*apartX),goY=p.weight-75*wind+16*calm*Math.cos(p.swing*2)-(p.y-home)*.12+(p.home>view.sky&&p.y<view.sky+p.length*.5?45:0)+75*apartY+weave;
   // Air drag: speed catches up with the wind over about half a second.
   const drag=Math.min(1,dt*2);p.vx+=(goX-p.vx)*drag;p.vy+=(goY-p.vy)*drag;
   p.x+=p.vx*step;p.y+=p.vy*step;
   if(p.x-p.length>view.x+view.w){petals[i]=entry(p);return;}
   // Ease back before leaving the open sky.
   if(p.y<low)p.y+=(low-p.y)*Math.min(1,step*1.2);
   if(p.y>high)p.y+=(high-p.y)*Math.min(1,step*1.2);
   // Tilt with the swing, dip or lift the nose along the path, and foreshorten while turning over.
   const heading=.45*settle*Math.atan2(p.vy,60+Math.abs(p.vx));
   const angle=p.angle+heading+p.rock*(.55+.45*calm)*(Math.sin(p.swing)-Math.sin(p.start)*(1-settle)),half=p.length*.54,thin=half*(1-.5*(.5-.5*Math.cos(p.roll)));
   const c=Math.cos(angle),s=Math.sin(angle);
   quad([[-half,-thin],[half,-thin],[-half,thin],[half,thin]].map(([x,y])=>[p.x+x*c-y*s,p.y+x*s+y*c]),p.kind/3,(p.kind+1)/3);
  });
 }
 function tick(now){
  frame=requestAnimationFrame(tick);
  const dt=Math.min(.05,(now-last)/1000);last=now;time+=dt;render(dt);
 }
 function fail(){failed=true;update();}
 // Load whichever version suits the screen, then swap to it.
 async function load(wanted){
  loading=true;
  try{
   if(!gl)setup();
   blossoms||=await fetch('/assets/hero/blossoms.json').then(response=>response.json());
   await Promise.all([`${wanted}-bed`,'blossoms',`${wanted}-mask`,`${wanted}-clouds`,'petals'].map(texture));
   if(!failed){shape=wanted;petals=ART[shape].petals.slice(0,MOTION.petals).map(newPetal);for(const p of petals){p.vx=110*gust(time,p.x,p.y)*p.near+18;p.vy=random(-35,35);}arrange();resize();render(0);}
  }catch{failed=true;}
  loading=false;update();
 }
 // One place decides whether the scene is visible and whether it is moving.
 function update(){
  const wanted=landscape.matches?'wide':'tall';
  if(!failed&&!loading&&shape!==wanted){load(wanted);}
  const visible=!failed&&shape===wanted,run=visible&&!reduced.matches&&onScreen&&!document.hidden;
  canvas.classList.toggle('is-live',visible);
  if(run&&!frame){last=performance.now();frame=requestAnimationFrame(tick);}
  if(!run&&frame){cancelAnimationFrame(frame);frame=0;}
 }
 canvas.addEventListener('webglcontextlost',fail);
 document.addEventListener('visibilitychange',update);
 for(const query of [reduced,landscape])query.addEventListener?.('change',update);
 new IntersectionObserver(entries=>{onScreen=entries[entries.length-1].isIntersecting;update();}).observe(hero);
 new ResizeObserver(()=>{if(shape&&!failed){resize();render(0);}}).observe(hero);
 update();
})();
