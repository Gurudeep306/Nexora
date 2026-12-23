import sys
sys.setrecursionlimit(6000)
s = input().strip()
out = []


def go(i):
    if i == len(s):
        return
    if i == 0 or s[i] != s[i - 1]:
        out.append(s[i])          # first letter of its run
    go(i + 1)


go(0)
print(''.join(out))
