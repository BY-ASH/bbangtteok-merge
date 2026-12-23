#!/bin/sh
# 그림을 게임용 파일(assets/*.webp, src/art.js)로 저장해요.
cd "$(dirname "$0")"
timeout 60 "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --no-first-run --user-data-dir="$TEMP/bt-edge-x" --allow-file-access-from-files --virtual-time-budget=20000 --dump-dom "file:///$(pwd -W)/export.html" > "$TEMP/bt-dom.txt" 2>/dev/null
python - "$TEMP/bt-dom.txt" <<'PY'
import sys,re,json,base64
t=open(sys.argv[1],encoding='utf-8',errors='replace').read(); m=re.search(r'@@([A-Za-z0-9+/=]+)@@',t)
if not m: print(re.findall(r'<pre.*?</pre>',t,re.S)[:1]); raise SystemExit(1)
r=json.loads(base64.b64decode(m[1])); root='../../../'
L=['// 그림에서 뽑은 자료(자동으로 만든 파일). rect: 그림 속 자리, w·h: 크기, face: 얼굴 [x, y, 너비], outline: 그림의 바깥선','export const ART = { quality: 2.5 };','export const art = {']
for k,v in r.items():
    b=base64.b64decode(v['webp'].split(',')[1]); open(root+f'assets/{k}.webp','wb').write(b); print(k,v['size'],len(b))
    L.append(f"  {k}: ["); L+=['    '+json.dumps(i,separators=(',',':'))+',' for i in v['items']]; L.append('  ],')
L.append('};'); open(root+'src/art.js','w',encoding='utf-8',newline='\n').write('\n'.join(L)+'\n')
PY
