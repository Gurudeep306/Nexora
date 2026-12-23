import sys


def is_pal(s, i, j):
    while i < j:
        if s[i] != s[j]:
            return False
        i, j = i + 1, j - 1
    return True


def main():
    s = sys.stdin.readline().strip()
    lo, hi = 0, len(s) - 1
    while lo < hi:
        if s[lo] != s[hi]:
            print('YES' if is_pal(s, lo + 1, hi) or is_pal(s, lo, hi - 1) else 'NO')
            return
        lo, hi = lo + 1, hi - 1
    print('YES')


main()
