import sys


def main():
    s, t = sys.stdin.read().split()[:2]
    i = 0
    for c in t:
        if i < len(s) and s[i] == c:
            i += 1
    print('YES' if i == len(s) else 'NO')


main()
