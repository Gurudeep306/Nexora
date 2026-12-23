import sys


def main():
    lines = sys.stdin.read().split('\n')
    k, q = map(int, lines[0].split())
    a = [0] * k
    head = size = 0
    out = []
    for line in lines[1:q + 1]:
        p = line.split()
        if p[0] == 'enqueue':
            if size == k:
                out.append('FULL')
            else:
                a[(head + size) % k] = int(p[1])     # next free cell, wrapping round
                size += 1
        elif size == 0:
            out.append('EMPTY')
        elif p[0] == 'dequeue':
            out.append(str(a[head]))
            head = (head + 1) % k
            size -= 1
        elif p[0] == 'front':
            out.append(str(a[head]))
        else:
            out.append(str(a[(head + size - 1) % k]))
    print('\n'.join(out) if out else 'NONE')


main()
