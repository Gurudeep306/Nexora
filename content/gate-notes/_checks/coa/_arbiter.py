"""Bus arbitration of lesson 11-06, a second engine. Compared with client/src/motion/computer/rules/arbiter.ts by tests/computer-arbiter.test.js."""
import json
import sys


def choose(asks, order, last=-1):
    """The one that is served: smallest place, or smallest distance behind the one served last."""
    n = len(asks)
    waiting = [i for i in range(n) if asks[i]]
    if not waiting:
        return -1
    return min(waiting, key=(lambda i: i) if order == "fixed" else (lambda i: (i - last - 1) % n))


def rides(every, long, until, order):
    """[(who, from, to)] on a bus where master i asks again every[i] after its ride."""
    wants, out, t, last = [0] * len(every), [], 0, -1
    while t + long <= until:
        k = choose([w <= t for w in wants], order, last)
        if k < 0:
            t += 1
            continue
        out.append([k, t, t + long])
        t += long
        wants[k], last = t + every[k], k
    return out


def winner(ids):
    """What the wires show in the end."""
    return max(ids)


def wires(n):
    bits = 0
    while 1 << bits < n:
        bits += 1
    return [3, bits + 2, 2 * n + 1]


if __name__ == "__main__":
    does = {"choose": choose, "rides": rides, "winner": winner, "wires": wires}
    print(json.dumps([does[k](*a) for k, a in json.load(sys.stdin)]))
