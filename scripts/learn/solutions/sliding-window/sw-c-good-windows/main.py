import sys


def main():
    data = sys.stdin.read().split()
    k, s = int(data[0]), data[1]
    cnt = [0] * 26
    distinct = good = 0
    for r, ch in enumerate(s):
        c = ord(ch) - 97
        if cnt[c] == 0:
            distinct += 1
        cnt[c] += 1
        if r >= k:
            d = ord(s[r - k]) - 97
            cnt[d] -= 1
            if cnt[d] == 0:
                distinct -= 1
        if r >= k - 1 and distinct == k:
            good += 1
    print(good)


main()
