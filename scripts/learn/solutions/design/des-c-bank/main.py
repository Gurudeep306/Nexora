import sys


def main():
    t = sys.stdin.read().split()
    n = int(t[0])
    bal = [0] + [int(x) for x in t[1:1 + n]] + [0]
    q = int(t[1 + n])
    p = 2 + n
    ok = lambda a: 1 <= a <= n
    out = []
    for _ in range(q):
        op = t[p]
        if op == 'deposit':
            a, x = int(t[p + 1]), int(t[p + 2]); p += 3
            r = ok(a)
            if r:
                bal[a] += x
        elif op == 'withdraw':
            a, x = int(t[p + 1]), int(t[p + 2]); p += 3
            r = ok(a) and bal[a] >= x
            if r:
                bal[a] -= x
        else:
            a, b, x = int(t[p + 1]), int(t[p + 2]), int(t[p + 3]); p += 4
            r = ok(a) and ok(b) and bal[a] >= x   # check everything first
            if r:
                bal[a] -= x
                bal[b] += x
        out.append('true' if r else 'false')
    print('\n'.join(out))


main()
