import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    p, q = v[1:1 + n], v[1 + n:1 + 2 * n]
    pos = [0] * (n + 1)
    for i, x in enumerate(q):
        pos[x] = i
    tree = [0] * (n + 1)
    inv = 0
    for i, x in enumerate(p):
        b = pos[x] + 1
        # count seen values <= b, then larger = i - that
        s, k = 0, b
        while k > 0:
            s += tree[k]
            k -= k & -k
        inv += i - s
        k = b
        while k <= n:
            tree[k] += 1
            k += k & -k
    print(inv)


main()
