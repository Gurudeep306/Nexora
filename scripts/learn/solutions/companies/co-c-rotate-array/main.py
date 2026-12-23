import sys

v = sys.stdin.read().split()
n, k = int(v[0]), int(v[1]) % int(v[0])   # n rotations change nothing
a = v[2:2 + n]
print(' '.join(a[n - k:] + a[:n - k]))     # the last k values move to the front
