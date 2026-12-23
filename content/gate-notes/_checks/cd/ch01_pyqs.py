"""Chapter 1: the key of every past question, worked out again."""
import re

from _bank import key, matching, options, pick
from _lib01 import phase
from _lib02 import lexical_error, scan


def letters(text, right):
    """'P – 2; Q – 3' or 'P → (iii), …' as {P: 2, …}"""
    return dict(re.findall(rf"([A-Z])\W*?({right})", text))


# what each phase reads, writes and is built from (docs/gate/cd/BENCHMARK.md, lesson phases)
READER = {"characters": "scanner", "tokens": "parser", "tree": "type checker", "ir": "code generator"}
key("cse-2011-cs-1", "C")
assert scan("while")[0][0] == "keyword"
matching("cse-2017-2-cs-5", {"P": "iii", "Q": "iv", "R": "i", "S": "ii"}, lambda t: letters(t, "iii|ii|iv|i"))
pick("cse-2018-cs-8", {"A": False, "B": True, "C": False, "D": False})
matching("cse-2024-2-cs-11", {"P": "2", "Q": "3", "R": "1", "S": "4"}, lambda t: letters(t, r"\d"))
key("cse-1994-a-3-5", "(i)-(d), (ii)-(a), (iii)-(b), (iv)-(c)")
matching("cse-2009-cs-17", {"P": "3", "Q": "1", "R": "4", "S": "2"}, lambda t: letters(t, r"\d"))
matching("cse-2015-2-cs-19", {"P": "2", "Q": "4", "R": "1", "S": "3"}, lambda t: letters(t, r"\d"))
matching("cse-2016-2-cs-19", {"P": "iii", "Q": "i", "R": "ii", "S": "iv"}, lambda t: letters(t, "iii|ii|iv|i"))
pick("cse-1994-a-12", {"A": False, "B": False, "C": True, "D": False})
pick("cse-2008-cs-12", {"A": True, "B": False, "C": False, "D": False})
pick("cse-2014-3-cs-17", {"A": False, "B": False, "C": True, "D": False})
facts = {"S1": True, "S2": True, "S3": False}  # front end: language; back end: machine, not language
pick("cse-2023-cs-1", {l: {s for s in facts if s in t} == {s for s in facts if facts[s]} for l, t in options("cse-2023-cs-1").items()})

line = "int I, N; fro (I=0, I<N, I++);"
assert lexical_error(line) is None and phase(line) == "linker", "the object module is made without an error"
pick("cse-2005-cs-61", {"A": True, "B": False, "C": False, "D": False})
pick("cse-2021-2-cs-3", {l: phase("int main; Integer x;") == p for l, p in zip("ABCD", ("scanner", "parser", "types", "optimizer"))})
s1, s2, s3 = (phase(t) for t in ('char *str1 = "Hello;', 'char *str2 = "Hello;";', 'int *str3 = "Hello";'))
pick("cse-2026-1-cs-17", {"A": s1 == s2 == "parser", "B": s2 == "scanner" and s3 == "parser", "C": s1 == "scanner" and s3 == "types", "D": s1 == "parser" and s3 == "types"})
implicit, defined = "int", "double"
pick("cse-2005-cs-32", {"A": False, "B": False, "C": False, "D": implicit != defined})

pick("cse-2010-cs-13", {"A": False, "B": True, "C": False, "D": False})
one, two, three = False, False, phase("x = 1;") == "parser"
pick("cse-2020-cs-9", {"A": one and not (two or three), "B": one and three, "C": two, "D": not (one or two or three)})
pick("cse-2025-1-cs-2", {"A": False, "B": False, "C": True, "D": False})

key("cse-1991-a-3-ix", ["B"])
key("cse-2001-a-17", "C")
key("cse-2004-cs-9", "C")
assert phase("int x; x = f(1);") == "linker"
key("cse-2014-2-cs-18", "A")
key("cse-1998-a-25", "C")
matching("cse-1996-a-42", {"A": "3", "B": "4", "C": "2", "D": "1"}, lambda t: letters(t, r"\d"))
print("chapter 1: 25 keys worked out")
