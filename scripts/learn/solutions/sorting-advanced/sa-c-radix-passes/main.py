import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, a = v[0], v[1:1 + v[0]]
    mx, exp, rows = max(a), 1, []
    while True:
        buckets = [[] for _ in range(10)]
        for x in a:
            buckets[x // exp % 10].append(x)
        a = [x for b in buckets for x in b]
        rows.append(' '.join(map(str, a)))
        exp *= 10
        if exp > mx:
            break
    print('\n'.join(rows))


main()
