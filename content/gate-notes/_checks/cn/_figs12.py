"""The figure files of chapter 12, written to cn/machines/cn-12-*.json. Never edit those by hand.

    python3 content/gate-notes/_checks/cn/_figs12.py --write
"""
import json
import os
import sys

from cnlib import ROOT

FIGS = {}


def fig(name, view, title, hint=None, rest=None, **data):
    FIGS[f"cn-12-{name}"] = {"kind": "network", "view": f"security/{view}", "title": title, **({"hint": hint} if hint else {}), **({"rest": rest} if rest else {}), "data": data}


# Keys
fig("lock", "lock", "Four keys, one message", "Try all four keys. One gives a secret, one a proof.")
fig("pairs", "pairs", "One key for each pair", "Let more people join.", n=6)
fig("ex-keys-leave", "pairs", "Four people", n=4)
fig("ex-keys-both", "lock", "Secret or proof?", keys=["bp", "as"])
fig("rsa", "rsa", "RSA from two primes to the message", "Change the message, or take other primes.", sets=[{"p": 3, "q": 11, "e": 3}, {"p": 5, "q": 11, "e": 7}, {"p": 7, "q": 13, "e": 5}], m=4)
fig("rsa-inverse", "inverse", "From e to d", "Try the other pairs.", tries=[[7, 40], [5, 72], [35, 192]])
fig("ex-rsa-seal", "rsa", "Send 7 with n = 55", sets=[{"p": 5, "q": 11, "e": 3}], m=7)
fig("ex-rsa-power", "power", "7 to the 11, modulo 13", base=7, exp=11, mod=13)
fig("ex-rsa-factor", "factor", "The primes come out of φ", tries=[[143, 120], [3007, 2880]])
fig("dh", "dh", "A key that is never sent", "Change the two secrets.", groups=[[23, 5], [11, 2], [7, 3]], a=6, b=9)
fig("ex-dh-small", "dh", "Modulus 11, base 2", groups=[[11, 2]], a=4, b=7)
fig("ex-dh-middle", "middle", "Eve talks to both", groups=[[23, 5]], a=6, b=9, eve=4)
fig("ex-dh-power", "power", "5 to the 13, modulo 23", base=5, exp=13, mod=23)


def text(v):
    return json.dumps(v, ensure_ascii=False, indent=1) + "\n"


if __name__ == "__main__":
    folder = os.path.join(ROOT, "content/gate-notes/cn/machines")
    if "--write" in sys.argv:
        for name, v in FIGS.items():
            open(os.path.join(folder, f"{name}.json"), "w", encoding="utf-8").write(text(v))
    on_disk = {f[:-5] for f in os.listdir(folder) if f.startswith("cn-12-")}
    assert on_disk == set(FIGS), sorted(on_disk ^ set(FIGS))
    assert all(open(os.path.join(folder, f"{n}.json"), encoding="utf-8").read() == text(v) for n, v in FIGS.items()), "run _figs12.py --write"
    print(f"{len(FIGS)} figure files")
