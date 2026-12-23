import sys

lines = sys.stdin.read().split('\n')
a = list(map(int, lines[1].split()))
b = list(map(int, lines[3].split()))
out, i, j = [], 0, 0
while i < len(a) and j < len(b):
    if a[i] == b[j]:
        out.append(a[i])           # one copy from each
        i += 1
        j += 1
    elif a[i] < b[j]:
        i += 1                     # a[i] has no partner left in b
    else:
        j += 1
print(' '.join(map(str, out)) if out else 'NONE')
