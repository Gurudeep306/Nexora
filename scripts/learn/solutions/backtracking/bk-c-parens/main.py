import sys

n = int(sys.stdin.readline())
path = []
out = []


def go(op, cl):
    if len(path) == 2 * n:
        out.append(''.join(path))
        return
    if op < n:
        path.append('('); go(op + 1, cl); path.pop()
    if cl < op:                                  # something to close
        path.append(')'); go(op, cl + 1); path.pop()


go(0, 0)
print(len(out))
print('\n'.join(out))
