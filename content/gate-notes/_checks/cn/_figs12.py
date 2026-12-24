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

# Digests, signatures, firewalls, TLS
WISH = [{"name": "Short notes", "texts": ["Hi", "Pay 10", "See you", "Exam at 9", "OK", "Pay 100", "Good night", "A", "B"]}, {"name": "Same letters", "texts": ["cab", "Pay 12", "Pay 21"]}]
fig("digest", "digest", "Messages fall into few values", "Take the other list.", lists=WISH, values=8)
fig("birthday", "birthday", "How many messages until two clash?", "Change the number of values.", sizes=[365, 256, 4096])
fig("ex-hash-swap", "digest", "The same letters in another order", lists=WISH[1:], values=8)
fig("ex-hash-16", "birthday", "A digest of 16 bits", sizes=[65536])
fig("sign", "sign", "Sign and check, with real numbers", "Let Eve try three ways.")
fig("seal", "seal", "Signed inside, locked outside")
fig("ex-sign-change", "sign", "Pay 900 instead of 100", only="change")
fig("ex-sign-clash", "sign", "A message with the same digest", only="clash")
fig("look", "look", "One frame, four devices", "Switch to HTTPS.")
fig("firewall", "firewall", "Out is free, in is not", "Take the simpler firewall and watch the last packet.")
RULES = [{"act": "allow", "way": "in", "proto": "TCP", "port": 80}, {"act": "deny", "way": "in", "proto": "ICMP"}, {"act": "deny", "src": "Eve"}, {"act": "allow", "way": "out"}, {"act": "deny"}]
PACKETS = [{"name": "Eve's visit", "way": "in", "proto": "TCP", "src": "Eve", "port": 80}, {"name": "A ping", "way": "in", "proto": "ICMP", "src": "Ben"}, {"name": "Asha's query", "way": "out", "proto": "UDP", "src": "Asha", "port": 53}, {"name": "A login", "way": "in", "proto": "TCP", "src": "Ben", "port": 22}]
fig("ex-look-rules", "rules", "Five rules, read from the top", "Send the other packets.", rules=RULES, packets=PACKETS)
fig("ex-look-sniff", "sniff", "Listening at one router", "Move Eve to another router.")
fig("tls", "tls", "What happens before the lock closes", "Compare with TLS 1.2.")
fig("where", "where", "Where does the lock sit?", "Dashed: locked. Nobody on the way can read it.")
fig("ex-tls-tunnel", "tunnel", "Room for a tunnel", "Change the MTU.", mtu=1500, esp=36)
fig("ex-tls-chain", "chain", "A chain of signatures", "Put Eve's own authority at the top.")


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
