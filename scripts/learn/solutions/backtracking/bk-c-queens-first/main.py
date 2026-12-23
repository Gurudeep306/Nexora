import sys

n = int(sys.stdin.readline())
q = [0] * n
col = [False] * n
d1 = [False] * (2 * n)
d2 = [False] * (2 * n)


def go(r):
    if r == n:
        return True
    for c in range(n):
        if col[c] or d1[r + c] or d2[r - c + n - 1]:    # attacked
            continue
        col[c] = d1[r + c] = d2[r - c + n - 1] = True
        q[r] = c
        if go(r + 1):                                  # first board wins
            return True
        col[c] = d1[r + c] = d2[r - c + n - 1] = False
    return False


print(' '.join(str(c + 1) for c in q) if go(0) else -1)
