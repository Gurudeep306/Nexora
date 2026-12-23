import sys


def main():
    t = sys.stdin.read().split()
    q = int(t[0])
    cnt = {}                         # number -> copies
    out = []
    for j in range(q):
        op, x = t[1 + 2 * j], int(t[2 + 2 * j])
        if op == 'add':
            cnt[x] = cnt.get(x, 0) + 1
            continue
        ok = False
        for a, c in cnt.items():
            b = x - a
            if b in cnt and (b != a or c > 1):
                ok = True
                break
        out.append('true' if ok else 'false')
    print('\n'.join(out) if out else 'NONE')


main()
