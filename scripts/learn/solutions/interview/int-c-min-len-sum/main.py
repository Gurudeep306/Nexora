import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, S = int(v[0]), int(v[1])
    a = list(map(int, v[2:2 + n]))
    tot = left = 0
    best = n + 1
    for r in range(n):
        tot += a[r]                  # widen on the right
        while tot >= S:              # still enough: try narrower
            best = min(best, r - left + 1)
            tot -= a[left]
            left += 1
    print(best if best <= n else 0)


main()
