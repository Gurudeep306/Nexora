import sys


def main():
    s = sys.stdin.buffer.read().split()[0]
    n = len(s)
    t = b'#' + b'#'.join(s[i:i + 1] for i in range(n)) + b'#'
    m = len(t)
    d = [0] * m                     # d[i]: length in s of the longest palindrome centred at t[i]
    l, r = 0, -1
    for i in range(m):
        k = 0 if i > r else min(d[l + r - i], r - i)
        while i - k - 1 >= 0 and i + k + 1 < m and t[i - k - 1] == t[i + k + 1]:
            k += 1
        d[i] = k
        if i + k > r:
            l, r = i - k, i + k
    # The prefix s[0..L-1] is centred at t[L]; it is a palindrome when that radius reaches it.
    print(sum(1 for L in range(1, n + 1) if d[L] >= L))


main()
