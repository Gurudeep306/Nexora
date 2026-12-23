import sys

KEYS = {'2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz'}
d = sys.stdin.readline().strip()
path = []
out = []


def go(i):
    if i == len(d):
        out.append(''.join(path))
        return
    for ch in KEYS[d[i]]:          # one letter per digit
        path.append(ch)
        go(i + 1)
        path.pop()


go(0)
print(len(out))
print('\n'.join(out))
