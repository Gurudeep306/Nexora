import sys


def kth(n, k, src, via, dst):
    while True:
        half = 1 << (n - 1)
        if k == half:
            return f'{src} {dst}'            # the largest disk's move
        if k < half:
            via, dst = dst, via              # first block: src -> via
        else:
            k -= half                        # last block: via -> dst
            src, via = via, src
        n -= 1


data = sys.stdin.read().split()
t = int(data[0])
out = [kth(int(data[1 + 2 * i]), int(data[2 + 2 * i]), 'A', 'B', 'C') for i in range(t)]
print('\n'.join(out))
