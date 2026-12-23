import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, x = int(data[0]), int(data[1])
    seen, pairs = {}, 0
    for a in map(int, data[2:2 + n]):
        pairs += seen.get(a ^ x, 0)
        seen[a] = seen.get(a, 0) + 1
    print(pairs)


main()
