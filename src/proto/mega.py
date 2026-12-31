# 公開版の index.html から、試作の icontest/mega.html を作る（python3 -I src/proto/mega.py をリポジトリの一番上で）
import re,os
d=os.path.dirname(os.path.abspath(__file__)); root=os.path.dirname(os.path.dirname(d))
s=open(root+'/index.html').read()
s=re.sub(r'''(["'(])(img|nenga|taiken|xmas)/''',r'\1../\2/',s)
s=s.replace("register('sw.js'","register('../sw.js'")
add='<style>'+open(d+'/mega.css').read()+'</style><script>'+open(d+'/mega.js').read()+'</script>'
s=s.replace('</head>','<style>#splash{display:none!important}</style></head>',1)
i=s.rindex('</body>') if '</body>' in s else len(s)
s=s[:i]+add+s[i:]
open(root+'/icontest/mega.html','w').write(s)
