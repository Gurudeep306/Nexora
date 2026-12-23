import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    if n == 1:
        return 0
    jumps = end = far = 0          # [.., end] is reachable in `jumps` jumps
    for i in range(n - 1):
        far = max(far, i + a[i])   # reachable with one more jump
        if i == end:               # this level is used up
            if far <= i:
                return -1
            jumps += 1
            end = far
            if end >= n - 1:
                break
    return jumps


print(main())
