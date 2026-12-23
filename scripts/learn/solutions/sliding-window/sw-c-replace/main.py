import sys


def main():
    data = sys.stdin.read().split()
    k, s = int(data[0]), data[1]
    cnt = [0] * 26
    l = best = maxc = 0
    for r, ch in enumerate(s):
        c = ord(ch) - 65
        cnt[c] += 1
        if cnt[c] > maxc:
            maxc = cnt[c]                   # the largest count ever seen (never lowered)
        while r - l + 1 - maxc > k:
            cnt[ord(s[l]) - 65] -= 1
            l += 1
        if r - l + 1 > best:
            best = r - l + 1
    print(best)


main()
