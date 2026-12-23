import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    cnt = [0] * (n + 1)
    cnt[0] = 1
    p = ans = 0
    for x in data[2:2 + n]:
        p += int(x) & 1
        if p >= k:
            ans += cnt[p - k]
        cnt[p] += 1
    print(ans)


main()
