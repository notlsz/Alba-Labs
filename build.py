"""Builds the site: src/ in, docs/ out. GitHub Pages serves docs/. Needs Python 3.9 or newer and nothing else.
    python3 build.py"""
import html,json,re,shutil,sys,urllib.parse
from pathlib import Path
SITE='https://notlsz.github.io/Alba-Labs/' # where the site lives: link previews need it, and a custom domain goes into docs/CNAME
ROOT=Path(__file__).resolve().parent; SRC=ROOT/'src'; OUT=ROOT/'docs'
sys.dont_write_bytecode=True; sys.path.insert(0,str(SRC)); import library
read=lambda p:(SRC/p).read_text(encoding='utf-8'); L=library.L; esc=lambda s:html.escape(str(s),quote=False)
logo,net=json.loads(read('logo.json')),json.loads(read('net.json'))

# the research library: one row for each discovery, newest first
def prize(x):
    if 'nobel' not in x[2].split(): return ''
    return 'Nobel Prize in '+{'medicine':'Physiology or Medicine','chemistry':'Chemistry','physics':'Physics'}[x[-1].split('/prizes/')[1].split('/')[0]]
rows='\n'.join(f'''        <li id="r-{x[0]}" data-k="{x[2]}" data-p="{x[5]}"><span class="y">{x[1]}</span><div><h3><a href="{html.escape(x[9])}" target="_blank" rel="noopener">{esc(x[6])}</a></h3><p>{esc(x[7])}</p><p class="tk">{esc(x[8])}</p></div><div class="w"><b>{esc(x[3])}</b><span>{esc(x[4])}</span>{('<br>'+prize(x)) if prize(x) else ''}</div></li>''' for x in sorted(L,key=lambda x:-x[1]))
buttons=[f'<button type="button" data-p="{k}" aria-pressed="false">{esc(n)}</button>' for k,n in library.PLACES]
places=' '.join(f'<span class="nb">{b},</span>' for b in buttons) # each comma stays with its name

# the browser-tab icon is the A of the logo
mark=logo['H'].replace("'",'').replace('class="spark"','fill="#ffbf47"')
icon='data:image/svg+xml,'+urllib.parse.quote(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#17492f"/><g transform="translate(32 32.5) scale(.8) translate(-32 -32)" fill="#f4faef">{mark}</g></svg>',safe="/:=' ")

def curly(t): # typographic apostrophes, in the words only
    parts=re.split(r'(<script.*?</script>|<style.*?</style>|<[^>]+>)',t,flags=re.S)
    return ''.join(p if i%2 else p.replace("'",'’') for i,p in enumerate(parts))
def fill(t,values):
    for k,v in values.items(): t=t.replace('{{'+k+'}}',v)
    return t
page=curly(fill(read('page.html'),{'LIBRARY':rows,'PLACES':places,'COUNT':str(len(L)),'NOBEL':str(sum('nobel' in x[2].split() for x in L)),'WORD':logo['word'],'NET1':net['NET1'],'NET2':net['NET2']}))

# two layouts, one rule, and the script asks the same question: words beside the tree, or words under it
TALL='(max-width:820px) and (min-height:481px),(max-aspect-ratio:19/20)'
css=read('style.css').strip().replace('@media @tall',f'@media {TALL}')
for h in (760,680,560): css=css.replace(f'@media @low{h}',f'@media(max-height:{h}px) and (min-width:821px),(max-height:480px) and (min-aspect-ratio:19/20)')
engine=read('forest.js').strip()+'\n'+read('neuron.js').split('if(typeof module')[0].strip()
app=read('app.js').replace('/*STAGE*/',read('stage.js')).replace('/*SCENES*/',read('neuron-ui.js')+'\n'+read('scenes.js')).replace('{{LABELS}}',read('labels.json')).replace('{{TALL}}',TALL).strip()
page=fill(page,{'SITE':SITE,'CSS':css,'FAVICON':icon,'FORESTJS':engine,'APPJS':app,'HOT':read('hot.html').strip()})
left=re.findall(r'\{\{\w+|@media @\w+',page); assert not left,f'not filled in: {left}'

shutil.rmtree(OUT,ignore_errors=True); OUT.mkdir()
(OUT/'index.html').write_text(page,encoding='utf-8')
(OUT/'.nojekyll').touch() # serve the files as they are
host=urllib.parse.urlsplit(SITE).hostname
if not host.endswith('.github.io'): (OUT/'CNAME').write_text(host+'\n')
for f in [*(SRC/'images').glob('*.*'),*(SRC/'data').glob('*.json'),*(SRC/'fonts').glob('*.woff2')]: shutil.copy(f,OUT)
size=sum(f.stat().st_size for f in OUT.iterdir()); print(f'docs/ is ready: {len(list(OUT.iterdir()))} files, {size//1024} KB')
