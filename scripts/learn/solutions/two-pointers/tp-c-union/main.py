import sys


def main():
    L = sys.stdin.read().split('\n')
    n, m = map(int, L[0].split())
    A = list(map(int, L[1].split()))
    B = list(map(int, L[2].split()))
    i = j = 0
    out = []
    while i < n or j < m:
        if j == m or (i < n and A[i] <= B[j]):
            v = A[i]
            i += 1
        else:
            v = B[j]
            j += 1
        if not out or out[-1] != v:
            out.append(v)
    print(len(out))
    print(' '.join(map(str, out)))


main()
