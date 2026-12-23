import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    ev = []
    for i in range(n):
        ev.append((int(v[1 + 2 * i]), 1))
        ev.append((int(v[2 + 2 * i]), -1))
    ev.sort()                          # at equal times -1 sorts first: a room frees before reuse
    cur = best = 0
    for _, d in ev:
        cur += d
        best = max(best, cur)
    print(best)


main()
