import sys


def main():
    data = sys.stdin.read().split()
    k, s = int(data[0]), data[1]
    vow = set('aeiou')
    c = sum(1 for ch in s[:k] if ch in vow)
    best = c
    for r in range(k, len(s)):
        c += (s[r] in vow) - (s[r - k] in vow)
        if c > best:
            best = c
    print(best)


main()
