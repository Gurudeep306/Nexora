import sys


def main():
    t = sys.stdin.read().split()
    q = int(t[0])
    cnt = {}
    fc = [0] * (q + 2)                 # fc[f] = numbers with exactly f copies
    out = []
    for i in range(q):
        op, x = t[1 + 2 * i], t[2 + 2 * i]
        if op == 'add':
            c = cnt.get(x, 0)
            fc[c] -= 1
            fc[c + 1] += 1
            cnt[x] = c + 1
        elif op == 'delete':
            c = cnt.get(x, 0)
            if c:
                fc[c] -= 1
                fc[c - 1] += 1
                cnt[x] = c - 1
        else:
            f = int(x)
            out.append('true' if f <= q and fc[f] > 0 else 'false')
    print('\n'.join(out) if out else 'NONE')


main()
