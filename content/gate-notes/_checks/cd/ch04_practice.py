"""Chapter 4: every practice answer worked out again from the grammar in the question."""
import itertools
import re

from _lib04 import ambiguous, cell, common_start, descend, filled, inline, left_recursive, practice, printed, rules_used, some_grammars
from cdlib import END, Grammar

P, got = practice(), {}
opts = lambda q: {o["l"]: o["t"].replace("`", "") for o in P[q]["options"]}
as_set = lambda text: set(re.sub(r"[{}]", "", text).split(", "))


def pick(q, true):
    """The letters of the true options, in the shape the question stores."""
    ls = [k for k, v in true.items() if v]
    return ls if P[q]["type"] == "MSQ" else "".join(ls)


def where(q, test):
    return pick(q, {k: test(t) for k, t in opts(q).items()})


# ── Lesson 1 ────────────────────────────────────────────────────────────────
g = printed(P["01-q01"]["text"])
got["01-q01"] = where("01-q01", lambda t: "d" in g.first(t[6:-1]))
g = printed(P["01-q02"]["text"])
got["01-q02"] = len(g.follow("A")) + len(g.follow("B"))
g = printed(P["01-q03"]["text"])
got["01-q03"] = where("01-q03", lambda t: as_set(t) == g.follow("M"))
true = dict.fromkeys("ABCD", True)
for g in some_grammars(300, seed=2, names="SBC", tokens="bc", longest=3, fixed=["A → B C"]):
    true["A"] &= g.follow("A") <= g.follow("C")
    true["B"] &= g.first("C") - {"ε"} <= g.follow("B")
    true["C"] &= "C" not in g.nullable or g.follow("A") <= g.follow("B")
    true["D"] &= g.first("A") == g.first("B")
got["01-q04"] = pick("01-q04", true)
no = [inline("S → A x, A → B C, B → ε, C → ε"), inline("S → A a, A → a | ε")]
assert all("A" in g.nullable for g in no)
got["01-q05"] = pick("01-q05", {"A": all(("A", ()) in g.rules for g in no), "B": all(not g.first("A") & g.follow("A") for g in no),
                               "C": all(g.first("A") == {"ε"} for g in no), "D": all("ε" in g.first("A") for g in no)})
got["01-q06"] = where("01-q06", lambda t: (g := inline(f"S → b | {t}, A → a A | ε")).first("S") == set("abc") and g.follow("A") == {"c"})
got["01-q07"] = where("01-q07", lambda t: (g := inline(f"S → A B, A → a | ε, B → b, {t}")).first("S") == set("abc") and g.follow("A") == {"b", "c", END} and g.follow("B") == {END})

# ── Lesson 2 ────────────────────────────────────────────────────────────────
g = printed(P["02-q01"]["text"])
assert g.is_a("ll1")
got["02-q01"] = filled(g)
g = printed(P["02-q02"]["text"])
got["02-q02"] = where("02-q02", lambda t: cell(g, "S", END) == [t])
g = printed(P["02-q03"]["text"])
got["02-q03"] = where("02-q03", lambda t: "A → ε" in cell(g, "A", t[5:-1]))
g = inline("S → id B ; | ( id B ), B → [ id ] B | ε")  # a grammar with exactly this row
assert g.is_a("ll1") and {t: cell(g, "B", t) for a, t in g.ll1_table() if a == "B"} == {"[": ["B → [ id ] B"], ")": ["B → ε"], ";": ["B → ε"]}
got["02-q04"] = where("02-q04", lambda t: set(t.split(" holds ")[1].split(", ")[0].split(" and ")) == (g.follow("B") if "FOLLOW" in t else g.first("B")))
g = printed(P["02-q05"]["text"])
stack = next(s for s, r, _ in g.ll_parse("(())") if len(r) == 3)
got["02-q05"] = where("02-q05", lambda t: tuple(t.split()) == stack)
g = printed(P["02-q06"]["text"])
got["02-q06"] = sum(isinstance(a, int) for *_, a in g.ll_parse("id + ( id + id )".split()))

# ── Lesson 3 ────────────────────────────────────────────────────────────────
got["03-q01"] = where("03-q01", lambda t: inline(t).is_a("ll1"))
g = printed(P["03-q02"]["text"])
assert not g.is_a("ll1") and inline("S → a S | b").is_a("ll1")
got["03-q02"] = pick("03-q02", {"A": bool(left_recursive(g)), "B": ambiguous(g) is not None, "C": False, "D": bool(g.nullable)})
repaired = {"A": "S → a S R | c, R → b | ε", "B": "S → a R, R → S R | ε", "C": "S → a S a | ε", "D": "S → a b R | c, R → S | ε"}
for k, text in repaired.items():
    new, old = inline(text), inline(opts("03-q03")[k])
    assert not left_recursive(new) and not common_start(new) and new.words(6) == old.words(6), k
got["03-q03"] = pick("03-q03", {k: inline(t).is_a("ll1") for k, t in repaired.items()})
aabb = inline("S → a S b | ε"), inline("S → A a A b | B b B a, A → ε, B → ε")
assert all(g.is_a("ll1") for g in aabb)
got["03-q04"] = pick("03-q04", {"A": all(g.is_a("lr1") for g in aabb), "B": all(g.is_a("slr") for g in aabb), "C": all(ambiguous(g) is None for g in aabb), "D": not any(() in [r for _, r in g.rules] for g in aabb)})
got["03-q05"] = where("03-q05", lambda t: not left_recursive(g := inline(t)) and ambiguous(g) is None and not g.is_a("ll1"))
even = lambda g: all(g.makes(w) == (w.count("a") % 2 == 0) for w in itertools.chain(*(itertools.product("ab", repeat=n) for n in range(7))))
got["03-q06"] = where("03-q06", lambda t: (g := inline(t)).is_a("ll1") and even(g))
assert even(inline(opts("03-q06")["C"])) and inline(opts("03-q06")["D"]).is_a("ll1")

# ── Lesson 4 ────────────────────────────────────────────────────────────────
body = re.search(r"```\n(.*?)\n```", P["04-q01"]["text"], re.S).group(1)
lines = []
for block in re.findall(r"\{ (.*?) \}", body) + re.findall(r"else (return);", body):
    lines.append(" ".join(m or c for m, c in re.findall(r"match\('(\w)'\)|(\w)\(\)", block)) or "ε")
got["04-q01"] = where("04-q01", lambda t: t == "A → " + " | ".join(lines))
got["04-q02"] = where("04-q02", lambda t: bool(left_recursive(inline(t))))
g = printed(P["04-q03"]["text"])
ok, got["04-q03"], _ = descend(g, "( id ) + id")
assert ok
side = {"P": "1", "Q": "2", "R": "2"}
got["04-q04"] = where("04-q04", lambda t: dict(x.split("-") for x in t.split(", ")) == side)
g = Grammar("S → A B", "A → a", "B → b S | c")
assert re.findall(r"\d  (.*)", P["04-q05"]["text"]) == ["S → A B", "A → a", "B → b S", "B → c"]
got["04-q05"] = where("04-q05", lambda t: [int(x) for x in t.split()] == rules_used(g, "abac", "bottom"))
assert rules_used(g, "abac", "top") == [int(x) for x in opts("04-q05")["A"].split()]
assert rules_used(g, "abac", "top")[::-1] == [int(x) for x in opts("04-q05")["C"].split()]

assert set(got) == set(P), set(got) ^ set(P)
for q, mine in got.items():
    assert mine == P[q]["answer"], (q, mine, P[q]["answer"])
print(f"{len(got)} practice answers worked out again")
