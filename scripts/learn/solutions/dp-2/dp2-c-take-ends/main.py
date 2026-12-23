import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, a = v[0], v[1:1 + v[0]]
diff = a[:]                                    # rows of length 1
for length in range(2, n + 1):
    for i in range(n - length + 1):
        j = i + length - 1
        # diff[i]: row i..j-1, diff[i + 1]: row i+1..j
        left, right = a[i] - diff[i + 1], a[j] - diff[i]
        diff[i] = left if left > right else right   # take left / take right
print((sum(a) + diff[0]) // 2)
