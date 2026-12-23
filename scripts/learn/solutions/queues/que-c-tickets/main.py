import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    t = list(map(int, data[2:2 + n]))
    total = 0
    for i, x in enumerate(t):
        total += min(x, t[k]) if i <= k else min(x, t[k] - 1)   # behind k: one round fewer
    print(total)


main()
