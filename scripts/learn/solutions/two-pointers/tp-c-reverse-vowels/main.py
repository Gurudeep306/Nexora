import sys

VOW = set('aeiouAEIOU')


def main():
    s = list(sys.stdin.readline().strip())
    lo, hi = 0, len(s) - 1
    while lo < hi:
        if s[lo] not in VOW:
            lo += 1
        elif s[hi] not in VOW:
            hi -= 1
        else:
            s[lo], s[hi] = s[hi], s[lo]
            lo, hi = lo + 1, hi - 1
    print(''.join(s))


main()
