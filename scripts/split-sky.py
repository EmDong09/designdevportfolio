# Optional asset preparation: python3 -m pip install Pillow numpy
# Run from the repository root: python3 scripts/split-sky.py path/to/painting.jpg
# Splits Emily's sky painting (2000 by 1400) into a still sky and a strip of its clouds that repeats without a seam.
import sys
import numpy as np
from PIL import Image,ImageFilter
art=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float);H,W=art.shape[:2]
# The open sky: the darkest tones around each spot, smoothed. Clouds are everything lighter than that.
small=Image.fromarray(art.astype('uint8')).resize((W//8,H//8),Image.BOX)
for _ in range(2):small=small.filter(ImageFilter.MinFilter(15))
small=small.filter(ImageFilter.GaussianBlur(16))
sky=np.asarray(small.resize((W,H),Image.BICUBIC)).astype(float)
sky=np.minimum(sky,254)
alpha=np.clip(((art-sky)/(255-sky)).max(2),0,1)
color=np.clip(sky+(art-sky)/np.maximum(alpha,.02)[...,None],0,255)
layer=np.dstack([color*alpha[...,None],alpha*255]) # premultiplied, so pieces can be blended
rebuilt=sky*(1-alpha[...,None])+layer[...,:3]
print('rebuilt painting differs by',round(float(np.abs(rebuilt-art).mean()),2),'of 255 on average, 99.9% within',round(float(np.percentile(np.abs(rebuilt-art),99.9)),1))
# The strip: the whole painting, then a lower stretch of its own clouds that leads back to the painting's left side.
BLEND,LINK,DROP,FROM=400,1160,210,350
length=W-BLEND+LINK-BLEND;strip=np.zeros((H,length,4))
def ease(u):u=np.clip(u,0,1);return u*u*(3-2*u)
def cloudy(seed):
    # A wandering, billowy edge, so no straight line shows where two stretches meet.
    rng=np.random.default_rng(seed);out=np.zeros((H,BLEND))
    for cell,amount in ((300,.5),(120,.3),(45,.2)):
        g=Image.fromarray(rng.random((H//cell+3,BLEND//cell+3)).astype('float32')).resize(((BLEND//cell+3)*cell,(H//cell+3)*cell),Image.BICUBIC)
        out+=np.asarray(g)[:H,:BLEND]*amount
    return ease((np.linspace(0,1,BLEND)[None]*1.7-.55-(out-.5)*1.5))
def join(part,x,enter,leave):
    w=np.ones((H,part.shape[1]));w[:,:BLEND]=enter;w[:,-BLEND:]*=1-leave
    strip[:,(x+np.arange(part.shape[1]))%length]+=part*w[...,None]
one,two=cloudy(3),cloudy(8)
for m in (one,two):m[:,0]=0;m[:,-1]=1
join(layer,0,two,one)
link=np.zeros((H,LINK,4));link[DROP:]=layer[:H-DROP,FROM:FROM+LINK]
link*=ease((np.arange(H)-DROP-40)/220)[:,None,None]
join(link,W-BLEND,one,two)
a=np.clip(strip[...,3:],0,255);rgb=np.where(a>0,strip[...,:3]/np.maximum(a/255,1e-3),255)
out='site/assets/playground/'
Image.fromarray(np.dstack([np.clip(rgb,0,255),a]).round().astype('uint8'),'RGBA').save(out+'clouds.webp',quality=70,alpha_quality=70,method=6)
noise=np.random.default_rng(1).normal(0,.7,sky.shape)
Image.fromarray(np.clip(sky+noise,0,255).round().astype('uint8')).resize((1000,700),Image.LANCZOS).save(out+'sky.webp',quality=92,method=6)
print('strip',length,'by',H)
# The birds, when their drawing (a transparent 2000 by 1400 file) is given too: each one lifted out into its own square of a sheet.
if len(sys.argv)>2:
    import json
    from collections import deque
    flock=Image.open(sys.argv[2]).convert('RGBA');near=np.asarray(flock.split()[3].filter(ImageFilter.MaxFilter(5)))>40
    seen=np.zeros(near.shape,bool);boxes=[]
    for y,x in zip(*np.nonzero(near)):
        if seen[y,x]:continue
        queue=deque([(y,x)]);seen[y,x]=True;l,t,r,b=x,y,x,y
        while queue:
            v,u=queue.popleft();l,t,r,b=min(l,u),min(t,v),max(r,u),max(b,v)
            for p,q in((v+1,u),(v-1,u),(v,u+1),(v,u-1)):
                if near[p,q] and not seen[p,q]:seen[p,q]=True;queue.append((p,q))
        boxes.append((int(l),int(t),int(r)+1,int(b)+1))
    boxes.sort();CELL=48;sheet=Image.new('RGBA',(CELL*len(boxes),CELL));spots=[]
    for i,(l,t,r,b) in enumerate(boxes):
        bird=flock.crop((l,t,r,b));sheet.paste(bird,(i*CELL+(CELL-bird.width)//2,(CELL-bird.height)//2))
        spots.append([l-(CELL-bird.width)//2+CELL//2,t-(CELL-bird.height)//2+CELL//2])
    sheet.save(out+'birds.webp',lossless=True,method=6);print(len(boxes),'birds, centers',json.dumps(spots))
