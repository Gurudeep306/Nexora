import sys

def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    c = [[int(data[1 + i * n + j]) for j in range(n)] for i in range(n)]
    FULL = 1 << n
    best = [0] * FULL
    for S in range(1, FULL):
        if bin(S).count('1') & 1:
            continue
        low = S & -S                            # the lowest student needs a partner
        ci = c[low.bit_length() - 1]
        rest = S ^ low
        b = None
        x = rest
        while x:
            lj = x & -x
            v = best[rest ^ lj] + ci[lj.bit_length() - 1]
            if b is None or v < b:
                b = v
            x ^= lj
        best[S] = b
    print(best[FULL - 1])

main()
