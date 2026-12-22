import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    cnt = [0] * m
    for k in data[2:2 + n]:
        cnt[int(k) % m] += 1          # Python's % is already the true remainder
    print(' '.join(map(str, cnt)))


main()
