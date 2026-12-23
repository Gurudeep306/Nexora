"""Chapter 2: the key of every past question, worked out again."""
import itertools
import re

from _bank import BANK, key, options, pick
from _lib02 import fortran, grows, lex, lexical_error, texts

n = len(texts('printf("i=%d, &i=%x",i,&i);'))
pick("cse-2000-a-1-18", {l: t.strip() == str(n) for l, t in options("cse-2000-a-1-18").items()})

sure = {p for p in ("begin", "program", "<>") if not grows(p, "pascal")}
pick("cse-1995-a-13", {"A": sure == {"begin"}, "B": sure == {"program"}, "C": sure == {"<>"}, "D": len(sure) == 3})

line = "if A > 1, then B = 2.5A else read(C);"
assert lexical_error(line, "pascal") is None and "2.5" in texts(line, "pascal")
assert BANK["cse-1995-b-58-b"]["answer"].startswith("No lexical error")

pick("cse-1993-a-1-4", {l: fortran(t) is not None for l, t in options("cse-1993-a-1-4").items()})
count = len(fortran("DO 10 I = 1.25"))
pick("cse-1999-a-39", {l: t.strip() == str(count) for l, t in options("cse-1999-a-39").items()})

RULES = [("T1", "a?[bc]*a"), ("T2", "b?[ac]*b"), ("T3", "c?[ba]*c")]
got = [n[1] for n, _ in lex(RULES, "bbaacabc")]
pick("cse-2018-cs-37", {l: re.findall(r"T_(\d)", t) == got for l, t in options("cse-2018-cs-37").items()})
text = "x1   23mm  78   y   7z   zz5   14A  8H  AaYcD"
assert re.sub(r"\s+", " ", text) in re.sub(r"\s+", " ", BANK["cse-2026-2-cs-25"]["text"])
count = len(lex([("id", "[A-Za-z][A-Za-z0-9]*"), ("number", "[0-9]+"), ("ws", r"\s+")], text, skip=("ws",)))
key("cse-2026-2-cs-25", f"{count} to {count}")

key("cse-2011-cs-19", "A")

name = lambda w: bool(re.fullmatch("L[LD]*", w))
words = ["".join(w) for k in range(5) for w in itertools.product("LD", repeat=k)]
# (A) accepts the empty string and D; (B) letters only or digits only behind the first letter; (C) any mix; (D) L(LD)*
machines = {"A": "(L[LD]*)?|D+", "B": "L(L*|D*)", "C": "L[LD]*", "D": "L(LD)*"}
pick("cse-2023-cs-9", {l: all(bool(re.fullmatch(p, w)) == name(w) for w in words) for l, p in machines.items()})
patterns = {"A": "[LD]+", "B": "L[LD]*", "C": "(LD)*", "D": "L(LD)*"}
pick("cse-1995-a-9", {l: all(bool(re.fullmatch(p, w)) == name(w) for w in words) for l, p in patterns.items()})
print("chapter 2: 10 keys worked out")
