import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, k = v[0], v[1]
seen = [0] * k
seen[0] = 1                        # the empty prefix
p = ans = 0
for x in v[2:2 + n]:
    p = (p + x) % k                # Python's % is never negative for k > 0
    ans += seen[p]                 # earlier prefixes with the same remainder
    seen[p] += 1
print(ans)
