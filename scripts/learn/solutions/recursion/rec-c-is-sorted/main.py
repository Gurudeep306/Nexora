import sys
sys.setrecursionlimit(5000)
data = sys.stdin.read().split()
n = int(data[0])
a = list(map(int, data[1:1 + n]))


def is_sorted(i):
    if i >= n - 1:
        return True                       # 0 or 1 elements left
    return a[i] <= a[i + 1] and is_sorted(i + 1)


print('YES' if is_sorted(0) else 'NO')
