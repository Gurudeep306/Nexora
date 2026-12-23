import sys

def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = [int(x) for x in v[1:1 + n]]
    B = 16
    FULL = (1 << B) - 1
    W = [-1] * (1 << B)
    for x in a:
        W[x] = x
    for b in range(B):                          # W[S] = the largest value inside S
        bit = 1 << b
        for start in range(0, 1 << B, bit << 1):
            for S in range(start + bit, start + (bit << 1)):
                y = W[S ^ bit]
                if y > W[S]:
                    W[S] = y
    print(' '.join(str(W[FULL ^ x]) for x in a))

main()
