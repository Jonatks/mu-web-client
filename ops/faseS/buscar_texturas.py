# Convierte los modelos de un mapa nuevo y, por cada textura que falta, la busca por nombre en el zip del cliente S19
# y la copia a su carpeta (con el jpg/tga derivado). Uso: GLBOUT=<salida glb> python3 buscar_texturas.py <Data S19 extraido> <modelos .bmd...>
# La variable S apunta a la carpeta de trabajo (scratchpad) con s19/cliente-s19.zip.
import re,sys,os,shutil,subprocess,zipfile
S='/tmp/claude-0/-home-claude/3fefd269-031a-592e-9fe8-3063e8ea83c8/scratchpad'
B=sys.argv[1]; models=sys.argv[2:]
z=zipfile.ZipFile(f'{S}/s19/cliente-s19.zip'); base='Cliente Season 19 Part 2-3/Data/'
index={}
for n in z.namelist():
    if n.startswith(base) and n.lower().endswith(('.ozj','.ozt')):
        index.setdefault(os.path.basename(n).lower(),[]).append(n)
def derive(f):
    d=open(f,'rb').read(); low=f.lower()
    if low.endswith('.ozj'): open(f[:-4]+'.jpg','wb').write(d[24:])
    elif low.endswith('.ozt'): open(f[:-4]+'.tga','wb').write(d[4:])
for rnd in range(4):
    r=subprocess.run(['bun','run','tools/bmdToGlb.ts',*models],env={**os.environ,'MU_DATA':B,'GLB_OUTPUT':os.environ['GLBOUT']},capture_output=True,text=True)
    out=r.stdout+r.stderr
    miss={(m[0],m[1],m[2]) for m in re.findall(r'(\S[^\n]*?/Data/(\w+)/([^/\n]+?)\.(?:jpg|tga)): no texture',out)}
    if not miss: print('resueltas'); break
    for full,folder,stem in miss:
        cands=[]
        for ext in ('ozj','ozt'):
            cands+=index.get(f'{stem.lower()}.{ext}',[])
        pref=[c for c in cands if f'/{folder}/' in c] or cands
        if not pref: print('no esta',folder,stem); continue
        data=z.read(pref[0]); dst=f'{B}/{folder}/{os.path.basename(pref[0])}'
        open(dst,'wb').write(data); derive(dst)
        print('copiada',pref[0].split('Data/')[1],'->',folder)
