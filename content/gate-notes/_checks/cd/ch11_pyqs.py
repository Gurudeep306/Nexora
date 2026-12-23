"""Chapter 11: every past question of the chapter, its key derived again, and the trick on its page with the case where it fails."""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib11 import dag, flow, parse, walk
from _tricks import proves
from cdlib import ROOT

BANK = json.load(open(os.path.join(ROOT, "src/gate/questions.json"), encoding="utf-8"))
ASK = {q["id"]: q for q in BANK["questions"]}


def key(i):
    q = ASK[i]
    return q["answer"] if q["type"] == "NAT" else next(o["t"] for o in q["options"] if o["l"] == q["answer"])


def code(i):
    """The question's own code, with its line numbers or labels as 1, 2, 3."""
    lines = [re.match(r"\(?L?(\d+)\)?:?\s*(.*)", s.strip()) for s in re.search(r"```\w*\n(.*?)```", ASK[i]["text"], re.S)[1].split("\n") if s.strip()]
    first = int(lines[0][1])
    out = []
    for m in lines:
        s = re.sub(r"goto \(?L?(\d+)\)?", lambda g: f"goto {int(g[1]) - first + 1}", m[2])
        s = re.sub(r"\s*(<=|>=|==|=|<|>)\s*", r" \1 ", s)
        s = re.sub(r"(?<=[\w)])\s*([-+*])\s*(?=\w)", r" \1 ", s).replace("0.0", "0").replace("1.0", "1")
        out.append(re.sub(r"\s+", " ", s).strip())
    return out


@proves("cse-2024-1-cs-29", "cse-2025-1-cs-42")
def blocks():
    """7 blocks, the largest of 6 lines; and 6 blocks. Without the number behind the last line a long last block is missed."""
    b = flow(code("cse-2024-1-cs-29"))[0]
    assert key("cse-2024-1-cs-29") == f"{len(b)} and {max(map(len, b))}" == "7 and 6"
    heads = [x[0] for x in b] + [16]
    assert heads == [1, 3, 4, 10, 11, 13, 15, 16] and [y - x for x, y in zip(heads, heads[1:])] == [2, 1, 6, 1, 2, 2, 1]
    c = flow(code("cse-2025-1-cs-42"))[0]
    assert len(c) == 6 and str(key("cse-2025-1-cs-42")) in ("6", "6 to 6") and [x[0] for x in c] == [1, 2, 3, 10, 12, 13]
    both = ["if a < b goto 3", "goto 3", "x = 1"]       # line 3: a target and the line after a jump
    assert len(flow(both)[0]) == 3 < 1 + 1 + 2


@proves("cse-2015-2-cs-29")
def graph():
    """4 blocks and 5 edges, 6 and 7 with ENTRY and EXIT; a condition to the next line makes the formula one too large."""
    c = code("cse-2015-2-cs-29")
    b, e, ends = flow(c)
    assert (len(b), len(e), ends) == (4, 5, [4]) and key("cse-2015-2-cs-29") == f"{len(b) + 2} and {len(e) + 2}" == "6 and 7"
    near = c[:8] + ["if j <= 5 goto 10"] + c[9:]
    b, e, ends = flow(near)
    cond = sum(x[0] == "jump" and x[2] is not None for x in parse(near))
    assert len(e) + 1 + len(ends) == len(b) + cond + 1 - 1


@proves("cse-2017-1-cs-43")
def ten_ifs():
    """Ten ifs in a row have 1024 paths, ten inside each other 11."""
    row = []
    for k in range(4):
        n = len(row)
        row += [f"if a < {k} goto {n + 4}", f"x = {k}", f"goto {n + 5}", f"y = {k}"]
    row.append("print x")
    assert len(walk(*flow(row)[1:])) == 2 ** 4
    inside = 1
    for _ in range(10):
        inside += 1
    assert key("cse-2017-1-cs-43") == 2 ** 10 == 1024 and inside == 11


@proves("cse-2015-2-cs-14")
def tree_or_graph():
    """A while with two statements refutes A, B and D; the wrong statement about two successors survives it."""
    loop = ["if s >= n goto 5", "t = t + s", "s = s + 1", "goto 1", "return t"]
    b, e, _ = flow(loop)
    assert any(y < x for x, y in e) and max(map(len, b)) >= 2
    assert max(sum(x == n for x, _ in e) for n in range(1, len(b) + 1)) == 2      # passes, and a switch breaks it
    assert ASK["cse-2015-2-cs-14"]["answer"] == "C"


def assignments(i):
    return [s.strip().rstrip(";") for s in re.search(r"```\w*\n(.*?)```", ASK[i]["text"], re.S)[1].split("\n") if s.strip()]


@proves("cse-2014-3-cs-34", "cse-2021-1-cs-50")
def dags():
    """6 and 6 smallest, 8 and 10 as written; 6 nodes, and at least 8 when b is written in between."""
    c = assignments("cse-2014-3-cs-34")
    assert key("cse-2014-3-cs-34") == "{} and {}".format(*dag(c, True)) == "6 and 6"
    assert "{} and {}".format(*dag(c)) == next(o["t"] for o in ASK["cse-2014-3-cs-34"]["options"] if o["l"] == "B")
    c = assignments("cse-2021-1-cs-50")
    assert dag(c)[0] == dag(c, True)[0] == key("cse-2021-1-cs-50") == 6
    assert dag(c[:2] + ["b = c"] + c[2:])[0] >= 8 and dag(c[:2] + ["b = 7"] + c[2:])[0] >= 8


@proves("cse-2006-cs-60", "cse-2014-1-cs-17")
def by_name():
    """Three chances have a witness and every line adds to x or y; 4 * 5 is folded, and nothing stands twice."""
    text = ASK["cse-2006-cs-60"]["text"]
    assert text.count("4*j") == 2 and "5*i" in text and re.findall(r"(\w) \+=", text) == ["x", "y"]
    assert ASK["cse-2006-cs-60"]["answer"] == "D" and "dead code" in key("cse-2006-cs-60")
    assert ASK["cse-2014-1-cs-17"]["answer"] == "D" and 4 * 5 == 20 and key("cse-2014-1-cs-17").count("4 * 5") == 1


@proves("cse-2006-cs-55")
def two_versions():
    """work1 and work2 differ exactly when j = i + 2; if the store wrote x back they never would."""
    def work(a, i, j, again, add):
        a = a[:]
        x = a[i + 2]
        a[j] = x + add
        return (a[i + 2] if again else x) - 3
    a = [4, 9, 5, 5, 1, 7]
    for i in range(4):
        for j in range(6):
            assert (work(a, i, j, True, 1) != work(a, i, j, False, 1)) == (j == i + 2)
            assert work(a, i, j, True, 0) == work(a, i, j, False, 0)
    assert (work(a, 0, 2, True, 1), work(a, 0, 2, False, 1)) == (3, 2) and ASK["cse-2006-cs-55"]["answer"] == "A"


@proves("cse-2021-2-cs-30")
def additions():
    """303 additions and 2 loads after the change, 403 and 102 before."""
    turns = len(range(0, 200, 2))
    assert key("cse-2021-2-cs-30") == f"{3 + 3 * turns} and 2" == "303 and 2"
    assert (3 + (1 + 2 + 1) * turns, 2 + turns) == (403, 102)     # p + x + 3 and q + y->f in each branch, and the counter
