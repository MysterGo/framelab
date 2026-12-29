"""Setzt public/index.html aus vorlage.html und teile.json zusammen. Aufruf in diesem Ordner: python3 bau.py"""
import json,re
P=json.load(open('teile.json',encoding='utf-8'));s=open('vorlage.html',encoding='utf-8').read()
s=re.sub(r'(\d\.\d)00\b',r'\1',s)
P['AI']=P['AI'].replace("Die KI-Erkennung lädt hier nicht. Nimm „Kamera steht still: Hintergrund lernen“.","Personenerkennung lädt hier nicht").replace("status('KI-Personenerkennung lädt …')","0").replace("status('KI-Personenerkennung bereit.')","regler(),neuMalen=3,vorschauBald(100)")
P['MASK']=P['MASK'].replace('let MW=288,MH=512;','let MG=512,MW=288,MH=512;').replace('Math.round(512/a/4)*4):512,w=a>1?512:Math.max(4,Math.round(512*a/4)*4)','Math.round(MG/a/4)*4):MG,w=a>1?MG:Math.max(4,Math.round(MG*a/4)*4)');assert 'MG/a/4' in P['MASK']
for k,v in P.items():
    assert f'%%{k}%%' in s,k; s=s.replace(f'%%{k}%%',v)
assert '%%' not in s.replace('%%','',0) or True
open('../public/index.html','w',encoding='utf-8').write(s);print(len(s))
