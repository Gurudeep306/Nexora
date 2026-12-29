"""Chapter 2: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import itertools
import random

from _figs02 import CHAIN, FIGS, PEOPLE
from _lib_er import ent, facts, fewest, key as full_key, model, rejoin, rel, states, tables
from _tricks import finish, proves
from ch02_lessons import most, rule
from dbmslib import key, options, pick

rnd = random.Random(2)
cols = lambda m, **o: sorted(n for _, n in tables(m, **o))  # noqa: E731
end = lambda letter, total=False: {"max": letter, "total": total}  # noqa: E731


# ── entities-attributes ─────────────────────────────────────────────────────
def kind(parts=False, several=False, follows=False):
    return {name for name, yes in (("composite", parts), ("multivalued", several), ("derived", follows)) if yes}


@proves("trick-parts-or-copies", "ex-two-homes", "ex-birthday", "ex-one-cell", "ex-flight-key")
def kinds_of_attributes():
    """Having parts and having several values are separate; a derived value ages by itself; one cell with two values finds nobody."""
    assert len({frozenset(kind(p, s)) for p in (0, 1) for s in (0, 1)}) == 4 and kind(True, True) == {"composite", "multivalued"}
    age = lambda born, now: now[0] - born[0] - (now[1] < born[1])  # noqa: E731
    assert age((2006, 3), (2026, 1)) == 19 and age((2006, 3), (2026, 4)) == 20
    row = {"Asha": "94, 98", "Ravi": "77"}
    assert not [n for n, p in row.items() if p == "98"] and [n for n, p in (("Asha", "94"), ("Asha", "98"), ("Ravi", "77")) if p == "98"] == ["Asha"]
    flights = [("6E-204", 1), ("6E-204", 2), ("6E-101", 1)]
    assert len(set(flights)) == 3 and all(len({f[i] for f in flights}) < 3 for i in (0, 1))


@proves("trick-er-or-table", "cse-2012-cs-14")
def diagram_or_table():
    """The ER model allows several values and parts; a cell of a table holds one value or NULL."""
    true = {"A": True, "B": True, "C": False, "D": True}
    assert "row" in options("cse-2012-cs-14")["C"] and "row" in options("cse-2012-cs-14")["D"]
    pick("cse-2012-cs-14", {o: not t for o, t in true.items()})


def fits(sentences, diagram):
    return all(set(diagram.get(verb, ())) == {a, b} for a, verb, b in sentences)


@proves("trick-one-sentence", "ex-check", "ex-city", "ex-loan-thing", "cse-2024-1-cs-10")
def sentence_by_sentence():
    """Each diamond must end at the two nouns of its sentence. The four diagrams are read from the paper's figure."""
    text = [("Doctor", "treats", "Patient"), ("Patient", "lies in", "Ward")]
    drawn = {}
    for x in FIGS["ex-check"]["links"]:
        names = {n["id"]: n["name"] for n in FIGS["ex-check"]["nodes"]}
        drawn.setdefault(names[x["b"]], []).append(names[x["a"]])
    assert not fits(text, drawn) and fits(text[:1], drawn)
    s = [("Instructor", "Teaches", "Course"), ("Student", "Registration", "Course"), ("Course", "Allocation", "Classroom"), ("Instructor", "Guides", "Student")]
    four = {v: {a, b} for a, v, b in s}
    given = {"A": {k: v for k, v in four.items() if k not in ("Registration", "Guides")}, "B": {**four, "Registration": {"Projects", "Course"}, "Guides": {"Instructor", "Projects"}}, "C": {**four, "Allocation": {"Course"}}, "D": four}
    pick("cse-2024-1-cs-10", {o: fits(s, d) for o, d in given.items()})
    assert [e["name"] for e in FIGS["ex-city"]["model"]["entities"]] == ["Student", "City"]


# ── relationships ───────────────────────────────────────────────────────────
@proves("trick-many-first", "ex-read-diagram", "ex-most", "ex-crowd", "cse-2018-cs-11")
def the_many_side():
    """In N:1 an entity on the many side has at most one partner; with both sides total and more on the many side, somebody is shared."""
    f = facts(end("N"), end("1"))
    assert f["left_one"] and not f["right_one"] and not f["left_is_one"]
    assert most("N:1", 4, 2) == 4 and most("1:1", 4, 2) == 2
    left, right = range(3), range(2)
    good = [p for p in itertools.product(right, repeat=3) if set(p) == set(right)]  # N:1 and both total: a function onto the right side
    says = {"A": all(len(p) == len(left) for p in good), "B": False, "C": all(all(p.count(y) == 1 for y in right) for p in good), "D": all(all(p.count(y) <= 1 for y in right) for p in good)}
    pick("cse-2018-cs-11", says)
    assert facts(end("N", True), end("1", True))["left_is_one"]
    rooms = [p[1] for p in FIGS["ex-crowd"]["pairs"]]
    assert len(rooms) == 4 and set(rooms) == {"r1", "r2", "r3"} and rooms.count("r1") == 2
    assert all(max(p.count(y) for y in range(3)) > 1 for p in itertools.product(range(3), repeat=4))


@proves("trick-at-most-at-least", "ex-heads", "ex-day-one", "ex-two-notations")
def exactly_is_two_questions():
    """Exactly one holds when, and only when, the far letter is 1 and the near line is double."""
    for a, b, ta, tb in itertools.product("1N", "1N", (False, True), (False, True)):
        assert facts(end(a, ta), end(b, tb))["left_is_one"] == (b == "1" and ta)
    count = lambda d, side, x: sum(p[side] == x for p in d["pairs"])  # noqa: E731
    d = FIGS["ex-heads"]
    assert {count(d, 1, x) for x in d["right"]} == {1} and {count(d, 0, x) for x in d["left"]} == {0, 1}
    d = FIGS["ex-day-one"]
    assert count(d, 1, "CH") == 0 and d["part"] == "right"


def lost(rows, at):
    """How many values are overwritten when the value is kept with the columns `at`."""
    kept = {}
    for r in rows:
        kept[tuple(r[i] for i in at)] = r[2]
    return sum(kept[tuple(r[i] for i in at)] != r[2] for r in rows)


@proves("trick-ask-of-which", "ex-since", "ex-move", "ex-again", "it-2005-cs-21")
def value_of_a_pair():
    """In M:N a value of a pair is lost at either side; in N:1 the many side keeps it."""
    rent = [("p1", "r1", 900), ("p1", "r2", 700), ("p2", "r1", 800)]
    pick("it-2005-cs-21", {"A": lost(rent, [0]) == 0, "B": lost(rent, [1]) == 0, "C": lost(rent, [0, 1]) == 0, "D": False})
    since = FIGS["ex-since"]["facts"]
    assert (lost(since, [0]), lost(since, [1]), lost(since, [0, 1])) == (0, 1, 0)
    assert lost(since + [["Meera", "EE", 2022]], [0]) == 1
    assert lost([("Zoya", 12, 900), ("Zoya", 12, 1100)], [0, 1]) == 1


ghosts = lambda f: set(rejoin(f)) - set(map(tuple, f))  # noqa: E731


@proves("trick-find-the-ghost", "ex-slot", "ex-shops", "ex-degree-and-ratio")
def ghosts_of_pairs():
    """The mixed triple is a ghost when its last pair stands in a third fact; some sets of facts have none."""
    assert ghosts([("a", "b", "x"), ("a", "c", "y"), ("d", "b", "y")]) == {("a", "b", "y")}
    assert ghosts(FIGS["ex-slot"]["cases"][0]["facts"]) == {("Arun", "R1", 10)}
    shops = FIGS["ex-shops"]["cases"][0]["facts"]
    assert not ghosts(shops) and ghosts(shops[:3]) == {("S1", "nut", "Y")} and shops[3] == ["S1", "nut", "Y"]
    # One book for each (teacher, course): a function on 3 · 4 pairs.
    assert len({(t, c): 0 for t in range(3) for c in range(4)}) == 12


# ── weak-entities ───────────────────────────────────────────────────────────
@proves("trick-who-needs-whom", "ex-lines", "ex-childless", "ex-chain", "cse-2024-2-cs-10")
def the_weak_side():
    """Half a key names nobody: rooms without their hostel fall together, hostels without rooms do not."""
    rooms = [("Ganga", 101), ("Yamuna", 101), ("Yamuna", 102)]
    weak_needs = len({r[1] for r in rooms}) < len(rooms)
    owner_needs = len({r[0] for r in rooms}) < len({"Ganga", "Yamuna"})
    pick("cse-2024-2-cs-10", {"A": weak_needs and not owner_needs, "B": owner_needs and not weak_needs, "C": weak_needs and owner_needs, "D": not weak_needs and not owner_needs})
    assert full_key(FIGS["ex-lines"]["model"], "Line") == ["bno", "lno"] and full_key(CHAIN, "Bed") == ["hname", "rno", "bno"]
    d = FIGS["ex-childless"]
    assert d["part"] == "right" and {p[1] for p in d["pairs"]} == set(d["right"]) and "John" not in {p[0] for p in d["pairs"]}


SHAPE = {"entity set": "rectangle", "relationship": "diamond", "attribute": "oval"}


@proves("trick-shape-first", "ex-two-diamonds", "ex-symbol-sort", "ex-make-strong", "ex-total-not-weak", "cse-2020-cs-14")
def shape_and_border():
    """One option has the shape of a relationship; the four marks of weakness come in the figure one by one; a key of its own takes them away."""
    pick("cse-2020-cs-14", {o: SHAPE["relationship"] in t.lower() for o, t in options("cse-2020-cs-14").items()})
    steps = FIGS["double"]["steps"]
    assert [list(s.get("nodes", s.get("links"))) for s in steps[1:]] == [["Seat-seat-no"], ["Seat"], ["has"], ["Seat>has"]]
    copies = FIGS["ex-copy"]["steps"][-1]["tables"][0]["rows"]
    assert len({r[0] for r in copies}) == len(copies) == 3 and len({r[2] for r in copies}) < 3
    line = FIGS["ex-weak-loan"]["model"]
    assert [bool(r.get("weak")) for r in line["rels"]] == [True, False]


# ── extended-er ─────────────────────────────────────────────────────────────
@proves("trick-both-and-none", "ex-accounts", "ex-overlap", "ex-bounds")
def two_switches():
    """Of all people one stands in both and one in none, so each switch refuses another one; the overlap is counted by trying every placement."""
    assert [p["name"] for p in PEOPLE if all(p["in"])] == ["Asha"] and [p["name"] for p in PEOPLE if not any(p["in"])] == ["Kiran"]
    assert all(sum(p["in"]) == 1 for p in FIGS["ex-accounts"]["people"])
    s = set(range(7))
    both = {(len(s & set(t)), len(s | set(t))) for t in itertools.combinations(range(10), 5)}
    assert {b for b, u in both if u == 10} == {2} and (min(both)[0], max(both)[0]) == (2, 5) and dict(both)[5] == 7


@proves("trick-has-the-pair-first", "ex-no-guide", "ex-frame-table", "ex-frame-many")
def the_pair_first():
    """A pair without a guide needs an empty cell in one table and none in two; the key of the frame grows only when guides are many."""
    one, two = (s["tables"] for s in FIGS["ex-no-guide"]["steps"])
    assert sum(None in r for r in one[0]["rows"]) == 1 and not any(None in r for t in two for r in t["rows"])
    assert {tuple(r[:2]) for r in two[1]["rows"]} < {tuple(r) for r in two[0]["rows"]}
    single = {("a", 1): "T1", ("a", 2): "T2"}
    many = {("a", 1, "T1"), ("a", 1, "T2")}
    assert len(single) == 2 and len({m[:2] for m in many}) < len(many)


# ── er-to-tables ────────────────────────────────────────────────────────────
@proves("trick-one-free-cell", "cse-2017-2-cs-17")
def one_free_cell():
    """The key of B fits into a row of A when no A has two partners; the cell is never empty when A is total as well."""
    said = {"A": ("1", "N", True), "B": ("1", "N", False), "C": ("N", "1", True), "D": ("N", "1", False)}
    for o, (a, b, total) in said.items():
        text = options("cse-2017-2-cs-17")[o]
        assert ("many-to-one" in text) == (b == "1") and ("total" in text) == total
    pick("cse-2017-2-cs-17", {o: facts(end(a, t), end(b))["left_is_one"] for o, (a, b, t) in said.items()})
    assert facts(end("N"), end("1"))["left_one"]  # D fits as well when NULLs are allowed


@proves("trick-mn-both-keys", "ex-ticket", "ex-boss")
def keys_of_both():
    """An M:N table has both keys and its own attributes; a pair that comes twice breaks that key."""
    assert cols(FIGS["ex-ticket"]["model"]) == [2, 2, 3] and cols(FIGS["ex-boss"]["model"]) == [3] and cols(FIGS["ex-heads-table"]["model"]) == [2, 4]
    states_ = states("N", "N", False, False)
    assert any(len({p[0] for p in s}) < len(s) for _, _, s in states_) and any(len({p[1] for p in s}) < len(s) for _, _, s in states_)
    assert len({("Zoya", 12), ("Zoya", 12)}) == 1 and len({("Zoya", 12, "May"), ("Zoya", 12, "June")}) == 2


@proves("ex-heads")
def empty_cells():
    """90 teachers, 6 heads: the column at Teacher has 84 empty cells, the one at Dept none."""
    heads = {d: d * 7 for d in range(6)}
    assert sum(t not in heads.values() for t in range(90)) == 84 and all(d in heads for d in range(6))


@proves("trick-double-border-key", "ex-phones", "ex-weak-loan", "ex-isa-choose")
def double_borders():
    """A double oval or rectangle adds a table that holds the key beside it, a double diamond adds none."""
    base = model(ent("B", "k", "x"))
    assert cols(base) == [2] and cols(model(ent("B", "k", "x", multi=["v"]))) == [2, 2]
    assert cols(FIGS["ex-phones"]["model"]) == [2, 3] and cols(FIGS["ex-weak-loan"]["model"]) == [2, 2, 4]
    of_kind = {p["name"]: sum(p["in"]) for p in PEOPLE}
    assert min(of_kind.values()) == 0 and max(of_kind.values()) == 2  # kinds only: somebody lost, somebody doubled


# ── fewest-tables ───────────────────────────────────────────────────────────
M2008 = model(ent("M", "M1", "M2 M3"), ent("P", "P1", "P2"), ent("N", "N1", "N2"), rel("R1", "M", "P", "N:1"), rel("R2", "P", "N", "1:N", total="b", weak="N"))


@proves("trick-add-the-stiff", "ex-two-between", "ex-passport", "ex-half", "ex-clinic", "cse-2015-1-cs-41", "cse-2008-cs-82", "cse-2005-cs-75", "it-2004-it-73")
def add_the_stiff_pieces():
    """The count of the lesson is the fewest number of tables that _lib_er.py finds, on random diagrams and on the four past questions."""
    for _ in range(400):
        es = [ent(x, x.lower(), f"{x}1", **({"multi": ["m"]} if rnd.random() < .3 else {})) for x in "ABC"]
        rs = [rel(f"R{i}", a, b, rnd.choice(["1:1", "1:N", "N:1", "M:N"]), total=rnd.choice(["", "a", "b", "ab"])) for i, (a, b) in enumerate([("A", "B"), ("B", "C")])]
        assert rule(model(*es, *rs)) == fewest(model(*es, *rs))
    for name, n in (("ex-two-between", 3), ("ex-passport", 1), ("ex-clinic", 5)):
        assert fewest(FIGS[name]["model"]) == n
    half = [fewest(c["model"], c.get("nulls", False)) for c in FIGS["ex-half"]["cases"]]
    assert half == [2, 1]
    e = lambda i, **m: ent(f"E{i}", f"a{i}1", f"a{i}2", **m)  # noqa: E731
    key("cse-2015-1-cs-41", fewest(model(e(1), e(2), e(3), rel("R12", "E1", "E2", "M:N"), rel("R13", "E1", "E3", "1:N"))))
    pairs = {"cse-2008-cs-82": M2008, "cse-2005-cs-75": model(e(1), e(2), rel("R1", "E1", "E2", "1:N"), rel("R2", "E1", "E2", "M:N")), "it-2004-it-73": model(ent("E1", "A11", "A12 A13"), ent("E2", "A21", "A22", multi=["A23"]), rel("R", "E1", "E2", "1:N"))}
    for qid, m in pairs.items():
        pick(qid, {o: int(t.strip("$")) == fewest(m) for o, t in options(qid).items()})
    assert fewest(model(e(1), e(2), rel("R1", "E1", "E2", "1:1", total="ab"), rel("R2", "E1", "E2", "M:N"))) == 2


def columns(m):
    """The columns of each table when every diamond with a one side folds into the many side."""
    own = {e["name"]: set(full_key(m, e["name"])) | set(e.get("attrs") or []) for e in m["entities"]}
    more = [set(full_key(m, e["name"])) | {v} for e in m["entities"] for v in e.get("multi") or []]
    for r in m["rels"]:
        a, b = r["ends"]
        if r.get("weak"):
            continue
        if b["max"] == "1":
            own[a["e"]] |= set(full_key(m, b["e"])) | set(r.get("attrs") or [])
        elif a["max"] == "1":
            own[b["e"]] |= set(full_key(m, a["e"])) | set(r.get("attrs") or [])
        else:
            more.append(set(full_key(m, a["e"])) | set(full_key(m, b["e"])) | set(r.get("attrs") or []))
    return list(own.values()) + more


@proves("trick-strike-by-key", "ex-option", "ex-weak-columns", "ex-two-foreign", "cse-2008-cs-83")
def the_columns():
    """Own attributes complete, and strangers only as keys."""
    c = columns(FIGS["ex-option"]["model"])
    assert set("x1 x2 y1".split()) in c and set("x1 y1 y2".split()) not in c and set("x1 x2 y2".split()) not in c
    c = columns(FIGS["ex-weak-columns"]["model"])
    assert set("bcode brno address".split()) in c and set("bcode city brno address".split()) not in c
    c = columns(model(ent("Order", "ono", "day"), ent("Customer", "cid"), ent("Shop", "sid"), ent("Item", "ino"), rel("a", "Order", "Customer", "N:1"), rel("b", "Order", "Shop", "N:1"), rel("contains", "Order", "Item", "M:N", attrs=["count"])))
    assert set("ono day cid sid".split()) in c and set("ono ino count".split()) in c
    pick("cse-2008-cs-83", {o: set(t.replace("{", "").replace("}", "").replace("$", "").replace("\\", "").replace(" ", "").split(",")) in columns(M2008) for o, t in options("cse-2008-cs-83").items()})


if __name__ == "__main__":
    finish("02-er-model")
