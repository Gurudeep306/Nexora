import sys


def suffix_array(s):
    """Prefix doubling: sort by (rank of the first k letters, rank of the next k)."""
    n = len(s)
    rank = list(s)                      # bytes: letter codes
    sa = list(range(n))
    k = 1
    while True:
        key = [rank[i] * (n + 300) + (rank[i + k] + 1 if i + k < n else 0) for i in range(n)]
        sa.sort(key=key.__getitem__)
        new = [0] * n
        for a in range(1, n):
            new[sa[a]] = new[sa[a - 1]] + (key[sa[a - 1]] != key[sa[a]])
        rank = new
        if rank[sa[-1]] == n - 1:       # every rank differs: done
            return sa
        k *= 2


def lcp_array(s, sa):
    """Kasai: lcp[r] = common prefix of the suffixes at sorted positions r-1 and r."""
    n = len(s)
    rank = [0] * n
    for r, i in enumerate(sa):
        rank[i] = r
    lcp = [0] * n
    h = 0
    for i in range(n):
        if rank[i] == 0:
            h = 0
            continue
        j = sa[rank[i] - 1]
        while i + h < n and j + h < n and s[i + h] == s[j + h]:
            h += 1
        lcp[rank[i]] = h
        if h:
            h -= 1
    return lcp


def main():
    data = sys.stdin.buffer.read().split()
    s = data[0]
    a, b = data[0], data[1]
    s = a + b'{' + b                    # '{' sorts after every letter and occurs once
    n = len(a)
    sa = suffix_array(s)
    lcp = lcp_array(s, sa)
    best = 0
    for r in range(1, len(s)):
        if (sa[r] < n) != (sa[r - 1] < n):   # neighbours from different strings
            best = max(best, lcp[r])
    print(best)


main()
