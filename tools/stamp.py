# 上线前给 3D 版的文件统一打版本号，免得手机里新旧文件混着用。用法：python3 tools/stamp.py w5
import re,sys,json,glob,os
v=sys.argv[1];f='world/index.html';s=open(f).read()
mods=sorted(x[6:] for x in glob.glob('world/*.js')+glob.glob('world/q/*.js') if x!='world/main.js')
m={'three':'./lib/three.module.min.js',**{f'./{x}':f'./{x}?v={v}' for x in mods}}
s=re.sub(r'<script type="importmap">.*?</script>','<script type="importmap">'+json.dumps({'imports':m},separators=(',',':'))+'</script>',s,flags=re.S)
s=re.sub(r'(main\.js|style\.css)\?v=\w+',lambda k:f'{k[1]}?v={v}',s);open(f,'w').write(s)
