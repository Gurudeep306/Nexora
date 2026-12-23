import sys


def main():
    s = sys.stdin.readline().strip()
    n = len(s)
    kinds = len(set(s))
    cnt = [0] * 26
    have = l = 0
    best = n
    for r in range(n):
        c = ord(s[r]) - 97
        if cnt[c] == 0:
            have += 1
        cnt[c] += 1
        while have == kinds:
            if r - l + 1 < best:
                best = r - l + 1
            d = ord(s[l]) - 97
            cnt[d] -= 1
            if cnt[d] == 0:
                have -= 1
            l += 1
    print(best)


main()
