import sys


def main():
    s = sys.stdin.readline().strip()
    last = {}
    l = best = 0
    for r, ch in enumerate(s):
        j = last.get(ch, -1)
        if j >= l:
            l = j + 1
        last[ch] = r
        if r - l + 1 > best:
            best = r - l + 1
    print(best)


main()
