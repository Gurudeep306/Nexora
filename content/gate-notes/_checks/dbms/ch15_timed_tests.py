"""The 45 questions of the timed tests, worked out apart from their solutions: by trying every case where that is possible, with the libraries of the
chapters where not. The SQL here runs on SQLite; `_pg15.py` runs the same questions on a real PostgreSQL."""
import itertools
import os
import re
import sqlite3

import railway
from _lib_btree import Tree, inner_order, tower
from _lib_cost import block_loop
from _lib_er import facts
from _lib_fd import as_fds, follows, keys, word
from _lib_locks import meet
from _lib_log import lists
from _lib_nf import level, lossless, lost, plus, prime
from _lib_ra import ask, differ
from _lib_schedule import cascadeless, mixes, orders, is_serial, parse, recoverable, strict, view_orders
from _lib_storage import lay
from _practice import BANK, answer, choices
from dbmslib import ROOT

PRE = "nx-dbms-15-03-q"
MINE = [PRE + str(n) for n in range(11, 56)]
done = set()


def key(n, value):
    """n: the place in its test, as "2.7"."""
    t, i = map(int, n.split("."))
    q = PRE + str(10 + (t - 1) * 15 + i)
    answer(q, value)
    done.add(q)


def text(n):
    t, i = map(int, n.split("."))
    return BANK[PRE + str(10 + (t - 1) * 15 + i)]["text"]


def option(n, starts):
    """The letter of the one option that begins like this."""
    t, i = map(int, n.split("."))
    hits = [o["l"] for o in BANK[PRE + str(10 + (t - 1) * 15 + i)]["options"] if o["t"].startswith(starts)]
    assert len(hits) == 1, (n, starts, hits)
    return hits[0]


# ── the tables printed in the questions are rows of the train booking database ──
def printed(n):
    rows = [[c.strip() for c in l.strip("|").split("|")] for l in text(n).split("\n") if l.startswith("|") and "---" not in l]
    return rows[0], rows[1:]


def cell(v):
    return "NULL" if v is None else str(v)


for n in ("1.8", "1.9", "2.9", "2.11", "3.11", "3.13"):
    cols, rows = printed(n)
    real = [[cell(b[c]) for c in cols] for b in railway.rows("booking")]
    assert all(r in real for r in rows) and len(rows) == 9, n
BOOK = [(int(p), int(t), s) for p, t, s in printed("1.8")[1]]
for n, table in (("2.12", "fare"), ("3.12", "train")):
    cols, rows = printed(n)
    assert sorted(rows) == sorted([cell(r[c]) for c in cols] for r in railway.rows(table)), n
assert {p["pid"]: p["city"] for p in railway.rows("passenger") if p["pid"] in (1, 2, 3, 5, 6)} == {1: "Delhi", 2: "Jaipur", 3: "Mumbai", 5: "Delhi", 6: "Delhi"}

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE booking (pid int, train_no int, status text)")
db.executemany("INSERT INTO booking VALUES (?, ?, ?)", BOOK)
for t in ("passenger", "fare", "train"):
    cols = [c["name"] for c in railway.DB[t]["cols"]]
    db.execute(f"CREATE TABLE {t} ({', '.join(cols)})")
    db.executemany(f"INSERT INTO {t} VALUES ({', '.join('?' * len(cols))})", railway.DB[t]["rows"])


def sql(n):
    return re.search(r"```sql\n(.*?);?\n```", text(n), re.S)[1]


def query(q):
    return db.execute(q).fetchall()


BOOKING = dict(booking=("pid train_no status", BOOK))

# ════ Test 1 ════
# 1 Coach numbers begin again in every train: the smallest set of columns that names one coach in a state with two trains.
coach = [("T1", "B1", "3A"), ("T1", "B2", "3A"), ("T2", "B1", "3A"), ("T2", "B2", "3A"), ("T2", "A1", "2A")]
C = ["train_no", "coach_no", "type"]
unique = [set(c) for k in (1, 2, 3) for c in itertools.combinations(range(3), k) if len({tuple(r[i] for i in c) for r in coach}) == len(coach)]
least = [u for u in unique if not any(o < u for o in unique)]
assert [{C[i] for i in u} for u in least] == [{"train_no", "coach_no"}]
key("1.1", option("1.1", "{`train_no`, `coach_no`}"))
# 2
S = [(b,) for b in range(45)]
R = [(a, None if a < 17 else a % 45) for a in range(120)]
key("1.2", sum(r[1] is not None and r[1] == s[0] for r in R for s in S))
# 3 Every pair of two-phase programs with an early release: all legal mixes are serializable, some are not recoverable, some get stuck.
early = [("l1X", "w1X", "l1Y", "u1X", "w1Y", "u1Y", "c1"), ("l2X", "r2X", "l2Y", "u2X", "w2Y", "u2Y", "c2")]
swapped = [early[0], ("l2Y", "w2Y", "l2X", "u2Y", "r2X", "u2X", "c2")]


def runs(ps):
    """Every complete run with exclusive locks, and whether some run gets stuck."""
    out, stuck = [], False

    def go(at, held, seq):
        nonlocal stuck
        left = [i for i in range(len(ps)) if at[i] < len(ps[i])]
        if not left:
            out.append(seq)
            return
        moved = False
        for i in left:
            s = ps[i][at[i]]
            if s[0] == "l" and held.get(s[2], i) != i:
                continue
            moved = True
            h = dict(held)
            if s[0] == "l":
                h[s[2]] = i
            elif s[0] == "u":
                del h[s[2]]
            go([a + (j == i) for j, a in enumerate(at)], h, seq + [s])
        stuck |= not moved
    go([0] * len(ps), {}, [])
    return [parse(" ".join(f"{s[0]}{s[1]}({s[2]})" if s[0] in "rw" else s for s in q if s[0] in "rwc")) for q in out], stuck


one, two = runs(early), runs(swapped)
every = one[0] + two[0]
truth = dict(A=not two[1], B=all(orders(s) for s in every), C=all(map(recoverable, every)), D=all(map(cascadeless, every)))
assert choices(**truth) == ["B"] and "no deadlock" in BANK[PRE + "13"]["options"][0]["t"]
key("1.3", "B")
# 4 An entity set or relationship gets a table of its own unless one side has at most one partner.
rels = {"makes": ("1", "N"), "for": ("N", "1"), "stops": ("M", "N")}
own = [r for r, (a, b) in rels.items() if not any(facts(dict(max=a), dict(max=b))[k] for k in ("left_one", "right_one"))]
assert own == ["stops"]
key("1.4", 4 + len(own) + 1)
# 5 to 7
ks = {word(k) for k in keys("ABCDE", "AB -> C; C -> D; D -> B")}
key("1.5", [o["l"] for o in BANK[PRE + "15"]["options"] if o["t"].strip("$") in ks])
assert len(ks) == 3
key("1.6", sum({"A", "B"} <= set(c) or {"B", "C"} <= set(c) for k in range(6) for c in itertools.combinations("ABCDE", k)))
assert {word(k) for k in keys("ABCD", "AB -> CD; C -> B")} == {"AB", "AC"}
key("1.7", "ABCD"[level("ABCD", "AB -> CD; C -> B") - 1])
# 8 to 11
key("1.8", len(ask("π[pid](booking) − π[pid](σ[status ≠ 'CNF'](booking))", **BOOKING)))
key("1.9", len(query(sql("1.9"))))
assert [p["phone"] for p in railway.rows("passenger")].count(None) == 1 and len(railway.rows("passenger")) == 8
key("1.10", query(sql("1.10"))[0][0])
# 11 Every small state: passengers 1 to 3, and any two bookings with a pid or NULL.
always = [True] * 4
qs = [o["t"].strip("`") for o in BANK[PRE + "21"]["options"]]
small = sqlite3.connect(":memory:")
small.executescript("CREATE TABLE passenger (pid int); CREATE TABLE booking (pid int);")
for people in range(4):
    for n in range(3):
        for bs in itertools.product((None, 1, 2, 3), repeat=n):
            small.execute("DELETE FROM passenger"), small.execute("DELETE FROM booking")
            small.executemany("INSERT INTO passenger VALUES (?)", [(i + 1,) for i in range(people)])
            small.executemany("INSERT INTO booking VALUES (?)", [(b,) for b in bs])
            want = [(i,) for i in range(1, people + 1) if i not in bs]
            for i, q in enumerate(qs):
                always[i] &= sorted(small.execute(q).fetchall()) == want
key("1.11", [l for l, ok in zip("ABCD", always) if ok])
# 12, 13
key("1.12", inner_order(2048, 14, 8))
assert (2048 + 14) // 22 == 93
levels = tower(500000, 100, 80)
assert levels == [5000, 63, 1]
key("1.13", len(levels))
# 14, 15
s = parse("r2(X) w1(X) r3(Y) w2(Z) w1(Y)")
key("1.14", [o["l"] for o in BANK[PRE + "24"]["options"] if "".join(re.findall(r"T_(\d)", o["t"])) in orders(s)])
assert len(orders(s)) == 2
log = [("start", "T1"), ("write", "T1", "A", 10, 20), ("start", "T2"), ("write", "T2", "B", 5, 15), ("commit", "T1"), ("start", "T3"), ("checkpoint",), ("write", "T3", "C", 7, 9), ("commit", "T2"), ("start", "T4"),
       ("write", "T4", "D", 1, 3)]
said = [w.strip("` ") for w in re.search(r"in this order:\n\n(.*?)\n", text("1.15"))[1].split("·")]
assert [w.split()[0].strip(":") for w in said] == [r[1] if r[0] == "write" else r[0] for r in log]
undo, redo, _ = lists(log)
key("1.15", next(o["l"] for o in BANK[PRE + "25"]["options"] if [re.findall(r"T\d", p) for p in o["t"].split(";")] == [undo, redo]))

# ════ Test 2 ════
# 1 Try each operation on a small state with every value.
P, K = {1, 2}, [1, 1, None]
broken = lambda p, k: any(v is not None and v not in p for v in k)  # noqa: E731
key("2.1", choices(A=any(broken(P | {x}, K) for x in range(5)), B=any(broken(P, K + [x]) for x in range(5)), C=any(broken(P - {x}, K) for x in P), D=any(broken(P, K[:i] + K[i + 1:]) for i in range(3))))
# 2
key("2.2", sum(not is_serial(m) for m in mixes(parse("r1(A) w1(B) r1(C) w1(D)"), parse("r2(E) w2(F) r2(G)"))))
key("2.3", option("2.3", "Clustering"))   # the file is ordered by a column that is not a key: lesson index-kinds
# 4 All states with up to 2 and 3 entities.
seen = dict(A=True, B=True, C=True, D=True)
for na, nb in itertools.product((1, 2, 3), (1, 2, 3)):
    for pick in itertools.product(range(nb), repeat=na):   # many-to-one and total: a function from A to B
        pairs = set(enumerate(pick))
        seen["A"] &= all(sum(a == x for a, _ in pairs) == 1 for x in range(na))
        seen["B"] &= len(pairs) == na
        seen["C"] &= na >= nb
        seen["D"] &= len({a for a, _ in pairs}) == len(pairs)
key("2.4", choices(**seen))
# 5 to 8
key("2.5", len(keys("ABCDEF", "A -> B; B -> C; C -> A; D -> E; E -> D")))
F = "A -> BC; B -> E; CD -> EF"
key("2.6", [o["l"] for o in BANK[PRE + "31"]["options"] if follows(*[x.strip() for x in o["t"].strip("$").split("\\to")], "ABCDEF", F)])
F = "AB -> C; C -> D; D -> A"
ok = lossless(["ACD", "BC"], "ABCD", F), not lost(["ACD", "BC"], "ABCD", F)
key("2.7", "ABCD"[[(True, True), (True, False), (False, True), (False, False)].index(ok)])
key("2.8", choices(A=level("ABC", "A -> B; B -> C") == 4, B=level("ABC", "AB -> C; C -> B") == 4, C=level("ABC", "A -> BC; B -> A") == 4, D=level("AB", "A -> B") == 4))
# 9 to 11
key("2.9", len(ask("π[pid, train_no](booking) ÷ T", T=("train_no", [(29101,), (29205,)]), **BOOKING)))
expr = "π[pid](went) − π[pid]((π[pid](went) × T) − went)"
meaning = {"at least one": lambda w, t: bool(w & t), "booked no": lambda w, t: not w & t, "only": lambda w, t: w <= t, "every": lambda w, t: t <= w}
left = set(meaning)
for bits in itertools.product((0, 1), repeat=6):
    went = [(p, t) for (p, t), b in zip(itertools.product((1, 2), (7, 8, 9)), bits) if b]
    if not went:
        continue
    for ts in ({7}, {7, 8}, {7, 8, 9}):
        got = {r[0] for r in ask(expr, went=("pid train_no", went), T=("train_no", [(t,) for t in ts]))}
        for m in list(left):
            if got != {p for p in {p for p, _ in went} if meaning[m]({t for q, t in went if q == p}, ts)}:
                left.discard(m)
assert left == {"every"}
key("2.10", next(o["l"] for o in BANK[PRE + "35"]["options"] if "every" in o["t"]))
key("2.11", len(query(sql("2.11"))))
key("2.12", query(sql("2.12"))[0][0])
# 13 Every table of up to 3 fares.
good = [True] * 4
for n in (1, 2, 3):
    for v in itertools.product((1, 2, 3), repeat=n):
        want = [x == max(v) for x in v]
        for i, f in enumerate((lambda x: x == max(v), lambda x: all(x >= y for y in v), lambda x: not any(y > x for y in v), lambda x: any(x > y for y in v))):
            good[i] &= [f(x) for x in v] == want
key("2.13", [l for l, g in zip("ABCD", good) if g])
# 14
blocks = lay(60000, 200, 4096)
assert blocks == 3000
key("2.14", lay(60000, 16, 4096) - lay(blocks, 16, 4096))
s = parse("w1(X) r2(X) w2(Y) w1(Z) c1 c2")
key("2.15", choices(A=recoverable(s), B=cascadeless(s), C=strict(s), D=bool(orders(s))))

# ════ Test 3 ════
key("3.1", option("3.1", "Physical"))   # index and place on the disk are the internal level: lesson three-levels
R, S = range(8), range(3, 9)
key("3.2", len(set(R) & set(S)) + len(set(R) - set(S)) + len(set(S) - set(R)))
assert len(set(R) & set(S)) == 5 and len(S) == 6
# 3 T2 is younger than T1 and asks for what T1 holds.
fate = meet("wait-die", 9, 5), meet("wound-wait", 9, 5)
assert fate == ("dies", "waits")
key("3.3", option("3.3", "It is rolled back under wait-die, and waits"))
# 4
t = Tree(4, leaf=3)
for v in range(10, 90, 10):
    t.add(v)
leaves = lambda n: 1 if len(n) == 1 else sum(map(leaves, n[1:]))  # noqa: E731
key("3.4", leaves(t.root))
assert t.splits["leaf"] == 3


# 5 The smallest cover among all sets of dependencies with one attribute on the right.
def same(f, g, schema):
    return all(follows(x, y, schema, g) for x, y in f) and all(follows(x, y, schema, f) for x, y in g)


F = as_fds("A -> BC; B -> C; AB -> D; D -> B")
single = [(frozenset(x), frozenset(a)) for k in (1, 2) for x in itertools.combinations("ABCD", k) for a in "ABCD" if a not in x and a in plus(x, "ABCD", F)]
least = next(n for n in range(1, 6) if any(same(list(c), F, "ABCD") for c in itertools.combinations(single, n)))
assert same(as_fds("A -> D; D -> B; B -> C"), F, "ABCD")
key("3.5", least)
# 6
F = "A -> B; B -> C; D -> E"
parts = ["AB", "BC", "DE"]
assert not lossless(parts, "ABCDE", F) and lossless(parts + ["AD"], "ABCDE", F) and [word(k) for k in keys("ABCDE", F)] == ["AD"]
key("3.6", len(parts) + 1)
# 7 Every set of up to three dependencies over two and three attributes.
one = lambda schema: [(frozenset(x), frozenset(a)) for k in range(1, len(schema)) for x in itertools.combinations(schema, k) for a in schema if a not in x]  # noqa: E731
sets = lambda schema, most: [list(c) for n in range(most + 1) for c in itertools.combinations(one(schema), n)]  # noqa: E731
A = all(level("AB", f) == 4 for f in sets("AB", 2))
three = sets("ABC", 3)
B = all(level("ABC", f) >= 3 for f in three if prime("ABC", f) == set("ABC"))
D = all(level("ABC", f) == 4 for f in three if level("ABC", f) >= 3 and len(keys("ABC", f)) == 1)
F = "AB -> C; C -> B"
splits = [["AB", "BC"], ["AB", "AC"], ["AC", "BC"], ["AB", "AC", "BC"]]
assert level("ABC", F) == 3
C = any(lossless(p, "ABC", F) and not lost(p, "ABC", F) for p in splits)
key("3.7", choices(A=A, B=B, C=C, D=D))
# 8, 9
nums = [tuple(map(int, l.strip("| ").split("|"))) for l in text("3.8").split("\n") if re.match(r"\| \d", l)]
tabs = dict(R=("A B", nums[:4]), S=("B C", nums[4:]))
key("3.8", len(ask("σ[A < C](R ⋈ S)", **tabs)))
rs = {"R": "a b", "S": "a b"}
key("3.9", choices(A=not differ("σ[a = 1](R − S)", "σ[a = 1](R) − S", rs), B=not differ("π[a](R ∩ S)", "π[a](R) ∩ π[a](S)", rs), C=not differ("π[a](R ∪ S)", "π[a](R) ∪ π[a](S)", rs),
                   D=not differ("σ[a = 1](R ∩ S)", "σ[a = 1](R) ∩ S", rs)))
# 10 One passenger with every small set of bookings.
fits = {"with a cancelled": lambda b: "CAN" in b, "and none cancelled": lambda b: bool(b) and "CAN" not in b, "also of those who never booked": lambda b: "CAN" not in b, "that is not cancelled": lambda b: any(x != "CAN" for x in b)}
left = [m for m, f in fits.items() if all(f(b) == (not any(x == "CAN" for x in b)) for n in range(3) for b in itertools.product(("CNF", "WL", "CAN"), repeat=n))]
key("3.10", next(o["l"] for o in BANK[PRE + "50"]["options"] if left[0] in o["t"]))
assert len(left) == 1
# 11 to 14
key("3.11", sum(len(query(sql("3.11").replace("\nop\n", f"\n{op}\n"))) for op in ("UNION", "UNION ALL", "INTERSECT")))
key("3.12", len(query(sql("3.12"))))
key("3.13", query(sql("3.13"))[0][0])
ways = block_loop(400, 1000, 22), block_loop(1000, 400, 22)
assert ways == (20400, 21000)
key("3.14", min(ways))
s = parse("r1(X) w2(X) w2(Y) w1(X) w3(X) w3(Y)")
key("3.15", choices(A=bool(orders(s)), B=bool(view_orders(s)), C="123" in view_orders(s), D="213" in view_orders(s)))

# ════ The tests themselves ════
assert sorted(done) == sorted(MINE) == sorted(i for i in BANK if i.startswith(PRE) and i in MINE), sorted(set(MINE) - done)
page = open(os.path.join(ROOT, "content/gate-notes/dbms/15-revision/03-timed-tests.md"), encoding="utf-8").read()
mocks = re.findall(r"^::::mock\{.*?^::::$", page, re.S | re.M)
assert [re.findall(r'id="(nx-[^"]+)"', m) for m in mocks] == [MINE[k:k + 15] for k in (0, 15, 30)]
for k in (0, 15, 30):
    marks = [BANK[i]["marks"] for i in MINE[k:k + 15]]
    assert sum(marks) == 27 and marks == sorted(marks), k
# A wrong answer that is explained is never the right one.
for i in MINE:
    q = BANK[i]
    assert all(w["answer"] != q["answer"] for w in q["common_wrong"]) and len(q["solution"]) >= 2, i
print(f"{len(done)} questions of the timed tests worked out")
