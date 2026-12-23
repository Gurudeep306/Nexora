import sys


def rev(c, i, j):
    while i < j:
        c[i], c[j] = c[j], c[i]
        i, j = i + 1, j - 1


def main():
    c = list(sys.stdin.readline().strip())
    n = len(c)
    rev(c, 0, n - 1)
    i = 0
    while i < n:
        j = i
        while j < n and c[j] != ' ':
            j += 1
        rev(c, i, j - 1)
        i = j + 1
    print(''.join(c))


main()
