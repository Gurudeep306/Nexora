"""Recompute the toc answer keys that a program can count or build, and compare them with the bank.

Each entry works the answer out from the question's own definition (a machine built from the rule, or
every string up to a length) and must equal the key in src/gate/questions.json. Keys that need a
proof (closure, decidability) are checked by the lessons that teach them.
"""
import itertools
import json
import pathlib
import re
from functools import lru_cache

BANK = json.loads((pathlib.Path.cwd() / "src" / "gate" / "questions.json").read_text())["questions"]
KEY = {q["id"]: (q["answer"], {o["l"]: o["t"] for o in q["options"]}) for q in BANK if q["subject"] == "toc"}


def words(alphabet, upto, start=0):
    return ("".join(w) for n in range(start, upto + 1) for w in itertools.product(alphabet, repeat=n))


def min_states(alphabet, start, step, accept):
    """States of the minimal complete DFA: explore from the start state, then refine the partition."""
    states, index, table = [start], {start: 0}, []
    for s in states:
        row = []
        for a in alphabet:
            n = step(s, a)
            if n not in index:
                index[n] = len(states)
                states.append(n)
            row.append(index[n])
        table.append(row)
    part = [int(bool(accept(s))) for s in states]
    while True:
        names = {}
        new = [names.setdefault((part[i], *(part[j] for j in table[i])), len(names)) for i in range(len(states))]
        if len(set(new)) == len(set(part)):
            return len(set(new))
        part = new


def regex_states(pattern, alphabet):
    """Classes of strings up to length 6 told apart by endings up to length 7 (enough for these small languages)."""
    rx, endings = re.compile(pattern), list(words(alphabet, 7))
    return len({tuple(bool(rx.fullmatch(u + v)) for v in endings) for u in words(alphabet, 6)})


def parse_trees(rules, start, text):
    """Number of parse trees (no ε-rules and no unit cycles in the grammars used here)."""

    @lru_cache(None)
    def var(a, i, j):
        return sum(seq(r, i, j) for r in rules[a])

    @lru_cache(None)
    def seq(r, i, j):
        if not r:
            return int(i == j)
        if len(r) > j - i:
            return 0
        if r[0] not in rules:
            return seq(r[1:], i + 1, j) if text[i] == r[0] else 0
        return sum(var(r[0], i, k) * seq(r[1:], k, j) for k in range(i + 1, j - len(r) + 2))

    return var(start, 0, len(text))


def two_counters(a, m, b, n):
    return min_states(a + b, (0, 0), lambda s, c: ((s[0] + (c == a)) % m, (s[1] + (c == b)) % n), lambda s: s == (0, 0))


def lengths_it_2005_39(limit=40):
    """S→Xa|Ya, X→Za, Z→Sa|ε, Y→Wa, W→Sa: the lengths each variable can make."""
    made = {v: set() for v in "SXYZW"}
    made["Z"].add(0)
    for _ in range(limit):
        for v, froms in {"S": "XY", "X": "Z", "Z": "S", "Y": "W", "W": "S"}.items():
            made[v] |= {n + 1 for f in froms for n in made[f] if n < limit}
    return made["S"]


AB = {"S": ("aB", "bA"), "B": ("b", "bS", "aBB"), "A": ("a", "aS", "bAA")}
XY = {"S": ("xB", "yA"), "A": ("x", "xS", "yAA"), "B": ("y", "yS", "xBB")}  # with the intended B → xBB
perms = list(itertools.permutations(range(5)))
s39 = lengths_it_2005_39()

NUMBERS = {
    "cse-1991-b-17-b": regex_states("[01]*1[01][01]", "01"),
    "cse-2014-3-cs-15": len(next(w for w in words("ab", 8) if not re.fullmatch("a*b*(ba)*a*", w))),
    "cse-2015-2-cs-53": regex_states("[01]*10", "01"),
    "cse-2016-2-cs-16": regex_states("[01]*[01][01]*", "01"),
    "cse-2017-1-cs-22": regex_states("[ab]*b[ab]", "ab"),
    "cse-2017-2-cs-25": regex_states("[ab]{2}a[ab]{3,}", "ab"),
    "cse-2019-cs-48": min_states(perms, tuple(range(5)), lambda s, p: tuple(s[p[i]] for i in range(5)), lambda s: s == tuple(range(5))),
    "cse-2020-cs-51": min_states("ab", 0, lambda s, c: (s + (c == "a")) % 6, lambda s: s % 2 == 0 and s % 3 != 0),
    "cse-2021-1-cs-51": sum(1 for a in range(1, 101) for b in range(a) if a + b == 100),
    # Every string of length 3 or more reaches the accepting state, whose loop keeps it there.
    "cse-2021-2-cs-17": 2**8,
    "cse-2023-cs-53": regex_states("(?![01]*111)[01]*", "01"),
    "cse-2024-1-cs-49": (90 - 1) + 90,
    "cse-2024-1-cs-51": sum(1 for w in words("01", 5) if not re.fullmatch("0*|1*|01*|10*", w)),
    "cse-2024-2-cs-52": sum(1 for w in words("ab", 4) if re.fullmatch("b*ab*(ab*ab*)*", w)),
    "cse-2025-2-cs-50": min_states((1, 2, 3, 4), 1, lambda s, c: s * c % 7, lambda s: s == 2),
}
OPTIONS = {
    "cse-1998-a-40": regex_states("[01]*(00|11)", "01"),
    "cse-2001-a-30": two_counters("a", 6, "b", 8),
    "cse-2002-a-38": min_states("a", 0, lambda s, _: (s + 1) % 3, lambda s: s == 0),
    "cse-2003-cs-50": sum(1 for w in words("01", 7, 7) if w[0] == w[3] == w[6] == "1" and "001" in w),
    "cse-2006-cs-34": min_states("1", 0, lambda s, _: min(s + 1, 20), lambda s: any(3 * i + 5 * j == s for i in range(7) for j in range(5)) or s == 20),
    "cse-2007-cs-29": two_counters("0", 3, "1", 5),
    "cse-2007-cs-79": parse_trees(AB, "S", "aabbab"),
    "cse-2015-3-cs-18": regex_states("(?![01]*0011)[01]*", "01"),
    "it-2005-cs-39": min_states("a", 0, lambda s, _: s + 1 if s < 30 else 28, lambda s: s in s39),
    "it-2005-cs-83-2": parse_trees({"E": ("E+E", "(E*E)", "i")}, "E", "i+i+i+i"),
}


def first_number(text):
    return int(re.search(r"\d+", str(text)).group())


for qid, got in NUMBERS.items():
    assert first_number(KEY[qid][0]) == got, f"{qid}: bank says {KEY[qid][0]}, recomputed {got}"
for qid, got in OPTIONS.items():
    key, options = KEY[qid]
    assert first_number(options[key]) == got, f"{qid}: bank says {key} = {options[key]}, recomputed {got}"

key, options = KEY["cse-2007-cs-78"]
assert [w for w in options.values() if parse_trees(AB, "S", w)] == [options[key]], "cse-2007-cs-78"
made = [n for n, w in zip(("i", "ii", "iii", "iv", "v", "vi"), "xxyyx xxyyxy xyxy yxxy yxx xyx".split()) if parse_trees(XY, "S", w)]
key, options = KEY["it-2007-cs-48"]
assert re.findall(r"\((\w+)\)", options[key]) == made, f"it-2007-cs-48: {made}"
# Descriptive keys that state a number of states.
assert "6-state" in KEY["cse-1997-b-65"][0] and two_counters("a", 2, "b", 3) == 6
assert "5-state" in KEY["cse-1998-a-57"][0] and min_states("01", 0, lambda r, b: (2 * r + int(b)) % 5, lambda r: r == 0) == 5
print(f"{len(NUMBERS) + len(OPTIONS) + 4} toc keys recomputed; all agree with the bank")
