"""F-79: Wählt je Satz die ruhigere von mehreren Aufnahmen, gleicht die Lautstärke an und legt sie in src/stimme ab.
Aufruf: python3 scripts/stimme_einbauen.py <Ordner mit roh/NN_x.wav und saetze.json>"""
import glob, json, os, re, subprocess, sys, wave
Q, Z = sys.argv[1], os.path.join(os.path.dirname(__file__), '..', 'src', 'stimme')
KAP = [5, 4, 4, 4, 4]  # Schritte je Kapitel in Hilfe.tsx
ZIEL = 13  # Buchstaben je Sekunde, gemütlich für Kinder
saetze = json.load(open(f'{Q}/saetze.json', encoding='utf-8'))
assert len(saetze) == sum(KAP)
os.makedirs(Z, exist_ok=True)
def dauer(f):
    with wave.open(f) as w: return w.getnframes() / w.getframerate()
i, text = 0, {}
for k, n in enumerate(KAP, 1):
    for s in range(1, n + 1):
        l = len(re.sub('[„“]', '', saetze[i]))
        beste = min(glob.glob(f'{Q}/roh/{i:02d}_*.wav'), key=lambda f: abs(l / dauer(f) - ZIEL))
        f = f'{Z}/{k}-{s}.m4a'
        stille = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.04'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', beste, '-af', f'{stille},areverse,{stille},areverse,loudnorm=I=-17:TP=-1.5,apad=pad_dur=0.15',
                        '-ar', '44100', '-ac', '1', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', f], check=True)
        text[f'{k}-{s}'] = saetze[i]
        i += 1
json.dump(text, open(f'{Z}/saetze.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
