"""Exercise library for the Exercises tab.
Usage: python3 src/build_lib.py <talktofit checkout> [folder of rendered PNG thumbnails]
Copies the whole TalktoFit data folder into 3d/data, tags each exercise with its equipment
(from the props its clip uses) in catalog.json, and turns rendered PNGs into 3d/thumbs/<id>.webp."""
import json,struct,glob,os,re,shutil,sys
src=os.path.join(sys.argv[1],'data');dst='3d/data'
shutil.copytree(src,dst,dirs_exist_ok=True)
cat=json.load(open(os.path.join(src,'catalog.json')))
known={os.path.basename(p)[:-5] for p in glob.glob(dst+'/equipment/*.json')}
BENCH=re.compile(r'^gym-(bench-\d+|ab-bench|olympic-flat-bench|military-bench|preacher-curl-bench)$')
def props(id):
    h=open(f'{dst}/clips/{id}-male.bin','rb').read(400000);n=struct.unpack('<I',h[4:8])[0];j=json.loads(h[8:n].decode())
    s=json.dumps({k:v for k,v in j.items() if k not in('layout','guides','shadows','counts','colors')})
    return set(re.findall(r'"([a-z0-9-]+)"',s))&known
def eq(e):
    n=(e['id']+' '+e['name']).lower();p=props(e['id'])
    if re.search(r'suspension|\btrx\b',n) or e.get('set')=='p_straps':return 'susp'
    if re.search(r'\bband',n):return 'band'
    if 'kettlebell' in n or any(x.startswith(('kettlebell','goblet-kettlebell')) for x in p):return 'kb'
    if any(x.startswith('gym-cable-column') for x in p) or re.search(r'\bcable\b',n):return 'cable'
    if re.search(r'machine|smith|lever|hammer strength|selectorized',n):return 'mach'
    if re.search(r'barbell|ez[- ]?bar|trap[- ]bar|t-bar|landmine',n):return 'bb'
    if any(x.startswith('gym-') and not BENCH.match(x) for x in p):return 'mach'
    if p&{'bar','bar-heavy','bar-light','bar-empty','ez','trapbar','cambered'}:return 'bb'
    if re.search(r'medicine ball|box jump|plate|sled|battle rope',n):return 'other'
    if any(x.startswith(('dumbbell','goblet-dumbbell','cup-dumbbell')) for x in p) or 'dumbbell' in n:return 'db'
    if p-{x for x in p if x.startswith('set-')} or e.get('set')=='r_cardio':return 'other'
    return 'body'
for e in cat:e['eq']=eq(e)
json.dump(cat,open(dst+'/catalog.json','w'),separators=(',',':'),ensure_ascii=False)
import collections;print(collections.Counter(e['eq'] for e in cat))
if len(sys.argv)>2:
    from PIL import Image
    os.makedirs('3d/thumbs',exist_ok=True);k=0
    for e in cat:
        f=os.path.join(sys.argv[2],e['id']+'.png');o=f'3d/thumbs/{e["id"]}.webp'
        if not os.path.exists(f) or os.path.exists(o):continue
        im=Image.open(f).convert('RGBA');bb=im.getchannel('A').point(lambda a:255 if a>8 else 0).getbbox()
        if bb:l,t,r,b=bb;m=int(max(r-l,b-t)*.04);im=im.crop((max(0,l-m),max(0,t-m),min(im.width,r+m),min(im.height,b+m)))
        S=176;sq=Image.new('RGBA',(S,S),(0,0,0,0));im.thumbnail((S-12,S-12),Image.LANCZOS);sq.alpha_composite(im,((S-im.width)//2,(S-im.height)//2));sq.save(o,quality=78,method=4);k+=1
    print('thumbs',k)
