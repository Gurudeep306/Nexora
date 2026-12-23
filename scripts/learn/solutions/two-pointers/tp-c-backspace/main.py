import sys


def next_live(s, p):
    skip = 0
    while p >= 0:
        if s[p] == '#':
            skip += 1
        elif skip:
            skip -= 1
        else:
            break
        p -= 1
    return p


def main():
    a, b = sys.stdin.read().split()[:2]
    i, j = len(a) - 1, len(b) - 1
    while True:
        i, j = next_live(a, i), next_live(b, j)
        if i < 0 or j < 0:
            print('YES' if i < 0 and j < 0 else 'NO')
            return
        if a[i] != b[j]:
            print('NO')
            return
        i, j = i - 1, j - 1


main()
