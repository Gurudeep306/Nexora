import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    S = list(map(int, data[1:1 + n]))
    print(' '.join(str(S[i] - (S[i - 1] if i else 0)) for i in range(n)))


main()
