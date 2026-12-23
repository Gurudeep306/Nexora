import sys

v = list(map(int, sys.stdin.buffer.read().split()))
d = sorted(v[1:1 + v[0]])      # shortest first
wait = clock = 0
for x in d:
    wait += clock
    clock += x
print(wait)
