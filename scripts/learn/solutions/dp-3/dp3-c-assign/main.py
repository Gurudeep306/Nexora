import sys

def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    c = [[int(data[1 + i * n + j]) for j in range(n)] for i in range(n)]
    FULL = 1 << n
    best = [0] * FULL
    for S in range(1, FULL):
        cp = c[bin(S).count('1') - 1]           # the person who chose last
        b = None
        x = S
        while x:
            low = x & -x                        # try each job of S as theirs
            v = best[S ^ low] + cp[low.bit_length() - 1]
            if b is None or v < b:
                b = v
            x ^= low
        best[S] = b
    print(best[FULL - 1])

main()
