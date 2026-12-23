import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    last = {}  # value -> latest index
    for j in range(n):
        x = data[2 + j]
        if x in last and j - last[x] <= k:
            print("YES")
            return
        last[x] = j
    print("NO")


main()
