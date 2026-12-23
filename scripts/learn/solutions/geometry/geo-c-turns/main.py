import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    x = [int(data[1 + 2 * i]) for i in range(n)]
    y = [int(data[2 + 2 * i]) for i in range(n)]
    out = []
    for i in range(1, n - 1):
        # (P[i] − P[i−1]) × (P[i+1] − P[i])
        c = (x[i] - x[i - 1]) * (y[i + 1] - y[i]) - (y[i] - y[i - 1]) * (x[i + 1] - x[i])
        out.append('L' if c > 0 else 'R' if c < 0 else 'S')
    print(''.join(out))


main()
