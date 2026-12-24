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

# Scenes from everyday life: the problem of each lesson before it has a name
FIGS["cn-13-story-hostel"] = tell("First evening in a new hostel", "What must you find out before you can order dinner?",
    [("you", "person", "You", (0, 0)), ("desk", "house", "Desk", (1, 0)), ("shop", "shop", "Diner", (2, 0))], [("you", "desk"), ("desk", "shop")], [
    S("You are hungry", "You just want to order dinner. But where should they bring it? You do not even have a room yet.", {"you": "no room"}, result="one wish, many open questions"),
    S("First a room", "The desk gives you a room number, and tells you who can help with everything else.", {"you": "room 12", "desk": "gives rooms"}, [P("a", ("you", "desk", .5), "room 12", "done")]),
    S("Then the name", "You know what the diner is called, but not its phone number. The directory at the desk has it.", {"you": "room 12", "desk": "directory"}, [P("a", ("you", "desk", .5), "2210", "done")]),
    S("Then you ring", "Somebody has to pick up first. “Hello?” “Hello, can you hear me?” Nothing is ordered yet.", {"you": "room 12", "shop": "hello?"}, [P("r", ("desk", "shop", .5), "ring", "now")]),
    S("Only now you order", "Four small steps for one wish. None of them could be left out, and none could come earlier.", {"you": "room 12", "shop": "cooks"}, [P("o", ("desk", "shop", .5), "order", "now")]),
    S("The second order is quick", "Room and number are known now. You ring and order. What you know already, you do not ask again.", {"you": "knows all", "shop": "cooks"}, [P("o", ("desk", "shop", .5), "order", "done")], result="each step brings what the next one needs")])
FIGS["cn-13-story-parcel"] = tell("One parcel, three trucks", "What stays on the parcel, and what is new for each truck?",
    [("you", "person", "Asha", (0, 0)), ("a", "post", "Depot 1", (1, 0)), ("b", "post", "Depot 2", (2, 0)), ("ben", "house", "Ben", (3, 0))], [("you", "a"), ("a", "b"), ("b", "ben")], [
    S("The label says Ben", "Asha writes sender and receiver on the parcel. She does not know the way, only the nearest depot.", {"you": "to Ben"}, result="the label is for the whole trip"),
    S("First truck", "The driver has a sheet of his own: from Asha to depot 1. He does not care for Ben at all.", {"you": "sheet 1"}, [P("p", ("you", "a", .5), "parcel", "now")]),
    S("Depot 1 reads the label", "It throws the old sheet away, looks for the next depot, and writes a new sheet: depot 1 to depot 2.", {"a": "sheet 2"}, [P("p", ("a", "b", .5), "parcel", "now")]),
    S("The last truck", "Again a new sheet. The label is still the one that Asha wrote.", {"b": "sheet 3"}, [P("p", ("b", "ben", .5), "parcel", "now")]),
    S("Ben opens it", "Three sheets came and went. One label and the things inside stayed the same all the way.", {"ben": "from Asha"}, result="a sheet for each leg, a label for the trip")])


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
