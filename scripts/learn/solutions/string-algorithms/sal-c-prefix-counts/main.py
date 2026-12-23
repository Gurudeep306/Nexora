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
    cnt = [0] * (n + 1)
    for v in pi:
        cnt[v] += 1
    for L in range(n, 0, -1):           # push counts down each border chain
        cnt[pi[L - 1]] += cnt[L]
    sys.stdout.write(' '.join(str(cnt[L] + 1) for L in range(1, n + 1)) + '\n')


main()
