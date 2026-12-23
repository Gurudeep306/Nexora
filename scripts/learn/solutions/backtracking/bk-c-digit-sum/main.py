import sys

n, S = map(int, sys.stdin.read().split())
path = []
out = []


def go(left):
    if len(path) == n:
        if left == 0:
            out.append(''.join(path))
        return
    for d in range(1 if not path else 0, 10):
        if d > left:                              # overshoots
            break
        if left - d > 9 * (n - len(path) - 1):    # the rest cannot catch up
            continue
        path.append(str(d))
        go(left - d)
        path.pop()


go(S)
print(len(out) if not out else f"{len(out)}\n" + '\n'.join(out))
