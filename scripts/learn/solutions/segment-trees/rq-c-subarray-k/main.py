import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    seen = {0: 1}                                 # prefix sum -> how many times so far
    p = ans = 0
    for x in data[2:2 + n]:
        p += int(x)
        ans += seen.get(p - k, 0)                 # count first,
        seen[p] = seen.get(p, 0) + 1              # then add this prefix
    print(ans)


main()
