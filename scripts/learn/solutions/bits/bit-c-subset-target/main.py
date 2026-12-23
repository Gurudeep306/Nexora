import sys

data = list(map(int, sys.stdin.read().split()))
n, S, a = data[0], data[1], data[2:2 + data[0]]
sums = [0] * (1 << n)
cnt = 1 if S == 0 else 0                    # the empty subset
for mask in range(1, 1 << n):
    low = (mask & -mask).bit_length() - 1   # index of the lowest set bit
    sums[mask] = sums[mask & (mask - 1)] + a[low]
    if sums[mask] == S:
        cnt += 1
print(cnt)
