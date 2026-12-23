import sys


def main():
    L = sys.stdin.read().split('\n')
    n, m, p = map(int, L[0].split())
    A = list(map(int, L[1].split()))
    B = list(map(int, L[2].split()))
    C = list(map(int, L[3].split()))
    i = j = k = 0
    out = []
    while i < n and j < m and k < p:
        if A[i] == B[j] == C[k]:
            v = A[i]
            out.append(v)
            while i < n and A[i] == v:
                i += 1
            while j < m and B[j] == v:
                j += 1
            while k < p and C[k] == v:
                k += 1
        else:
            lo = min(A[i], B[j], C[k])
            if A[i] == lo:
                i += 1
            if B[j] == lo:
                j += 1
            if C[k] == lo:
                k += 1
    print(len(out))
    if out:
        print(' '.join(map(str, out)))


main()
