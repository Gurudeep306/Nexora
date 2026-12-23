import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = data[1:1 + n]
    print('YES' if len(set(a)) < n else 'NO')     # tokens are canonical integers, so bytes compare fine


main()
