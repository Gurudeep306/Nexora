import sys

def main():
    data = sys.stdin.read().split('\n')
    n, q = map(int, data[0].split())
    a = [0] * n
    t1, t2 = -1, n          # stack 1 grows right, stack 2 grows left
    out = []
    for line in data[1:1 + q]:
        p = line.split()
        k = int(p[1])
        if p[0] == 'push':
            if t1 + 1 == t2:
                out.append('FULL')
            elif k == 1:
                t1 += 1
                a[t1] = p[2]
            else:
                t2 -= 1
                a[t2] = p[2]
        elif k == 1:
            if t1 < 0:
                out.append('EMPTY')
            else:
                out.append(a[t1])
                t1 -= 1
        else:
            if t2 >= n:
                out.append('EMPTY')
            else:
                out.append(a[t2])
                t2 += 1
    print('\n'.join(out) if out else 'NONE')

main()
