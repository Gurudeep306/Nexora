import sys


def main():
    L = sys.stdin.read().split('\n')
    n, m = map(int, L[0].split())
    A = list(map(int, L[1].split()))
    B = list(map(int, L[2].split()))
    i = j = 0
    out = []
    while i < n and j < m:
        if A[i] < B[j]:
            i += 1
        elif A[i] > B[j]:
            j += 1
        else:
            out.append(A[i])
            i += 1
            j += 1
    print(len(out))
    if out:
        print(' '.join(map(str, out)))


main()
