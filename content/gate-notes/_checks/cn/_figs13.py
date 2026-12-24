"""The figure files of chapter 13, written to cn/machines/cn-13-*.json. Never edit those by hand.

    python3 content/gate-notes/_checks/cn/_figs13.py --write
"""
import json
import os
import sys

from _story import P, S, tell
from cnlib import ROOT

FIGS = {}


def fig(name, view, title, hint=None, rest=None, **data):
    FIGS[f"cn-13-{name}"] = {"kind": "network", "view": f"security/{view}", "title": title, **({"hint": hint} if hint else {}), **({"rest": rest} if rest else {}), "data": data}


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

# Scenes from everyday life: the problem of each lesson before it has a name
FIGS["cn-13-story-padlock"] = tell("Sending a secret through strange hands", "What may Eve see, and what must never travel?",
    [("you", "person", "Asha", (0, 0)), ("post", "post", "Eve's post", (1, 0)), ("ben", "person", "Ben", (2, 0))], [("you", "post"), ("post", "ben")], [
    S("A postcard", "Everyone who carries it can read it. And you will not notice that somebody did.", {"post": "reads it"}, [P("m", "post", "PIN 4711", "bad")], result="no secret at all"),
    S("A box with a lock", "Asha locks the box. Now Eve sees only a box. Good. But how does Ben open it?", {"post": "sees a box", "ben": "no key"}, [P("m", ("post", "ben", .5), "box", "now")]),
    S("Send the key as well?", "It goes through the same hands. Eve makes a copy and opens every box from now on.", {"post": "has a copy"}, [P("k", ("you", "post", .5), "key", "bad")], result="the key has the same problem"),
    S("Turn it round: Ben sends an open padlock", "Ben keeps the only key at home. The padlock itself is no secret. Eve may copy it as often as she likes.", {"post": "a padlock, so what", "ben": "keeps the key"}, [P("l", ("post", "ben", .5), "padlock", "done")]),
    S("Asha clicks it shut", "For closing nobody needs a key. From this moment not even Asha could open the box again.", {"you": "locked", "post": "sees a box"}, [P("m", ("you", "post", .5), "box", "now")]),
    S("Only Ben can open it", "The secret arrived, and nothing secret but the box itself was ever on the way.", {"ben": "PIN 4711"}, [P("m", ("post", "ben", .6), "box", "done")], result="closing is public, opening is private")])
FIGS["cn-13-story-seal"] = tell("Who wrote this order?", "What does the bank have to check?",
    [("you", "person", "Asha", (0, 0)), ("eve", "person", "Eve", (0, 1)), ("bank", "shop", "Bank", (2, 0))], [("you", "bank"), ("eve", "bank")], [
    S("Asha sends an order in a locked box", "“Pay 500 to Ben.” The box has the padlock of the bank. Nobody else can read it.", {"you": "500 to Ben"}, [P("m", ("you", "bank", .5), "box", "now")]),
    S("But everybody has that padlock", "It is public. Eve closes a box too: “Pay 500 to Eve. Yours, Asha.” The bank opens it without any trouble.", {"eve": "500 to Eve", "bank": "from Asha?"}, [P("f", ("eve", "bank", .5), "box", "bad")], result="secret, but from whom?"),
    S("Asha needs something only she can do", "A seal that only she can press, and everybody can compare. Then the order must be hers.", {"you": "own seal", "eve": "has no seal", "bank": "knows the seal"}, tones={"you": "done"}),
    S("Eve cuts the seal off another letter", "She glues it under her own order. The seal is real, the text is not.", {"eve": "old seal, new text"}, [P("f", ("eve", "bank", .5), "seal", "bad")], result="the seal must belong to the text"),
    S("So the seal is made from the text", "Squeeze the order into a short number and press the seal on that. Change one letter, and the number does not fit any more.", {"you": "seal of the text", "eve": "does not fit", "bank": "compares"}, [P("m", ("you", "bank", .5), "seal", "done")], result="who wrote it, and that nothing changed")])


def text(v):
    return json.dumps(v, ensure_ascii=False, indent=1) + "\n"


if __name__ == "__main__":
    folder = os.path.join(ROOT, "content/gate-notes/cn/machines")
    if "--write" in sys.argv:
        for name, v in FIGS.items():
            open(os.path.join(folder, f"{name}.json"), "w", encoding="utf-8").write(text(v))
    on_disk = {f[:-5] for f in os.listdir(folder) if f.startswith("cn-13-")}
    assert on_disk == set(FIGS), sorted(on_disk ^ set(FIGS))
    assert all(open(os.path.join(folder, f"{n}.json"), encoding="utf-8").read() == text(v) for n, v in FIGS.items()), "run _figs13.py --write"
    print(f"{len(FIGS)} figure files")
