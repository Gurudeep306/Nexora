import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    iv = sorted((int(v[1 + 2 * i]), int(v[2 + 2 * i])) for i in range(n))
    best = 0
    cs, ce = iv[0]
    for s, e in iv[1:]:
        if s <= ce:
            ce = max(ce, e)
        else:
            best = max(best, ce - cs)
            cs, ce = s, e
    print(max(best, ce - cs))


main()
