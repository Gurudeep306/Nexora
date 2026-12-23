import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    reach = 0                         # farthest stone reachable so far
    for i in range(n):
        if i > reach:
            print('NO')               # nothing earlier gets here
            return
        reach = max(reach, i + int(v[1 + i]))
    print('YES')


main()
