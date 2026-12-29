"""OS Chapter 8 (the whole system): the numbers of the examples and of the
practice answers in both lessons, worked out again by counting.

    python3 content/gate-notes/_checks/os/ch8_whole-system.py
"""
import json
import pathlib
from collections import deque

HERE = pathlib.Path(__file__).resolve()
FOLDER = HERE.parents[4] / "content/gate-notes/os/08-whole-system"
ONE = (FOLDER / "01-whole-system.md").read_text()
TWO = (FOLDER / "02-trick-sheet.md").read_text()
KEY = {q["id"][-6:]: q["answer"] for q in json.loads((FOLDER / "practice.json").read_text())}


def says(lesson, text):
    assert text in lesson, f"the lesson does not say: {text}"


def beside_q(turn, disk, work):
    """P works work[0], reads, works work[1], ...; Q calculates for ever. Returns (end of P, its time in line)."""
    t, line, need, i, wake = 0, deque(["P", "Q"]), work[0], 0, None
    stood, since = 0, 0
    while True:
        who = line.popleft()
        if who == "P":
            stood += t - since
        for k in range(turn):
            t += 1
            if wake == t:
                line.append("P")
                wake, since = None, t
            if who == "P":
                need -= 1
                if need == 0:
                    i += 1
                    if i == len(work):
                        return t, stood
                    need, wake = work[i], t + disk
                    break
        else:
            line.append(who)
            if who == "P":
                since = t


assert beside_q(3, 8, [1, 1, 1]) == (21, 2)
says(ONE, "**At 21 ms:** 3 ms of work, 16 ms of disk, 2 ms in line.")
assert beside_q(4, 10, [2, 2])[0] == KEY["01-q02"] == 16

assert 40 - 9 - 3 * 8 - 2 == 5 and 60 - 14 - 4 * 9 - 3 == KEY["01-q03"] == 7
says(ONE, "**5 ms**, what is left of 40.")

assert next(n for n in range(1, 99) if 1 - 0.8 ** n >= 0.8) == 8
says(ONE, "**8 programs.**")
assert 100 * (1 - 0.5 ** 3) == KEY["01-q04"] == 87.5


def busy(n):
    """n programs of 2 ms work and 8 ms on a device of their own, one processor: its share of work in the long run."""
    ready, sleep, t, work = deque(range(n)), {}, 0, 0
    while t < 10_000:
        for k in [k for k, w in sleep.items() if w <= t]:
            del sleep[k]
            ready.append(k)
        if not ready:
            t += 1
            continue
        k = ready.popleft()
        t, work = t + 2, work + 2
        sleep[k] = t + 8
    return round(100 * work / t)


assert (busy(1), busy(3)) == (20, 60)
says(ONE, "**20 % and 60 %.**")


def faults(refs, frames, rule):
    held, n = [], 0
    for p in refs:
        if p in held:
            if rule == "lru":
                held.remove(p)
                held.append(p)
            continue
        n += 1
        if len(held) == frames:
            held.pop(0)
        held.append(p)
    return n


assert [8 * faults([1, 2, 3, 4, 1], k, "lru") for k in (3, 4, 100)] == [40, 32, 32]
says(ONE, "**40 ms and 32 ms.** With 100 frames it would still be 32")
belady = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]
assert [faults(belady, k, "fifo") for k in (3, 4)] == [9, 10]
says(TWO, "**9 and 10.**")


def stuck(needs, units):
    """Can they reach a point where nobody holds all it needs and nothing is free? Every way to ask is tried."""
    seen, todo = set(), [tuple(0 for _ in needs)]
    while todo:
        held = todo.pop()
        if held in seen:
            continue
        seen.add(held)
        free = units - sum(held)
        going = [i for i, n in enumerate(needs) if held[i] < n]
        if free == 0 and len(going) == len(needs):
            return True
        if free:
            todo += [tuple(h + (j == i) for j, h in enumerate(held)) for i in going]
    return False


def enough(needs):
    return next(u for u in range(1, 99) if u >= max(needs) and not stuck(needs, u))


assert enough([2, 3, 4]) == 7 and enough([3] * 4) == KEY["01-q05"] == 9
assert enough([2, 2, 1]) == KEY["02-q03"] == 3 and enough([2, 2, 2]) == 4
says(ONE, "**Deadlock; 7 units.**")

assert 2 - 5 + 3 == 0 and 2 ** (32 - 12) * 4 == 4 * 2 ** 20
head, left, way = 50, [90, 45, 60], 0
while left:
    nxt = min(left, key=lambda x: abs(x - head))
    way, head = way + abs(nxt - head), nxt
    left.remove(nxt)
assert way == 50
says(ONE, "**50 tracks.**")


def family(kind):
    """Processes after fork() && fork() or fork() || fork(): the parent sees a number, the child 0."""
    n = 1
    for first in ("number", 0):
        n += first == 0
        goes_on = bool(first) if kind == "and" else not first
        n += goes_on
    return n


assert family("and") == 3 and family("or") == KEY["02-q01"] == 3
says(TWO, "**3 processes.**")
says(TWO, "**7 ms and 0 ms.**")  # SJF: 8 - 1; SRTF: 2 < 7 at once
assert 3 * 5 + 4 * 1 == KEY["02-q02"] == 19
assert KEY["01-q01"] == "B" and KEY["01-q06"] == "B"
print("ch8 whole system: all numbers agree")
