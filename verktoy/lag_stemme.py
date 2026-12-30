"""Lager en reservestemme i stemme/ fra teksten i js/data.js, uten nett.

Erstatter Oslo-stemmen fra Nasjonalbiblioteket som ligger der:
    python verktoy/lag_stemme.py <mappe med nb_NO-vox-medium.onnx og .onnx.json>
Krever piper-tts, numpy og node. Stemmen er rasmusjs/nb_NO-vox-medium fra Hugging Face (CC0).
"""
import json, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

ROT = Path(__file__).resolve().parent.parent
FORSOK = 5  # stemmen varierer litt fra gang til gang, og den mest vanlige lengden velges

# Lydskrift for ord modellen ellers leser feil
UTTALE = {"jordbær": "jˈuːrbaːr", "tog": "tˈoːɡ", "ape": "ˈɑːpa", "ugle": "ˈʉːɡla", "hatt": "hˈɑtː"}
BOKSTAVNAVN = dict(A="ˈɑː", B="bˈeː", C="sˈeː", D="dˈeː", E="ˈeː", F="ˈɛfː", G="ɡˈeː", H="hˈoː", I="ˈiː", J="jˈɔdː", K="kˈoː", L="ˈɛlː", M="ˈɛmː",
                   N="ˈɛnː", O="ˈuː", P="pˈeː", Q="kˈʉː", R="ˈarː", S="ˈɛsː", T="tˈeː", U="ˈʉː", V="vˈeː", W="dˈɔbəltvˌeː", X="ˈɛks", Y="ˈyː", Z="sˈɛtː", Æ="ˈaː", Ø="ˈøː", Å="ˈoː")


def setninger():
    """Alle setningene appen kan si, med samme nøkler som Lyd.si() slår opp på."""
    js = (ROT / "js/data.js").read_text("utf-8") + ";process.stdout.write(JSON.stringify({BOKSTAVER,BOKSTAVORD,STAVEORD,RIM,TALLORD,FRASER}))"
    d = json.loads(subprocess.run(["node", "-"], input=js.encode(), capture_output=True, check=True).stdout.decode())
    f, tall, bokord = d["FRASER"], d["TALLORD"], d["BOKSTAVORD"]
    ord_ = lambda o: f"[[{UTTALE[o]}]]" if o in UTTALE else o
    navn = lambda b: f"[[{BOKSTAVNAVN[b]}]]"
    alle = sorted({*bokord.values(), *d["STAVEORD"], *(o for p in d["RIM"] for o in p)})
    ut = {f"frase:{k}": t.replace("jordbær", ord_("jordbær")) for k, t in f.items()}
    ut |= {f"ord:{o}": ord_(o) + "." for o in alle}
    ut |= {f"tall:{n}": t + "." for n, t in enumerate(tall)}
    for b in d["BOKSTAVER"]:
        ut[f"lyd:{b}"] = navn(b) + "."
        som, k = (f", som i {ord_(bokord[b])}", f"+frase:somi+ord:{bokord[b]}") if b in bokord else ("", "")
        if som:
            ut[f"lyd:{b}{k}"] = navn(b) + som + "."
            ut[f"frase:hor+ord:{bokord[b]}"] = f"{f['hor']} {ord_(bokord[b])}?"
        for g in ("finn", "skriv"):
            ut[f"frase:{g}+lyd:{b}{k}"] = f"{f[g]} {navn(b)}{som}."
    for o in d["STAVEORD"]:
        ut[f"frase:lag+ord:{o}"] = f"{f['lag']} {ord_(o)}."
    for a, b in [*d["RIM"], *(p[::-1] for p in d["RIM"])]:
        ut[f"frase:rim+ord:{a}"] = f"{f['rim']} {ord_(a)}?"
        ut[f"ord:{a}+ord:{b}"] = f"{ord_(a)}, {ord_(b)}!"
    for n in range(1, 11):
        ut[f"frase:skriv+tall:{n}"] = f"{f['skriv']} {tall[n]}."
        ut[f"frase:mange+tall:{n}"] = f"{f['mange'].replace('jordbær', ord_('jordbær'))} {tall[n]}."
    for n in range(0, 11):
        ut[f"frase:ble+tall:{n}"] = f"{f['ble']} {tall[n]}."
    for a in range(1, 10):
        for b in range(1, 11 - a):
            ut[f"frase:blir+tall:{a}+frase:pluss+tall:{b}"] = f"{f['blir']} {tall[a]} pluss {tall[b]}?"
    for n in range(1, 8):
        ut["+".join(f"tall:{x}" for x in range(n, n + 4))] = ", ".join(tall[n:n + 4]) + "."
    return ut


STEG = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371,
        408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132,
        7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767]
FLYTT = [-1, -1, -1, -1, 2, 4, 6, 8]


def pakk(x):
    """IMA ADPCM: fire biter per prøve. Pakkes ut av Pakke i js/lyd.js."""
    p = i = 0
    ut = bytearray((len(x) + 1) // 2)
    for n, v in enumerate(x.tolist()):
        s, d = STEG[i], v - p
        k = 8 if d < 0 else 0
        d, e = abs(d), s >> 3
        if d >= s: k |= 4; d -= s; e += s
        if d >= s >> 1: k |= 2; d -= s >> 1; e += s >> 1
        if d >= s >> 2: k |= 1; e += s >> 2
        p = max(-32768, min(32767, p - e if k & 8 else p + e))
        i = max(0, min(88, i + FLYTT[k & 7]))
        ut[n >> 1] |= k << (4 * (n & 1))
    return bytes(ut)


STEMME = None


def start(modell):
    global STEMME
    import onnxruntime as ort
    from piper import PiperVoice
    STEMME = PiperVoice.load(str(modell))
    o = ort.SessionOptions()
    o.intra_op_num_threads = o.inter_op_num_threads = 1  # én tråd per prosess, ellers slåss de om kjernene
    STEMME.session = ort.InferenceSession(str(modell), o, providers=["CPUExecutionProvider"])


def lag(post):
    from piper import SynthesisConfig
    nokkel, tekst = post
    alene = "+" not in nokkel
    tempo = 1.9 if alene and nokkel.startswith("lyd:") else 1.45 if alene and nokkel.startswith(("ord:", "tall:")) else 1.3  # rolig, for små barn
    c = SynthesisConfig(length_scale=tempo, noise_scale=0.6, noise_w_scale=0.6)
    sr, prover = STEMME.config.sample_rate, []
    for _ in range(FORSOK):
        a = np.concatenate([x.audio_float_array for x in STEMME.synthesize(tekst, c)])
        e = np.convolve(np.abs(a), np.ones(220) / 220, "same")
        i = np.where(e > e.max() * 0.02)[0]
        prover.append(a[max(0, i[0] - sr // 40):i[-1] + sr // 16])
    a = sorted(prover, key=len)[FORSOK // 2].copy()
    n = sr // 100
    a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    tale = np.abs(a) > np.abs(a).max() * 0.1
    a *= min(0.13 / np.sqrt((a[tale] ** 2).mean()), 0.95 / np.abs(a).max())
    return nokkel, len(a), pakk((a * 32767).astype(np.int32)), sr


if __name__ == "__main__":
    modell = Path(sys.argv[1]) / "nb_NO-vox-medium.onnx"
    alt = setninger()
    with ProcessPoolExecutor(8, initializer=start, initargs=(modell,)) as p:
        deler = list(p.map(lag, alt.items(), chunksize=4))
    klipp, data = {}, bytearray()
    for nokkel, n, b, sr in deler:
        klipp[nokkel] = [len(data), n]
        data += b
    (ROT / "stemme").mkdir(exist_ok=True)
    (ROT / "stemme/stemme.bin").write_bytes(data)
    (ROT / "stemme/stemme.json").write_text(json.dumps({"rate": sr, "klipp": klipp}, ensure_ascii=False, separators=(",", ":")), "utf-8")
    print(f"{len(klipp)} klipp, {sum(k[1] for k in klipp.values()) / sr:.0f} sekunder, {len(data) / 1e6:.1f} MB")
