"""Chapter 10: every practice answer worked out again from the text of the question."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib09 import answers, code, out, practice, run

F = "10-scope-and-parameters"
P = practice(F)
prog = lambda k: code(P[k]["text"])
flat = lambda k, scope="static", by="value": out(prog(k), scope, by).replace(",", "")
choose = lambda k, text: next(o["l"] for o in P[k]["options"] if o["t"] == text)
got = {}

# ── Lesson 1 ────────────────────────────────────────────────────────────────
owner = {"1": "the global a", "2": "the global b", "3": "b of p", "4": "a of q", "5": "c of p"}
got["01-q01"] = choose("01-q01", ", ".join(owner[v] for v in flat("01-q01").split()))
got["01-q02"] = int(flat("01-q02"))
got["01-q03"] = choose("01-q03", f"Static: {flat('01-q03')}. Dynamic: {flat('01-q03', 'dynamic')}")
got["01-q04"] = int(flat("01-q04", "dynamic")) - int(flat("01-q04"))
# Two runs with other input: only the type and the place in the record stay the same (ch10_tricks.py, what_two_runs_can_change).
got["01-q05"] = [l for l, same in {"A": True, "B": False, "C": False, "D": True}.items() if same]

# ── Lesson 2 ────────────────────────────────────────────────────────────────


def named(copy, back, again, kept=False):
    """The two questions of trick-two-questions."""
    return "value-result" if copy and back else "value" if copy else ("need" if kept else "name") if again else "reference"


p, q, r = named(False, False, False), named(True, True, False), named(False, False, True)
got["02-q01"] = choose("02-q01", f"P {p}, Q {q}, R {r}")
got["02-q02"] = int(flat("02-q02", by="reference"))
got["02-q03"] = choose("02-q03", f"{flat('02-q03', by='reference')} and {flat('02-q03', by='result')}")
got["02-q04"] = choose("02-q04", "Value {}, need {}, name {}".format(*(flat("02-q04", by=b) for b in ("value", "need", "name"))))
got["02-q05"] = sum(map(int, run(prog("02-q05"), "dynamic", "reference").out))
got["02-q06"] = choose("02-q06", f"Name {flat('02-q06', 'dynamic', 'name')}, need {flat('02-q06', 'dynamic', 'need')}")

answers(F, got)
