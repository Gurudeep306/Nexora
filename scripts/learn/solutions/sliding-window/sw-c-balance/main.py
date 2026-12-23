import sys


def main():
    s = sys.stdin.readline().strip()
    n = len(s)
    q = n // 4
    ix = {'Q': 0, 'W': 1, 'E': 2, 'R': 3}
    a = [ix[c] for c in s]
    out = [0, 0, 0, 0]
    for c in a:
        out[c] += 1
    if max(out) <= q:
        print(0)
        return
    l = 0
    best = n
    for r in range(n):
        out[a[r]] -= 1
        while l < n and max(out) <= q:
            if r - l + 1 < best:
                best = r - l + 1
            out[a[l]] += 1
            l += 1
    print(best)


main()
