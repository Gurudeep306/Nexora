import sys


def main():
    s = sys.stdin.read().split()[0]
    n = len(s)
    pi = [0] * n
    for i in range(1, n):
        j = pi[i - 1]
        while j and s[i] != s[j]:
            j = pi[j - 1]
        if s[i] == s[j]:
            j += 1
        pi[i] = j
    out, b = [], pi[-1]
    while b:                            # border b gives period n - b
        out.append(n - b)
        b = pi[b - 1]
    out.append(n)
    print(' '.join(map(str, out)))


main()
