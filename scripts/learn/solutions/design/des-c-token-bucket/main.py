import sys


def main():
    t = sys.stdin.read().split()
    C, r, q = int(t[0]), int(t[1]), int(t[2])
    tokens, last = C, 0
    out = []
    for j in range(q):
        time, c = int(t[3 + 2 * j]), int(t[4 + 2 * j])
        tokens = min(C, tokens + (time - last) * r)   # refill lazily, capped at C
        last = time
        if tokens >= c:
            tokens -= c
            out.append('true')
        else:
            out.append('false')
    print('\n'.join(out))


main()
