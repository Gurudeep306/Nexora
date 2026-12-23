import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    R, C = v[0], v[1]
    M = [v[2 + i * C:2 + (i + 1) * C] for i in range(R)]
    best = None
    for top in range(R):
        col = [0] * C
        for bot in range(top, R):
            row = M[bot]
            run = None
            for j in range(C):
                col[j] += row[j]
                c = col[j]
                run = c if run is None or run < 0 else run + c
                if best is None or run > best:
                    best = run
    print(best)


main()
