"""Alba Display: a flared cut of Onest (SIL Open Font License 1.1).
Every stem spreads where it meets the ground, the way the A in the logo does.
usage: flare.py out.ttf wght foot top arm cup"""
import sys,math
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from pathlib import Path
SRC=Path(__file__).with_name('onest-original.woff2')
def contours(gs,name):
    p=DecomposingRecordingPen(gs); gs[name].draw(p); out=[]; cur=None; pt=None
    for op,a in p.value:
        if op=='moveTo': cur=[]; pt=start=a[0]
        elif op=='lineTo':
            if a[0]!=pt: cur.append(['L',pt,[],a[0]]); pt=a[0]
        elif op=='qCurveTo': cur.append(['Q',pt,list(a[:-1]),a[-1]]); pt=a[-1]
        elif op in('closePath','endPath'):
            if pt!=start: cur.append(['L',pt,[],start])
            if cur: out.append(cur)
    return out
def sub(a,b): return(a[0]-b[0],a[1]-b[1])
def add(a,b,k=1): return(a[0]+b[0]*k,a[1]+b[1]*k)
def ln(v): return math.hypot(*v)
def unit(v): l=ln(v) or 1; return(v[0]/l,v[1]/l)
def dot(a,b): return a[0]*b[0]+a[1]*b[1]
REACH,EASE=(200,5.),.42
def flare(c,foot,top,arm,cup,W):
    n=len(c); moves={} # corner index i means the point between segment i-1 and i
    for i,s in enumerate(c):
        if s[0]!='L': continue
        P0,P1=s[1],s[3]; T=ln(sub(P1,P0))
        if not W*.62<=T<=W*1.62: continue
        a,b=c[i-1],c[(i+1)%n]; u=unit(sub(P1,P0)); nrm=(u[1],-u[0])
        da=unit(sub((a[2][-1] if a[0]=='Q' else a[1]),P0)); db=unit(sub((b[2][0] if b[0]=='Q' else b[3]),P1))
        if dot(da,db)<.86 or dot(da,nrm)<.55 or dot(db,nrm)<.55: continue
        flat=abs(u[1])<.2; upr=abs(u[0])<.2
        if flat: d=foot if nrm[1]>0 else top
        elif upr: d=arm
        else: d=min(foot,top)*.6
        la=ln(sub(a[1],P0)); lb=ln(sub(b[3],P1)); done=False
        for side,seg,l,dr,sg in((0,a,la,da,-1),(1,b,lb,db,1)):
            if seg[0]=='L' and l<W*1.25: continue
            k=d if seg[0]=='L' else d*.62
            moves[(i,side)]=(sg*k,u,dr,l,seg[0],d); done=True
        if done: s.append(cup if flat else 0)
    out=[]
    # where each end of a straight side bends, both ends may
    for i,s in enumerate(c):
        kind,A,off,B=s[0],s[1],list(s[2]),s[3]
        end=moves.get(((i+1)%n,0)); beg=moves.get((i-1 if i else n-1,1)) # this segment runs into, or out of, a flared terminal
        if (i,0) in moves or (i,1) in moves: # the terminal itself
            a0=add(A,moves[(i,0)][1],moves[(i,0)][0]) if (i,0) in moves else A
            b0=add(B,moves[(i,1)][1],moves[(i,1)][0]) if (i,1) in moves else B
            cu=s[4] if len(s)>4 else 0
            if cu:
                u=unit(sub(b0,a0)); m=((a0[0]+b0[0])/2+u[1]*cu*2,(a0[1]+b0[1])/2-u[0]*cu*2); out.append(['Q',a0,[m],b0])
            else: out.append(['L',a0,[],b0])
            continue
        if kind=='L' and (end or beg):
            L=ln(sub(B,A)); pts=[A]; segs=[]; cur=A
            if beg:
                k,u,dr,l,_,d=beg; P=A; r=min(L*(.47 if end else .8),REACH[0]+REACH[1]*d); A2=add(P,u,k); M=add(P,dr,r); segs.append(['Q',A2,[add(P,dr,r*EASE)],M]); cur=M
            if end:
                k,u,dr,l,_,d=end; P=B; r=min(L*(.47 if beg else .8),REACH[0]+REACH[1]*d); M=add(P,dr,r); segs.append(['L',cur,[],M]); segs.append(['Q',M,[add(P,dr,r*EASE)],add(P,u,k)])
            else: segs.append(['L',cur,[],B])
            out+=segs; continue
        if kind=='Q' and (end or beg):
            if beg: k,u,*_=beg; A=add(A,u,k); off[0]=add(off[0],u,k*.25)
            if end: k,u,*_=end; B=add(B,u,k); off[-1]=add(off[-1],u,k*.25)
            out.append(['Q',A,off,B]); continue
        out.append([kind,A,off,B])
    return out
def build(out,wght=420,foot=20,top=12,arm=6,cup=4,name='Alba Display'):
    f=instancer.instantiateVariableFont(TTFont(SRC),{'wght':wght}); gs=f.getGlyphSet(); new={}; hits=0
    W=[c for c in contours(gs,f.getBestCmap()[ord('l')])][0]; xs=[p for s in W for p in(s[1][0],s[3][0])]; W=max(xs)-min(xs)
    for g in f.getGlyphOrder():
        cs=contours(gs,g)
        if not cs: continue
        pen=TTGlyphPen(None)
        for c in cs:
            r=flare(c,foot,top,arm,cup,W); pen.moveTo(tuple(round(v) for v in r[0][1]))
            for k,s in enumerate(r):
                p=tuple(round(v) for v in s[3]); last=k==len(r)-1
                if s[0]=='L':
                    if not last: pen.lineTo(p)
                else: pen.qCurveTo(*[tuple(round(v) for v in q) for q in s[2]],p)
            pen.closePath()
        new[g]=pen.glyph()
    for g,v in new.items(): f['glyf'][g]=v; f['hmtx'][g]=(f['hmtx'][g][0],0)
    for g in new: f['glyf'][g].recalcBounds(f['glyf']); f['hmtx'][g]=(f['hmtx'][g][0],f['glyf'][g].xMin)
    for r in f['name'].names:
        if r.nameID in(1,3,4,16): r.string=name
        if r.nameID==6: r.string=name.replace(' ','')
    for t in('fpgm','prep','cvt ','gasp'): 
        if t in f: del f[t]
    f.save(out); return W
if __name__=='__main__':
    a=sys.argv; print('stem',build(a[1],*(float(v) for v in a[2:])))
