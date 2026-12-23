import sys
sys.setrecursionlimit(5000)

data = sys.stdin.read().split()
n = int(data[0])
a = list(map(int, data[1:1 + n]))


def total(i):
    if i == n:
        return 0                # the empty suffix
    return a[i] + total(i + 1)  # trust the rest


print(total(0))
