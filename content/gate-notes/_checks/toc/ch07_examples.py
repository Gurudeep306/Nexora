"""Chapter 7: every extra worked example. Its machine or grammar accepts exactly the language the answer names."""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _examples07 import X
from _tricks import proves
from _lib07 import PDA, cfg_to_pda, counts, tree_counts, triples, words

OUT = os.path.join(os.path.dirname(__file__), "../../toc/machines")


def bal(w, most=99):
    """Balanced ( ) with a depth of at most `most`."""
    d = 0
    for c in w:
        d += 1 if c == "(" else -1
        if d < 0 or d > most:
            return False
    return d == 0


def bal2(w):
    st = []
    for c in w:
        if c in "([":
            st.append(c)
        elif not st or st.pop() + c not in ("()", "[]"):
            return False
    return not st


def parse(text):
    out = []
    for x in text.split():
        p, rest = x.split(":", 1)
        rest, q = rest.rsplit(">", 1)
        a, rest = rest.split(",", 1)
        t, y = rest.split("/", 1)
        out.append([p, *("" if z == "ε" else z for z in (a, t)), q, "" if y == "ε" else y])
    return out


def machine_json(f, sigma):
    moves = f.get("moves") or parse(f["bricks"])
    order = []
    for m in moves:
        for s in (m[0], m[3]):
            if s not in order:
                order.append(s)
    letters = [c for c in sigma if any(m[1] == c for m in moves)] or list(sigma)
    letters += [c for m in moves for c in m[1] if c not in letters]
    return {"alphabet": [*dict.fromkeys([*letters, *("".join(f["tries"]))])], "states": [{"id": s} for s in order], "start": f.get("start") or order[0],
            "bottom": f.get("bottom", "Z"), "accept": f.get("acc", []), "by": f.get("by", "empty"), "moves": moves}




def figure(e):
    f = e["fig"]
    base = {"kind": "pushdown", "title": e["title"]}
    if "grammar" in f:
        return {**base, "show": "grammar", "picks": [{"name": "Grammar", "rules": f["grammar"], "tries": f["tries"]}]}
    if "bricks" in f:
        return {**base, "show": "bricks", "machine": machine_json(f, e["sigma"]), "tries": f["tries"]}
    if "ring" in f:
        with open(os.path.join(OUT, "toc-07-rings.json"), encoding="utf-8") as g:
            rings = json.load(g)["rings"]
        return {**base, "show": "rings", "rings": rings, "picks": [{"name": f["ring"], "why": f["why"]}]}
    longest = {"longest": 8} if f["view"] == "branches" else {}
    return {**base, "show": "machine", "tabs": ["run"], "view": f["view"] or "stack", **longest,
            "picks": [{"says": f["says"], "tries": f["tries"], "machine": machine_json(f, e["sigma"])}]}


def language(e):
    rule = e["rule"]
    code = compile(rule, e["slug"], "eval")
    names = {"re": re, "counts": counts, "bal": bal, "bal2": bal2, "abs": abs, "len": len, "min": min, "range": range, "all": all}
    if re.search(r"\bw\b", rule):
        return lambda w: bool(eval(code, {**names, "w": w}))
    def over_counts(w):
        c = counts(w, "ab")
        return c is not None and bool(eval(code, {**names, "n": c[0], "m": c[1]}))
    return over_counts


for e in X:
    assert not re.search(r"[`$*]", e["adds"] + "".join(why for why, _ in e["steps"])), f"{e['slug']}: why and adds are plain text"
    path = os.path.join(OUT, f"toc-07-ex-{e['slug']}.json")
    text = json.dumps(figure(e), ensure_ascii=False, indent=1) + "\n"
    if "--write" in sys.argv:
        open(path, "w", encoding="utf-8").write(text)
    with open(path, encoding="utf-8") as g:
        assert g.read() == text, f"{path} is not current: run ch07_examples.py --write"
    if not e["rule"]:
        continue
    f, ok = e["fig"], language(e)
    if "grammar" in f:
        rules = {}
        for part in f["grammar"].split(";"):
            v, rhs = part.split("->")
            rules[v.strip()] = [r.strip().replace("ε", "") for r in rhs.split("|")]
        m = cfg_to_pda(rules, next(iter(rules)))
    else:
        j = machine_json(f, e["sigma"])
        m = PDA(j["moves"], j["start"], j["bottom"], j["accept"], j["by"])
    popped, pushed = {c for v in m.moves for c in v[2]}, {c for v in m.moves for c in v[4]} | {m.bottom}
    assert popped <= pushed or e["slug"] == "wrong-symbol", e["slug"]
    for w in words(e["sigma"], e["n"]):
        assert m.accepts(w) == ok(w), f"{e['slug']}: {w!r} machine {m.accepts(w)}, rule {ok(w)}"
    e["machine"] = m

assert len({e["slug"] for e in X}) == len(X)
BY = {e["slug"]: e for e in X}
det = lambda s: BY[s]["machine"].deterministic()
# What the answers say beyond the language.
for s in ("leftover", "free-middle", "at-most", "first-letter", "dfa-inside", "unneeded-guess", "complement", "zero-one", "two-marks", "last-letter", "finite", "closed-last",
          "triple", "same-length", "mirror-tail", "free-c", "weighted", "and-after", "more-b"):
    clash = BY[s]["machine"].clashes()
    assert not clash, (s, clash)
either = PDA(parse(
    "s:a,Z/XZ>a s:a,Z/Z>A a:a,X/XX>a a:b,X/ε>b b:b,X/ε>b b:c,X/X>f b:b,Z/Z>m m:b,Z/Z>m m:c,Z/Z>f f:c,ε/ε>f A:a,Z/Z>A A:b,Z/XZ>B B:b,X/XX>B B:c,X/ε>C C:c,X/ε>C C:ε,X/X>g C:c,Z/Z>g g:c,Z/Z>g"
), "s", "Z", ("f", "g"), "final")
assert not either.deterministic()
for w in words("abc", 8):
    c = counts(w, "abc")
    assert either.accepts(w) == (c is not None and min(c) >= 1 and not c[0] == c[1] == c[2]), w
for s in ("once", "not-mirror", "no-mark"):
    assert not det(s)
both = BY["both-ends"]["machine"]
assert both.language(9, by="empty") == {"a" * n + "b" * n for n in range(5)}
same = BY["same"]["machine"]
assert same.language(8) == same.language(8, by="empty")
dollar = PDA([("n", "", "$", "p", "Z$"), *BY["why-dollar"]["machine"].moves, ("q", "", "$", "q", "")], "n", "$", (), "empty")
assert dollar.language(4, "ab") == {"b"}
assert [m for m in range(9) if 1 <= m < 8 - m] == [1, 2, 3] and [m for m in range(13) if 12 - m <= m <= 2 * (12 - m)] == [6, 7, 8]
assert sum(w == w[::-1] for w in words("ab", 10) if len(w) == 10) == 32 and len([n for n in range(11) if 10 - 2 * n >= 0]) == 6
assert len(BY["small-mirror"]["machine"].language(6)) == 7


def runs(m, c, w):
    return m.done(c, w) + sum(runs(m, d, w) for _, d in m.next(c, w))


mirror = BY["all-a"]["machine"]
assert runs(mirror, ("p", 0, "Z"), "aaa") == 1
assert tree_counts({"S": ["SS", "()"]}, 6)["()()()"] == 2
path = lambda s, w: [st for _, (_, _, st) in BY[s]["machine"].search(w)[0]]
assert path("regular", "aab") == ["aS", "S", "aS", "S", "b", ""] and path("left-recursion", "a+a") == ["E+a", "a+a", "+a", "a", ""]
assert all(len(path("greibach", "a" * n + "b" * n)) == 2 * n for n in range(1, 5))
for states, want in ((2, 8), (3, 27)):
    qs = "pqr"[:states]
    g = triples(PDA([("p", "a", "Z", "p", "XXZ"), *[(q, "", "Z", q, "") for q in qs]], "p", "Z", (), "empty"))
    assert sum(len(r) > 1 for v, rs in g.items() if v[:2] == ("p", "Z") for r in rs) == want
# Unambiguous and LL(1) claims of the rings examples: one tree per string.
assert set(tree_counts({"S": ["aSa", "bSb", "a", "b", ""]}, 8).values()) == {1}
assert set(tree_counts({"S": ["AC"], "A": ["aAb", ""], "C": ["cC", ""]}, 7).values()) == {1}


@proves(*("ex-" + e["slug"] for e in X))
def every_example():
    """Each machine or grammar was compared with its language above, and each number counted."""


LESSONS = {"01-pda": {"run": "Run a string", "lang": "Which language", "accept": "Final state against", "count": "Count the accepted", "limit": "A stack with a limit"},
           "02-pda-design": {"worth": "What is one letter", "mirror": "Mirrors", "ends": "Equal, more", "order": "The letters come", "blocks": "Three blocks", "or": "Two rules"},
           "03-cfg-and-pda": {"expand": "Grammar to machine", "triple": "Machine to grammar"},
           "04-dpda": {"power": "Does guessing add", "signal": "Which language is det", "rings": "Between regular", "empty": "Empty stack without"}}
LEVEL = ["easy", "medium", "gate"]


def block(e):
    """The example as the lesson writes it."""
    fig = f':::machine{{#fig-x-{e["slug"]} spec="toc-07-ex-{e["slug"]}" depth="quick"}}\n:::\n'
    steps = "".join(f':::step{{why="{why}"}}\n{do}\n:::\n\n' for why, do in e["steps"])
    return (f'::::example{{#ex-{e["slug"]} view="row" level="{e["level"]}" title="{e["title"]}" adds="{e["adds"]}" depth="quick"}}\n{e["prob"]}\n\n'
            f'{steps}:::answer\n{e["ans"]}\n:::\n\n{fig}::::\n')


for file, parts in LESSONS.items():
    path = os.path.join(OUT, "../07-pushdown-automata", file + ".md")
    with open(path, encoding="utf-8") as g:
        text = g.read()
    fresh = re.sub(r'^::::example\{[^\n]*view="row".*?^::::\n\n?', "", text, flags=re.S | re.M)
    for sec, head in parts.items():
        mine = sorted((e for e in X if e["sec"] == sec), key=lambda e: LEVEL.index(e["level"]))
        assert len(mine) >= 3, sec
        a = fresh.index("\n## " + head)
        end = fresh.find("\n## ", a + 1)
        spot = min(i for i in (fresh.find("\n:::pyq{", a, end), fresh.find("\n:::practice{", a, end)) if i > 0) + 1
        fresh = fresh[:spot] + "\n".join(map(block, mine)) + "\n" + fresh[spot:]
    if "--write" in sys.argv:
        open(path, "w", encoding="utf-8").write(fresh)
    else:
        assert text == fresh, f"{file}: the extra examples are not current: run ch07_examples.py --write"
print(f"chapter 7: {len(X)} extra examples, every machine, grammar and count agrees")
