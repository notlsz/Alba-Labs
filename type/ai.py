"""A capital I with serifs, used only in the word AI. In a sans, AI and Al look the same, and this lab needs you to read the first one.
glyph(): the outline. teach(): swaps it in after an A, whatever the letter spacing. text(): adds it to the reading face at every weight.
Needs: pip install fonttools brotli.  Run: python3 type/ai.py"""
import copy
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib.tables.TupleVariation import TupleVariation
from fontTools.ttLib.tables import otTables
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
NAME='I.ai'
def glyph(stem,t,half,side,H=707,r=0,cup=0,foot=0,right=None):
    m=side+half; x0,x1=m-stem/2,m+stem/2; a,b=m-half-foot,m+half+foot; c,d=m-half,m+half; p=TTGlyphPen(None); q=lambda *v:tuple(round(z) for z in v); r=max(r,.51)
    p.moveTo(q(a,0)); p.lineTo(q(a,t)); p.lineTo(q(x0-r,t)); p.qCurveTo(q(x0,t),q(x0,t+r)); p.lineTo(q(x0,H-t-r)); p.qCurveTo(q(x0,H-t),q(x0-r,H-t)); p.lineTo(q(c,H-t)); p.lineTo(q(c,H))
    p.qCurveTo(q(m,H-cup*2),q(d,H)); p.lineTo(q(d,H-t)); p.lineTo(q(x1+r,H-t)); p.qCurveTo(q(x1,H-t),q(x1,H-t-r)); p.lineTo(q(x1,t+r)); p.qCurveTo(q(x1,t),q(x1+r,t)); p.lineTo(q(b,t)); p.lineTo(q(b,0)); p.qCurveTo(q(m,cup*2),q(a,0)); p.closePath()
    return p.glyph(),round(m+half+(side if right is None else right))
def put(f,g,adv):
    [f[k] for k in f.keys() if k!='GlyphOrder']
    if NAME not in f.getGlyphOrder(): f.setGlyphOrder(f.getGlyphOrder()+[NAME])
    f['glyf'][NAME]=g; g.recalcBounds(f['glyf']); f['hmtx'][NAME]=(adv,g.xMin)
def teach(f):
    cm=f.getBestCmap(); A,I=cm[65],cm[73]; t=copy.deepcopy(f); del t['GSUB']
    if 'GPOS' in t: del t['GPOS']
    addOpenTypeFeaturesFromString(t,f"feature calt {{ sub {A} {I}' by {NAME}; }} calt;"); new=t['GSUB'].table.LookupList.Lookup; G=f['GSUB'].table; n=len(G.LookupList.Lookup); main=None
    for k,l in enumerate(new):
        for s in l.SubTable:
            s=getattr(s,'ExtSubTable',s)
            for rec in(getattr(s,'SubstLookupRecord',None) or []): rec.LookupListIndex+=n; main=n+k
            for rs in(getattr(s,'ChainSubRuleSet',None) or []):
                for r in(rs.ChainSubRule if rs else []):
                    for rec in r.SubstLookupRecord: rec.LookupListIndex+=n; main=n+k
        G.LookupList.Lookup.append(l)
    G.LookupList.LookupCount=len(G.LookupList.Lookup); assert main is not None
    # browsers switch contextual forms off as soon as letters are spaced, so this one goes in with the composition rules, which always run
    R=G.FeatureList.FeatureRecord; sys_=[l for s in G.ScriptList.ScriptRecord for l in([s.Script.DefaultLangSys] if s.Script.DefaultLangSys else [])+[x.LangSys for x in(s.Script.LangSysRecord or [])]]
    for r in R:
        if r.FeatureTag=='ccmp' and main not in r.Feature.LookupListIndex: r.Feature.LookupListIndex.append(main); r.Feature.LookupCount=len(r.Feature.LookupListIndex)
    bare=[l for l in sys_ if not any(R[k].FeatureTag=='ccmp' for k in l.FeatureIndex)]
    if bare:
        r=otTables.FeatureRecord(); r.FeatureTag='ccmp'; r.Feature=otTables.Feature(); r.Feature.FeatureParams=None; r.Feature.LookupListIndex=[main]; r.Feature.LookupCount=1; R.append(r)
        for l in bare: l.FeatureIndex.append(len(R)-1)
        o=sorted(range(len(R)),key=lambda k:(R[k].FeatureTag,k)); at={k:v for v,k in enumerate(o)}; G.FeatureList.FeatureRecord=[R[k] for k in o]; G.FeatureList.FeatureCount=len(R)
        for l in sys_: l.FeatureIndex=sorted(at[k] for k in l.FeatureIndex); l.FeatureCount=len(l.FeatureIndex)
def text(src,out):
    f=TTFont(src); [f[k] for k in f.keys() if k!='GlyphOrder'] # read every table before the list of glyphs grows
    ms=[glyph(42,37,118,62),glyph(87,74,132,48),glyph(181,150,166,34,H=708)]; put(f,*ms[1])
    g0,a0=ms[1]; f['hmtx'][NAME]=(a0,g0.xMin); base=list(g0.coordinates)+[(0,0),(a0,0),(0,0),(0,0)]; vs=[]
    for (g,a),reg in((ms[0],(-1,-1,0)),(ms[2],(0,1,1))):
        c=list(g.coordinates)+[(0,0),(a,0),(0,0),(0,0)]; assert len(c)==len(base); vs.append(TupleVariation({'wght':reg},[(x1-x0,y1-y0) for (x0,y0),(x1,y1) in zip(base,c)]))
    f['gvar'].variations[NAME]=vs
    if 'HVAR' in f: del f['HVAR'] # widths come from the outlines' own deltas now
    teach(f); f.flavor='woff2'; f.save(out)
if __name__=='__main__': here=Path(__file__).resolve().parent; text(here/'onest-subset.woff2',here.parent/'src/fonts/onest.woff2')
