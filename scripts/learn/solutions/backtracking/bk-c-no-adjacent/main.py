import sys

n = int(sys.stdin.readline())
path = []
out = []


def go():
    if len(path) == n:
        out.append(''.join(path))
        return
    path.append('0'); go(); path.pop()
    if not path or path[-1] == '0':      # a 1 may not follow a 1
        path.append('1'); go(); path.pop()


go()
print(len(out))
print('\n'.join(out))
