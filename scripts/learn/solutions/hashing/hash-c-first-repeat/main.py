import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    seen = set()
    for x in data[1:1 + n]:
        if x in seen:
            print(int(x))
            return
        seen.add(x)
    print(-1)


main()
