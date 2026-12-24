import sys
from bisect import bisect_left


def main():
    data = sys.stdin.buffer.read().split()
    q = int(data[0])
    starts, ends, out = [], [], []  # accepted bookings, sorted by start
    for i in range(q):
        s, e = int(data[1 + 2 * i]), int(data[2 + 2 * i])
        j = bisect_left(starts, s)  # first booking starting at or after s
        ok = (j == len(starts) or starts[j] >= e) and (j == 0 or ends[j - 1] <= s)
        if ok:
            starts.insert(j, s)
            ends.insert(j, e)
        out.append('YES' if ok else 'NO')
    print('\n'.join(out))


main()
