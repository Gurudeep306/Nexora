import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
a = v[1:n + 2]
slow, fast = a[0], a[a[0]]
while slow != fast:                # phase 1: meet inside the cycle
    slow, fast = a[slow], a[a[fast]]
slow = 0                           # phase 2: restart at position 0
while slow != fast:                # meet at the cycle's entrance
    slow, fast = a[slow], a[fast]
print(slow)
