import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, t = v[0], v[1]
a = v[2:2 + n]
lo, hi, ans = 0, n - 1, '-1'
while lo < hi:
    s = a[lo] + a[hi]
    if s == t:
        ans = f'{lo} {hi}'
        break
    if s < t:
        lo += 1                    # a[lo] is too small for every partner left
    else:
        hi -= 1                    # a[hi] is too big for every partner left
print(ans)
