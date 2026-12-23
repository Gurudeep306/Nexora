n, k = map(int, input().split())
out = []
cur = []


def go(start):
    if len(cur) == k:
        out.append(' '.join(map(str, cur)))
        return
    for x in range(start, n + 1):
        if n - x + 1 < k - len(cur):
            break                      # not enough numbers left
        cur.append(x)
        go(x + 1)
        cur.pop()


go(1)
print('\n'.join(out))
