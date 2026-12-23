import sys


def main():
    data = sys.stdin.read().split()
    k, s = int(data[0]), data[1]
    cnt = [0] * 26
    distinct = l = 0
    best = -1
    for r, ch in enumerate(s):
        c = ord(ch) - 97
        if cnt[c] == 0:
            distinct += 1
        cnt[c] += 1
        while distinct > k:
            d = ord(s[l]) - 97
            cnt[d] -= 1
            if cnt[d] == 0:
                distinct -= 1
            l += 1
        if distinct == k and r - l + 1 > best:
            best = r - l + 1
    print(best)


main()
