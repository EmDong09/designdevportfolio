# Continues Emily's sky painting below its bottom edge, with the painting's own clouds, so it reaches down behind the footer.
# The top 1290 of its 1400 rows are left exactly as painted, and the rows below them ease into the continuation.
# Run: python3 scripts/extend-sky.py <the sky painting, 2000 by 1400>
import sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
OUT=Path(__file__).parent.parent/'site/assets/playground/sky.webp'
W,H,TALL,SEAM=2000,1400,2300,1290
painting=Image.open(sys.argv[1]).convert('RGB').resize((W,H),Image.LANCZOS)
rng=np.random.default_rng(4)
def ragged(h):
    coarse=Image.fromarray((rng.random((h//70+3,W//70+3))*255).astype('uint8'))
    return np.asarray(coarse.resize((W,h),Image.BICUBIC)).astype(float)/255
def join(top,below,seam):
    """Lay below over top from row seam down, along a soft, uneven edge."""
    h=len(top)-seam;y=np.arange(h)[:,None]/(h-1)
    mix=np.clip((y-.5+(ragged(h)-.5)*.5)*1.5+.5,0,1);mix=mix*mix*(3-2*mix)
    near=np.clip(np.minimum(y,1-y)*6,0,1);mix=(mix*near+(y>.5)*(1-near))[:,:,None]
    return np.concatenate([top[:seam],top[seam:]*(1-mix)+below[:h]*mix,below[h:]])
def best(edge,choices):
    """The part of the painting whose colors sit closest to the edge it continues."""
    soft=lambda rows:np.asarray(Image.fromarray(np.clip(rows,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(25))).astype(float)
    target=soft(edge);return min(choices,key=lambda c:np.abs(soft(c[1][c[0]:c[0]+len(edge)])-target).max(2).mean()+.15*np.percentile(np.abs(soft(c[1][c[0]:c[0]+len(edge)])-target),98))
sky=np.asarray(painting).astype(float);flipped=sky[:,::-1]
result=sky;seam=SEAM
while len(result)<TALL:
    start,source=best(result[seam:],[(s,p) for p in (sky,flipped) for s in range(150,850,20)])
    print('continues with rows from',start,'flipped' if source is flipped else '')
    result=join(result,source[start:],seam);seam=len(result)-110
Image.fromarray(np.clip(result[:TALL],0,255).round().astype('uint8')).save(OUT,quality=90,method=6)
