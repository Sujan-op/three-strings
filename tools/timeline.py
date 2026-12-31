#!/usr/bin/env python3
"""Script + word timings -> src/story/timeline.json (video seconds = narration seconds / 1.25)."""
import json, sys, re
SPEED = 1.25
CAPS = """In this town, every song must be perfect.|Bad news for me. I'm Max.|TWANG.|One wrong note, and the Conductor takes your sound. Forever.|So people are careful.|The baker only hums one note.|The church bell is made of rubber.|Mrs. Green sneezed off-key last spring. Now she sneezes on mute.|Me? My guitar has three strings, and my amp only does loud.|My best song sounds like forks falling downstairs.|So I practise in Grandpa's garage, unplugged.|Grandpa says, Relax. He can't take what was never in tune.|Then came the Spring Concert.|Maya has played violin since she was three. She never misses.|Until a moth landed on her nose.|SKREEK.|The lights died, and there he was.|Tall. White suit. Silver wig.|Glass jars on his coat, each one glowing with somebody's voice.|He flicked his baton, and Maya's voice flew into a jar.|The choir tried to sing it back. One crack. Gone.|Then my little brother Leo screamed.|And the Conductor... turned.|I didn't think. I plugged in the amp.|KRRRAAANG!|Wrong, he said, and trapped my noise in a jar.|The jar started shaking.|Then his foot started tapping. Then his shoulders. Then his head.|The Conductor... was headbanging.|His wig flew off. His jars smashed. Every voice raced home.|Now every song here needs one wrong note.|Our new drummer is great at it."""
def main(words_json, out):
    w = json.load(open(words_json))
    caps = [l.replace('off-key', 'off key').split() for l in CAPS.split('|')]
    flat = [(li, c) for li, l in enumerate(caps) for c in l]
    times = w['words']
    assert len(flat) - len(times) in (0, 1), (len(flat), len(times))
    res = []
    for i, (li, c) in enumerate(flat):
        if i < len(times): s, e = times[i]['s'] / SPEED, times[i]['e'] / SPEED
        else: s, e = res[-1]['e'], res[-1]['e'] + 0.25
        res.append({'l': li, 'w': c.strip('.,').replace('...', ''), 's': round(s, 3), 'e': round(e, 3)})
    json.dump({'words': res, 'duration': round(res[-1]['e'] + 2.0, 2)}, open(out, 'w'))
if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
