import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    t = list(map(int, data[1:1 + n]))
    head = 0                              # the queue is t[head .. i]
    out = []
    for i in range(n):
        while t[head] < t[i] - 3000:      # too old: leaves from the front
            head += 1
        out.append(i - head + 1)
    print(' '.join(map(str, out)))


main()
