import sys, json, glob, os
from PIL import Image, ImageFilter
import numpy as np
root=sys.argv[1]
out=[]
def hexc(a): return '#%02X%02X%02X'%tuple(int(round(x)) for x in a)
def lum(c):
    c=np.array(c)/255; c=np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4); return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]
for f in sorted(glob.glob(root+'/p*.jpg')):
    im=Image.open(f).convert('RGB').resize((360,640),Image.BILINEAR).filter(ImageFilter.GaussianBlur(4))
    a=np.asarray(im).astype(float)
    bands={}
    for name,(y0,y1) in {'top':(0,.25),'mid':(.25,.6),'bottom':(.6,1)}.items():
        b=a[int(y0*640):int(y1*640)]
        cells=[]
        # patches the size of a short line of text; keep the 10th darkest and
        # lightest percentile (the odd sun disc or black branch is ignored)
        for y in range(0,b.shape[0]-39,20):
            for x in range(0,360-89,30):
                cells.append(b[y:y+40,x:x+90].reshape(-1,3).mean(0))
        cells.sort(key=lum)
        k=max(0,int(len(cells)*0.1))
        bands[name]=[hexc(cells[k]),hexc(cells[-1-k])]
    avg=a.reshape(-1,3).mean(0)
    # Where the scene starts: the first row (from the top) where detail rises to
    # half its peak, e.g. a skyline, a canopy edge, a horizon. Abide frames that
    # in the clear window at the top of each screen.
    g=np.asarray(Image.open(f).convert('L').resize((180,320))).astype(float)
    e=np.abs(np.diff(g,axis=0)).mean(1)+np.abs(np.diff(g,axis=1)).mean(1)[:-1]
    e=np.convolve(e,np.ones(15)/15,mode='same')
    rows=np.nonzero(e>=0.5*e.max())[0]
    focus=round(float(rows[0])/len(e),3) if len(rows) else 0.4
    out.append({'file':os.path.basename(f),'tint':hexc(avg),'focus':focus,**bands})
print(json.dumps(out,indent=1))
