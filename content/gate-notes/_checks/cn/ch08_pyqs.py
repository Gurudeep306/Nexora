"""Routing: every past-question key worked out again from the words of the question."""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib_routing import INF, Net, key

# 2010 Q54, Q55: links that never carry data, before and after the unused ones become 2.
g = Net("R1 R2 6, R1 R3 3, R2 R3 2, R2 R4 7, R3 R5 9, R4 R5 1, R4 R6 8, R5 R6 4")
idle = g.unused()
assert idle == {frozenset(("R1", "R2")), frozenset(("R4", "R6"))} and key("cse-2010-cs-54") == {"ABCD"[4 - len(idle)]}
for link in idle:
    g = g.but(*link, 2)
assert g.unused() == {frozenset(("R5", "R6"))} and key("cse-2010-cs-55") == {"ABCD"[len(g.unused())]}

# 2011 Q52: the printed vectors are the stable ones; N2-N3 falls to 2 and one round follows.
g = Net("N1 N2 1, N5 N2 3, N5 N4 4, N2 N3 6, N4 N3 2")
v = {"N1": (0, 1, 7, 8, 4), "N2": (1, 0, 6, 7, 3), "N3": (7, 6, 0, 2, 6), "N4": (8, 7, 2, 0, 4), "N5": (4, 3, 6, 4, 0)}
v = {r: dict(zip(g.nodes, t)) for r, t in v.items()}
assert g.round(v) == v and all(v[a][b] == d for (a, b), d in g.dist().items())
g = g.but("N2", "N3", 2)
v["N2"]["N3"] = v["N3"]["N2"] = 2
v = g.round(v)
options = dict(A=(3, 2, 0, 2, 5), B=(3, 2, 0, 2, 6), C=(7, 2, 0, 2, 5), D=(7, 2, 0, 2, 6))
assert key("cse-2011-cs-52") == {k for k, o in options.items() if o == tuple(v["N3"].values())}

# 2011 Q53: N1-N2 goes down, N2 writes infinity, one more round.
g = g.but("N1", "N2")
v["N2"]["N1"] = INF
assert key("cse-2011-cs-53") == {k for k, o in dict(A=3, B=9, C=10, D=INF).items() if o == g.round(v)["N3"]["N1"]}

# IT 2005 Q85a: check every row of the four tables: the cost, and that the next hop lies on a path of that cost.
g = Net("A B, A C, B C, B D, C D, C E, D E, D F, E F")
d = g.dist()
tables = dict(A=("A", "BB1 CC1 DB3 EC3 FC4"), B=("C", "AA1 BB1 DD1 EE1 FE3"), C=("B", "AA1 CC1 DD1 EC2 FD2"), D=("D", "AB3 BB1 CC1 EE1 FF1"))
right = {k for k, (r, rows) in tables.items() if all(d[r, t] == int(c) and 1 + d[n, t] == int(c) for t, n, c in rows.split())}
assert key("it-2005-cs-85-1") == right

# IT 2005 Q85b: A goes down. After k rounds F says k + 1, so 101 after 100 rounds.
v = {r: {t: d[r, t] for t in g.nodes} for r in g.nodes}
down = g.but("A", "B").but("A", "C")
for k in range(1, 101):
    v = down.round(v)
    assert k < 2 or v["F"]["A"] == k + 1
assert 100 < v["F"]["A"] < INF and key("it-2005-cs-85-2") == {"A"}


# IT 2007 Q60 and 2021 set 2 Q45: one update at one router.
def update(cost, said):
    """{destination: (cost, next hop)} from the link costs and the neighbours' vectors."""
    return {t: min((cost[n] + said[n][t], n) for n in cost) for t in next(iter(said.values()))}


said = {n: dict(zip("ABCDEG", t)) for n, t in dict(A=(0, 40, 14, 17, 21, 24), E=(24, 27, 7, 20, 0, 22), D=(20, 8, 30, 0, 14, 22), G=(21, 24, 22, 19, 22, 0)).items()}
new = {t: c for t, (c, _) in update(dict(A=8, E=10, D=12, G=6), said).items()}
assert new == dict(A=8, B=20, C=17, D=12, E=10, G=6) and key("it-2007-cs-60") == {"A"}
new = update(dict(X=3, Y=2, Z=5), dict(X=dict(P=7, Q=4), Y=dict(P=6, Q=6), Z=dict(P=5, Q=8)))
assert key("cse-2021-2-cs-45") == {k for k, ok in dict(A=new["P"][0] == 10, B=new["Q"][0] == 7, C=new["P"][1] == "Y", D=new["Q"][1] == "Z").items() if ok}

# 2022 Q47: P - Q - R, the link Q-R fails. The loop appears exactly when P speaks before Q does.
def loops(first):
    p, q = 2, INF                      # costs to R: P still goes through Q, Q has noticed the failure
    if first == "P":
        q = 1 + p                      # Q believes P: they now point at each other
    else:
        p = 1 + q
    return q < INF and p < INF


assert loops("P") and not loops("Q")
rnd = random.Random(47)                # equal rates: who speaks first is a fair coin
share = sum(rnd.expovariate(1) < rnd.expovariate(1) for _ in range(40000)) / 40000
assert abs(share - key("cse-2022-cs-47")) < 0.01

# Statement questions: what the RFCs say (RIP 2453, OSPF 2328, BGP 4271).
rip = dict(method="distance vector", algorithm="Bellman-Ford", carried="UDP", scope="intra", areas=False)
ospf = dict(method="link state", algorithm="Dijkstra", carried="IP", scope="intra", areas=True)
pair = (rip["method"], ospf["method"])
dv, ls = "distance vector", "link state"
assert key("cse-2014-2-cs-23") == {k for k, o in dict(A=(dv, ls), B=(ls, dv), C=(ls, ls), D=(dv, dv)).items() if o == pair}
true = {i for i, ok in {"I": rip["method"] == dv, "II": rip["carried"] == "UDP", "III": ospf["carried"] == "TCP", "IV": ospf["method"] == ls}.items() if ok}
assert key("cse-2017-2-cs-9") == {k for k, o in dict(A="I IV", B="I II III", C="I II IV", D="II III IV").items() if set(o.split()) == true}
wrong = {k for k, ok in dict(A=ospf["algorithm"] == "Bellman-Ford", B=ospf["algorithm"] == "Dijkstra", C=ospf["scope"] == "inter", D=ospf["areas"]).items() if not ok}
assert key("cse-2023-cs-15") == wrong and key("cse-2025-2-cs-7") == {"A"} and key("it-2005-cs-29") == {"B"}

# IT 2008 Q67 and 2014 set 1 Q23: messages and loops. One flood costs 2E - N + 1 copies whatever the shape, and link
# state floods one per router; split horizon still counts up on a triangle (proved with the engine, tests/network-routing.test.js).
for _ in range(200):
    names = "ABCDEFG"[: rnd.randint(3, 7)]
    links = {(names[i], names[rnd.randrange(i)]) for i in range(1, len(names))}
    links |= {(a, b) for a in names for b in names if a > b and rnd.random() < 0.3}
    g = Net(", ".join(f"{a} {b} {rnd.randint(1, 9)}" for a, b in links))
    assert all(sum(g.flood(s)) == 2 * len(links) - len(names) + 1 for s in names)
    v, n = g.first(), 0
    while (w := g.round(v)) != v:
        v, n = w, n + 1
    assert all(v[a][b] == x for (a, b), x in g.dist().items()) and n <= len(names) - 2
assert key("it-2008-it-67") == {"D"} and key("cse-2014-1-cs-23") == {"D"}
print("16 keys agree: 9 computed, 7 from the facts of the protocols")
