import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    length = [0] * m
    for k in set(map(int, data[2:2 + n])):
        length[k % m] += 1
    print(max(length), length.count(0))


main()
