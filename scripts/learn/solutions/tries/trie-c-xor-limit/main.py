import sys

def main():
    data = sys.stdin.read().split()
    n, q = int(data[0]), int(data[1])
    a = sorted(map(int, data[2:2 + n]))
    qs = sorted((int(data[3 + n + 2 * i]), int(data[2 + n + 2 * i]), i) for i in range(q))   # m, x, position
    B = 30
    nxt = [[0, 0]]
    ans = [-1] * q
    k = 0
    for m, x, i in qs:
        while k < n and a[k] <= m:              # these entries are now allowed
            cur = 0
            for b in range(B - 1, -1, -1):
                bit = a[k] >> b & 1
                if not nxt[cur][bit]:
                    nxt[cur][bit] = len(nxt)
                    nxt.append([0, 0])
                cur = nxt[cur][bit]
            k += 1
        if not k:                               # nothing is at most m
            continue
        cur = r = 0
        for b in range(B - 1, -1, -1):
            want = 1 - (x >> b & 1)
            if nxt[cur][want]:
                cur = nxt[cur][want]
                r |= 1 << b
            else:
                cur = nxt[cur][1 - want]
        ans[i] = r
    print('\n'.join(map(str, ans)))

main()
