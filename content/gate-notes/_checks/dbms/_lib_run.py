"""Schedules with values, run a second time apart from client/src/motion/database/rules/run.ts. Each transaction has a memory of its own;
an abort puts back what the transaction found. tests/database-schedule.test.js compares the two (`--json`).

    run("r1(A); w1(A) = A - 1000", {"A": 5000})        # {"A": 4000}
    serial_ends("...", {...})                           # {"12": {...}, "21": {...}}
"""
import itertools
import json
import sys

from _lib_schedule import names, parse


def steps(text):
    out = []
    for part in filter(None, (p.strip() for p in text.replace("\n", ";").split(";"))):
        head, _, expr = part.partition("=")
        out.append((*parse(head)[0], expr.strip()))
    return out


def run(text, start, trace=False):
    moves = steps(text) if isinstance(text, str) else text
    store, memory, undo, seen = dict(start), {}, [], []
    for t, act, x, expr in moves:
        mine = memory.setdefault(t, {})
        if act == "r":
            mine[x] = store[x]
        elif act == "w":
            undo.append((t, x, store[x]))
            store[x] = mine[x] = round(eval(expr or x, {"__builtins__": {}}, dict(mine)), 6)  # noqa: S307  our own expressions
        elif act == "a":
            for who, y, old in reversed(undo):
                if who == t:
                    store[y] = old
        seen.append(dict(store))
    return seen if trace else store


def serial_ends(text, start):
    moves = steps(text)
    live = [m for m in moves if not any(o[1] == "a" and o[0] == m[0] for o in moves)]
    return {"".join(order): run([m for t in order for m in live if m[0] == t], start) for order in itertools.permutations(names([m[:3] for m in live]))}


if __name__ == "__main__" and "--json" in sys.argv:
    print(json.dumps([{"trace": run(c["text"], c["start"], True), "ends": serial_ends(c["text"], c["start"])} for c in json.load(sys.stdin)]))
