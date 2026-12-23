from collections import deque


def main():
    n = int(input())
    q = deque(['1'])
    out = []
    for _ in range(n):
        x = q.popleft()
        out.append(x)
        q.append(x + '0')               # its two children wait at the back
        q.append(x + '1')
    print(' '.join(out))


main()
