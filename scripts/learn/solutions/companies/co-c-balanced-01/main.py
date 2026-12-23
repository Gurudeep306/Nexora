import sys

v = sys.stdin.buffer.read().split()
n = int(v[0])
first = {0: -1}                    # sum 0 before the array starts
p = best = 0
for i, x in enumerate(v[1:1 + n]):
    p += 1 if x == b'1' else -1
    if p in first:
        best = max(best, i - first[p])
    else:
        first[p] = i               # keep only the earliest position
print(best)
