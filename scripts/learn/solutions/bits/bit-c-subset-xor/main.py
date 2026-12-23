import sys

data = list(map(int, sys.stdin.read().split()))
a = data[1:1 + data[0]]
xs = [0]
for v in a:
    xs += [x ^ v for x in xs]   # every old subset, with and without v
print(max(xs))
