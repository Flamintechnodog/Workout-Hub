"""Copy the TalktoFit 3D clips this app uses, and the files they need, into 3d/data.
Usage: python3 src/build_3d.py /path/to/talktofit-3d-exercises
Source: https://github.com/cihataykas/talktofit-3d-exercises (MIT)"""
import json, os, shutil, struct, sys
SRC = os.path.join(sys.argv[1], 'data'); OUT = '3d/data'
m = json.load(open('src/map3d.json'))
ids = sorted({x for v in m.values() for x in v})
cat = [e for e in json.load(open(os.path.join(SRC, 'catalog.json'))) if e['id'] in ids]
assert len(cat) == len(ids), set(ids) - {e['id'] for e in cat}
files = {'skins/male.jpg', 'skins/female.jpg'}
for i in ids:
    for sex in ('male', 'female'):
        p = f'clips/{i}-{sex}.bin'; files.add(p)
        b = open(os.path.join(SRC, p), 'rb').read(); n = struct.unpack('<I', b[4:8])[0]
        h = json.loads(b[8:n].decode().strip())
        files |= {f"rigs/{h['rig']}.bin", f"rigs/{h['rig']}.json"}
        for e in [h.get('prop'), h.get('stationary')] + [x[0] for x in h.get('pieces', [])] + list(h.get('rigid', [])):
            if e: files |= {f'equipment/{e}.bin', f'equipment/{e}.json'}
shutil.rmtree(OUT, ignore_errors=True)
for f in sorted(files):
    os.makedirs(os.path.dirname(os.path.join(OUT, f)), exist_ok=True)
    shutil.copyfile(os.path.join(SRC, f), os.path.join(OUT, f))
json.dump(cat, open(os.path.join(OUT, 'catalog.json'), 'w'), separators=(',', ':'))
gym = any(f.startswith('equipment/gym-') for f in files)
lic = open(os.path.join(sys.argv[1], 'LICENSE')).read()
txt = 'TalktoFit 3D Exercises, https://github.com/cihataykas/talktofit-3d-exercises\n\n' + lic
if gym: txt += '\n\n---\nGym machines and benches (equipment/gym-*) from gym3d, https://github.com/devteamdrew/gym3d\n\n' + open(os.path.join(SRC, 'equipment/gym3d-LICENSE.txt')).read()
open('3d/LICENSES.txt', 'w').write(txt)
print(len(ids), 'exercises,', len(files), 'files,', round(sum(os.path.getsize(os.path.join(OUT, f)) for f in files) / 1e6, 1), 'MB, gym3d:', gym)
