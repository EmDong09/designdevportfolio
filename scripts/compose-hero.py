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
big=np.maximum(big,poly((250,1350),(272,1348),(281,1344),(284,1334),(296,1327),(313,1328),(327,1336),(339,1350),(346,1372),(346,1392))) # tip of a petal hidden behind the first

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
# coral blossoms too close to the sunset in colour to be found that way, traced by hand
small_coral=poly((712,1380),(718,1365),(722,1352),(735,1347),(748,1352),(756,1368),(765,1352),(780,1348),(788,1352),(787,1362),(798,1366),(795,1378),(790,1392),(778,1400),(772,1408),(768,1416),(758,1414),(748,1408),(735,1410),(728,1400),(716,1396))
coral=poly((566,1385),(575,1378),(590,1376),(610,1383),(621,1390),(619,1365),(628,1350),(645,1341),(660,1342),(675,1355),(684,1372),(688,1390),(705,1376),(722,1375),(718,1395),(705,1418),(695,1428),(680,1445),(660,1455),(640,1465),(600,1463),(575,1450),(553,1425),(560,1412),(568,1405),(564,1395))
side_coral=poly((1281,1074),(1271,1086),(1265,1100),(1260,1112),(1261,1125),(1270,1135),(1285,1137),(1294,1143),(1300,1137),(1298,1131),(1305,1130),(1312,1140),(1326,1145),(1315,1154),(1308,1162),(1311,1174),(1319,1194),(1330,1208),(1340,1190),(1348,1158),(1374,1130),(1364,1106),(1342,1092),(1315,1085),(1293,1081))
m=np.maximum(m,cv2.erode(np.maximum(small_coral,coral),np.ones((5,5))))
m_left=m # the mirrored copy at the left edge has a flower where the side one would go
m=np.maximum(m,cv2.erode(side_coral,np.ones((5,5))))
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
free,free_left=(b*(1-blur(cv2.dilate(big,np.ones((5,5))),1.5)) for b in (blossom,np.maximum(blur(m_left,1.2),low)))

def trim(colour,inside,band):
    """Shrink a rough cutout so its edge follows petal outlines instead of a straight line."""
    solid=(inside>.5).astype(np.uint8);pad=cv2.copyMakeBorder(solid,1,1,1,1,cv2.BORDER_CONSTANT,value=0)
    depth=cv2.distanceTransform(pad,cv2.DIST_L2,5)[1:-1,1:-1]
    marks=np.zeros(solid.shape,np.int32);marks[depth>band]=2;marks[depth<=3]=1
    cv2.watershed(cv2.GaussianBlur(colour,(0,0),1.2).clip(0,255).astype(np.uint8),marks)
    return cv2.GaussianBlur((marks==2).astype(np.float32),(0,0),1.1)
# Cuts that run through the gaps between flowers, so no patch leaves half a blossom behind.
upper=poly((850,1240),(1050,1240),(1045,1325),(1020,1355),(1012,1400),(965,1390),(870,1372),feather=1) # flower above the white one
spray=poly((850,1240),(1050,1240),(1052,1330),(1080,1346),(1160,1375),(1155,1470),(1125,1500),(1152,1513),(1142,1560),(1090,1577),(1035,1552),(1030,1512),(1000,1507),(957,1492),(950,1400),(870,1372),feather=1) # with the white one
tuft=poly((1030,1512),(1045,1498),(1075,1512),(1110,1505),(1125,1500),(1152,1513),(1142,1560),(1090,1577),(1035,1552),feather=1) # half-hidden blossom under the white one
corner=poly((1046,1240),(1300,1240),(1300,1352),(1046,1352),feather=1) # foot of the blossom at the top right
shard=poly((1180,1282),(1212,1280),(1226,1290),(1234,1345),(1180,1345)) # scrap of the next flower, cut off by the edge of the mirrored patch
laid=[] # where each patch of the painting ended up, so its blossoms can be found again
def paste(dst,alpha_map,box,at,scale=1.,flip=False,mask=None,angle=0,keep=(0,0,1),band=75,skip=None,cutout=None):
    """Copy a patch of blossoms from the painting. keep=(left,right,bottom,top) leaves that side untrimmed, for screen edges and open sky. skip leaves blossoms out. cutout replaces the usual outline of the flowers."""
    x,y,w,h=box;c=src[y:y+h,x:x+w];a=(free if cutout is None else cutout)[y:y+h,x:x+w]
    if skip is not None:a=a*(1-cv2.dilate(skip,np.ones((9,9)))[y:y+h,x:x+w])
    rough=np.ones((h,w),np.float32) if mask is None else mask[y:y+h,x:x+w]
    l,r,low,top=(200*k for k in (*keep,0)[:4])
    rough=cv2.copyMakeBorder(rough,top,low,l,r,cv2.BORDER_REPLICATE);wide_c=cv2.copyMakeBorder(c,top,low,l,r,cv2.BORDER_REPLICATE)
    a=a*(trim(wide_c,rough,band)[top:top+h,l:l+w] if band else rough[top:top+h,l:l+w])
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
raw=[];pieces=[];flowers=[] # raw: as painted, to recognise a blossom. pieces: made whole, to draw it.
petal_like=((src.min(2)>150)&(src[...,2]>215)).astype(np.float32)*free # blue is the first channel, red the last
grain=brush[np.arange(H)%420+100] # brushwork from open sky only
def whole(shape,centre,core):
    """Complete a petal: colour hidden or background parts from the petal itself. Returns it with how much was really visible."""
    ys,xs=np.where(shape>.02);y0,y1,x0,x1=max(ys.min()-6,0),min(ys.max()+7,H),max(xs.min()-6,0),min(xs.max()+7,W)
    a=shape[y0:y1,x0:x1];near=np.hypot(xx-centre[0],yy-centre[1])[y0:y1,x0:x1]<core*1.15
    ok=np.maximum(petal_like[y0:y1,x0:x1],near*free[y0:y1,x0:x1]*(src[y0:y1,x0:x1,2]-src[y0:y1,x0:x1,1]<32))
    # low in the painting the ground's grain nearly passes for petal, but its red is darker
    red=src[y0:y1,x0:x1,2];ok=ok*(near|(red>np.median(red[(ok>.9)&(a>.9)])-14))
    ok=cv2.erode((ok>.9).astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32)*(a>.5)
    known=petal_like[y0:y1,x0:x1]*ok # stems and stamens must not tint the filled part
    filled=fill(src[y0:y1,x0:x1],1-known);k=blur(ok,1.6)[...,None]*ok[...,None]
    return x0,y0,np.dstack([src[y0:y1,x0:x1]*k+(filled+grain[y0:y1,x0:x1]*.5)*(1-k),a]),float(ok[a>.9].mean())
def borrow(p,frm,to,centre):
    """Turn and scale a complete petal of the same blossom into the place of a hidden one."""
    x0,y0,img=p;a0,r0=np.arctan2(frm[1],frm[0]),np.hypot(*frm);a1,r1=np.arctan2(to[1],to[0]),np.hypot(*to)
    k=np.clip(r1/r0,.75,1.3);t=a1-a0;R=np.array([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]])*k
    h_,w_=img.shape[:2];q=(R@(np.array([[x0,x0+w_,x0,x0+w_],[y0,y0,y0+h_,y0+h_]],float)-np.array(centre)[:,None]))+np.array(centre)[:,None]
    o=np.floor(q.min(1)).astype(int);e=np.ceil(q.max(1)).astype(int);T=np.column_stack([R,R@(np.array([x0,y0])-centre)+centre-o])
    colour=cv2.warpAffine(img[...,:3],T,tuple(e-o),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    return int(o[0]),int(o[1]),np.dstack([colour,cv2.warpAffine(img[...,3],T,tuple(e-o),flags=cv2.INTER_LINEAR)])
for n,((px,py),core,petals) in enumerate(BLOSSOMS):
    parts=[];seen=[];tips=[np.mean(o,0)-(px,py) for o in petals]
    for outline in petals:
        m0=np.zeros((H,W),np.uint8);cv2.fillPoly(m0,[rounded(outline,(px,py)).astype(np.int32)],1)
        m0=blur(cv2.dilate(m0,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))).astype(np.float32),1.1)
        parts.append(len(raw));raw.append(cut(m0,free));x0,y0,p,part=whole(m0,(px,py),core);pieces.append((x0,y0,p));seen.append(part)
    for q,part in enumerate(seen):
        if part>=.62:continue
        # the most similar petal in length, out of those that are clearly visible
        best=min((o for o in range(len(seen)) if seen[o]>=min(.85,max(seen))),key=lambda o:abs(np.log(np.hypot(*tips[o])/np.hypot(*tips[q]))))
        pieces[parts[q]]=borrow(pieces[parts[best]],tips[best],tips[q],(px,py));print('blossom',n,'petal',q,'borrowed from',best)
    middle=step(core+5,core-7,np.hypot(xx-px,yy-py));parts.append(len(raw));raw.append(cut(middle,free));pieces.append(cut(middle,free))
    flowers.append({'c':[px,py],'parts':parts,'dir':[round(float(np.arctan2(t[1],t[0])),3) for t in tips]})
def placed(p,M,wid,hgt):
    """One piece moved by M: its window on the canvas and its pixels there, or nothing if it is off the canvas."""
    x0,y0,p=p;ph,pw=p.shape[:2]
    q=M@np.array([[x0,x0+pw,x0,x0+pw],[y0,y0,y0+ph,y0+ph],[1,1,1,1]]);bx,by=np.floor(q.min(1)).astype(int);ex,ey=np.ceil(q.max(1)).astype(int)
    l,t,r_,b_=max(bx,0),max(by,0),min(ex,wid),min(ey,hgt)
    if r_-l<8 or b_-t<8:return None
    T=M.copy();T[:,2]=M@np.array([x0,y0,1])-(bx,by);colour=cv2.warpAffine(p[...,:3],T,(ex-bx,ey-by),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    a=cv2.warpAffine(p[...,3],T,(ex-bx,ey-by),flags=cv2.INTER_LINEAR).clip(0,1)
    return (slice(t,b_),slice(l,r_)),colour[t-by:b_-by,l-bx:r_-bx],a[t-by:b_-by,l-bx:r_-bx]
def detach(name,img,al,plate):
    """Find blossoms that are fully visible, take them off the picture and paint in what is behind."""
    hgt,wid=img.shape[:2];taken=np.zeros((hgt,wid),np.float32);found=[]
    for M in reversed(laid):
        for k,f in enumerate(flowers):
            c=M@np.array([*f['c'],1])
            if not(-60<c[0]<wid+60 and -60<c[1]<hgt+60):continue
            good=[]
            for i in f['parts']:
                q=placed(raw[i],M,wid,hgt)
                if not q:continue
                at,colour,a=q;solid=a>.9
                if solid.sum()<120 or (raw[i][2][...,3]>.9).sum()*.55>solid.sum()/abs(np.linalg.det(M[:,:2])):continue
                if np.abs(colour-img[at]).mean(2)[solid].mean()<=6:good.append(i)
            if len(good)<3:continue
            # A blossom moves with all its petals, except ones the painting's own edge cuts through.
            use=[i for i in f['parts'] if i in good or (pieces[i][0]>0 and pieces[i][1]>0 and pieces[i][0]+pieces[i][2].shape[1]<W and pieces[i][1]+pieces[i][2].shape[0]<H)]
            use=[i for i in use if placed(pieces[i],M,wid,hgt)]
            for i in use:
                at,_,a=placed(pieces[i],M,wid,hgt);np.maximum(taken[at],a,out=taken[at])
            found.append({'f':k,'M':M,'use':use,'m':[round(float(v),4) for v in M.T.reshape(-1)],'p':[f['parts'].index(i) for i in use]})
    # Clear a little past each petal so no rim of it stays behind. Its place shows the open sky
    # near the edge of the bouquet and soft flower colour further in.
    gone=cv2.dilate((taken>.04).astype(np.float32),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))
    # Background showing right beside a petal is already correct, so leave it as painted.
    warm=(img.min(2)<168)&(img[...,1]<196)
    gone=np.where((taken<.04)&((al<.12)|warm)&(cv2.dilate(((al>.12)&~warm).astype(np.uint8),np.ones((3,3)))<1),0,gone).astype(np.float32)
    # Scraps of a lifted blossom that its outlines missed go too.
    count,label,stats,_=cv2.connectedComponentsWithStats(((al>.3)&(gone<.5)).astype(np.uint8));beside=set(np.unique(label[cv2.dilate(gone,np.ones((9,9)))>.5]))
    scraps=np.isin(label,[k for k in range(1,count) if stats[k,4]<2200 and k in beside]).astype(np.float32)
    gone=np.maximum(gone,cv2.dilate(scraps,np.ones((9,9))))
    dusk=warm&(al>.6) # the dark ground low in the painting
    solid=((al>.6)&(scraps<.5)&~dusk).astype(np.float32);near=fill(np.dstack([solid,dusk.astype(np.float32),solid*0]),gone)
    inside=step(.55,.8,near[...,0]);ground=(near[...,1]/np.maximum(1-near[...,0],.02)).clip(0,1)[...,None]
    leaf=fill(img,np.maximum(gone,((al<.9)|(img.min(2)<178)).astype(np.float32)))
    plate=plate*(1-ground)+fill(img,1-dusk*(gone<.5))*ground
    backing=plate*(1-inside[...,None])+leaf*inside[...,None];soft=blur(gone,1.5)[...,None]
    save(f'{name}-bed.webp',backing*soft+img*(1-soft),86)
    behind=al*(1-soft[...,0])+inside*soft[...,0]
    # The still picture is the same blossoms at rest, so the animation can start from it unseen.
    img[:]=backing*soft+img*(1-soft)
    for f in reversed(found):
        for i in f['use']:
            at,colour,a=placed(pieces[i],f['M'],wid,hgt);img[at]=img[at]*(1-a[...,None])+colour*a[...,None]
    for f in found:del f['M'],f['use']
    print(name,'blossoms',len(found),'petals',sum(len(f['p'])-1 for f in found));return found,behind

# --- portrait: the painting itself, petals lifted, gaps covered ---
tall=src*(1-petal_hole[...,None])+sky*petal_hole[...,None]
hb=blur(cv2.dilate(big,np.ones((7,7))),2.5)[...,None];tall=tall*(1-hb)+sky*hb
al=free.copy();laid.append(np.eye(3)[:2])
paste(tall,al,(1180,1080,320,440),(-6,1110),1.05,flip=True,keep=(0,1,0),cutout=free_left,skip=shard)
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
def row(at,dy,scale=1.,flip=False):
    # the white spray only comes along where nothing later covers part of it, and the big coral one just a few times
    paste(wide,al,(390,1330,870,670),(at,base+1330+dy),scale,flip,keep=(0,0,1,1),skip=np.maximum.reduce([corner,spray if at in(250,1480,1700) else upper,coral*(at not in(250,900)),small_coral*(at in(1180,1480,1700)),tuft*(at==900)]))
for at,dy,flip in((250,-20,True),(900,-60,False),(1480,-30,True)):row(at,dy,1.,flip)
for at,dy,flip in((60,70,False),(560,40,False),(1180,50,True),(1700,60,False)):row(at,dy,1.06,flip)
paste(wide,al,(0,800,520,1200),(0,base+800),1.,keep=(1,0,1),band=130)
def bloom(dst,alpha_map,k,at,scale=1.,angle=0,flip=False):
    """Lay a complete blossom, number k in blossoms.py, with its centre at a spot."""
    M=cv2.getRotationMatrix2D((0,0),angle,scale)[:,:2]@np.diag([-1. if flip else 1.,1.]);M=np.column_stack([M,np.array(at)-M@np.array(flowers[k]['c'],float)]);laid.append(M)
    for i in flowers[k]['parts']:
        q=placed(pieces[i],M,dst.shape[1],dst.shape[0])
        if q:spot,c,a=q;dst[spot]=dst[spot]*(1-a[...,None])+c*a[...,None];np.maximum(alpha_map[spot],a,out=alpha_map[spot])
# the clumps in the middle and right of it are built from whole blossoms, back to front
for k,at,sc,angle,flip in((19,(975,1112),1.25,-10,False),(18,(890,1122),1.3,12,True),(19,(1625,1168),1.3,-12,False),(14,(1712,1150),1.35,10,False),(18,(1905,1128),1.4,-14,False),(14,(1985,1120),1.3,-20,True),(19,(2085,1135),1.35,14,True),
                          (15,(1815,1150),1.2,8,False),(18,(2130,1200),1.25,10,True),(9,(1890,1205),1.15,-6,False),(11,(1660,1215),1.35,8,False),(7,(2015,1190),1.0,12,True),(16,(1575,1215),1.4,0,False),(8,(2095,1255),1.15,6,True),(16,(1955,1262),1.35,20,True)):
    bloom(wide,al,k,at,sc,angle,flip)
paste(wide,al,(1010,780,490,1220),(w-511,base+770),1.05,keep=(0,1,1),band=130,skip=spray)
paste(wide,al,(1180,1080,320,440),(-10,base+1110),1.05,flip=True,keep=(0,1,0),cutout=free_left,skip=shard)
# a whole pink blossom over the straight edge left where the large loose petal was lifted
pink=poly((868,1530),(880,1512),(900,1512),(922,1536),(930,1515),(950,1504),(970,1508),(980,1530),(979,1552),(1005,1560),(990,1572),(965,1585),(960,1598),(905,1604),(897,1587),(872,1562),feather=1)
paste(wide,al,(860,1495,155,120),(250,base+1430),1.3,mask=pink,band=0)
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
