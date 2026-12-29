"""
The second engine for the door lock (client/src/motion/chip/lock.ts): the lock as
its owner would describe it, without a gate or a flip-flop. The chances of a thief
are counted by trying every code.

It is asked by tests/chip-figures.test.js: a JSON list of [name, ...arguments] in,
a list of answers out.
"""
import json
import sys
from itertools import product

SEGMENTS = {"3": "abcdg", "2": "abdeg", "1": "bc", "E": "adefg"}


class Lock:
    def __init__(self, code):
        self.code, self.typed, self.wrong, self.open = list(code), [], 0, False

    def press(self, key):
        if self.wrong == 3:
            return
        if self.open:  # this key only shuts the door
            self.typed, self.wrong, self.open = [], 0, False
        elif self.code[len(self.typed)] == key:
            self.typed.append(key)
            self.open = self.typed == self.code
        else:
            self.typed, self.wrong = [], self.wrong + 1

    def seen(self):
        shown = "E" if self.wrong == 3 else str(3 - self.wrong)
        return [len(self.typed), self.wrong, int(self.open), int(self.wrong == 3), SEGMENTS[shown]]


def play(code, keys):
    """What is seen after every key; "owner" is the owner's key."""
    lock, out = Lock(code), []
    for k in keys:
        if k == "owner":
            lock = Lock(code)
        else:
            lock.press(k)
        out.append(lock.seen())
    return out


def states(code):
    """All pairs (digits right, wrong tries) that any row of keys can reach."""
    found, todo = set(), [()]
    while todo:
        keys = todo.pop()
        lock = Lock(code)
        for k in keys:
            lock.press(k)
        at = (len(lock.typed), lock.wrong)
        if at not in found:
            found.add(at)
            todo += [(*keys, k) for k in range(4)]
    return len(found)


def thief():
    """A thief who never repeats a mistake: for how many of the 64 codes does the door open?"""
    won = 0
    for code in product(range(4), repeat=3):
        lock, known = Lock(code), []
        out = [set(), set(), set()]
        while not lock.open and lock.wrong < 3:
            at = len(lock.typed)
            key = known[at] if at < len(known) else min(set(range(4)) - out[at])
            before = lock.wrong
            lock.press(key)
            if lock.wrong > before:
                out[at].add(key)
            elif at == len(known):
                known.append(key)
        won += lock.open
    return won


if __name__ == "__main__":
    table = {"play": play, "states": states, "thief": thief}
    print(json.dumps([table[name](*args) for name, *args in json.load(sys.stdin)]))
