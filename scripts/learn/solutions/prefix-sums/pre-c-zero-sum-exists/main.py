import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    seen, p = {0}, 0
    for x in data[1:1 + n]:
        p += int(x)
        if p in seen:
            print('YES')
            return
        seen.add(p)
    print('NO')


main()
