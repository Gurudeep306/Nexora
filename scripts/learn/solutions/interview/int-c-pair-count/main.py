import sys


def main():
    v = sys.stdin.read().split()
    n, t = int(v[0]), int(v[1])
    a = sorted(map(int, v[2:2 + n]))
    i, j, cnt = 0, n - 1, 0
    while i < j:
        if a[i] + a[j] <= t:
            cnt += j - i      # a[i] fits with all of a[i+1..j]
            i += 1
        else:
            j -= 1            # a[j] fits with nobody left
    print(cnt)


main()
