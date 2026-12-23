import sys

v = list(map(int, sys.stdin.buffer.read().split()))
a = v[1:1 + v[0]]
i = len(a) - 2
while i >= 0 and a[i] >= a[i + 1]:     # the decreasing tail starts at i+1
    i -= 1
if i >= 0:
    j = len(a) - 1
    while a[j] <= a[i]:                # the smallest larger value in the tail
        j -= 1
    a[i], a[j] = a[j], a[i]
a[i + 1:] = a[i + 1:][::-1]            # the tail's smallest arrangement
print(' '.join(map(str, a)))
