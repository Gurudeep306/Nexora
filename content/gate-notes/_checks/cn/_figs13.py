"""The figure files of chapter 13, written to cn/machines/cn-13-*.json. Never edit those by hand.

    python3 content/gate-notes/_checks/cn/_figs13.py --write
"""
import json
import os
import sys

from cnlib import ROOT

FIGS = {}


def fig(name, view, title, hint=None, rest=None, **data):
    FIGS[f"cn-13-{name}"] = {"kind": "network", "view": view if "/" in view else f"journey/{view}", "title": title, **({"hint": hint} if hint else {}), **({"rest": rest} if rest else {}), "data": data}


# What happens after you press Enter?
fig("order", "order", "What leaves the laptop, one by one", "Start from another situation.", states=["empty", "restart", "name", "open"])
fig("trips", "apps/time", "Name, page, objects", "Change the way HTTP is used.", objects=4, connections=2, dns=2, fixed=["dns"])
fig("ex-order-restart", "order", "From the power button to the image", states=["restart"])
fig("ex-order-other", "order", "The image is somewhere else", states=["empty"], image="other")
fig("ex-trips-ms", "budget", "In milliseconds", dns=[5, 30, 40], rtt=60, tls=0, kbytes=50, mbps=10)
fig("ex-trips-best", "apps/time", "Six objects, address unknown", objects=6, connections=3, dns=2, fixed=["objects", "connections", "dns"])

# The whole network in one run
fig("hops", "hops", "The request, hop by hop", packet="get")
fig("missing", "missing", "Which one is missing?", "Break another part.")
fig("ex-hops-back", "hops", "The answer, on its way home", packet="synAck")
fig("ex-hops-dns", "hops", "The question for the name", packet="query")
for name in ("hops", "ex-hops-back", "ex-hops-dns"):
    FIGS[f"cn-13-{name}"]["wide"] = True
fig("ex-missing-dns", "missing", "Numbers work, names do not", fixed="DNS")
fig("ex-missing-nat", "missing", "Silence behind the gateway", fixed="NAT")
fig("ex-missing-program", "missing", "The machine is there, the page is not", fixed="Program")

# The finale: acts of at most 14 steps, one after the other. Each is also a figure of its own.
ACTS = []


def act(view, title):
    ACTS.append(f"cn-13-act-{view}")
    fig(f"act-{view}", view, title)
    FIGS[ACTS[-1]]["wide"] = True


act("layers", "Five layers, one message")
act("packets", "Why packets?")
act("bits", "Bits on the wire")
act("delays", "How long is it on the way?")
act("frames", "Where does a frame begin?")
act("errors", "A bit flips")
act("collision", "Two talk at once")
act("dhcp", "An address of its own")
act("near", "Near or far?")
act("names", "From name to address")
act("nat", "Through the home router")
act("rumours", "Ask your neighbours")
act("map", "Draw the whole map")
act("prefix", "Which way?")
act("pieces", "A link too narrow")
act("reports", "Errors come back")
act("connect", "Connect, ask, answer")
act("windows", "Do not wait")
act("full", "The road is full")
act("locked", "Lock the letter")
act("others", "Mail and files")
act("first", "Everything at once: 1")
act("second", "Everything at once: 2")
FIGS["cn-13-whole"] = {"kind": "network", "title": "The whole network in one run", "acts": ACTS}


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
