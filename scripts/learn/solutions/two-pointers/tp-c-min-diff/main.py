import sys


def main():
    L = sys.stdin.read().split('\n')
    A = sorted(map(int, L[1].split()))
    B = sorted(map(int, L[2].split()))
    n, m = len(A), len(B)
    i = j = 0
    best = None
    while i < n and j < m:
        d = abs(A[i] - B[j])
        if best is None or d < best:
            best = d
        if A[i] < B[j]:
            i += 1
        else:
            j += 1
    print(best)


main()
