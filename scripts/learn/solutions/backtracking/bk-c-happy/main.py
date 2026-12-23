import sys

n, k = map(int, sys.stdin.read().split())
path = []
seen = 0


def go():
    global seen
    if len(path) == n:
        seen += 1
        return seen == k
    for ch in 'abc':
        if path and path[-1] == ch:     # neighbours must differ
            continue
        path.append(ch)
        if go():                        # stop at the k-th
            return True
        path.pop()
    return False


print(''.join(path) if go() else -1)
