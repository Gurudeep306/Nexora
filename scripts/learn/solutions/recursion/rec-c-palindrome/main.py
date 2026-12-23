import sys
sys.setrecursionlimit(5000)
s = input().strip()


def pal(i, j):
    if i >= j:
        return True              # 0 or 1 letters
    if s[i] != s[j]:
        return False             # the ends differ
    return pal(i + 1, j - 1)     # the middle decides


print('YES' if pal(0, len(s) - 1) else 'NO')
