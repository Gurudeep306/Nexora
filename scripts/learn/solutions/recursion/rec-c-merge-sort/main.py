import sys


def msort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left, right = msort(a[:mid]), msort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    out.extend(left[i:])
    out.extend(right[j:])
    return out


data = sys.stdin.buffer.read().split()
n = int(data[0])
print(' '.join(map(str, msort(list(map(int, data[1:1 + n]))))))
