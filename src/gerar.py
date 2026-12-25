import json,subprocess,base64,re,os,hashlib,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('/home/claude/tts-model/kokoro-v1.0.onnx','/home/claude/tts-model/voices-v1.0.bin')
os.makedirs('/home/claude/tts/clips',exist_ok=True)
F=r'Lia|Duda|Bia|Profa|Professora|Coord|Gestora|Márcia|Ouvidora|Veterana|Policial|Dona|Ônibus'
def voz(w):  # (voz, tom, ritmo)
    if w=='Narrador': return 'pf_dora',1.0,0.95
    if re.search('Celeste|Dona Lu|Rosa',w): return 'pf_dora',0.90,0.88
    if re.match(F,w): return 'pf_dora',(1.06 if re.match('Lia|Duda|Bia|Veterana',w) else 0.95),0.97
    if w=='Nino': return 'pm_alex',1.0,1.0
    if w=='Seu Bento': return 'pm_santa',0.90,0.88
    if re.search('Ferrão|Vargas|Duarte|Salles|Veterano|Assaltante|Valentão',w): return 'pm_alex',0.86,0.97
    if re.search('Motorista|Guarda|Vigia',w): return 'pm_santa',0.96,0.95
    if re.search('Caco|Comparsa|Monitor|Passageiro',w): return 'pm_santa',1.07,1.05
    return 'pm_alex',1.05,1.02
mp={}
L=json.load(open('lines.json'))
for n,(w,t) in enumerate(L):
    v,tom,rit=voz(w); txt=re.sub(r'[()◆❗✓▸⬇…]',' ',t).strip()
    p=f'/home/claude/tts/clips/{hashlib.md5((w+"|"+t).encode()).hexdigest()}.mp3'
    if not os.path.exists(p):
        a,sr=k.create(txt,voice=v,speed=rit/tom,lang='pt-br'); sf.write('/home/claude/tts/t.wav',a,sr)
        subprocess.run(['ffmpeg','-v','error','-y','-i','/home/claude/tts/t.wav','-af',f'asetrate={int(sr*tom)},aresample={sr},loudnorm=I=-18:TP=-2','-ar','24000','-ac','1','-b:a','32k',p],check=True)
    mp[w+'|'+t]=base64.b64encode(open(p,'rb').read()).decode()
    if n%60==0: print(n,len(L),flush=True)
open('voices.js','w').write('window.VOZES='+json.dumps(mp,ensure_ascii=False,separators=(',',':'))+';\n')
print('pronto',len(mp),os.path.getsize('voices.js'))
