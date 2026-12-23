import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, t = int(data[0]), int(data[1])
    first = {}
    bal = best = 0
    for j in range(n):
        bal += 1 if int(data[2 + j]) > t else -1
        if bal > 0:
            best = j + 1
        elif bal - 1 in first:
            best = max(best, j - first[bal - 1])
        first.setdefault(bal, j)
    print(best)


main()
