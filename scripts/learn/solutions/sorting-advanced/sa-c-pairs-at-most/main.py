import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, K = v[0], v[1]
    a = sorted(v[2:2 + n])
    i, j, cnt = 0, n - 1, 0
    while i < j:
        if a[i] + a[j] <= K:
            cnt += j - i
            i += 1
        else:
            j -= 1
    print(cnt)


main()
