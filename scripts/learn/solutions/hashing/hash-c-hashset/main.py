import sys

M = 1 << 17


def main():
    data = sys.stdin.buffer.read().split()
    q = int(data[0])
    buckets = [[] for _ in range(M)]
    out = []
    for i in range(q):
        op, x = data[1 + 2 * i], int(data[2 + 2 * i])
        chain = buckets[x & (M - 1)]
        if op == b'add':
            if x not in chain:
                chain.append(x)
        elif op == b'remove':
            if x in chain:
                chain.remove(x)
        else:
            out.append('true' if x in chain else 'false')
    print('\n'.join(out))


main()
