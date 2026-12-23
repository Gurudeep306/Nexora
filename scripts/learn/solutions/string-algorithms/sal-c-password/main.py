import sys


def main():
    s = sys.stdin.read().split()[0]
    n = len(s)
    z = [0] * n
    l = r = 0
    for i in range(1, n):
        if i < r:
            z[i] = min(r - i, z[i - l])
        while i + z[i] < n and s[z[i]] == s[i + z[i]]:
            z[i] += 1
        if i + z[i] > r:
            l, r = i, i + z[i]
    mid = 0                             # longest prefix seen strictly inside
    for j in range(1, n):
        mid = max(mid, min(z[j], n - 1 - j))
    for i in range(1, n):               # longest prefix-suffix first
        if i + z[i] == n and z[i] <= mid:
            print(s[:z[i]])
            return
    print('NONE')


main()
