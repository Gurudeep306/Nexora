import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, p = int(data[0]), int(data[1])
    a = list(map(int, data[2:2 + n]))
    r = sum(a) % p
    if r == 0:
        print(0)
        return
    last = {0: -1}
    cur, best = 0, n
    for j, x in enumerate(a):
        cur = (cur + x) % p
        i = last.get((cur - r) % p)
        if i is not None and j - i < best:
            best = j - i
        last[cur] = j
    print(best if best < n else -1)


main()
