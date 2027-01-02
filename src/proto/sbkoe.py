"""使い方説明の動画の声を作る。1) build して 8792 を立てる 2) docker run -d --network host voicevox/voicevox_engine:cpu-latest
3) node で sbList() を /tmp/vv/lines.json に書き出す（sbkoe.js） 4) python3 -I src/proto/sbkoe.py （リポジトリの一番上で）"""
import json,urllib.request,urllib.parse,subprocess,os
op=urllib.request.build_opener(urllib.request.ProxyHandler({})); B='http://127.0.0.1:50021'
SP={'boo':1,'en':8}  # ずんだもん（あまあま）／春日部つむぎ
os.makedirs('sbvoice',exist_ok=True); keep=set()
for x in json.load(open('/tmp/vv/lines.json')):
    f=f"sbvoice/{x['key']}.mp3"; keep.add(x['key']+'.mp3')
    if os.path.exists(f): continue
    sp=SP[x['who']]
    q=json.load(op.open(urllib.request.Request(B+'/audio_query?'+urllib.parse.urlencode({'text':x['text'],'speaker':sp}),method='POST'),timeout=120)); q['prePhonemeLength']=0.15; q['postPhonemeLength']=0.2
    w=op.open(urllib.request.Request(B+f'/synthesis?speaker={sp}',data=json.dumps(q).encode(),headers={'Content-Type':'application/json'}),timeout=300).read()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','pipe:0','-ac','1','-b:a','48k',f],input=w,check=True)
for n in os.listdir('sbvoice'):
    if n not in keep: os.remove('sbvoice/'+n)
print(len(keep))
