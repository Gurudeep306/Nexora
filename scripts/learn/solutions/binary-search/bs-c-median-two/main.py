import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    A = list(map(int, v[1:1 + n]))
    m = int(v[1 + n])
    B = list(map(int, v[2 + n:2 + n + m]))
    if len(A) > len(B):
        A, B = B, A
    a, b = len(A), len(B)
    half, lo, hi = (a + b + 1) // 2, 0, a
    NEG, POS = -10**19, 10**19
    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i
        aL = A[i - 1] if i else NEG
        aR = A[i] if i < a else POS
        bL = B[j - 1] if j else NEG
        bR = B[j] if j < b else POS
        if aL > bR:
            hi = i - 1
        elif bL > aR:
            lo = i + 1
        else:
            t = 2 * max(aL, bL) if (a + b) % 2 else max(aL, bL) + min(aR, bR)
            break
    if t % 2 == 0:
        print(t // 2)
    else:
        print(('-' if t < 0 else '') + str(abs(t) // 2) + '.5')


main()
