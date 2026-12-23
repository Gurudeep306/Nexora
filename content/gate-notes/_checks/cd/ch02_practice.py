"""Chapter 2: every practice answer worked out by the scanner tools."""
import itertools
import re

from _bank import Practice
from _lib02 import buffer_tests, fortran, grows, lex, lexical_error, texts

P = Practice("02-lexical-analysis")
code = lambda k: re.search(r"```c\n(.*?)\n```", P.all[k]["text"], re.S)[1]
ticks = lambda k: re.findall(r"`([^`]+)`", P.all[k]["text"])

P.is_("01-q01", len(texts(code("01-q01"))))
P.is_("01-q02", {l: len(texts(t)) == 5 for l, t in P.options("01-q02").items()})
P.is_("01-q03", {l: not grows(t) for l, t in P.options("01-q03").items()})
P.is_("01-q04", {l: lexical_error(t) is not None for l, t in P.options("01-q04").items()})
P.is_("01-q05", sum(len(fortran(t)) for t in ticks("01-q05")))

RULES = [("T1", "a*b"), ("T2", "ab*"), ("T3", "c[ab]*")]
got = [n for n, _ in lex(RULES, ticks("02-q01")[-1])]
P.is_("02-q01", {l: re.findall(r"T_(\d)", t) == [n[1] for n in got] for l, t in P.options("02-q01").items()})
NAMES = [("id", "[A-Za-z][A-Za-z0-9]*"), ("number", "[0-9]+"), ("blank", " +")]
P.is_("02-q02", len(lex(NAMES, ticks("02-q02")[-1], skip=("blank",))))

KEY = [("if", "if"), ("id", "[a-z][a-z0-9]*"), ("num", "[0-9]+")]
swap, front = [KEY[1], KEY[0], KEY[2]], [KEY[2], KEY[0], KEY[1]]
every = ["".join(w) for n in range(1, 5) for w in itertools.product("if2", repeat=n)]
P.is_("02-q03", {"A": lex(KEY, "if2") == [("id", "if2")], "B": all("if" not in dict(lex(swap, w)) for w in every),
                 "C": [n for n, _ in lex(KEY, "iff")] == ["if", "id"], "D": all(lex(KEY, w) == lex(front, w) for w in every)})
name = r"[A-Za-z][A-Za-z0-9]*(_[A-Za-z0-9][A-Za-z0-9]*)*"
P.is_("02-q04", {l: bool(re.fullmatch(name, t)) for l, t in P.options("02-q04").items()})


def least_states(pattern, letters, longest=6):
    """Myhill-Nerode: the classes of short strings, told apart by short endings."""
    ws = ["".join(w) for n in range(longest // 2 + 1) for w in itertools.product(letters, repeat=n)]
    return len({tuple(bool(re.fullmatch(pattern, u + v)) for v in ws) for u in ws})


P.is_("02-q05", least_states("S?DD*", "SD"))
P.is_("02-q06", buffer_tests(1900, 500, True))
P.done()
