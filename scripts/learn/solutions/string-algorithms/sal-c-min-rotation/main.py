import sys


def main():
    s = sys.stdin.read().split()[0]
    n = len(s)
    i, j, k = 0, 1, 0                   # two candidate starts, k letters agree
    while i < n and j < n and k < n:
        a, b = s[(i + k) % n], s[(j + k) % n]
        if a == b:
            k += 1
            continue
        if a > b:
            i += k + 1                  # i .. i+k all lose
        else:
            j += k + 1
        if i == j:
            j += 1
        k = 0
    st = min(i, j)
    sys.stdout.write(s[st:] + s[:st] + '\n')


main()
