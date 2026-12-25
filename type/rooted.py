"""Alba Display with its own axis. ROOT 0: stems stand straight. 100: the face as we set it. 200: roots driven deep.
Same outlines, same widths, so a headline can take root without moving a single line.
Needs: pip install fonttools brotli.  Run: python3 type/rooted.py"""
import flare, os, shutil, tempfile
from pathlib import Path
from fontTools.ttLib import TTFont, newTable
from fontTools.ttLib.tables._f_v_a_r import Axis
from fontTools.ttLib.tables.TupleVariation import TupleVariation
from fontTools.ttLib.tables import otTables
from fontTools.otlLib.builder import buildStatTable
from fontTools.varLib.iup import iup_delta_optimize
from fontTools import subset
OUT=Path(__file__).resolve().parent.parent/'src/fonts/alba-display.woff2'; old=TTFont(OUT); uni=sorted(old.getBestCmap()); T=tempfile.mkdtemp()
P=dict(wght=420)
flare.build(T+'/mid.ttf',foot=26,top=16,arm=8,cup=4,**P)
flare.build(T+'/lo.ttf',foot=.001,top=.001,arm=.001,cup=.001,**P)
flare.build(T+'/hi.ttf',foot=66,top=30,arm=16,cup=9,**P)
mid,lo,hi=(TTFont(f'{T}/{k}.ttf') for k in('mid','lo','hi'))
import ai # the I of AI has serifs, so nobody reads a name
for f,k in((mid,dict(r=34,cup=3,foot=9)),(lo,dict(r=0,cup=0,foot=0)),(hi,dict(r=84,cup=7,foot=26))): ai.put(f,*ai.glyph(90.8,70,130,76,right=50,**k))
fv=newTable('fvar'); a=Axis(); a.axisTag='ROOT'; a.minValue,a.defaultValue,a.maxValue=0,100,200; a.axisNameID=mid['name'].addMultilingualName({'en':'Root'},mac=False); fv.axes=[a]; fv.instances=[]; mid['fvar']=fv
gv=newTable('gvar'); gv.version=1; gv.reserved=0; gv.variations={}; bad=[]; g0=mid['glyf']
def co(f,g): c,ctl=f['glyf']._getCoordinatesAndControls(g,f['hmtx'].metrics); return c,ctl
for g in mid.getGlyphOrder():
    c0,k0=co(mid,g); vs=[]
    for f,reg in((lo,(-1,-1,0)),(hi,(0,1,1))):
        c1,k1=co(f,g)
        if len(c1)!=len(c0) or k1.endPts!=k0.endPts: bad.append((g,len(c0),len(c1))); continue
        d=[(round(x1-x0),round(y1-y0)) for (x0,y0),(x1,y1) in zip(c0,c1)]; d[-4:]=[(0,0)]*4 # widths never change
        if not any(x or y for x,y in d): continue
        o=iup_delta_optimize(d,c0,k0.endPts,tolerance=.5) if g0[g].numberOfContours>0 else d
        vs.append(TupleVariation({'ROOT':reg},o))
    gv.variations[g]=vs
mid['gvar']=gv; print('mismatched outlines',len(bad),bad[:6])
ai.teach(mid)
if 'STAT' in mid: del mid['STAT']
buildStatTable(mid,[dict(tag='ROOT',name='Root',values=[dict(value=100,name='Regular',flags=2)])])
o=subset.Options(); o.layout_features=['kern','calt','tnum','ccmp','mark','mkmk']; o.flavor='woff2'; o.name_IDs=['*']; o.notdef_outline=True; o.hinting=False
[c.cmap.__setitem__(0x2011,c.cmap[0x2d]) for c in mid['cmap'].tables if 0x2d in c.cmap]
s=subset.Subsetter(o); s.populate(unicodes=uni); s.subset(mid); mid.flavor='woff2'; mid.save(T+'/alba-display.woff2')
was=os.path.getsize(OUT); shutil.move(T+'/alba-display.woff2',OUT)
print(OUT.name,was,'->',os.path.getsize(OUT),'bytes')
