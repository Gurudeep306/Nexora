import sys


class MinHeap:
    def __init__(self):
        self.a = []

    def push(self, x):
        a = self.a
        a.append(x)
        i = len(a) - 1
        while i > 0 and a[(i - 1) // 2] > a[i]:
            p = (i - 1) // 2
            a[i], a[p] = a[p], a[i]
            i = p

    def pop(self):
        a = self.a
        top = a[0]
        last = a.pop()
        if a:
            a[0] = last
            i, n = 0, len(a)
            while True:
                c = 2 * i + 1
                if c >= n:
                    break
                if c + 1 < n and a[c + 1] < a[c]:
                    c += 1                        # the smaller child
                if a[i] <= a[c]:
                    break
                a[i], a[c] = a[c], a[i]
                i = c
        return top


def main():
    lines = sys.stdin.read().split('\n')
    q = int(lines[0])
    h = MinHeap()
    out = []
    for line in lines[1:1 + q]:
        p = line.split()
        if p[0] == 'push':
            h.push(int(p[1]))
        elif p[0] == 'pop':
            out.append(str(h.pop()) if h.a else 'EMPTY')
        elif p[0] == 'top':
            out.append(str(h.a[0]) if h.a else 'EMPTY')
        else:
            out.append(str(len(h.a)))
    print('\n'.join(out))


main()
