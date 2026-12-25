"""Chapter 7: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import itertools
import random
import re

from _figs07 import FIGS
from _lib_fd import as_fds, follows, keys, plus, superkeys, word
from _tricks import finish, proves
from dbmslib import BANK, options, pick

rnd = random.Random(7)


def some(n=250, schema="ABCDE"):
    """Random lists of dependencies."""
    for _ in range(n):
        yield schema, [(frozenset(rnd.sample(schema, rnd.randint(1, 2))), frozenset(rnd.sample(schema, rnd.randint(1, 2)))) for _ in range(rnd.randint(1, 5))]


def subsets(schema):
    return [set(c) for n in range(1, len(schema) + 1) for c in itertools.combinations(schema, n)]




def given(schema, fs):
    """The attributes that some arrow gives."""
    return {a for left, right in as_fds(fs) for a in right - left} & set(schema)


# ────────────────────────────────────────────────────────────────── 4  closure
F2021 = "P -> QR; RS -> T"
F2005 = "A -> B; A -> C; CD -> E; B -> D; E -> A"
F2006 = "AB -> CD; AF -> D; DE -> F; C -> G; F -> E; G -> A"
F1999 = "C -> F; E -> A; EC -> D; A -> B"
F2014 = "EF -> G; F -> IJ; EH -> KL; K -> M; L -> N"
F2006IT = "VY -> W; WX -> Z; ZY -> V"


def printed(qid, fs):
    """Every dependency typed here stands in the question."""
    there = BANK[qid]["text"].replace("\\rightarrow", "\\to").replace(" ", "")
    for part in fs.split(";"):
        a, b = (s.strip() for s in part.split("->"))
        forms = [f"{a}\\to{b}", "\\{%s\\}\\to\\{%s\\}" % (",".join(a), ",".join(b))]
        assert any(x in there for x in forms), f"{qid}: {part} is not in the question"


@proves("trick-who-gives-it", "ex-nothing-fires", "cse-2006-cs-70")
def who_gives_the_goal():
    """An attribute that no arrow gives is only in closures that start with it; one that an arrow gives may still stay out."""
    for schema, fs in some():
        for a in set(schema) - given(schema, fs):
            assert all(a in x or a not in plus(x, schema, fs) for x in subsets(schema))
    assert not follows("AB", "C", "ABCD", "A -> B; BC -> D")
    assert "D" in given("ABCD", "BC -> D") and not follows("B", "D", "ABCD", "BC -> D")
    d = FIGS["ex-nothing-fires"]
    assert plus("B", d["schema"], d["fds"]) == {"B"}
    printed("cse-2006-cs-70", F2006)
    R = "ABCDEFG"
    claims = {o: [re.findall("[A-Z]", s) for s in t.split("=")] for o, t in options("cse-2006-cs-70").items()}
    false = {o for o, (x, y) in claims.items() if plus(set(x), R, F2006) != set(y)}
    assert false == {"C", "D"} and word(plus("AB", R, F2006)) == "ABCDG"  # D is the misprint that the note names
    assert BANK["cse-2006-cs-70"]["answer"] == "C" and [left for left, right in as_fds(F2006) if "C" in right] == [frozenset("AB")]
    assert "C" in plus("BG", R, F2006)


@proves("trick-hardest-letter", "ex-one-by-one", "cse-2021-2-cs-40", "it-2005-cs-70")
def only_the_new_letters():
    """X → Y holds when X → (Y without X) does; a letter less on the left can break it."""
    for schema, fs in some(120):
        for _ in range(12):
            x, y = (set(rnd.sample(schema, rnd.randint(1, 3))) for _ in "xy")
            assert follows(x, y, schema, fs) == follows(x, y - x, schema, fs)
    assert follows("AB", "C", "ABC", "AB -> C") and not follows("A", "C", "ABC", "AB -> C")
    d = FIGS["ex-one-by-one"]
    assert [follows(x, y, d["schema"], d["fds"]) for x, y in (("PQ", "T"), ("PR", "T"), ("QS", "R"))] == [True, True, False]
    assert [word(plus(x, d["schema"], d["fds"])) for x in d["from"]] == ["PQRST", "PRST", "QST"]
    for qid, schema, fs, wanted in (("cse-2021-2-cs-40", "PQRST", F2021, True), ("it-2005-cs-70", "ABCDE", F2005, False)):
        printed(qid, fs)
        pick(qid, {o: follows(*[re.findall("[A-Z]", s) for s in t.split("\\to")], schema, fs) == wanted for o, t in options(qid).items()})
    assert follows("CD", "A", "ABCDE", F2005) and plus("BD", "ABCDE", F2005) == set("BD")


@proves("ex-unlucky-order")
def rounds():
    """Going through the list from first to last, in the order in which it is written."""
    d = FIGS["ex-unlucky-order"]
    have, n = {"A"}, 0
    while True:
        before = set(have)
        for left, right in as_fds(d["fds"]):
            if left <= have:
                have |= right
        if have == before:
            break
        n += 1
        assert len(have) == n + 1
    assert n == 4 and have == plus("A", d["schema"], d["fds"]) == set("ABCDE")


@proves("ex-both-ways")
def pairs():
    """Single attributes that give each other."""
    fs = "A -> B; B -> A; B -> C"
    assert [x + y for x in "ABC" for y in "ABC" if x != y and follows(x, y, "ABC", fs)] == ["AB", "AC", "BA", "BC"]


@proves("trick-only-left", "ex-whole", "cse-1999-a-24", "cse-2014-1-cs-21")
def on_no_right_side():
    """What no arrow gives is in every key; alone it may not be enough."""
    for schema, fs in some():
        core = set(schema) - given(schema, fs)
        assert all(core <= k for k in keys(schema, fs))
    fs = "AB -> C; C -> B"
    assert set("ABC") - given("ABC", fs) == {"A"} and plus("A", "ABC", fs) == {"A"}
    assert set("ABCD") - given("ABCD", "A -> B; BC -> D") == set("AC")
    d = FIGS["ex-whole"]
    assert list(map(word, keys(d["schema"], d["fds"]))) == ["AC"]
    for qid, schema, fs in (("cse-1999-a-24", "ABCDEF", F1999), ("cse-2014-1-cs-21", "EFGHIJKLMN", F2014)):
        printed(qid, fs)
        core = set(schema) - given(schema, fs)
        sets = {o: set(re.findall("[A-Z]", t)) for o, t in options(qid).items()}
        # Ten attributes: legal pairs of rows are followed for the options alone.
        full = {o: plus(s, schema, fs) == set(schema) for o, s in sets.items()}
        good = {o: full[o] and all(plus(s - {a}, schema, fs) != set(schema) for a in s) for o, s in sets.items()}
        pick(qid, good)
        if qid.startswith("cse-1999"):
            assert core == set("CE") and [o for o, s in sets.items() if core <= s] == ["B"]
        else:
            assert core == set("EFH") and full["C"] and sets["B"] < sets["C"] and not set("KL") & plus("EF", schema, fs)


@proves("trick-smallest-first", "ex-spare", "ex-two-keys", "it-2006-cs-60")
def smallest_first():
    """A set that holds a superkey is a superkey with something to spare; one attribute at a time is enough for the second test."""
    for schema, fs in some(120):
        sup = superkeys(schema, fs)
        by_one = [s for s in sup if not any(s - {a} in sup for a in s)]
        assert sorted(map(word, by_one)) == sorted(map(word, keys(schema, fs)))
    sup = superkeys("ABC", "A -> B; B -> C")
    assert set("A") in sup and set("AB") in sup and set("AC") in sup and keys("ABC", "A -> B; B -> C") == [{"A"}]
    d = FIGS["ex-spare"]
    assert set("AC") in superkeys(d["schema"], d["fds"]) and keys(d["schema"], d["fds"]) == [{"A"}]
    d = FIGS["ex-two-keys"]
    assert sorted(map(word, keys(d["schema"], d["fds"]))) == ["AB", "BC"] and word(plus("C", d["schema"], d["fds"])) == "AC"
    printed("it-2006-cs-60", F2006IT)
    ks = keys("VWXYZ", F2006IT)
    sets = {o: set(t) for o, t in options("it-2006-cs-60").items()}
    pick("it-2006-cs-60", {o: s in ks for o, s in sets.items()})
    assert all(sets["B"] <= sets[o] for o in "CD") and plus("XY", "VWXYZ", F2006IT) == set("XY")


@proves("ex-timetable")
def timetable():
    """R room, S slot, T teacher, C course."""
    assert sorted(map(word, keys("RSTC", "RS -> C; C -> T; TS -> R"))) == ["CS", "RS", "ST"]


if __name__ == "__main__":
    finish("07-functional-dependencies")
