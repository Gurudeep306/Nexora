import sys

def main():
    data = sys.stdin.buffer.read().split()
    n, X = int(data[0]), int(data[1])
    w = [int(x) for x in data[2:2 + n]]
    FULL = 1 << n
    best = [None] * FULL                        # (trips, last load)
    best[0] = (1, 0)
    for S in range(1, FULL):
        b = (n + 1, 0)
        x = S
        while x:
            low = x & -x
            wi = w[low.bit_length() - 1]
            r, load = best[S ^ low]
            cand = (r, load + wi) if load + wi <= X else (r + 1, wi)
            if cand < b:
                b = cand
            x ^= low
        best[S] = b
    print(best[FULL - 1][0])

main()
