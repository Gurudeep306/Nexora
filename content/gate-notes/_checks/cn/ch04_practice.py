"""The answers of chapter 4's own practice questions, worked out from the words of each question."""
import json
import os

from _lib_link import *  # noqa: F403
from cnlib import ROOT

Q = {q["id"]: q for q in json.load(open(os.path.join(ROOT, "content/gate-notes/cn/04-flow-control/practice.json"), encoding="utf-8"))}
DONE = set()


def key(n, value):
    q = Q[f"nx-cn-04-{n}"]
    a = q["answer"]
    if q["type"] == "NAT" and isinstance(a, list):
        assert a[0] <= value <= a[1], (n, a, value)
    else:
        assert a == value, (n, a, value)
    for x in q["common_wrong"]:
        assert x["answer"] != a, n
    DONE.add(q["id"])


def right(n, good):
    """The letters whose option passes the test."""
    return [o["l"] for o in Q[f"nx-cn-04-{n}"]["options"] if good(o["t"].replace("`", ""))]


def bits_after(w, extra):
    """The bits for a window and what must stay free beside it."""
    return bits_for(w + extra)


# 1
key("01-q01", float(100 * 3 / cycle(3, F(1, 2), 4)))
key("01-q02", 900 * 1000 / (8 + 2 * F(7, 10) + F(6, 10)))
size = next(b for b in range(1, 9999) if F(b, 16) / cycle(F(b, 16), 0, 25) >= F(6, 10))
key("01-q03", *right("01-q03", lambda t: t == f"{size // 8} bytes"))
key("01-q04", next(d for d in range(2000, 0, -1) if F(3) / cycle(3, 0, F(d, 200)) >= F(1, 4)))
key("01-q05", float(100 / (1 + 2 * F(6, 10) * 3 * 2 / 4)))
use = lambda d, R, L: 1 / (1 + 2 * F(d * R, L))  # noqa: E731
assert use(5, 1, 2) > use(5, 1, 1) < use(4, 1, 1) and use(5, 2, 1) < use(5, 1, 1)
key("01-q06", ["A", "C"])
key("01-q07", 150 / (F(8, 10) * F(3, 4)))
assert bits_for(1 + 1) == 1 and confusion(1, 1, 1)
key("01-q08", ["A", "B", "D"])
# 2
key("02-q01", 100 * busy(6, 2, 14))
key("02-q02", next(w for w in range(1, 99) if w * F(5) / cycle(5, F(1, 2), 60) >= F(1, 2)))
key("02-q03", next(w for w in range(1, 99) if busy(w, 2, 9) == 1))
grow = {"A": F(2), "B": F(2), "C": F(2, 2), "D": F(4)}
key("02-q04", max(grow, key=grow.get))
key("02-q05", bits_for(200 * 10**6 * 100 // 8))
key("02-q06", bits_for(1 + 2 * 40))
key("02-q07", cycle(2, 2, 19) / 2)
# 3
key("03-q01", len(go_back_n(8, 3, lambda k: k % 4 == 0, 1, 3)))
key("03-q02", len(go_back_n(60, 5, lambda k: k == 7, 1, 3)) - 60)
key("03-q03", float(63 * 4000 / cycle(2, 0, 250)))
key("03-q04", float(100 * F(9, 10) / (1 + 9 * F(1, 10))))
window = cycle(1, 0, 30)
key("03-q05", bits_after(int(window), 1))
largest = max(w for w in range(1, 9) if not confusion(8, w, 1))
key("03-q06", *right("03-q06", lambda t: t == f"{100 * largest / cycle(1, 0, F(19, 2))}%"))
# 4
key("04-q01", max(s for s in range(1, 33) if not confusion(32, s, 12)))
new = {i % 4 for i in range(3, 6)}
assert new == {3, 0, 1} and confusion(4, 3, 3) and not confusion(4, 2, 2)
key("04-q02", ["A", "B", "D"])
w = next(w for w in range(1, 99) if busy(w, 8, 40) >= F(7, 10))
key("04-q03", bits_after(w, w))
largest = max(w for w in range(1, 17) if not confusion(16, w, w))
key("04-q04", 100 * largest / cycle(1, 0, F(31, 2)))
key("04-q05", len(go_back_n(60, 5, lambda k: k == 3, 1, 3)) - 60 - 1)
p, a = F(5, 100), F(19, 2)
three = [f"{round(float(100 * x), 2):g}%" for x in ((1 - p) / (1 + 2 * a), round((1 - p) / (1 + 2 * a * p), 3), 1 - p)]
key("04-q06", *right("04-q06", lambda t: t == ", ".join(three)))

assert DONE == set(Q), set(Q) - DONE
print(len(DONE), "practice answers worked out")
