import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = list(map(int, data[1:1 + n]))
    rank = {v: i + 1 for i, v in enumerate(sorted(set(a)))}   # coordinate compression
    m = len(rank)
    fw = [0] * (m + 1)
    inv = 0
    for j, v in enumerate(a):
        r = rank[v]
        le, i = 0, r                              # earlier values <= v
        while i > 0:
            le += fw[i]
            i -= i & -i
        inv += j - le                             # earlier values > v
        i = r
        while i <= m:
            fw[i] += 1
            i += i & -i
    print(inv)


main()
