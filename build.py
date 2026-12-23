"""Build all distributions from ECDICT CSV. Requires Python 3.10+, Pillow."""
import base64, csv, gzip, json, re, sys, zipfile
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent
OUT = ROOT / 'dist'
OUT.mkdir(exist_ok=True, parents=True)
read = lambda path: (ROOT / path).read_text(encoding='utf8')
dump = lambda obj: json.dumps(obj, ensure_ascii=False, separators=(',', ':'))
groups = dict(n='n', v='v vt vi aux modal', adj='a adj', adv='ad adv',
              prep='prep', pron='pron', conj='conj', det='det art', num='num',
              int='interj int', phr='phr')
labels = {key: pos for pos, keys in groups.items() for key in keys.split()}

def dictionary():
    # Rebuild the app without downloading the large source CSV for code-only changes.
    if not (ROOT/'data/ecdict.csv').exists():
        prior = read('dist/WordCue.user.js').split(', PACK = ', 1)[1]
        packed, _ = json.JSONDecoder().raw_decode(prior)
        if not isinstance(packed, dict) or sorted(packed) != list('abcdefghijklmnopqrstuvwxyz'):
            raise ValueError('Missing dictionary. Supply data/ecdict.csv or use --lite.')
        for chunk in packed.values():
            json.loads(gzip.decompress(base64.b64decode(chunk, validate=True)))
        print('Reusing bundled ECDICT data')
        return dump(packed)
    words, forms = {}, {}
    with (ROOT/'data/ecdict.csv').open(encoding='utf-8-sig', newline='') as f:
        for row in csv.DictReader(f):
            w = row['word']
            if not re.fullmatch("[a-z][a-z'-]{0,35}", w) or not row['translation']:
                continue
            if not (row['tag'] or row['collins'] or row['oxford'] or
                    any(0 < int(row[k] or 0) <= 55000 for k in ['bnc','frq'])):
                continue
            meanings = {}
            for line in row['translation'].split(r'\n'):
                m = re.match(r'^([a-z]+)\.\s*(.+)', line.strip())
                if m and m[1] in labels:
                    p = labels[m[1]]
                    meaning = re.sub(r',\s*','，',m[2].strip())
                    if meaning not in meanings.get(p,''):
                        meanings[p] = (meanings.get(p,'')+'；'+meaning).strip('；')[:110]
            if not meanings:
                meanings['other'] = row['translation'].split(r'\n')[0].strip()[:110]
            words[w] = [row['phonetic'].replace('ә','ə'),meanings]
            for token in row['exchange'].split('/'):
                k, _, value = token.partition(':')
                if value == w or not re.fullmatch("[a-z'-]+",value):
                    continue
                if k == '0':
                    forms[w] = value
                elif k in ('p','d','3','i','s','r','t'):
                    forms.setdefault(value,w)
    assert len(words) > 25000
    forms = {w:v for w,v in forms.items() if v in words}
    print(len(words),'headwords,',len(forms),'forms')
    packed = {}
    for ch in 'abcdefghijklmnopqrstuvwxyz':
        data = {w:words[w] for w in sorted(words) if w.startswith(ch)}
        for w,base in forms.items():
            if w.startswith(ch):
                data.setdefault(w,['',{}]).append(base)
        packed[ch] = base64.b64encode(gzip.compress(dump(data).encode(), mtime=0)).decode()
    return dump(packed)

def icons(folder):
    im = Image.new('RGBA',(512,512))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0,0,511,511),124,'#143c39')
    for i, height in enumerate([105,215,304,185,88]):
        x = 76 + i*78
        d.rounded_rectangle((x,256-height//2,x+49,256+height//2),24,
                            '#ffbd73' if i==4 else '#a2f4ce')
    for size in [16,48,128]:
        im.resize((size,size),Image.Resampling.LANCZOS).save(folder/f'{size}.png')

license_text = read('data/LICENSE-ECDICT')
source = '\n'.join(read('src/'+name) for name in ['lexicon.js','book.js','ui.js','youtube.js'])
def build(lite):
    name = 'WordCue-Lite' if lite else 'WordCue'
    folder = OUT/name
    folder.mkdir(exist_ok=True)
    manifest = json.loads(read('src/manifest.json'))
    header = read('src/header.txt')
    notice = '/* Wiktionary via Open Dictionary API, CC BY-SA 4.0 */\n'
    if lite:
        manifest['name'] = manifest['name'].replace('WordCue','WordCue Lite')
        header = header.replace('WordCue ·','WordCue Lite ·')
    else:
        notice += "/* ECDICT subset https://github.com/skywind3000/ECDICT\n"+license_text+"*/\n"
        (folder/'LICENSE-ECDICT.txt').write_text(license_text)
    base = (notice+"(() => {\n'use strict';\nconst BUNDLE = '$MODE', STYLE = "+dump(read('src/style.css'))+
            ", PACK = "+('null' if lite else dictionary())+";\n"+source+"\n})();\n")
    (folder/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
    (folder/'background.js').write_text(read('src/background.js'))
    icons(folder)
    (folder/'wordcue.js').write_text(base.replace('$MODE','extension'))
    (OUT/(name+'.user.js')).write_text(header+'\n'+base.replace('$MODE','userscript'))
    if not lite:
        (OUT/'体验与安装.html').write_text(read('src/demo.html').replace('/*__APP__*/',base.replace('$MODE','demo')))
    with zipfile.ZipFile(OUT/(name+'-Chrome-Edge.zip'),'w',zipfile.ZIP_DEFLATED) as z:
        for p in sorted(folder.iterdir()):
            if p.is_file():
                z.write(p,p.name)

build(True)
if '--lite' not in sys.argv:
    build(False)
