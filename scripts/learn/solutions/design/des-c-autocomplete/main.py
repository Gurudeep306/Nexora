import sys
from bisect import bisect_left


def main():
    t = sys.stdin.read().split()
    n = int(t[0])
    prods = sorted(t[1:1 + n])
    w = t[1 + n]
    out = []
    for i in range(1, len(w) + 1):
        pre = w[:i]
        j = bisect_left(prods, pre)                    # first word >= prefix
        res = [s for s in prods[j:j + 3] if s.startswith(pre)]
        out.append(' '.join(res) if res else '-')
    print('\n'.join(out))


main()
