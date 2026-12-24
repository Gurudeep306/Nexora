"""The everyday scenes of chapter 8 (cn-08-story-*.json) and the numbers the lessons take from them."""
import heapq
import json
import os
from math import factorial

from cnlib import ROOT


def story(name):
    with open(os.path.join(ROOT, f"content/gate-notes/cn/machines/cn-08-story-{name}.json"), encoding="utf-8") as f:
        return json.load(f)["data"]


def table(step):
    return next((p["rows"] for p in step.get("panels", []) if p["kind"] == "table"), [])


def graph(d):
    g = {}
    for l in d["links"]:
        g.setdefault(l["a"], {})[l["b"]] = g.setdefault(l["b"], {})[l["a"]] = int(l["label"].split()[0])
    return g


def ways(g, at, to, seen=()):
    if at == to:
        yield (*seen, at)
        return
    for n in g[at]:
        if n not in seen and n != at:
            yield from ways(g, n, to, (*seen, at))


# The way to the post office: every way, its roads and its minutes.
d = story("ways")
g, names = graph(d), {n["id"]: n["name"] for n in d["nodes"]}
want = {", ".join(names[x] for x in w[1:-1]): (len(w) - 1, sum(g[a][b] for a, b in zip(w, w[1:]))) for w in ways(g, "S", "C")}
assert {r["cells"][0]: (int(r["cells"][1]), int(r["cells"][2])) for r in table(d["steps"][-1])} == want
assert min(m for _, m in want.values()) == 4

# The water: the same town, and each place gets wet at its distance.
d = story("water")
assert graph(d) == g
dist, heap = {}, [(0, "S")]
while heap:
    c, u = heapq.heappop(heap)
    if u not in dist:
        dist[u] = c
        for v, w in g[u].items():
            heapq.heappush(heap, (c + w, v))
notes = {}
for s in d["steps"]:
    notes.update(s.get("notes", {}))
assert {k: int(v) for k, v in notes.items()} == dist
for s, now in zip(d["steps"][:4], (0, 1, 3, 4)):
    for p in s["packets"]:
        if isinstance(p["at"], list):
            a, b, t = p["at"]
            assert abs(t - (now - dist[a]) / g[a][b]) < 0.01, (s["title"], p)

# All ways between two of ten places that are all joined: choose and order 0 to 8 stops.
assert sum(factorial(8) // factorial(8 - k) for k in range(9)) == 109601

# The news: nobody remembers, then everybody does.
d = story("news")
friends = {n["id"]: set() for n in d["nodes"]}
for l in d["links"]:
    friends[l["a"]].add(l["b"])
    friends[l["b"]].add(l["a"])
sent, total = [("A", f) for f in friends["A"]], 0
for s in d["steps"][1:5]:
    assert sorted(sent) == sorted((p["at"][0], p["at"][1]) for p in s["packets"]), s["title"]
    total += len(sent)
    assert s["result"].startswith(str(total))
    sent = [(b, c) for a, b in sent for c in friends[b] - {a}]
E = sum(map(len, friends.values())) // 2
assert d["steps"][-1]["result"].startswith(str(2 * E - len(friends) + 1))

# The signs: road + sign, and the best sum is neither the nearest village nor the best sign.
rows = [[int(x) for x in r["cells"][1:]] for r in table(story("signs")["steps"][-1])]
assert all(a + b == c for a, b, c in rows)
best = min(rows, key=lambda r: r[2])
assert best[2] == 9 and best[0] != min(r[0] for r in rows) and best[1] != min(r[1] for r in rows)

# The notes: every road stands on two of them, and Asha goes over Ben.
d = story("notes")
notes = {r["cells"][0]: dict(x.rsplit(" ", 1) for x in r["cells"][1].split(", ")) for r in table(d["steps"][4])}
assert all(notes[b][a] == c for a, n in notes.items() for b, c in n.items())
assert int(notes["Asha"]["Ben"]) + int(notes["Ben"]["Chitra"]) == 3 < int(notes["Asha"]["Chitra"])
print("8 scenes: every number worked out")
