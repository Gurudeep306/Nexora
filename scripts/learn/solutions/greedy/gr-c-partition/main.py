import sys

s = sys.stdin.readline().strip()
last = {c: i for i, c in enumerate(s)}
out = []
start = end = 0
for i, c in enumerate(s):
    end = max(end, last[c])    # this piece must reach here
    if i == end:
        out.append(end - start + 1)
        start = i + 1
print(len(out))
print(' '.join(map(str, out)))
