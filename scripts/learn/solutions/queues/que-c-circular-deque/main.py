import sys


def main():
    lines = sys.stdin.read().split('\n')
    k, q = map(int, lines[0].split())
    a = [0] * k
    head = size = 0
    out = []
    for line in lines[1:q + 1]:
        p = line.split()
        op = p[0]
        if op.startswith('push'):
            if size == k:
                out.append('FULL')
                continue
            if op == 'pushFront':
                head = (head - 1) % k          # step back, wrapping (Python's % is never negative)
                a[head] = int(p[1])
            else:
                a[(head + size) % k] = int(p[1])
            size += 1
        elif size == 0:
            out.append('EMPTY')
        elif op == 'popFront':
            out.append(str(a[head]))
            head = (head + 1) % k
            size -= 1
        elif op == 'popBack':
            out.append(str(a[(head + size - 1) % k]))
            size -= 1
        elif op == 'front':
            out.append(str(a[head]))
        else:
            out.append(str(a[(head + size - 1) % k]))
    print('\n'.join(out) if out else 'NONE')


main()
