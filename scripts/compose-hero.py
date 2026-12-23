"""Builds the home hero images from scripts/hero/painting.jpg (1500 x 2000).

Every pixel comes from the painting: petals are lifted out so they can move, and
the wide version rearranges the same sky and blossoms. Only needed when the
artwork changes: pip install opencv-python-headless numpy && python3 scripts/compose-hero.py
"""
from pathlib import Path
import cv2, numpy as np
ROOT=Path(__file__).resolve().parent
OUT=ROOT.parent/'site/assets/hero'; OUT.mkdir(parents=True,exist_ok=True)
src=cv2.imread(str(ROOT/'hero/painting.jpg')).astype(np.float32)
H,W=src.shape[:2]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
blur=lambda m,s:cv2.GaussianBlur(m,(0,0),s)
step=lambda a,b,v:np.clip((v-a)/(b-a),0,1)
def poly(*pts,feather=0):
    m=np.zeros((H,W),np.float32);cv2.fillPoly(m,[np.array(pts,np.int32)],1.);return blur(m,feather) if feather else m
def fill(img,hole):
    """Smoothly fill a hole from its surroundings, coarse to fine."""
    known=(1-(hole>.02)).astype(np.float32);out=img.copy();done=known.copy()
    for s in (4,9,20,45,100,220,480):
        q=1 if s<20 else 8 # wide blurs run on a small copy
        shrink=lambda a:a if q==1 else cv2.resize(a,None,fx=1/q,fy=1/q,interpolation=cv2.INTER_AREA)
        grow=lambda a:a if q==1 else cv2.resize(a,(img.shape[1],img.shape[0]),interpolation=cv2.INTER_LINEAR)
        w=blur(shrink(known),s/q);f=grow(blur(shrink(img*known[...,None]),s/q)/np.maximum(w,1e-4)[...,None]);w=grow(w)
        new=(done<1)&(w>.12);out[new]=f[new];done[new]=1
    soft=cv2.resize(blur(cv2.resize(out,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),7),(img.shape[1],img.shape[0]));k=blur(1-known,5)[...,None]*(1-known)[...,None]
    return out*(1-k)+soft*k

# --- petals ---
loose=[(1140,570,175,90),(1068,830,112,162),(622,1046,216,136)]
petal_hole=np.zeros((H,W),np.float32);sprites=[]
for x,y,w,h in loose:
    box=np.zeros((H,W),np.float32);box[y:y+h,x:x+w]=1
    crop=src[y:y+h,x:x+w]
    mask=np.full((h,w),cv2.GC_PR_BGD,np.uint8);mask[:5]=mask[-5:]=0;mask[:,:5]=mask[:,-5:]=0
    lum=crop.sum(2)/3-cv2.GaussianBlur(crop.sum(2)/3,(0,0),40)
    mask[lum>np.percentile(lum,86)]=cv2.GC_FGD
    cv2.grabCut(crop.astype(np.uint8),mask,None,np.zeros((1,65)),np.zeros((1,65)),8,cv2.GC_INIT_WITH_MASK)
    fg=((mask==1)|(mask==3)).astype(np.uint8)
    fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    n,lab,stat,_=cv2.connectedComponentsWithStats(fg);keep=(lab==1+stat[1:,4].argmax()).astype(np.uint8)
    a=cv2.GaussianBlur(keep.astype(np.float32),(0,0),1.1)
    petal_hole[y:y+h,x:x+w]=np.maximum(petal_hole[y:y+h,x:x+w],cv2.dilate(keep,np.ones((13,13),np.uint8)))
    # bleed petal colour outward so the soft edge carries no sky
    e=cv2.erode(keep,np.ones((3,3),np.uint8)).astype(np.float32);col=cv2.GaussianBlur(crop*e[...,None],(0,0),2.5)/np.maximum(cv2.GaussianBlur(e,(0,0),2.5),1e-3)[...,None]
    sprites.append(np.dstack([np.where(e[...,None]>0,crop,col),a*255]))
# two large petals overlap blossoms, so they are covered with nearby blossoms instead of lifted
big=np.maximum(poly((104,1215),(140,1205),(200,1290),(250,1350),(400,1398),(470,1420),(556,1400),(552,1440),(500,1482),(430,1505),(330,1505),(250,1470),(165,1375),(108,1270)),
               poly((755,1325),(790,1285),(860,1276),(940,1300),(985,1350),(1012,1440),(1002,1480),(975,1440),(955,1385),(900,1375),(850,1345),(760,1332)))

# --- blossoms: pale pink against orange and rose ---
B=src[...,0]
near=np.maximum.reduce([poly((0,800),(150,800),(330,1000),(420,1180),(420,1480),(560,1500),(1000,1500),(1080,1190),(1190,1150),(1270,1010),(1350,900),(1420,790),(1500,770),(1500,2000),(0,2000)),
                        poly((530,1320),(1000,1240),(1200,1180),(1200,1700),(530,1700))])
R,G=src[...,2],src[...,1]
m=step(158,190,B)*step(226,242,R)*near
# rose blossoms in shadow, high on both sides
m=np.maximum(m,step(38,62,R-G)*step(8,30,R-B)*step(1120,1060,yy)*np.maximum(poly((0,850),(180,850),(260,960),(300,1130),(0,1130)),poly((1500,830),(1420,840),(1330,960),(1250,1040),(1250,1130),(1500,1130))))
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
low=step(1560,1680,yy+26*np.sin(xx*.013)+16*np.sin(xx*.031))
blossom=np.maximum(blur(m,1.2),low)
stems=step(35,55,G-B)*step(45,30,R-G)*step(1000,1040,yy)
sky=fill(src,np.maximum.reduce([petal_hole,big,cv2.dilate((stems>.3).astype(np.float32),np.ones((15,15))),cv2.dilate((m>.05).astype(np.float32),np.ones((9,9)))]))
free=blossom*(1-blur(cv2.dilate(big,np.ones((5,5))),1.5))

def paste(dst,alpha_map,box,at,scale=1.,flip=False,edge=0,mask=None,angle=0):
    """Copy a patch of blossoms from the painting. edge feathers the cut sides."""
    x,y,w,h=box;a=(free if mask is None else free*mask)[y:y+h,x:x+w].copy();c=src[y:y+h,x:x+w]
    if edge:
        l,r=edge;ex=np.arange(w,dtype=np.float32)
        if l:a*=step(0,l,ex)[None]
        if r:a*=step(0,r,w-ex)[None]
    if flip:a=a[:,::-1];c=c[:,::-1]
    M=cv2.getRotationMatrix2D((0,0),angle,scale);M[:,2]=(at[0],at[1]);size=(dst.shape[1],dst.shape[0])
    a=cv2.warpAffine(a,M,size,flags=cv2.INTER_AREA if scale<1 else cv2.INTER_CUBIC).clip(0,1)
    c=cv2.warpAffine(np.ascontiguousarray(c),M,size,flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    dst[:]=dst*(1-a[...,None])+c*a[...,None];np.maximum(alpha_map,a,out=alpha_map)
single=poly((1050,1190),(1150,1180),(1232,1255),(1215,1300),(1190,1345),(1130,1356),(1060,1300),feather=2)
def one(dst,al,at,scale,flip=False,angle=0):paste(dst,al,(1050,1185,185,175),at,scale,flip,mask=single,angle=angle)

def save(name,img,q):
    ok,buf=cv2.imencode('.webp',img.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q]);(OUT/name).write_bytes(buf);print(name,img.shape[1],img.shape[0],len(buf)//1024,'KB')
def finish(name,img,al):
    save(f'{name}.webp',img,88)
    # sway map: how far each spot may move, small and blurred
    s=blur(cv2.dilate(al,np.ones((23,23))),14);save(f'{name}-sway.webp',cv2.resize(cv2.merge([s*255]*3),None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),80)

# --- portrait: the painting itself, petals lifted, gaps covered ---
tall=src*(1-petal_hole[...,None])+sky*petal_hole[...,None]
hb=blur(cv2.dilate(big,np.ones((7,7))),2.5)[...,None];tall=tall*(1-hb)+sky*hb
al=free.copy()
paste(tall,al,(1190,1130,310,360),(-6,1165),1.05,flip=True,mask=poly((1200,1150),(1500,1100),(1500,1500),(1260,1480),(1260,1360),(1200,1300),feather=14))
paste(tall,al,(400,1440,460,220),(170,1400),.95,mask=poly((410,1450),(850,1440),(850,1650),(410,1650),feather=12))
one(tall,al,(250,1330),1.05,angle=14);one(tall,al,(868,1258),.98,flip=True,angle=-8)
finish('tall',tall,al)

# --- wide: the same sky stretched where it is soft, blossoms framing both sides ---
w,h=2400,1350
sx=np.interp(np.arange(w),[0,560,980,w],[0,290,690,W]);sy=np.interp(np.arange(h),[0,270,620,1010,h],[90,450,800,1300,1560])
k=lambda v,s:cv2.GaussianBlur(np.pad(v.astype(np.float32),200,mode='reflect',reflect_type='odd')[None],(0,0),s)[0][200:-200]
sx,sy=k(sx,60),k(sy,40)
wide=cv2.remap(sky,np.tile(sx[None].astype(np.float32),(h,1)),np.tile(sy[:,None].astype(np.float32),(1,w)),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
al=np.zeros((h,w),np.float32)
base=h-1690
band=poly((390,1450),(540,1500),(545,1330),(805,1330),(880,1480),(1010,1510),(1030,1620),(1170,1540),(1230,1560),(1260,1660),(1260,2000),(390,2000),feather=3)
def row(at,dy,scale=1.,flip=False,x=390,w=870):paste(wide,al,(x,1330,w,670),(at,base+1330+dy),scale,flip,edge=(70,70),mask=band)
for at,dy,flip in((250,-20,True),(900,-60,False),(1480,-30,True)):row(at,dy,1.,flip)
for at,dy,flip in((60,70,False),(560,40,False),(1180,50,True),(1700,60,False)):row(at,dy,1.06,flip)
paste(wide,al,(0,800,520,1200),(0,base+800),1.,edge=(0,150))
paste(wide,al,(1010,780,490,1220),(w-515,base+770),1.05,edge=(140,0))
paste(wide,al,(1190,1130,310,360),(-10,base+1165),1.05,flip=True,mask=poly((1200,1150),(1500,1100),(1500,1500),(1260,1480),(1260,1360),(1200,1300),feather=14))
for at,sc,flip,angle in(((95,1385),1.,True,8),((250,1330),1.05,False,14),((420,1405),.9,False,-14),((1010,1372),.88,True,10),((1690,1330),.95,False,16),((1800,1235),.8,True,-8)):
    one(wide,al,(at[0],base+at[1]),sc,flip,angle)
finish('wide',wide,al)

# --- petal strip, 3 cells of 256 ---
strip=np.zeros((256,768,4),np.float32)
for i,s in enumerate(sprites):
    f=236/max(s.shape[:2]);pm=s.copy();pm[...,:3]*=pm[...,3:]/255;pm=cv2.resize(pm,None,fx=f,fy=f,interpolation=cv2.INTER_CUBIC).clip(0,255)
    c=pm.copy();c[...,:3]=np.where(pm[...,3:]>0,pm[...,:3]/np.maximum(pm[...,3:],1)*255,0);ph,pw=c.shape[:2];oy,ox=(256-ph)//2,(256-pw)//2+i*256;strip[oy:oy+ph,ox:ox+pw]=c
save('petals.webp',strip,92)
