#!/usr/bin/env python3
"""audio/narration.wav -> public/audio.wav: Roblox voice (pitch x1.36, speed x1.25) + synthesised SFX + quiet bed, -14 LUFS.
Also writes src/story/mouth.json (voice loudness per video frame, for lip sync). Needs ffmpeg + numpy."""
import json, subprocess, wave, os
import numpy as np
SR, FPS = 44100, 30
T = json.load(open('src/story/timeline.json')); W = T['words']; DUR = T['duration']; N = int(DUR * SR)
rng = np.random.default_rng(7)

def at(line, k=0, end=False):
    w = [x for x in W if x['l'] == line][k]; return w['e' if end else 's']
def read(p):
    with wave.open(p) as f: return np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float32) / 32768
os.makedirs('public', exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/narration.wav', '-af',
    'aresample=44100,asetrate=44100*1.36,aresample=44100,atempo=0.9191,loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-ac', '1', 'public/voice.wav'], check=True)
voice = read('public/voice.wav')
mix = np.zeros(N); mix[:min(N, len(voice))] = voice[:N]
fx = np.zeros(N)
def put(t, x, g=1.0):
    i = int(t * SR); x = x[:max(0, N - i)]; fx[i:i + len(x)] += x * g
tt = lambda d: np.arange(int(d * SR)) / SR
def lp(x, k):
    c = np.cumsum(np.insert(x, 0, 0)); y = (c[k:] - c[:-k]) / k; return np.pad(y, (0, len(x) - len(y)))
def noise(d): return rng.uniform(-1, 1, int(d * SR))
def whoosh(d=0.35):
    t = tt(d); return lp(noise(d), 12) * np.sin(np.pi * t / d) ** 2
def thud(f=60, d=0.6):
    t = tt(d); return np.sin(2 * np.pi * f * t * (1 - 0.35 * t / d)) * np.exp(-6 * t)
def pluck(f, d, damp=0.996):
    n = int(d * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); y = np.empty(n)
    for i in range(n):
        y[i] = buf[i % p]; buf[i % p] = damp * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return y
def chord(root, d, drive=6.0):
    x = sum(pluck(root * r, d, 0.9985) for r in (1, 1.498, 2, 2.997)) / 3
    return np.tanh(x * drive) * np.minimum(1, (d - tt(d)[:len(x)]) * 4)
def screech(d=0.45):
    t = tt(d); f = 900 + 1500 * t / d + 120 * np.sin(2 * np.pi * 31 * t)
    return np.tanh(3 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / d)
def shatter(d=0.9):
    t = tt(d); x = noise(d); x = x - lp(x, 6); y = x * np.exp(-7 * t)
    for f in rng.uniform(2200, 6500, 14):
        s = int(rng.uniform(0, 0.35) * SR); u = tt(0.18); y[s:s + len(u)] += 0.25 * np.sin(2 * np.pi * f * u) * np.exp(-30 * u)
    return y
def kick(): t = tt(0.22); return np.sin(2 * np.pi * (110 * t - 160 * t * t)) * np.exp(-14 * t)
def snare(): t = tt(0.18); return (noise(0.18) * 0.7 + np.sin(2 * np.pi * 190 * t) * 0.5) * np.exp(-22 * t)
def hat(): x = noise(0.06); return (x - lp(x, 4)) * np.exp(-70 * tt(0.06))

# transitions + story beats
for l in (4, 8, 12, 16, 23, 28, 30): put(at(l) - 0.18, whoosh(), 0.35)
put(at(0), thud(55, 1.2), 0.5)
put(at(2), pluck(196, 1.0, 0.994) - 0.6 * pluck(207, 1.0, 0.994), 0.5)                   # TWANG (sour)
put(at(3, 8), thud(50, 0.9), 0.6)                                                        # "forever"
for k in range(3): put(at(9) + 0.5 + k * 0.45, pluck(1700 + 260 * k, 0.3, 0.98), 0.14)     # forks
put(at(14, 2), whoosh(1.4) * np.sin(2 * np.pi * 140 * tt(1.4)), 0.22)                      # moth buzz
put(at(15), screech(), 0.34)                                                              # SKREEK
put(at(16, 2), thud(42, 1.4), 0.9)                                                        # lights out
put(at(17), thud(48, 0.8), 0.55)
put(at(19, 3), whoosh(0.5), 0.5); put(at(19, 9), pluck(523, 0.6, 0.99), 0.2)
put(at(20, 8), screech(0.18), 0.18)
put(at(21, 4), screech(0.5), 0.16)
put(at(23, 4), thud(120, 0.15), 0.6)                                                      # plug
put(at(24), chord(82.4, 1.8, 8), 0.62); put(at(24), thud(45, 1.2), 0.8)                    # KRRRAAANG
put(at(25, 8), whoosh(0.6), 0.5)
r = np.concatenate([chord(82.4, 0.12, 4) * ((i + 1) / 14) for i in range(14)]); put(at(26), r, 0.22)   # jar rattles
for k in (1, 3, 5): put(at(27, 0) + k * 0.55, kick(), 0.55)                               # foot taps
# headbang groove (original riff): E E G A at 132 bpm
beat = 60 / 132; t = at(28, 2) - 0.1; i = 0
while t < at(30) - 0.2:
    put(t, kick() if i % 2 == 0 else snare(), 0.55); put(t + beat / 2, hat(), 0.25)
    put(t, chord([82.4, 82.4, 98, 110][(i // 2) % 4], beat * 0.95, 7), 0.2); t += beat; i += 1
put(at(29, 3), whoosh(0.5), 0.5); put(at(29, 5), shatter(), 0.55)
for k in range(8): put(at(29, 8) + k * 0.09, whoosh(0.3), 0.14)
put(at(30, 6), pluck(311, 0.8, 0.995), 0.2)                                                # the one wrong note
for k in range(10): put(at(31) + k * 0.2, [kick, snare][k % 2](), 0.3)
# bed: very quiet low drone, out during the big beats
t = tt(DUR)[:N]
bed = (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 82.4 * t) + 0.25 * np.sin(2 * np.pi * 110.3 * t)) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.11 * t))
gain = np.full(N, 0.022); gain[(t > at(28, 2) - 0.2) & (t < at(30))] = 0; gain[(t > at(16) - 0.6) & (t < at(16))] = 0
bed *= lp(gain, 4000)
# duck effects under the voice
env = lp(np.abs(mix), 2205); duck = 1 - 0.45 * np.clip(env * 8, 0, 1)
out = mix + fx * 0.6 * duck + bed
out *= np.minimum(1, (DUR - t) / 0.6)
with wave.open('public/premix.wav', 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/premix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,volume=3.1dB,alimiter=limit=0.82:level=false', '-ar', '48000', 'public/audio.wav'], check=True)
step = SR // FPS
rms = np.array([np.sqrt(np.mean(mix[i:i + step] ** 2)) if i < N else 0 for i in range(0, N, step)])
json.dump([round(float(min(1, v * 6)), 2) for v in rms], open('src/story/mouth.json', 'w'))
os.remove('public/premix.wav'); os.remove('public/voice.wav')
