import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    seen, pairs = {}, 0
    for a in map(int, data[2:2 + n]):
        r = a % k
        pairs += seen.get((k - r) % k, 0)
        seen[r] = seen.get(r, 0) + 1
    print(pairs)


main()
