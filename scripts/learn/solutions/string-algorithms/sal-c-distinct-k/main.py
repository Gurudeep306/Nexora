import sys

M1, M2, B1, B2 = 67108859, 67108837, 131, 137


def main():
    data = sys.stdin.buffer.read().split()
    k = int(data[1])
    s = data[2]
    n = len(s)
    h1 = h2 = 0
    for i in range(k):
        h1 = (h1 * B1 + s[i]) % M1
        h2 = (h2 * B2 + s[i]) % M2
    top1, top2 = pow(B1, k - 1, M1), pow(B2, k - 1, M2)
    seen = {h1 * M2 + h2}
    for i in range(k, n):               # roll the window one letter right
        h1 = ((h1 - s[i - k] * top1) * B1 + s[i]) % M1
        h2 = ((h2 - s[i - k] * top2) * B2 + s[i]) % M2
        seen.add(h1 * M2 + h2)
    print(len(seen))


main()
