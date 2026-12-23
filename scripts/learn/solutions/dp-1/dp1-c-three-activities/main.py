import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
s = h = r = 0                          # best ending with swim, hike, read
for d in range(n):
    a, b, c = v[1 + 3 * d:4 + 3 * d]
    s, h, r = a + max(h, r), b + max(s, r), c + max(s, h)   # never the same twice
print(max(s, h, r))
