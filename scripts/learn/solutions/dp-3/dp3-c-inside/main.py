import sys

def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = [int(x) for x in v[1:1 + n]]
    B = 16
    F = [0] * (1 << B)
    for x in a:
        F[x] += 1
    for b in range(B):                          # let bit b go: add the masks without it
        bit = 1 << b
        # masks with bit b come in blocks of length bit, each after a block without it
        for start in range(0, 1 << B, bit << 1):
            for S in range(start + bit, start + (bit << 1)):
                F[S] += F[S ^ bit]
    print(' '.join(str(F[x]) for x in a))

main()
