import sys

v = list(map(int, sys.stdin.buffer.read().split()))
a = v[1:1 + v[0]]
lead, best = [], None                      # best = maximum of everything to the right
for x in reversed(a):
    if best is None or x > best:
        lead.append(x)
        best = x
print(' '.join(map(str, reversed(lead))))  # back to original order
