# Cuts Emily's flock into the sheet the Playground page draws from: one row for each bird, wings turning from down to up.
# Run: python3 scripts/cut-birds.py <the bird drawing, a transparent 2000 by 1400 file>
import json,sys
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
OUT=Path(__file__).parent.parent/'site/assets/playground/birds.webp'
def ease(u):u=np.clip(u,0,1);return u*u*(3-2*u)
flock=Image.open(sys.argv[1]).convert('RGBA');near=np.asarray(flock.split()[3].filter(ImageFilter.MaxFilter(5)))>40
seen=np.zeros(near.shape,bool);boxes=[]
for y,x in zip(*np.nonzero(near)):
    if seen[y,x]:continue
    queue=deque([(y,x)]);seen[y,x]=True;l,t,r,b=x,y,x,y
    while queue:
        v,u=queue.popleft();l,t,r,b=min(l,u),min(t,v),max(r,u),max(b,v)
        for p,q in((v+1,u),(v-1,u),(v,u+1),(v,u-1)):
            if near[p,q] and not seen[p,q]:seen[p,q]=True;queue.append((p,q))
    boxes.append((int(l),int(t),int(r)+1,int(b)+1))
boxes.sort()
# Where each bird's wings are, read off the drawing at six times its size: shoulder, left wing tip, right wing tip, then parts that stay still.
JOINTS=[((120,85),(35,55),(150,30),(155,125)),((95,105),(38,110),(132,33),(107,135)),((49,70),(44,120),(144,42)),((106,80),(34,95),(188,58),(118,102)),
 ((113,85),(35,95),(168,28),(126,102)),((78,80),(35,30),(160,65),(70,110)),((95,40),(30,45),(180,50),(75,90)),((117,95),(34,145),(157,40),(132,135)),
 ((104,75),(29,88),(174,30),(124,115)),((91,75),(28,58),(166,45),(106,128)),((103,90),(30,110),(168,30),(120,135)),((90,85),(55,50),(145,35),(135,120),(30,110)),
 ((55,40),(38,125),(160,55)),((112,90),(32,105),(187,73),(114,30),(145,118)),((104,80),(26,60),(194,35),(136,100)),((121,100),(26,98),(171,32),(131,122)),
 ((113,35),(30,130),(168,85)),((115,120),(35,70),(205,30),(135,155)),((98,110),(32,80),(178,32),(122,155)),((137,80),(27,55),(215,32),(192,110),(112,40)),((101,40),(32,85),(206,105),(94,95))]
assert len(boxes)==len(JOINTS)
# One row for each bird. Its wings turn at the shoulder in small steps, down to up, and are never stretched. In the middle is the drawing itself.
CELL,BIG,STEP,DOWN,UP=60,4,4,-60,44
BLUR=np.exp(-np.arange(-4,5)**2/(2*1.2**2));BLUR/=BLUR.sum()
turns=list(range(DOWN,UP+1,STEP));sheet=Image.new('RGBA',(CELL*len(turns),CELL*len(boxes)));spots=[];ranges=[]
def along(p,a,b):
    d=b-a;u=((p-a)@d)/(d@d);near=a+np.clip(u,0,1)[...,None]*d
    return u,np.hypot(*np.moveaxis(p-near,-1,0))
for i,((l,t,r,b),joints) in enumerate(zip(boxes,JOINTS)):
    cx,cy=(l+r)//2,(t+b)//2;own=flock.crop((cx-CELL//2,cy-CELL//2,cx+CELL//2,cy+CELL//2))
    box=np.array(own);keep=np.zeros((CELL,CELL),bool);keep[t-cy+CELL//2:b-cy+CELL//2,l-cx+CELL//2:r-cx+CELL//2]=True;box[~keep]=0;own=Image.fromarray(box)
    ink=box[...,:3][box[...,3]>200].mean(0) if (box[...,3]>200).any() else np.zeros(3)
    alpha=np.asarray(own.split()[3].resize((CELL*BIG,)*2,Image.BICUBIC)).astype(float)
    shoulder,*tips=[(np.array(j)/6+(l-2-cx+CELL//2,t-2-cy+CELL//2))*BIG for j in joints]
    ys,xs=np.nonzero(alpha>2);p=np.stack([xs,ys],-1).astype(float);dark=alpha[ys,xs]
    parts=[along(p,shoulder,q) for q in tips];still=np.min([d for _,d in parts[2:]],0) if len(parts)>2 else np.full(len(p),1e9)
    (ul,dl),(ur,dr)=parts[:2];left=dl<dr;u=np.where(left,ul,ur);d=np.where(left,dl,dr)
    amount=ease((u-.05)/.4)*ease((still-d)/(1.5*BIG)+.5)
    lean=[np.degrees(np.arctan2(shoulder[1]-q[1],abs(q[0]-shoulder[0]))) for q in tips[:2]];mean=float(np.mean(np.clip(lean,-60,60)))
    ranges.append([int(np.clip(round((-28-mean)/STEP)*STEP,DOWN,-12)),int(np.clip(round((46-mean)/STEP)*STEP,12,UP))])
    for k,turn in enumerate(turns):
        if turn==0:frame=own
        else:
            angle=np.radians(turn)*amount*np.where(left,1,-1);v=p-shoulder;c,s=np.cos(angle),np.sin(angle)
            x=shoulder[0]+v[:,0]*c-v[:,1]*s;y=shoulder[1]+v[:,0]*s+v[:,1]*c
            total=np.zeros((CELL*BIG,)*2);count=total.copy();x0,y0=np.floor(x).astype(int),np.floor(y).astype(int)
            for ox in(0,1):
                for oy in(0,1):
                    q=np.abs(1-ox-(x-x0))*np.abs(1-oy-(y-y0));X,Y=np.clip(x0+ox,0,CELL*BIG-1),np.clip(y0+oy,0,CELL*BIG-1)
                    np.add.at(total,(Y,X),dark*q);np.add.at(count,(Y,X),q)
            # Close the hairline gaps that open where a wing turns away from the body.
            soft=lambda m:np.apply_along_axis(np.convolve,1,np.apply_along_axis(np.convolve,0,m,BLUR,'same'),BLUR,'same')
            a=soft(total)/np.maximum(soft(count),.35)
            a=np.asarray(Image.fromarray(np.clip(a,0,255).astype('float32')).resize((CELL,CELL),Image.BOX))
            pixels=np.zeros((CELL,CELL,4),'uint8');pixels[...,:3]=ink;pixels[...,3]=np.clip(a,0,255);frame=Image.fromarray(pixels)
        sheet.paste(frame,(k*CELL,i*CELL))
    spots.append([cx,cy])
# On the page the flock is a blue a little deeper than the darkest in the sky painting; only the color changes, not the drawing.
blue=Image.new('RGBA',sheet.size,'#75b6f0');blue.putalpha(sheet.split()[3]);sheet=blue
sheet.save(OUT,quality=80,alpha_quality=85,method=6);print(len(boxes),'birds, centers',json.dumps(spots).replace(' ',''));print('ranges',json.dumps(ranges).replace(' ',''))
