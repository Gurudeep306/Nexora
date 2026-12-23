import sys

n = int(sys.stdin.readline())
path = []
out = []


def go():
    if len(path) == n:
        out.append(''.join(path))
        return
    for bit in '01':
        path.append(bit)       # choose
        go()                   # explore
        path.pop()             # un-choose


go()
print('\n'.join(out))
