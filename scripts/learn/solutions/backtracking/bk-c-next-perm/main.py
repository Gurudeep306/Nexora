import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
a = v[1:1 + n]
i = n - 2
while i >= 0 and a[i] >= a[i + 1]:   # skip the decreasing tail
    i -= 1
if i >= 0:
    j = n - 1
    while a[j] <= a[i]:              # smallest bigger value in the tail
        j -= 1
    a[i], a[j] = a[j], a[i]
a[i + 1:] = a[i + 1:][::-1]          # smallest arrangement of the tail
print(' '.join(map(str, a)))
