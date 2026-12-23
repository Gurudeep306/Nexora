import sys


def main():
    data = sys.stdin.read().split()
    a, b = data[1], data[2]
    n = len(a)
    pi = [0] * n
    for i in range(1, n):
        j = pi[i - 1]
        while j and b[i] != b[j]:
            j = pi[j - 1]
        if b[i] == b[j]:
            j += 1
        pi[i] = j
    j = 0
    for i in range(2 * n - 1):          # text = a + a, read without building it
        ch = a[i % n]
        while j and ch != b[j]:
            j = pi[j - 1]
        if ch == b[j]:
            j += 1
        if j == n:                      # b ends at i, so it starts at i - n + 1 < n
            print(i - n + 1)
            return
    print(-1)


main()
