import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k, t = int(data[0]), int(data[1]), int(data[2])
    a = [int(x) for x in data[3:3 + n]]
    w = t + 1  # bucket width: two values in one bucket are always close
    bucket = {}
    for i, x in enumerate(a):
        b = x // w  # floor division, also for negative x
        if b in bucket:
            print('YES')
            return
        for nb in (b - 1, b + 1):
            if nb in bucket and abs(bucket[nb] - x) <= t:
                print('YES')
                return
        bucket[b] = x
        if i >= k:
            del bucket[a[i - k] // w]
    print('NO')


main()
