import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    k = int(v[1 + 2 * n])
    ev = {}
    for i in range(n):
        s, e = int(v[1 + 2 * i]), int(v[2 + 2 * i])
        ev[s] = ev.get(s, 0) + 1
        ev[e + 1] = ev.get(e + 1, 0) - 1
    xs = sorted(ev)
    run = total = 0
    for i in range(len(xs) - 1):
        run += ev[xs[i]]
        if run == k:
            total += xs[i + 1] - xs[i]
    print(total)


main()
