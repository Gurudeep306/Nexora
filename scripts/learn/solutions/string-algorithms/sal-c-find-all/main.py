import sys


def prefix_function(s):
    pi = [0] * len(s)
    for i in range(1, len(s)):
        j = pi[i - 1]
        while j and s[i] != s[j]:
            j = pi[j - 1]
        if s[i] == s[j]:
            j += 1
        pi[i] = j
    return pi


def main():
    data = sys.stdin.read().split()
    t, p = data[0], data[1]
    m = len(p)
    pi = prefix_function(p)
    out, j = [], 0
    for i, ch in enumerate(t):
        while j and ch != p[j]:
            j = pi[j - 1]
        if ch == p[j]:
            j += 1
        if j == m:                      # a full match ends at i
            out.append(i - m + 1)
            j = pi[j - 1]               # keep the border: overlapping matches
    sys.stdout.write(f"{len(out)}\n{' '.join(map(str, out))}\n")


main()
