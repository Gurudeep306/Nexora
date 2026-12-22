import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    cur = best = int(data[1])  # a run must be non-empty
    for k in range(2, 1 + n):
        x = int(data[k])
        cur = x if x > cur + x else cur + x   # extend, or start again here
        if cur > best:
            best = cur
    print(best)


main()
