import sys


def main():
    v = sys.stdin.buffer.read().split()
    t = int(v[0])
    print('\n'.join(str(int(x).bit_length()) for x in v[1:1 + t]))


main()
