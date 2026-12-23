"""Builds the home hero images from scripts/hero/painting.jpg (1500 x 2000).

Every pixel comes from the painting: petals are lifted out so they can move, and
the wide version rearranges the same sky and blossoms. Only needed when the
artwork changes: pip install opencv-python-headless numpy && python3 scripts/compose-hero.py
"""
from pathlib import Path
import json, sys
import cv2, numpy as np
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT/'hero'))
from blossoms import BLOSSOMS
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
high=step(1080,1020,yy) # pale sky sits close to petal colour up here, so be stricter
m=step(158,190,B)*(step(226,242,R)*(1-high)+step(240,250,R)*high)*near
stems=step(35,55,G-B)*step(45,30,R-G)*step(205,185,R)*step(1000,1040,yy)
m=np.maximum(m,blur(cv2.morphologyEx((stems>.4).astype(np.float32),cv2.MORPH_CLOSE,np.ones((7,7))),1.)*near)
# rose blossoms in shadow, high on both sides
m=np.maximum(m,step(52,74,R-G)*step(8,30,R-B)*step(1120,1060,yy)*np.maximum(poly((0,850),(180,850),(260,960),(300,1130),(0,1130)),poly((1500,830),(1420,840),(1330,960),(1250,1040),(1250,1130),(1500,1130))))
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
low=step(1560,1680,yy+26*np.sin(xx*.013)+16*np.sin(xx*.031))
blossom=np.maximum(blur(m,1.2),low)
hole=np.maximum.reduce([petal_hole,big,cv2.dilate((stems>.3).astype(np.float32),np.ones((15,15))),cv2.dilate((m>.05).astype(np.float32),np.ones((9,9)))])
# background blossoms on the right are laid in with the flowers, so clear them from the sky
rose=(step(40,60,R-G)*step(195,175,G)*poly((1225,1000),(1500,1000),(1500,1330),(1225,1330))>.4).astype(np.float32)
hole=np.maximum(hole,cv2.dilate(rose,np.ones((21,21))))
sky=fill(src,hole)
def wash(img,sx,sy):
    """Broad colour only, with the clouds and brushwork blurred away."""
    small=cv2.resize(img,None,fx=.125,fy=.125,interpolation=cv2.INTER_AREA)
    return cv2.resize(cv2.GaussianBlur(small,(0,0),sx/8,sigmaY=sy/8,borderType=cv2.BORDER_REPLICATE),(img.shape[1],img.shape[0]),interpolation=cv2.INTER_CUBIC)
# Filled gaps get real brushwork: the texture of clean sky higher up, mirrored.
brush=sky-blur(sky,20)
gap=blur(cv2.dilate(hole,np.ones((15,15))),9)[...,None]
donor=np.roll(brush[:,::-1],480,axis=0)
sky=sky+donor*gap*step(820,900,yy)[...,None]
sky=sky+brush[:,::-1]*blur(petal_hole,6)[...,None]*(1-step(820,900,yy))[...,None]
free=blossom*(1-blur(cv2.dilate(big,np.ones((5,5))),1.5))

def trim(colour,inside,band):
    """Shrink a rough cutout so its edge follows petal outlines instead of a straight line."""
    solid=(inside>.5).astype(np.uint8);pad=cv2.copyMakeBorder(solid,1,1,1,1,cv2.BORDER_CONSTANT,value=0)
    depth=cv2.distanceTransform(pad,cv2.DIST_L2,5)[1:-1,1:-1]
    marks=np.zeros(solid.shape,np.int32);marks[depth>band]=2;marks[depth<=3]=1
    cv2.watershed(cv2.GaussianBlur(colour,(0,0),1.2).clip(0,255).astype(np.uint8),marks)
    return cv2.GaussianBlur((marks==2).astype(np.float32),(0,0),1.1)
laid=[] # where each patch of the painting ended up, so its blossoms can be found again
def paste(dst,alpha_map,box,at,scale=1.,flip=False,mask=None,angle=0,keep=(0,0,1),band=75):
    """Copy a patch of blossoms from the painting. keep=(left,right,bottom) leaves that side untrimmed, for screen edges."""
    x,y,w,h=box;c=src[y:y+h,x:x+w];a=free[y:y+h,x:x+w]
    rough=np.ones((h,w),np.float32) if mask is None else mask[y:y+h,x:x+w]
    l,r,low=(200*k for k in keep)
    rough=cv2.copyMakeBorder(rough,0,low,l,r,cv2.BORDER_REPLICATE);wide_c=cv2.copyMakeBorder(c,0,low,l,r,cv2.BORDER_REPLICATE)
    a=a*(trim(wide_c,rough,band)[:h,l:l+w] if band else rough[:h,l:l+w])
    if flip:a=a[:,::-1];c=c[:,::-1]
    M=cv2.getRotationMatrix2D((0,0),angle,scale);M[:,2]=(at[0],at[1]);size=(dst.shape[1],dst.shape[0])
    laid.append(M@np.array([[-1 if flip else 1,0,x+w-1 if flip else -x],[0,1,-y],[0,0,1]],np.float64))
    a=cv2.warpAffine(np.ascontiguousarray(a),M,size,flags=cv2.INTER_CUBIC).clip(0,1)
    c=cv2.warpAffine(np.ascontiguousarray(c),M,size,flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    dst[:]=dst*(1-a[...,None])+c*a[...,None];np.maximum(alpha_map,a,out=alpha_map)
single=poly((1050,1190),(1150,1180),(1232,1255),(1215,1300),(1190,1345),(1130,1356),(1060,1300),feather=2)
def one(dst,al,at,scale,flip=False,angle=0):paste(dst,al,(1050,1185,185,175),at,scale,flip,mask=single,angle=angle,band=0)

def save(name,img,q):
    ok,buf=cv2.imencode('.webp',img.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q]);(OUT/name).write_bytes(buf);print(name,img.shape[1],img.shape[0],len(buf)//1024,'KB')
def finish(name,img,al,horizon,behind):
    save(f'{name}.webp',img,88)
    # mask, half size: green is how far the breeze moves each spot, red is where the clouds stay still
    sway=blur(cv2.dilate(al,np.ones((23,23))),14)
    still=np.maximum(behind,step(*horizon,np.arange(img.shape[0],dtype=np.float32))[:,None])
    save(f'{name}-mask.webp',cv2.resize(cv2.merge([still*0,sway*255,still*255]),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),101)
def strip(name,first,second,start,join,rows):
    """Loop of clouds without their broad colour, stored around mid grey. second takes over from first, then wraps back to it."""
    n=second.shape[1];end=start+n;fade=join[1]-join[0];period=end-fade;x=np.arange(end,dtype=np.float32)
    ramp=lambda a,b:(lambda t:t*t*(3-2*t))(step(a,b,x))[None,:,None]
    a=np.zeros((rows,end,3),np.float32);b=a.copy();a[:,:first.shape[1]]=first[:rows];b[:,start:]=second[:rows]
    k=ramp(*join);loop=a*(1-k)+b*k;t=ramp(period,end)[:,period:]
    loop[:,:fade]=loop[:,period:]*(1-t)+loop[:,:fade]*t;loop=loop[:,:period]
    save(f'{name}-clouds.webp',np.concatenate([loop[:,-2:],loop,loop[:,:2]],1)+128,86);print(name,'cloud loop',period)
    return loop

# --- clouds: the sky minus its broad colour ---
clouds=sky-wash(sky,190,190)
# The pale lens circle belongs to the camera, not the sky, so it must not drift. Measure
# its lightening across the rim at each angle and lift it off.
cx,cy,rad=490,640,150
polar=cv2.warpPolar(clouds,(200,720),(cx,cy),200,cv2.WARP_POLAR_LINEAR)
rim=np.median(polar[:,130:143],1)-np.median(polar[:,157:170],1)
rim=np.concatenate([rim]*3);bell=np.hanning(91)/np.hanning(91).sum()
rim=np.stack([np.convolve(rim[:,c],bell,'same') for c in range(3)],1)[720:1440]
rr=np.hypot(xx-cx,yy-cy);turn=((np.degrees(np.arctan2(yy-cy,xx-cx))%360)*2).astype(int)%720
lift=rim.clip(0,None).astype(np.float32)[turn]*(np.clip(rr/rad,0,1)*step(rad+3,rad-4,rr))[...,None]
clouds=clouds-lift
# repaint the thin rim itself with neighbouring colour and brushwork
ring=((rr>rad-17)&(rr<rad+15)).astype(np.float32);soft=blur(ring,4)[...,None]
clouds=clouds*(1-soft)+(fill(clouds,ring)+brush[:,::-1])*soft
# rows with background blossoms are swapped for clean sky from higher up
below=step(1080,1170,yy)[...,None]
clouds=clouds*(1-below)+np.roll(clouds,600,axis=0)*below
# the boldest cluster should appear once: the second stretch gets wisps from the top of the sky instead
cluster=blur(poly((770,690),(900,600),(1060,640),(1080,860),(960,920),(780,900)),45)[...,None]
second=clouds*(1-cluster)+np.roll(clouds,(500,-40),axis=(0,1))*cluster

# --- blossoms cut into petals ---
def cut(shape,a,room=6):
    """Crop one piece of the painting with soft edges."""
    ys,xs=np.where(shape>.02);x0,x1,y0,y1=max(xs.min()-room,0),min(xs.max()+room,W-1),max(ys.min()-room,0),min(ys.max()+room,H-1)
    return x0,y0,np.dstack([src[y0:y1+1,x0:x1+1],(shape*a)[y0:y1+1,x0:x1+1]])
def rounded(points,centre):
    p=np.array([centre,*points],np.float32)
    for _ in range(3):p=np.stack([p*.75+np.roll(p,-1,0)*.25,p*.25+np.roll(p,-1,0)*.75],1).reshape(-1,2) # Chaikin
    return p
pieces=[];flowers=[]
for (px,py),core,petals in BLOSSOMS:
    parts=[]
    for outline in petals:
        m0=np.zeros((H,W),np.uint8);cv2.fillPoly(m0,[rounded(outline,(px,py)).astype(np.int32)],1)
        m0=cv2.dilate(m0,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
        parts.append(len(pieces));pieces.append(cut(blur(m0.astype(np.float32),1.6),free))
    middle=step(core+5,core-7,np.hypot(xx-px,yy-py));parts.append(len(pieces));pieces.append(cut(middle,free))
    tips=[np.mean(o,0)-(px,py) for o in petals]
    flowers.append({'c':[px,py],'parts':parts,'dir':[round(float(np.arctan2(t[1],t[0])),3) for t in tips]})
def detach(name,img,al,plate):
    """Find blossoms that are fully visible, take them off the picture and paint in what is behind."""
    hgt,wid=img.shape[:2];taken=np.zeros((hgt,wid),np.float32);found=[]
    for M in reversed(laid):
        for k,f in enumerate(flowers):
            c=M@np.array([*f['c'],1])
            if not(-60<c[0]<wid+60 and -60<c[1]<hgt+60):continue
            good=[];areas=[]
            for i in f['parts']:
                x0,y0,p=pieces[i];ph,pw=p.shape[:2]
                q=(M@np.array([[x0,x0+pw,x0,x0+pw],[y0,y0,y0+ph,y0+ph],[1,1,1,1]]));bx,by=np.floor(q.min(1)).astype(int);ex,ey=np.ceil(q.max(1)).astype(int)
                T=M.copy();T[:,2]=M@np.array([x0,y0,1])-(bx,by);out=cv2.warpAffine(p,T,(ex-bx,ey-by),flags=cv2.INTER_CUBIC)
                l,t=max(bx,0),max(by,0);rr_,bb=min(ex,wid),min(ey,hgt)
                if rr_-l<8 or bb-t<8:continue
                out=out[t-by:bb-by,l-bx:rr_-bx];a=out[...,3].clip(0,1);solid=a>.9
                if solid.sum()<120 or (p[...,3]>.9).sum()*.55>solid.sum()/abs(np.linalg.det(M[:,:2])):continue
                if np.abs(out[...,:3]-img[t:bb,l:rr_]).mean(2)[solid].mean()>6 or taken[t:bb,l:rr_][solid].mean()>.06:continue
                good.append(i);areas.append((t,bb,l,rr_,a))
            if f['parts'][-1] not in good or len(good)<3:continue
            for t,bb,l,rr_,a in areas:np.maximum(taken[t:bb,l:rr_],a,out=taken[t:bb,l:rr_])
            found.append({'f':k,'m':[round(float(v),4) for v in M.T.reshape(-1)],'p':[f['parts'].index(i) for i in good]})
    # Clear a little past each petal so no rim of it stays behind. Its place shows the open sky
    # near the edge of the bouquet and soft flower colour further in.
    gone=cv2.dilate((taken>.04).astype(np.float32),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
    solid=(al>.6).astype(np.float32);inside=step(.55,.8,fill(np.dstack([solid]*3),gone)[...,0])
    leaf=fill(img,np.maximum(gone,((al<.9)|(img.min(2)<178)).astype(np.float32)))
    backing=plate*(1-inside[...,None])+leaf*inside[...,None];soft=blur(gone,1.5)[...,None]
    save(f'{name}-bed.webp',backing*soft+img*(1-soft),86)
    behind=al*(1-soft[...,0])+inside*soft[...,0]
    print(name,'blossoms',len(found),'petals',sum(len(f['p'])-1 for f in found));return found,behind

# --- portrait: the painting itself, petals lifted, gaps covered ---
tall=src*(1-petal_hole[...,None])+sky*petal_hole[...,None]
hb=blur(cv2.dilate(big,np.ones((7,7))),2.5)[...,None];tall=tall*(1-hb)+sky*hb
al=free.copy();laid.append(np.eye(3)[:2])
paste(tall,al,(1180,1080,320,440),(-6,1110),1.05,flip=True,keep=(0,1,0))
paste(tall,al,(400,1420,480,300),(170,1385),.95,keep=(0,0,0))
one(tall,al,(250,1330),1.05,angle=14);one(tall,al,(868,1258),.98,flip=True,angle=-8)
one(tall,al,(918,1352),.6,angle=18)
strip('tall',clouds,np.roll(second,-160,axis=0),1220,(1220,1490),1240)
tall_blossoms,behind=detach('tall',tall,al,sky);finish('tall',tall,al,(1060,1230),behind);laid.clear()

# --- wide: the same sky stretched where it is soft, blossoms framing both sides ---
w,h=2400,1350
# Broad colour runs the full sunset, squeezed slightly to fit. Clouds and texture sit
# on top close to their painted size. The painting is narrower than the screen, so a
# second stretch of its sky, taken from lower down, carries on where the first ends.
ZOOM=1.15
sy=np.interp(np.arange(h),[0,1010,h],[120,1230,1420]).astype(np.float32)
sx=np.linspace(0,W-1,w,dtype=np.float32)
colour=cv2.remap(sky,np.tile(sx[None],(h,1)),np.tile(sy[:,None],(1,w)),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
place=lambda img,top:cv2.warpAffine(img,np.float32([[ZOOM,0,0],[0,ZOOM,-top*ZOOM]]),(int(W*ZOOM),h),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
loop=strip('wide',place(clouds*(1-.3*cluster),200),place(second,420),1130,(1430,1700),h)
wide=wash(colour,300,130)+loop[:,:w]
wide[:,:int(W*ZOOM)]+=place(lift,200)
plate=wide.copy();al=np.zeros((h,w),np.float32)
base=h-1690
# darker blossoms far behind, laid straight onto the sky
far=(step(176,162,G)*(1-cv2.dilate(m,np.ones((7,7))))*poly((440,1185),(860,1185),(860,1400),(440,1430))>.5).astype(np.uint8)
n,lab,stat,_=cv2.connectedComponentsWithStats(far);far=np.isin(lab,[k for k in range(1,n) if stat[k,4]>700]).astype(np.float32)
tone=blur(src*far[...,None],12)/np.maximum(blur(far,12),1e-3)[...,None];far=blur(far,1.8)*.8
for x0,y0,size,flip in((640,870,1.,False),(1370,900,.86,True)):
    a=far[1170:1450,430:880];c=tone[1170:1450,430:880]
    if flip:a=a[:,::-1];c=c[:,::-1]
    a=cv2.resize(a,None,fx=size,fy=size,interpolation=cv2.INTER_AREA)[...,None];c=cv2.resize(c,None,fx=size,fy=size,interpolation=cv2.INTER_AREA)
    spot=wide[y0:y0+a.shape[0],x0:x0+a.shape[1]];spot[:]=spot*(1-a)+c*a;np.maximum(al[y0:y0+a.shape[0],x0:x0+a.shape[1]],a[...,0],out=al[y0:y0+a.shape[0],x0:x0+a.shape[1]])
def row(at,dy,scale=1.,flip=False):paste(wide,al,(390,1330,870,670),(at,base+1330+dy),scale,flip)
for at,dy,flip in((250,-20,True),(900,-60,False),(1480,-30,True)):row(at,dy,1.,flip)
for at,dy,flip in((60,70,False),(560,40,False),(1180,50,True),(1700,60,False)):row(at,dy,1.06,flip)
paste(wide,al,(0,800,520,1200),(0,base+800),1.,keep=(1,0,1),band=130)
paste(wide,al,(1010,780,490,1220),(w-511,base+770),1.05,keep=(0,1,1),band=130)
paste(wide,al,(1180,1080,320,440),(-10,base+1110),1.05,flip=True,keep=(0,1,0))
for at,sc,flip,angle in(((95,1385),1.,True,8),((250,1330),1.05,False,14),((420,1405),.9,False,-14),((1010,1372),.88,True,10),((1690,1330),.95,False,16),((1800,1235),.8,True,-8)):
    one(wide,al,(at[0],base+at[1]),sc,flip,angle)
wide_blossoms,behind=detach('wide',wide,al,plate);finish('wide',wide,al,(840,1000),behind)

# --- petal strip, 3 cells of 256 ---
strip=np.zeros((256,768,4),np.float32)
for i,s in enumerate(sprites):
    f=236/max(s.shape[:2]);pm=s.copy();pm[...,:3]*=pm[...,3:]/255;pm=cv2.resize(pm,None,fx=f,fy=f,interpolation=cv2.INTER_CUBIC).clip(0,255)
    c=pm.copy();c[...,:3]=np.where(pm[...,3:]>0,pm[...,:3]/np.maximum(pm[...,3:],1)*255,0);ph,pw=c.shape[:2];oy,ox=(256-ph)//2,(256-pw)//2+i*256;strip[oy:oy+ph,ox:ox+pw]=c
save('petals.webp',strip,92)

# --- petal atlas and where every blossom goes ---
aw=1024;x=y=row_h=0;cells=[]
order=sorted(range(len(pieces)),key=lambda i:-pieces[i][2].shape[0]);spots={}
for i in order:
    ph,pw=pieces[i][2].shape[:2]
    if x+pw+2>aw:x=0;y+=row_h+2;row_h=0
    spots[i]=(x,y);x+=pw+2;row_h=max(row_h,ph)
atlas=np.zeros((y+row_h,aw,4),np.float32)
for i,(x0,y0,p) in enumerate(pieces):
    ax,ay=spots[i];ph,pw=p.shape[:2];atlas[ay:ay+ph,ax:ax+pw]=p*[1,1,1,255];cells.append([ax,ay,pw,ph,int(x0),int(y0)])
save('blossoms.webp',atlas,90)
(OUT/'blossoms.json').write_text(json.dumps({'size':[aw,atlas.shape[0]],'cells':cells,'flowers':flowers,'wide':wide_blossoms,'tall':tall_blossoms},separators=(',',':')))
