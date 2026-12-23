import sys


def main():
    data = sys.stdin.read().split()
    n = int(data[0])
    w = data[1:1 + n]
    w.sort(key=lambda x: (len(x), x))
    print('\n'.join(w))


main()
