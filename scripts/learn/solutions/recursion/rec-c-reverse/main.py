import sys
sys.setrecursionlimit(5000)


def rev(s, i, j):
    if i >= j:
        return                    # 0 or 1 letters left
    s[i], s[j] = s[j], s[i]
    rev(s, i + 1, j - 1)          # the middle


s = list(input().strip())
rev(s, 0, len(s) - 1)
print(''.join(s))
