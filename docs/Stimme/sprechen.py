"""F-79: Neue Sätze mit derselben Stimme sprechen. pip install qwen-tts, Zugriff auf huggingface.co, rund 8 GB Speicher. Pfade anpassen; B_mann.wav ist Stimme_B_Vorlage.wav. Danach scripts/stimme_einbauen.py."""
import torch, re, json, time, soundfile as sf, os
from qwen_tts import Qwen3TTSModel
q=open('/home/claude/one-good/src/ui/Hilfe.tsx',encoding='utf-8').read()
S=re.findall(r"\{ text: '([^']+)'",q); print(len(S))
R="Mia hat ihr Zimmer aufgeräumt. Mama tippt auf Aufräumen. Zack! Ein Stempel. Noch drei Stempel, dann gibt es ein Eis."
m=Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base",device_map="cpu",dtype=torch.bfloat16,attn_implementation="sdpa")
p=m.create_voice_clone_prompt(ref_audio="B_mann.wav",ref_text=R)
os.makedirs("roh",exist_ok=True); json.dump(S,open("saetze.json","w"),ensure_ascii=False)
for i,t in enumerate(S):
    s=re.sub('[„“]','',t).replace(' 3 ',' drei ')
    best=None
    for seed in (7,21):
        torch.manual_seed(seed+i)
        w,sr=m.generate_voice_clone(text=s,language="German",voice_clone_prompt=p,max_new_tokens=120)
        sf.write(f"roh/{i:02d}_{seed}.wav",w[0],sr)
        print(i,seed,round(len(w[0])/sr,2),round(len(s)/(len(w[0])/sr),1),s,flush=True)
