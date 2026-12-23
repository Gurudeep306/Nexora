import sys

M = 1 << 17


def main():
    data = sys.stdin.buffer.read().split()
    q = int(data[0])
    buckets = [[] for _ in range(M)]          # each chain: list of [key, value]
    out = []
    p = 1
    for _ in range(q):
        op, k = data[p], int(data[p + 1])
        p += 2
        chain = buckets[k & (M - 1)]
        if op == b'put':
            v = int(data[p])
            p += 1
            for e in chain:
                if e[0] == k:
                    e[1] = v
                    break
            else:
                chain.append([k, v])
        elif op == b'get':
            out.append(next((e[1] for e in chain if e[0] == k), -1))
        else:
            for i, e in enumerate(chain):
                if e[0] == k:
                    chain[i] = chain[-1]
                    chain.pop()
                    break
    print('\n'.join(map(str, out)))


main()
