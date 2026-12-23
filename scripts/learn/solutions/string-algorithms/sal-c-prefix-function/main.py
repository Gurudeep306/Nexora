import sys


def main():
    s = sys.stdin.read().split()[0]
    n = len(s)
    pi = [0] * n
    for i in range(1, n):
        j = pi[i - 1]
        while j and s[i] != s[j]:
            j = pi[j - 1]               # next shorter border
        if s[i] == s[j]:
            j += 1
        pi[i] = j
    sys.stdout.write(' '.join(map(str, pi)) + '\n')


main()
