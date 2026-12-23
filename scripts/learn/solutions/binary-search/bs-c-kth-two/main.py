import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    A = list(map(int, v[1:1 + n]))
    m = int(v[1 + n])
    B = list(map(int, v[2 + n:2 + n + m]))
    q = int(v[2 + n + m])
    ks = v[3 + n + m:3 + n + m + q]
    if len(A) > len(B):
        A, B = B, A
    a, b = len(A), len(B)
    NEG, POS = -10**19, 10**19
    out = []
    for s in ks:
        k = int(s)
        lo, hi = max(0, k - b), min(k, a)
        while True:
            i = (lo + hi) // 2
            j = k - i
            aL = A[i - 1] if i else NEG
            aR = A[i] if i < a else POS
            bL = B[j - 1] if j else NEG
            bR = B[j] if j < b else POS
            if aL > bR:
                hi = i - 1
            elif bL > aR:
                lo = i + 1
            else:
                out.append(aL if aL > bL else bL)
                break
    sys.stdout.write('\n'.join(map(str, out)) + '\n')


main()
