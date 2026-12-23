import sys
sys.setrecursionlimit(6000)
s = input().strip()
out = []


def go(i):
    if i >= len(s):
        return
    if s.startswith('pi', i):
        out.append('3.14')
        go(i + 2)
    else:
        out.append(s[i])
        go(i + 1)


go(0)
print(''.join(out))
