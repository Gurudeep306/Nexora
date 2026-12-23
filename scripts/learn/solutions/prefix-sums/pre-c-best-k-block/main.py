import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    P = [0]
    for x in data[2:2 + n]:
        P.append(P[-1] + int(x))
    print(max(P[i + k] - P[i] for i in range(n - k + 1)))


main()
