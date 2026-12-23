import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    a = list(map(int, data[1:1 + n]))
    for i in range(1, n):
        if a[i] < a[(i - 1) // 2]:             # smaller than its parent
            print('NO', i)
            return
    print('YES')


main()
