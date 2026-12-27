"""Real license plates of Australia for learnable-clues-australia.html, each one twice: with the name of the state, and as one sees it in the game
  python -X utf8 australia_plates.py <empty folder for the photos> <learn dir> [NSW ...]        needs numpy, opencv-python-headless, pillow
Writes img/australia-clues/photo/<state>.webp (no name, no slogan, number blurred: map, quiz), <state>-name.webp (as it is: panel, explanations) and data/australia-clues-photos.js with author, license and link.
After it: australia_clues.py puts the pictures into the data ("img"), the drawing stays there as "draw" for the link previews.

SRC: one photo of the ordinary plate of each state, all from Wikimedia Commons, CC BY-SA 4.0, checked on the page of each file in December 2026. Anything else than public domain, CC0, CC BY or CC BY-SA is refused.
Only the plate is left of a photo: cut out along the colored line at its edge (four corners by hand, the bends of the lens are found by edge()), 372 x 134 mm.
WORK: where the number is, what names the state (words, slogans, short forms), the screws, and what has to stay sharp. Look at the result of both versions before you publish it."""
import json, os, sys, time, urllib.error, urllib.parse, urllib.request
import cv2, numpy as np
from PIL import Image, ImageDraw
W, H = 2040, 735; KEY = "australia-clues"; BYSA = ("CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0")
SRC = {  # author, file on Commons, corners of the colored line in the version that is 1920 px wide: top left, top right, bottom right, bottom left
    "NSW": ("LuvsMG481", "2005 New South Wales registration plate DI♦45♦XG.jpg", (17.5, 23.5), (1894, 34.5), (1890, 693.5), (14.5, 684)),
    "NT": ("EurovisionNim", "2001 Northern Territory registration plate CC♦73♦IQ Outback Australia.jpg", (10.5, 11.5), (1913, 11.5), (1914, 680), (8, 681)),
    "QLD": ("LuvsMG481", "New style queensland numberplate 725GX4.jpg", (22.5, 32), (1904, 13), (1881, 645), (31, 677)),
    "SA": ("LuvsMG481", "2009 South Australia registration plate S647♦BZS.jpg", (37.5, 30), (1911, 24), (1872, 635), (26, 648)),
    "WA": ("EurovisionNim", "1997 Western Australia registration plate 1GOR♦024.jpg", (4, 11), (1903, 14), (1905, 672), (16, 682)),
    "VIC": ("EurovisionNim", "2018 Victoria registration plate 1NC 1QD The Education State.jpg", (0, 12), (1915, 6), (1914, 678), (4.5, 682)),
    "TAS": ("LuvsMG481", "2008 Tasmania registration plate H 92 ZR.jpg", (0.5, 20.5), (1899, 16), (1905, 681), (45, 655)),
    "ACT": ("LuvsMG481", "Canberra the Bush Capital plate YOW45G.jpg", (50, 28), (1902, 9), (1871, 673), (7, 687)),
}


def photo(name, folder):
    """the version of Commons that is 1920 px wide"""
    f = f"{folder}/{name}.jpg"
    if not os.path.exists(f):
        import hashlib
        n = SRC[name][1].replace(" ", "_"); h = hashlib.md5(n.encode()).hexdigest(); q = urllib.parse.quote(n)
        for wait in (0, 3, 6, 12, 24, 48):
            time.sleep(wait)
            try: b = urllib.request.urlopen(urllib.request.Request(f"https://thumb.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/1920px-{q}", headers={"User-Agent": "learnable-maps/1.0"}), timeout=60).read(); break
            except urllib.error.HTTPError as e:
                if e.code != 429 or wait == 48: raise
        open(f, "wb").write(b)
    return cv2.imread(f)


# ---------------------------------------------------------------- cut out and straightened
def edge(im,p,q,inward):
    """where the colored border begins, along the line p-q: a parabola through many places"""
    p,q=np.array(p,float),np.array(q,float); n=np.array(inward,float); T=np.linspace(.05,.95,60); D=np.arange(-9,16,.5); off=[];ts=[]
    for t in T:
        a=p+(q-p)*t; pts=a+D[:,None]*n; v=cv2.remap(im,pts[None,:,0].astype("f4"),pts[None,:,1].astype("f4"),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[0].astype(float)
        ink=np.median(v[36:46],0); far=np.linalg.norm(v-ink,axis=1); lim=max(far[:20].max()*.5,18); bad=np.where(far[:34]>lim)[0]
        if len(bad): off.append(D[min(bad[-1]+1,len(D)-1)]); ts.append(t)
    ts,off=np.array(ts),np.array(off); keep=np.ones(len(ts),bool)
    if len(ts)<12: return lambda t:np.zeros_like(t)
    for _ in range(6):
        k=np.polyfit(ts[keep],off[keep],2); r=abs(np.polyval(k,ts)-off); keep=r<max(1.2,2*np.median(r[keep]))
    return lambda t:np.polyval(k,t)
def flat(name,im):
    tl,tr,br,bl=SRC[name][2:]
    s=lambda a,b,n:(lambda e:(lambda t:np.array(a)+(np.array(b)-np.array(a))*t[...,None]+(e(t)+1)[...,None]*np.array(n)))(edge(im,a,b,n))
    top,bot,lef,rig=s(tl,tr,(0,1)),s(bl,br,(0,-1)),s(tl,bl,(1,0)),s(tr,br,(-1,0))
    u=(np.arange(W)+.5)/W; v=(np.arange(H)+.5)/H
    def meet(a,ta,b,tb): return np.array([b(np.array(tb,float))[0],a(np.array(ta,float))[1]])   # x from the upright edge, y from the flat one
    TL,TR,BR,BL=meet(top,0,lef,0),meet(top,1,rig,0),meet(bot,1,rig,1),meet(bot,0,lef,1)
    A=cv2.getPerspectiveTransform(np.float32([[0,0],[1,0],[1,1],[0,1]]),np.float32([TL,TR,BR,BL])); uu,vv=np.meshgrid(u,v); P=cv2.perspectiveTransform(np.stack([uu,vv],-1).reshape(1,-1,2).astype("f8"),A.astype("f8")).reshape(H,W,2)
    line=lambda a,b,t:a+(b-a)*t[:,None]
    dT=top(u)-line(TL,TR,u); dB=bot(u)-line(BL,BR,u); dL=lef(v)-line(TL,BL,v); dR=rig(v)-line(TR,BR,v)  # the bends of the edges, faded into the picture
    P[...,1]+=dT[None,:,1]*(1-vv)+dB[None,:,1]*vv; P[...,0]+=dL[:,None,0]*(1-uu)+dR[:,None,0]*uu
    return cv2.remap(im,P[...,0].astype("f4"),P[...,1].astype("f4"),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)

# ---------------------------------------------------------------- without the name, the number blurred
# num: where the number is. word: names, slogans, short forms. All in pixels of the straightened plate, 2040 x 735
R={"NSW":dict(num=(75,92,1972,566),word=[(300,570,1750,706)]),
"NT":dict(num=(50,82,1990,566),word=[(100,566,1890,702)]),
"QLD":dict(num=(78,96,1950,560),word=[(100,570,1946,696)]),
"SA":dict(num=(75,130,1945,560),word=[(405,572,1640,694)]),
"WA":dict(num=(110,243,1950,664),word=[(375,90,842,161),(1212,90,1688,161)]),
"VIC":dict(num=(130,112,1955,556),word=[(112,578,1926,692)],gain=1.32),
"TAS":dict(num=(75,98,1970,556),word=[(150,560,1880,680)],keep=(337,60,752,545)),
"ACT":dict(num=(110,158,1945,596),word=[(858,38,1160,146),(105,600,1936,706)])}
SIG=70
Q=4
def fill(im,hole,no=None):
    """smooth surface over the hole from what lies around it. no: never taken as a source (frame, screws, picture)"""
    im=im.astype("f4"); hole=hole.astype(bool); src=~hole if no is None else ~hole&~no
    w0=src.astype("f4"); size=(W//Q,H//Q); w=cv2.resize(w0,size,interpolation=cv2.INTER_AREA); v0=cv2.resize(im*w0[...,None],size,interpolation=cv2.INTER_AREA); est=np.zeros_like(v0); got=np.zeros_like(w)
    for s in (2,4,8,16,32,64):
        k=cv2.GaussianBlur(w,(0,0),s); v=cv2.GaussianBlur(v0,(0,0),s)/np.maximum(k,1e-6)[...,None]; a=np.clip((k-.02)/.1,0,1)*(1-got); est+=v*a[...,None]; got+=a
    est/=np.maximum(got,1e-6)[...,None]; known=w>.98; real=v0/np.maximum(w,1e-6)[...,None]; real=cv2.GaussianBlur(np.where(known[...,None],real,est),(0,0),1.2); out=np.where(known[...,None],real,est)
    for s in (12,8,5,3,2):
        for _ in range(25): out=np.where(known[...,None],real,cv2.GaussianBlur(out,(0,0),s))
    out=cv2.resize(out,(W,H),interpolation=cv2.INTER_CUBIC); m=cv2.GaussianBlur(hole.astype("f4"),(0,0),3)[...,None]; m=np.where(hole[...,None],np.minimum(1,m*2),0)
    return im*(1-m)+out*m
def grain(im,clean,rng):
    hp=im.astype("f4")-cv2.GaussianBlur(im.astype("f4"),(0,0),5); sd=np.median(abs(hp[clean]),0)*1.48; n=cv2.GaussianBlur(rng.standard_normal((H,W)).astype("f4"),(0,0),1.6); n/=n.std(); return n[...,None]*sd
def box(b,p=0):
    m=np.zeros((H,W),bool); m[b[1]-p:b[3]+p,b[0]-p:b[2]+p]=True; return m
def soft(m,s): return cv2.GaussianBlur(m.astype("f4"),(0,0),s)[...,None]
def frame():
    """inside of the frame line: the blur of the number stays there"""
    m=np.zeros((H,W),"f4"); m[34:H-34,34:W-34]=1; return cv2.GaussianBlur(m,(0,0),5)[...,None]
def work(name,im):
    """both versions of a straightened plate: (as it is, without the name)"""
    rng=np.random.default_rng(7); r=R[name]; im=im.astype("f4"); im=np.clip(im*r.get("gain",1),0,255); num=box(r["num"])
    word=np.zeros((H,W),bool)
    for b in r["word"]: word|=box(b)
    keep=box(r["keep"]) if "keep" in r else np.zeros((H,W),bool)
    tri=None
    if name=="VIC":
        tri=np.zeros((H*4,W*4),"u1"); cv2.fillPoly(tri,[np.int32([[x*4,y*4] for x,y in TRI])],255); tri=cv2.resize(tri,(W,H),interpolation=cv2.INTER_AREA).astype("f4")/255; keep|=cv2.dilate(tri,np.ones((9,9)))>0
    g=im[num&~keep]; lum=g.mean(1); lo,hi=np.percentile(lum,[12,80]); ink=np.median(g[lum<np.percentile(lum,18)],0); bg=np.median(g[lum>np.percentile(lum,65)],0)
    near=lambda B:np.clip(((im-B)@np.diag(1/1.0*np.ones(3))*(ink-B)).sum(-1)/np.maximum(((ink-B)**2).sum(-1),1),0,1)
    a=near(np.broadcast_to(bg,im.shape))
    if name=="WA": d_ink=np.linalg.norm(im-ink,axis=2); org=(im[...,2]>im[...,0]+25); a=np.where(org,0,a)
    a=np.where(num&~keep,a,0); a=np.where(a>.35,a,0)
    core=cv2.morphologyEx((a>.45).astype("u1"),cv2.MORPH_OPEN,np.ones((9,9)))   # letters, no dirt and no holes
    cnt,lab,st,_=cv2.connectedComponentsWithStats(core); big=np.isin(lab,[i for i in range(1,cnt) if st[i,4]>900]); near_big=cv2.dilate(big.astype("u1"),np.ones((9,9)))>0; a=np.where(near_big,a,0)
    hole=(cv2.dilate(big.astype("u1"),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(53,53)))>0)&~(keep&~big)
    if name=="WA": org=(im[...,2]>im[...,0]+70)&box((880,172,1180,290)); hole|=big; hole&=~org; hole[:173]=False
    hole=np.where(box((36,36,W-36,H-36)),hole,False)
    rim=~box((50,50,W-50,H-50)); disc=np.zeros((H,W),"u1")
    for x,y,rr in SC[name]: cv2.circle(disc,(x,y),rr,1,-1)
    disc=disc>0; hole&=~disc; hole|=cv2.dilate((big&~cv2.erode(disc.astype('u1'),np.ones((9,9))).astype(bool)).astype('u1'),np.ones((13,13)))>0; hole[:74]=False; no=rim|cv2.dilate(disc.astype("u1"),np.ones((25,25))).astype(bool)|(keep&(cv2.dilate((np.linalg.norm(im-bg,axis=2)>60).astype('u1'),np.ones((9,9)))>0)); no[:58]|=~word[:58]&(name!="WA")
    all_=hole|word; clean=box((60,100,W-60,H-60))&~all_&~keep; clean&=np.linalg.norm(im-bg,axis=2)<60
    if name=="WA": 
        bar=np.zeros((H,W),bool); bar[60:166]=True; f1=fill(im,bar&all_,no|~bar); lower=np.where(bar,False,all_)
        tmp=f1.copy(); src=f1.copy(); src[:170]=src[172:174].mean(0); f2=fill(src,lower,rim|~box((0,176,W,H))|cv2.dilate(org.astype('u1'),np.ones((15,15))).astype(bool)); base=np.where(lower[...,None],f2,f1)
    else:
        base=fill(im,all_,no); wide=cv2.dilate(word.astype("u1"),np.ones((25,25)))>0
        for b in r["word"]: wide|=box((40,b[1]-6,W-40,min(b[3]+22,H-30)) if b[1]>400 else (595,40,1435,b[3]+12))
        wide&=box((34,34,W-34,H-30))&~disc&~keep; m=cv2.GaussianBlur(wide.astype("f4"),(0,0),10)[...,None]; m=np.where(all_[...,None],1,np.clip(m,0,1))
        hol=np.zeros((H,W),bool)   # the four small holes and the frame are no part of it
        for x,y in ((58,58),(1982,58),(58,676),(1982,676)): hol|=cv2.circle(np.zeros((H,W),"u1"),(x,y),27,1,-1)>0
        m=np.where((hol&~word)[...,None],0,m)*soft(box((38,38,W-38,H-34)),3); smooth=fill(im,all_|wide,no); base=np.where(all_[...,None],base,im)*(1-m)+smooth*m
    base+=soft(all_,1.5)*all_[...,None]*grain(im,clean,rng)*.8
    if tri is not None:
        navy=np.zeros((H,W),bool); navy[40:115]=True; navy&=tri>.99; t=im.copy(); bad=(tri>0)&~(tri>.99); m=(tri>.98)&box((0,116,W,216)); f=fill(np.where((tri>.98)[...,None],im,np.median(im[navy],0)),m)+grain(im,navy,rng); e=box((0,116,W,216))[...,None]; near_t=fill(im,cv2.dilate(tri,np.ones((13,13)))>0); base=np.where(e&(cv2.dilate(tri,np.ones((13,13)))>0)[...,None],f*tri[...,None]+near_t*(1-tri[...,None]),base)
    ab=np.minimum(cv2.GaussianBlur(a.astype("f4"),(0,0),SIG)*1.5,.92)[...,None]*frame()
    if tri is not None: ab*=1-soft(tri>.5,3)
    if name=="WA": ab*=1-soft(np.arange(H)[:,None].repeat(W,1)<176,4)
    out=base*(1-ab)+ink*ab; out=np.clip(out,0,255)
    return im,out
TRI=[(855,28),(1179,28),(1016,374)]
two=lambda a,b,y=58,r=42:[(a,y,r),(b,y,r)]
SC=dict(NSW=two(431,1600),NT=two(440,1600,60),QLD=two(433,1603,54),SA=two(436,1607),WA=two(430,1603,52,34),VIC=two(435,1474,62,60),TAS=two(433,1609,62),ACT=two(427,1594,64))


def save(im, to):
    """1020 px wide: 340 px on a phone with three pixels for one. The round corners are free"""
    im = Image.fromarray(cv2.cvtColor(np.clip(im, 0, 255).astype("u1"), cv2.COLOR_BGR2RGB)).resize((W // 2, 368), Image.LANCZOS); m = Image.new("L", (W * 2, 368 * 4), 0); ImageDraw.Draw(m).rounded_rectangle((8, 8, W * 2 - 9, 368 * 4 - 9), 128, 255)
    im.putalpha(m.resize(im.size, Image.LANCZOS)); im.save(to, quality=82, alpha_quality=90, method=6); return os.path.getsize(to)


if __name__ == "__main__":
    folder, learn, *only = sys.argv[1:]; out = f"{learn}/img/{KEY}/photo"; os.makedirs(out, exist_ok=True); data = {}
    for k, (by, file, *_) in SRC.items():
        if not only or k in only:
            real, game = work(k, flat(k, photo(k, folder))); print(k, save(real, f"{out}/{k}-name.webp") // 1000, "KB,", save(game, f"{out}/{k}.webp") // 1000, "KB")
        data[k] = [{"f": f"img/{KEY}/photo/{k}-name.webp", "q": f"img/{KEY}/photo/{k}.webp", "w": 1020, "h": 368, "by": by, "lic": BYSA[0], "lu": BYSA[1], "url": "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(file.replace(" ", "_"), safe="_(),.-")}]
    with open(f"{learn}/data/{KEY}-photos.js", "w", encoding="utf-8", newline="\n") as f:
        f.write("// real plates with a free license, made by tools/australia_plates.py. f: with the name of the state, q: for map and quiz, without it, w and h: their size\nwindow.LEARN_PHOTOS = {\n\"plate\":{\n" + ",\n".join(f'  "{k}":{json.dumps(v, ensure_ascii=False)}' for k, v in data.items()) + "\n}\n};\n")
