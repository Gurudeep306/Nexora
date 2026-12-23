import sys


def main():
    L = sys.stdin.read().split('\n')
    n, m = map(int, L[0].split())
    A = list(map(int, L[1].split()))
    B = list(map(int, L[2].split()))
    need = (n + m + 1) // 2
    i = j = 0
    v = 0
    for _ in range(need):
        if j == m or (i < n and A[i] <= B[j]):
            v = A[i]
            i += 1
        else:
            v = B[j]
            j += 1
    print(v)


main()
