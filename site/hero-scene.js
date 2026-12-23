// Brings the hero painting to life with WebGL: clouds drift by, petals float past,
// the blossoms sway in a light breeze and the lens flare slowly glows.
// The still image underneath stays visible if any of this cannot run.
(() => {
 const hero=document.querySelector('.scene-hero');
 if(!hero)return;
 // Tune the feel here. Sizes and speeds are in artwork pixels.
 // clouds is pixels per second; the loop takes about four minutes and has no seam.
 const MOTION={petals:9,drift:1,breeze:7,flare:1,clouds:11};
 // loop is the width and height of the repeating cloud strip.
 // flare is the pale circle in the sky: x, y, radius. petals: x, y, length, which petal.
 const ART={
  wide:{size:[2400,1350],loop:[2584,1350],position:[.5,.75],flare:[563,506,171],petals:[[1850,300,185,0],[1690,610,175,1],[1000,760,205,2],[330,560,230,1],[1270,170,120,0],[560,900,150,0],[2090,800,250,2],[90,250,130,2],[1430,960,140,1]]},
  tall:{size:[1500,2000],loop:[2450,1240],position:[.5,.8],flare:[490,640,150],petals:[[1228,615,172,0],[1124,911,168,1],[730,1112,205,2],[250,980,150,1],[560,360,120,0],[1010,1370,240,2],[330,1440,230,0]]},
 };
 const canvas=hero.querySelector('.hero-canvas'),button=hero.querySelector('.hero-motion');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),landscape=window.matchMedia('(min-aspect-ratio: 1/1)');
 const textures={};
 let gl,uniforms,petals=[],shape='',failed=false,loading=false;
 let onScreen=true,paused=false,frame=0,last=0,time=0,view;

 const VERTEX=`attribute vec4 a;uniform vec4 view;varying vec2 uv;
void main(){uv=a.zw;gl_Position=vec4((a.x-view.x)*view.z*2.-1.,1.-(a.y-view.y)*view.w*2.,0.,1.);}`;
 const FRAGMENT=`precision highp float;varying vec2 uv;uniform sampler2D map,mask,clouds;uniform vec2 art,loop;uniform vec3 flare;uniform float t,breeze,glow,petal,drift;
// The strip carries two spare columns on each side so its ends blend when it wraps.
vec3 cloud(vec2 p){return texture2D(clouds,vec2((mod(p.x,loop.x)+2.)/(loop.x+4.),p.y/loop.y)).rgb;}
void main(){
if(petal>0.){gl_FragColor=texture2D(map,uv)*petal;return;}
vec2 p=uv*art;
vec2 edge=smoothstep(vec2(0.),vec2(.03),uv)*smoothstep(vec2(0.),vec2(.03),1.-uv);
float m=texture2D(mask,uv).g*breeze*edge.x*edge.y;
vec2 d=vec2(sin(p.x*.0065+p.y*.004-t*.95)+.55*sin(p.x*.017-p.y*.013-t*1.45+1.),.5*sin(p.x*.011+p.y*.009-t*1.15+2.)+.25*sin(p.x*.023-t*1.7));
vec2 s=uv+d*m/art;vec3 c=texture2D(map,s).rgb;
// Swap the painted clouds for the same clouds further along, except behind flowers and near the horizon.
c=clamp(c+(1.-texture2D(mask,s).r)*(cloud(s*art-vec2(drift,0.))-cloud(s*art)),0.,1.);
vec2 q=(p-flare.xy)/flare.z;float r=length(q);
float f=smoothstep(1.03,.9,r)*(.05+.17*glow);
f+=exp(-pow((r-.97)/.05,2.))*.16*glow;
f+=exp(-r*r*.3)*.26*glow;
f+=exp(-abs(q.y)*16.)*exp(-abs(q.x)*.75)*.2*glow*glow;
f+=smoothstep(.3,.24,length(q-vec2(2.1,.95)))*.09*glow;
f+=smoothstep(.17,.12,length(q-vec2(3.,1.36)))*.12*glow;
f+=smoothstep(.55,.5,length(q-vec2(4.3,1.95)))*.05*glow;
c=1.-(1.-c)*(1.-min(f,1.)*vec3(1.,.93,.86));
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
  uniforms=Object.fromEntries(['view','art','flare','t','breeze','glow','petal','mask','clouds','loop','drift'].map(name=>[name,gl.getUniformLocation(program,name)]));
  gl.uniform1i(uniforms.mask,1);gl.uniform1i(uniforms.clouds,2);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,0,0);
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
 const newPetal=([x,y,length,kind])=>({x,y,length,kind,speed:random(38,70)*(.6+length/300),fall:random(3,12),phase:random(0,6),rock:random(.16,.34),turn:random(-.05,.05),angle:0,age:0});
 function resize(){
  const w=hero.clientWidth,h=hero.clientHeight;if(!w||!h||!shape)return;
  // Cap the resolution; soft painting does not need every pixel of a dense screen.
  const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(3.2e6/(w*h)));
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  gl.viewport(0,0,canvas.width,canvas.height);
  const {size:[W,H],position}=ART[shape],scale=Math.max(w/W,h/H),vw=w/scale,vh=h/scale;
  view={x:(W-vw)*position[0],y:(H-vh)*position[1],w:vw,h:vh};
  gl.uniform4f(uniforms.view,view.x,view.y,1/vw,1/vh);
 }
 function quad([a,b,c,d],u0,u1){
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([...a,u0,0,...b,u1,0,...c,u0,1,...d,u1,1]),gl.DYNAMIC_DRAW);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 }
 function render(dt){
  const {size:[W,H],flare,loop}=ART[shape],t=time,ease=Math.min(1,t/3),gust=.8+.25*Math.sin(t*.31)+.15*Math.sin(t*.73+1);
  // The flare swells about every ten seconds and never quite repeats.
  const swell=.5-.5*Math.cos(t*.62),glow=MOTION.flare*(.75*swell*swell+.25*(.5-.5*Math.cos(t*.27)));
  gl.uniform1f(uniforms.t,t);gl.uniform2f(uniforms.art,W,H);gl.uniform3f(uniforms.flare,...flare);
  gl.uniform1f(uniforms.breeze,MOTION.breeze*gust*ease);gl.uniform1f(uniforms.glow,glow);gl.uniform1f(uniforms.petal,0);
  gl.uniform2f(uniforms.loop,...loop);gl.uniform1f(uniforms.drift,(MOTION.clouds*Math.max(0,t-1.5+1.5*Math.exp(-t/1.5)))%loop[0]);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,textures[`${shape}-mask`]);
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,textures[`${shape}-clouds`]);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,textures[shape]);
  quad([[0,0],[W,0],[0,H],[W,H]],0,1);
  gl.uniform1f(uniforms.petal,.96);gl.bindTexture(gl.TEXTURE_2D,textures.petals);
  petals.forEach((petal,i)=>{
   const p=petal;p.age+=dt;
   const settle=Math.min(1,p.age/3),step=dt*MOTION.drift*settle;
   p.x+=p.speed*gust*step;p.y+=(p.fall+15*Math.sin(p.age*.55+p.phase))*step;p.angle+=p.turn*step;
   if(p.x-p.length>view.x+view.w){petals[i]=newPetal([view.x-p.length*.6,view.y+view.h*random(.06,.72),p.length,Math.floor(random(0,3))]);return;}
   // Rock and gently foreshorten, as if the petal were turning in the air.
   const angle=p.angle+p.rock*(Math.sin(p.age*.7+p.phase)-Math.sin(p.phase)*(1-settle)),half=p.length*.54,thin=half*(1-.38*settle*(.5-.5*Math.cos(p.age*.8)));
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
   await Promise.all([wanted,`${wanted}-mask`,`${wanted}-clouds`,'petals'].map(texture));
   if(!failed){shape=wanted;petals=ART[shape].petals.slice(0,MOTION.petals).map(newPetal);resize();render(0);}
  }catch{failed=true;}
  loading=false;update();
 }
 // One place decides whether the scene is visible and whether it is moving.
 function update(){
  const wanted=landscape.matches?'wide':'tall';
  if(!failed&&!loading&&shape!==wanted){load(wanted);}
  const visible=!failed&&shape===wanted,run=visible&&!reduced.matches&&!paused&&onScreen&&!document.hidden;
  canvas.classList.toggle('is-live',visible);button.hidden=!visible||reduced.matches;
  if(run&&!frame){last=performance.now();frame=requestAnimationFrame(tick);}
  if(!run&&frame){cancelAnimationFrame(frame);frame=0;}
 }
 button.addEventListener('click',()=>{
  paused=!paused;button.classList.toggle('is-paused',paused);button.setAttribute('aria-label',paused?'Play animation':'Pause animation');update();
 });
 canvas.addEventListener('webglcontextlost',fail);
 document.addEventListener('visibilitychange',update);
 for(const query of [reduced,landscape])query.addEventListener?.('change',update);
 new IntersectionObserver(entries=>{onScreen=entries[entries.length-1].isIntersecting;update();}).observe(hero);
 new ResizeObserver(()=>{if(shape&&!failed){resize();render(0);}}).observe(hero);
 update();
})();
