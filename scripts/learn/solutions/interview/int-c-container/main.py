import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    h = list(map(int, v[1:1 + n]))
    i, j, best = 0, n - 1, 0
    while i < j:
        best = max(best, min(h[i], h[j]) * (j - i))
        if h[i] < h[j]:
            i += 1      # the shorter wall has no better partner left
        else:
            j -= 1
    print(best)


main()
