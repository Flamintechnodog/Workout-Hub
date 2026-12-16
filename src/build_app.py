"""Build the phone app: python3 src/build_app.py  (run from the repo root)."""
import json,re,subprocess,sys,os
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tmp=os.path.join(root,'src','_built.html')
subprocess.run([sys.executable,'-I',os.path.join(root,'src','build.py'),os.path.join(root,'src','template.html'),os.path.join(root,'src','cards.json'),tmp],check=True)
s=open(tmp).read();os.remove(tmp)
def rep(a,b,count=1):
    global s
    assert s.count(a)==count,(a,s.count(a));s=s.replace(a,b)
rep('<title>Workout tracker</title>','<title>Workouts</title>')
s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s)
rep('<meta name="theme-color" content="#ffffff">','''<meta name="theme-color" content="#ffffff">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Workouts">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<link rel="icon" type="image/png" href="icons/favicon.png">''')
rep("syncMsg='Saved on this device'","syncMsg='Saved on this phone'",2)
rep("async function connect(){","async function connect(){return;")
rep('<a href="${url}" target="_blank" rel="noopener">All form cards</a>','')
rep('</script>\n</body>',"if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));\n</script>\n</body>")
open(os.path.join(root,'index.html'),'w').write(s)
v=str(abs(hash(s))%10**8)
sw=open(os.path.join(root,'sw.js')).read()
sw=re.sub(r"const V='[^']*'",f"const V='w{v}'",sw)
open(os.path.join(root,'sw.js'),'w').write(sw)
print('built index.html, cache',v)
