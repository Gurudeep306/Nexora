import sys

M1, M2, B1, B2 = 67108859, 67108837, 131, 137


def main():
    data = sys.stdin.buffer.read().split()
    s = data[0]
    n, q = len(s), int(data[1])
    h1 = [0] * (n + 1); h2 = [0] * (n + 1)
    p1 = [1] * (n + 1); p2 = [1] * (n + 1)
    for i in range(n):
        c = s[i]
        h1[i + 1] = (h1[i] * B1 + c) % M1
        h2[i + 1] = (h2[i] * B2 + c) % M2
        p1[i + 1] = p1[i] * B1 % M1
        p2[i + 1] = p2[i] * B2 % M2
    out = []
    k = 2
    for _ in range(q):
        i, j = int(data[k]), int(data[k + 1])
        k += 2
        # Binary search the longest length L whose two pieces have equal hashes.
        lo, hi = 0, n - max(i, j)
        while lo < hi:
            mid = (lo + hi + 1) // 2
            if ((h1[i + mid] - h1[i] * p1[mid] - h1[j + mid] + h1[j] * p1[mid]) % M1 == 0
                    and (h2[i + mid] - h2[i] * p2[mid] - h2[j + mid] + h2[j] * p2[mid]) % M2 == 0):
                lo = mid
            else:
                hi = mid - 1
        out.append(lo)
    sys.stdout.write('\n'.join(map(str, out)) + '\n')


main()
