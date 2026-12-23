import sys


def main():
    s = sys.stdin.read().split()[0]
    t = '#' + '#'.join(s) + '#'
    m = len(t)
    d = [0] * m
    l, r = 0, -1
    best, bi = 0, 0
    for i in range(m):
        k = 0 if i > r else min(d[l + r - i], r - i)   # start from the mirror
        while i - k - 1 >= 0 and i + k + 1 < m and t[i - k - 1] == t[i + k + 1]:
            k += 1
        d[i] = k
        if i + k > r:
            l, r = i - k, i + k
        if k > best:                    # strictly longer: keeps the leftmost
            best, bi = k, i
    start = (bi - best) // 2
    print(s[start:start + best])


main()
