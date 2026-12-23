import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
a = v[1:1 + n]
out = [0] * n
lo, hi = 0, n - 1
for k in range(n - 1, -1, -1):     # fill from the back
    if abs(a[lo]) > abs(a[hi]):
        out[k] = a[lo] * a[lo]
        lo += 1
    else:
        out[k] = a[hi] * a[hi]     # the bigger end square goes last
        hi -= 1
print(' '.join(map(str, out)))
