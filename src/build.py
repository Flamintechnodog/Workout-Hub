import json,re,sys
t=open(sys.argv[1]).read();c=json.load(open(sys.argv[2]))
def clean(x):
    x=re.sub(r'<script[\s\S]*?</script>','',x,flags=re.I)
    x=re.sub(r'\son\w+="[^"]*"','',x)
    assert 'href' not in x and 'foreignObject' not in x
    return x
for k,v in c.items():
    v['body']=clean(v['body']).replace('<svg width="168" height="172"','<svg')
    for m in v['moves']:m['svg']=clean(m['svg'])
j=json.dumps(c,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
assert t.count('/*CARDS*/null')==1
open(sys.argv[3],'w').write(t.replace('/*CARDS*/null',j))
print(len(j))
