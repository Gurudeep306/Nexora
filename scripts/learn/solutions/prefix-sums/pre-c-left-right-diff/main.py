import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = list(map(int, data[1:1 + n]))
    total, left, out = sum(a), 0, []
    for x in a:
        out.append(abs(left - (total - left - x)))
        left += x
    print(' '.join(map(str, out)))


main()
