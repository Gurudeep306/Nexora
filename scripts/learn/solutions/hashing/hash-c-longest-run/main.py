import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    S = set(map(int, data[1:1 + n]))
    best = 0
    for x in S:
        if x - 1 in S:
            continue
        L = 1
        while x + L in S:
            L += 1
        best = max(best, L)
    print(best)


main()
