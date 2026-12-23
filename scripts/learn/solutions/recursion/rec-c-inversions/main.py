import sys


def count(a):
    """Returns (sorted a, number of inversions)."""
    if len(a) <= 1:
        return a, 0
    mid = len(a) // 2
    left, x = count(a[:mid])
    right, y = count(a[mid:])
    out, i, j, c = [], 0, 0, x + y
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            c += len(left) - i            # right[j] jumps over every waiting left element
            out.append(right[j]); j += 1
    out.extend(left[i:])
    out.extend(right[j:])
    return out, c


data = sys.stdin.buffer.read().split()
n = int(data[0])
print(count(list(map(int, data[1:1 + n])))[1])
