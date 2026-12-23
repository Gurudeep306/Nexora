import sys


def main():
    s = sys.stdin.readline().rstrip('\r\n')
    lo, hi = 0, len(s) - 1
    while lo < hi:
        if not s[lo].isalnum():
            lo += 1
        elif not s[hi].isalnum():
            hi -= 1
        elif s[lo].lower() != s[hi].lower():
            print('NO')
            return
        else:
            lo, hi = lo + 1, hi - 1
    print('YES')


main()
